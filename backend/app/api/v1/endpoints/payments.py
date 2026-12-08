import json
from fastapi import APIRouter, Depends, HTTPException, Request, Header
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.config import settings
from app.models.order import Order, OrderStatusHistory
from app.models.payment import Payment, PaymentWebhook
from app.integrations.razorpay import (
    create_razorpay_order,
    verify_razorpay_signature,
    verify_webhook_signature,
)
from app.services.inventory_service import confirm_reserved_stock

router = APIRouter(prefix="/payments/razorpay", tags=["Payments"])


class CreateRazorpayOrderRequest(BaseModel):
    order_id: str


class VerifyRazorpayRequest(BaseModel):
    order_id: str
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


@router.post("/create-order")
async def create_payment_order(
    req: CreateRazorpayOrderRequest,
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Order).where(Order.id == req.order_id))
    order = res.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    amount_paise = int(round(float(order.total) * 100))
    rz_order = create_razorpay_order(amount_paise=amount_paise, receipt=order.order_number)

    payment = Payment(
        order_id=order.id,
        provider="razorpay",
        provider_order_id=rz_order["id"],
        amount_paise=amount_paise,
        status="created",
    )
    db.add(payment)
    await db.commit()

    return {
        "order_id": order.id,
        "order_number": order.order_number,
        "razorpay_order_id": rz_order["id"],
        "amount_paise": amount_paise,
        "currency": "INR",
        "key_id": settings.RAZORPAY_KEY_ID or "rzp_test_sandbox",
        "simulated": rz_order.get("simulated", False),
    }


@router.post("/verify")
async def verify_payment(
    req: VerifyRazorpayRequest,
    db: AsyncSession = Depends(get_db),
):
    if not verify_razorpay_signature(
        req.razorpay_order_id, req.razorpay_payment_id, req.razorpay_signature
    ):
        raise HTTPException(status_code=400, detail="Invalid Razorpay payment signature")

    p_res = await db.execute(
        select(Payment).where(Payment.provider_order_id == req.razorpay_order_id)
    )
    payment = p_res.scalars().first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment record not found")

    if payment.status == "captured":
        return {"status": "already_captured", "order_id": payment.order_id}

    payment.payment_id = req.razorpay_payment_id
    payment.status = "captured"

    o_res = await db.execute(
        select(Order).options(selectinload(Order.items)).where(Order.id == payment.order_id)
    )
    order = o_res.scalars().first()
    if order:
        old_status = order.status
        order.status = "confirmed"
        db.add(
            OrderStatusHistory(
                order_id=order.id,
                old_status=old_status,
                new_status="confirmed",
                changed_by="razorpay_verify",
            )
        )
        for item in order.items:
            if item.product_id:
                await confirm_reserved_stock(db, item.product_id, item.quantity, order.order_number)

    await db.commit()
    return {
        "status": "captured",
        "order_id": payment.order_id,
        "order_number": order.order_number if order else None,
    }


@router.post("/webhook")
async def razorpay_webhook(
    request: Request,
    x_razorpay_signature: str = Header(default=""),
    db: AsyncSession = Depends(get_db),
):
    body = await request.body()
    if not verify_webhook_signature(body, x_razorpay_signature):
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    payload = json.loads(body.decode("utf-8"))
    event_id = payload.get("id") or f"evt_{hash(body)}"
    event_type = payload.get("event", "unknown")

    # Idempotency check
    existing = await db.execute(
        select(PaymentWebhook).where(PaymentWebhook.provider_event_id == event_id)
    )
    if existing.scalars().first():
        return {"status": "duplicate_ignored"}

    db.add(
        PaymentWebhook(
            provider_event_id=event_id,
            event_type=event_type,
            payload=payload,
        )
    )
    await db.commit()
    return {"status": "processed"}
