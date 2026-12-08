from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.core.database import get_db
from app.core.permissions import require_admin
from app.models.order import Order
from app.models.product import Product
from app.models.user import User
from app.models.inventory import Inventory
from app.models.payment import Coupon

router = APIRouter(tags=["Admin & Coupons"])


class CouponCreate(BaseModel):
    code: str
    discount_type: str = "percent"
    discount_value: float
    min_order_amount: float = 0.0


@router.get("/admin/stats")
async def get_admin_stats(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    total_sales_res = await db.execute(
        select(func.coalesce(func.sum(Order.total), 0)).where(Order.status != "cancelled")
    )
    total_sales = float(total_sales_res.scalar() or 0)

    orders_count_res = await db.execute(select(func.count(Order.id)))
    total_orders = int(orders_count_res.scalar() or 0)

    pending_orders_res = await db.execute(
        select(func.count(Order.id)).where(Order.status == "pending")
    )
    pending_orders = int(pending_orders_res.scalar() or 0)

    customers_res = await db.execute(
        select(func.count(User.id)).where(User.role == "customer")
    )
    total_customers = int(customers_res.scalar() or 0)

    products_res = await db.execute(
        select(func.count(Product.id)).where(Product.status == "active")
    )
    total_products = int(products_res.scalar() or 0)

    inv_res = await db.execute(select(Inventory))
    low_stock_count = sum(
        1 for inv in inv_res.scalars().all() if inv.quantity_available <= inv.low_stock_threshold
    )

    return {
        "total_sales": round(total_sales, 2),
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "total_customers": total_customers,
        "total_products": total_products,
        "low_stock_products": low_stock_count,
    }


@router.get("/admin/customers")
async def list_customers(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(User).where(User.role == "customer"))
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "phone": u.phone,
            "status": u.status,
            "created_at": u.created_at.isoformat(),
        }
        for u in res.scalars().all()
    ]


@router.get("/admin/coupons")
async def list_coupons(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Coupon))
    return [
        {
            "id": c.id,
            "code": c.code,
            "discount_type": c.discount_type,
            "discount_value": float(c.discount_value),
            "min_order_amount": float(c.min_order_amount),
            "active": c.active,
        }
        for c in res.scalars().all()
    ]


@router.post("/admin/coupons")
async def create_coupon(
    req: CouponCreate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    coupon = Coupon(
        code=req.code.strip().upper(),
        discount_type=req.discount_type,
        discount_value=req.discount_value,
        min_order_amount=req.min_order_amount,
        active=True,
    )
    db.add(coupon)
    await db.commit()
    return {"id": coupon.id, "code": coupon.code}


@router.get("/coupons/validate")
async def validate_coupon(code: str, subtotal: float = 0.0, db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(Coupon).where(Coupon.code == code.strip().upper(), Coupon.active == True)
    )
    c = res.scalars().first()
    if not c:
        raise HTTPException(status_code=404, detail="Invalid or inactive coupon code")
    if subtotal < float(c.min_order_amount):
        raise HTTPException(
            status_code=400,
            detail=f"Minimum order of ₹{float(c.min_order_amount):.0f} required",
        )
    return {
        "code": c.code,
        "discount_type": c.discount_type,
        "discount_value": float(c.discount_value),
    }
