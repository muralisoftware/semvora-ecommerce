import random
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.permissions import require_admin
from app.models.inventory import Inventory, StockMovement
from app.models.product import Product
from app.models.supplier import Supplier, PurchaseOrder, PurchaseOrderItem
from app.models.user import User
from app.services.inventory_service import add_stock

router = APIRouter(prefix="/admin", tags=["Inventory & Suppliers"])


class StockAdjustmentRequest(BaseModel):
    product_id: str
    quantity_delta: int
    movement_type: str = "adjustment"  # adjustment, damaged, return
    reason: str


class SupplierCreate(BaseModel):
    name: str
    phone: str | None = None
    email: str | None = None
    address: str | None = None
    gstin: str | None = None


class PurchaseOrderItemInput(BaseModel):
    product_id: str
    quantity: int
    cost: float


class PurchaseOrderCreate(BaseModel):
    supplier_id: str
    items: List[PurchaseOrderItemInput]


@router.get("/inventory")
async def list_inventory(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Inventory).options(selectinload(Inventory.product))
    )
    return [
        {
            "id": inv.id,
            "product_id": inv.product_id,
            "product_name": inv.product.name if inv.product else "Unknown",
            "sku": inv.product.sku if inv.product else "",
            "quantity_available": inv.quantity_available,
            "quantity_reserved": inv.quantity_reserved,
            "low_stock_threshold": inv.low_stock_threshold,
            "is_low_stock": inv.quantity_available <= inv.low_stock_threshold,
        }
        for inv in res.scalars().all()
    ]


@router.get("/inventory/low-stock")
async def low_stock_alerts(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Inventory).options(selectinload(Inventory.product)))
    return [
        {
            "product_id": inv.product_id,
            "product_name": inv.product.name if inv.product else "Unknown",
            "sku": inv.product.sku if inv.product else "",
            "quantity_available": inv.quantity_available,
            "low_stock_threshold": inv.low_stock_threshold,
        }
        for inv in res.scalars().all()
        if inv.quantity_available <= inv.low_stock_threshold
    ]


@router.get("/inventory/movements")
async def list_stock_movements(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(StockMovement).order_by(StockMovement.created_at.desc()).limit(100)
    )
    return [
        {
            "id": m.id,
            "product_id": m.product_id,
            "movement_type": m.movement_type,
            "quantity": m.quantity,
            "reference_id": m.reference_id,
            "reason": m.reason,
            "created_at": m.created_at.isoformat(),
        }
        for m in res.scalars().all()
    ]


@router.post("/inventory/adjustments")
async def adjust_inventory(
    req: StockAdjustmentRequest,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    inv = await add_stock(
        db,
        product_id=req.product_id,
        quantity=req.quantity_delta,
        movement_type=req.movement_type,
        reference_id="MANUAL-ADJ",
        reason=req.reason,
    )
    await db.commit()
    return {
        "product_id": inv.product_id,
        "quantity_available": inv.quantity_available,
        "message": "Stock adjusted",
    }


@router.get("/suppliers")
async def list_suppliers(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Supplier))
    return [
        {
            "id": s.id,
            "name": s.name,
            "phone": s.phone,
            "email": s.email,
            "address": s.address,
            "gstin": s.gstin,
        }
        for s in res.scalars().all()
    ]


@router.post("/suppliers")
async def create_supplier(
    req: SupplierCreate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    supplier = Supplier(**req.model_dump())
    db.add(supplier)
    await db.commit()
    await db.refresh(supplier)
    return {"id": supplier.id, "name": supplier.name}


@router.get("/purchases")
async def list_purchases(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(PurchaseOrder)
        .options(selectinload(PurchaseOrder.supplier), selectinload(PurchaseOrder.items))
        .order_by(PurchaseOrder.created_at.desc())
    )
    return [
        {
            "id": po.id,
            "order_number": po.order_number,
            "supplier_name": po.supplier.name if po.supplier else "Unknown",
            "status": po.status,
            "total": float(po.total),
            "items_count": len(po.items),
            "created_at": po.created_at.isoformat(),
        }
        for po in res.scalars().all()
    ]


@router.post("/purchases")
async def create_purchase_order(
    req: PurchaseOrderCreate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    total = sum(item.quantity * item.cost for item in req.items)
    po = PurchaseOrder(
        supplier_id=req.supplier_id,
        order_number=f"PO-{random.randint(10000, 99999)}",
        status="ordered",
        total=total,
    )
    db.add(po)
    await db.flush()

    for item in req.items:
        db.add(
            PurchaseOrderItem(
                purchase_order_id=po.id,
                product_id=item.product_id,
                quantity=item.quantity,
                cost=item.cost,
            )
        )
    await db.commit()
    return {"id": po.id, "order_number": po.order_number, "total": float(po.total)}


@router.post("/purchases/{po_id}/receive")
async def receive_purchase_order(
    po_id: str,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(PurchaseOrder).options(selectinload(PurchaseOrder.items)).where(PurchaseOrder.id == po_id)
    )
    po = res.scalars().first()
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found")
    if po.status == "received":
        raise HTTPException(status_code=400, detail="Purchase order already received")

    po.status = "received"
    for item in po.items:
        await add_stock(
            db,
            product_id=item.product_id,
            quantity=item.quantity,
            movement_type="purchase",
            reference_id=po.order_number,
            reason=f"Goods received from PO {po.order_number}",
        )
    await db.commit()
    return {"message": f"PO {po.order_number} received and stock updated"}
