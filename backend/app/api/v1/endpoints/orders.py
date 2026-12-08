import random
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.permissions import get_current_user, get_optional_user, require_admin
from app.models.product import Product
from app.models.order import Order, OrderItem, OrderStatusHistory, Shipment, Cart, CartItem
from app.models.payment import Coupon, Payment
from app.models.invoice import Invoice, InvoiceItem
from app.models.user import User
from app.services.gst_service import calculate_item_gst
from app.services.inventory_service import reserve_stock, release_reserved_stock

router = APIRouter(tags=["Orders & Checkout"])


class CheckoutLineItem(BaseModel):
    product_id: str
    quantity: int


class ShippingAddressInput(BaseModel):
    full_name: str
    phone: str
    address: str
    city: str
    state: str = "Tamil Nadu"
    pincode: str


class CheckoutPreviewRequest(BaseModel):
    items: List[CheckoutLineItem]
    shipping_state: str = "Tamil Nadu"
    coupon_code: Optional[str] = None


class PlaceOrderRequest(BaseModel):
    items: List[CheckoutLineItem]
    address: ShippingAddressInput
    coupon_code: Optional[str] = None
    clear_cart: bool = True


class OrderStatusUpdate(BaseModel):
    status: str
    courier: Optional[str] = None
    tracking_number: Optional[str] = None


async def _compute_checkout(
    db: AsyncSession,
    items: List[CheckoutLineItem],
    shipping_state: str,
    coupon_code: Optional[str],
):
    if not items:
        raise HTTPException(status_code=400, detail="Checkout items cannot be empty")

    subtotal = 0.0
    total_tax = 0.0
    cgst_total = 0.0
    sgst_total = 0.0
    igst_total = 0.0
    resolved_lines = []

    for line in items:
        res = await db.execute(select(Product).where(Product.id == line.product_id))
        prod = res.scalars().first()
        if not prod or prod.status != "active":
            raise HTTPException(status_code=404, detail=f"Product {line.product_id} not available")

        line_sub = round(float(prod.base_price) * line.quantity, 2)
        gst = calculate_item_gst(line_sub, float(prod.gst_rate), shipping_state)

        subtotal += line_sub
        total_tax += gst["total_tax"]
        cgst_total += gst["cgst"]
        sgst_total += gst["sgst"]
        igst_total += gst["igst"]

        resolved_lines.append(
            {
                "product": prod,
                "quantity": line.quantity,
                "unit_price": float(prod.base_price),
                "line_subtotal": line_sub,
                "gst": gst,
            }
        )

    discount_amount = 0.0
    applied_coupon = None
    if coupon_code:
        c_res = await db.execute(
            select(Coupon).where(Coupon.code == coupon_code.strip().upper(), Coupon.active == True)
        )
        coupon = c_res.scalars().first()
        if coupon and subtotal >= float(coupon.min_order_amount):
            applied_coupon = coupon.code
            if coupon.discount_type == "percent":
                discount_amount = round(subtotal * (float(coupon.discount_value) / 100.0), 2)
            else:
                discount_amount = min(subtotal, float(coupon.discount_value))

    shipping = 0.0 if (subtotal - discount_amount) >= 1499.0 else 99.0
    grand_total = round(subtotal - discount_amount + total_tax + shipping, 2)

    return {
        "subtotal": round(subtotal, 2),
        "discount_amount": round(discount_amount, 2),
        "applied_coupon": applied_coupon,
        "tax": round(total_tax, 2),
        "cgst": round(cgst_total, 2),
        "sgst": round(sgst_total, 2),
        "igst": round(igst_total, 2),
        "shipping": shipping,
        "total": grand_total,
        "lines": resolved_lines,
    }


@router.post("/checkout/preview")
async def preview_checkout(req: CheckoutPreviewRequest, db: AsyncSession = Depends(get_db)):
    calc = await _compute_checkout(db, req.items, req.shipping_state, req.coupon_code)
    return {
        "subtotal": calc["subtotal"],
        "discount_amount": calc["discount_amount"],
        "applied_coupon": calc["applied_coupon"],
        "tax": calc["tax"],
        "cgst": calc["cgst"],
        "sgst": calc["sgst"],
        "igst": calc["igst"],
        "shipping": calc["shipping"],
        "total": calc["total"],
    }


@router.post("/checkout/place-order")
async def place_order(
    req: PlaceOrderRequest,
    current_user: User | None = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
):
    calc = await _compute_checkout(
        db, req.items, req.address.state, req.coupon_code
    )

    order_number = f"SEM-{random.randint(100000, 999999)}"
    order = Order(
        order_number=order_number,
        user_id=current_user.id if current_user else None,
        address_snapshot=req.address.model_dump(),
        subtotal=calc["subtotal"],
        discount_amount=calc["discount_amount"],
        tax=calc["tax"],
        shipping=calc["shipping"],
        total=calc["total"],
        coupon_code=calc["applied_coupon"],
        status="pending",
    )
    db.add(order)
    await db.flush()

    # Reserve inventory atomically & snapshot order items
    for line in calc["lines"]:
        prod = line["product"]
        await reserve_stock(
            db,
            product_id=prod.id,
            quantity=line["quantity"],
            reference_id=order_number,
        )
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=prod.id,
                name_snapshot=prod.name,
                sku_snapshot=prod.sku,
                hsn_snapshot=prod.hsn_code,
                gst_rate_snapshot=float(prod.gst_rate),
                price=line["unit_price"],
                quantity=line["quantity"],
                tax=line["gst"]["total_tax"],
            )
        )

    db.add(
        OrderStatusHistory(
            order_id=order.id,
            old_status=None,
            new_status="pending",
            changed_by=current_user.email if current_user else req.address.full_name,
        )
    )
    db.add(Shipment(order_id=order.id, status="pending"))

    # Create pending Invoice with CGST/SGST/IGST breakdown
    inv_number = f"INV-{order_number}"
    invoice = Invoice(
        order_id=order.id,
        invoice_number=inv_number,
        place_of_supply=req.address.state,
        subtotal=calc["subtotal"],
        cgst=calc["cgst"],
        sgst=calc["sgst"],
        igst=calc["igst"],
        grand_total=calc["total"],
    )
    db.add(invoice)
    await db.flush()

    for line in calc["lines"]:
        prod = line["product"]
        gst = line["gst"]
        db.add(
            InvoiceItem(
                invoice_id=invoice.id,
                description=prod.name,
                hsn_code=prod.hsn_code,
                taxable_value=gst["taxable_value"],
                cgst=gst["cgst"],
                sgst=gst["sgst"],
                igst=gst["igst"],
            )
        )

    if current_user and req.clear_cart:
        c_res = await db.execute(select(Cart).where(Cart.user_id == current_user.id))
        cart = c_res.scalars().first()
        if cart:
            ci_res = await db.execute(select(CartItem).where(CartItem.cart_id == cart.id))
            for ci in ci_res.scalars().all():
                await db.delete(ci)

    await db.commit()
    return {
        "order_id": order.id,
        "order_number": order.order_number,
        "total": float(order.total),
        "tax": float(order.tax),
        "invoice_number": inv_number,
        "status": order.status,
    }


def _serialize_order(o: Order) -> dict:
    return {
        "id": o.id,
        "order_number": o.order_number,
        "user_id": o.user_id,
        "address": o.address_snapshot,
        "subtotal": float(o.subtotal),
        "discount_amount": float(o.discount_amount),
        "tax": float(o.tax),
        "shipping": float(o.shipping),
        "total": float(o.total),
        "status": o.status,
        "created_at": o.created_at.isoformat(),
        "items": [
            {
                "id": it.id,
                "product_id": it.product_id,
                "name": it.name_snapshot,
                "sku": it.sku_snapshot,
                "hsn_code": it.hsn_snapshot,
                "price": float(it.price),
                "quantity": it.quantity,
                "tax": float(it.tax),
            }
            for it in (o.items or [])
        ],
        "shipment": {
            "courier": o.shipment.courier,
            "tracking_number": o.shipment.tracking_number,
            "status": o.shipment.status,
        }
        if o.shipment
        else None,
        "payment_status": o.payment.status if o.payment else "pending",
    }


@router.get("/orders")
async def my_orders(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Order)
        .options(
            selectinload(Order.items),
            selectinload(Order.shipment),
            selectinload(Order.payment),
        )
        .where(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
    )
    return [_serialize_order(o) for o in res.scalars().all()]


@router.get("/admin/orders")
async def all_orders(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Order)
        .options(
            selectinload(Order.items),
            selectinload(Order.shipment),
            selectinload(Order.payment),
        )
        .order_by(Order.created_at.desc())
    )
    return [_serialize_order(o) for o in res.scalars().all()]


@router.patch("/admin/orders/{order_id}/status")
async def update_order_status(
    order_id: str,
    req: OrderStatusUpdate,
    admin_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Order)
        .options(selectinload(Order.items), selectinload(Order.shipment))
        .where(Order.id == order_id)
    )
    order = res.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    old_status = order.status
    order.status = req.status
    db.add(
        OrderStatusHistory(
            order_id=order.id,
            old_status=old_status,
            new_status=req.status,
            changed_by=admin_user.email,
        )
    )

    if req.status == "cancelled" and old_status != "cancelled":
        for item in order.items:
            if item.product_id:
                await release_reserved_stock(db, item.product_id, item.quantity, order.order_number)

    if order.shipment:
        if req.courier:
            order.shipment.courier = req.courier
        if req.tracking_number:
            order.shipment.tracking_number = req.tracking_number
        if req.status == "shipped":
            order.shipment.status = "in_transit"
        elif req.status == "delivered":
            order.shipment.status = "delivered"

    await db.commit()
    return {"message": "Order status updated", "status": order.status}


@router.get("/invoices/{order_id}")
async def get_invoice(order_id: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(Invoice).options(selectinload(Invoice.items)).where(Invoice.order_id == order_id)
    )
    inv = res.scalars().first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return {
        "invoice_number": inv.invoice_number,
        "invoice_date": inv.invoice_date.isoformat(),
        "place_of_supply": inv.place_of_supply,
        "subtotal": float(inv.subtotal),
        "cgst": float(inv.cgst),
        "sgst": float(inv.sgst),
        "igst": float(inv.igst),
        "grand_total": float(inv.grand_total),
        "items": [
            {
                "description": it.description,
                "hsn_code": it.hsn_code,
                "taxable_value": float(it.taxable_value),
                "cgst": float(it.cgst),
                "sgst": float(it.sgst),
                "igst": float(it.igst),
            }
            for it in inv.items
        ],
    }
