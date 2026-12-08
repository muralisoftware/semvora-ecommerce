from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.inventory import Inventory, StockMovement


async def reserve_stock(
    db: AsyncSession,
    product_id: str,
    quantity: int,
    reference_id: str,
    reason: str = "Order checkout stock reservation",
) -> Inventory:
    res = await db.execute(select(Inventory).where(Inventory.product_id == product_id))
    inv = res.scalars().first()
    if not inv or inv.quantity_available < quantity:
        avail = inv.quantity_available if inv else 0
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Insufficient stock for product {product_id}. Available: {avail}, requested: {quantity}",
        )
    inv.quantity_available -= quantity
    inv.quantity_reserved += quantity
    db.add(
        StockMovement(
            product_id=product_id,
            movement_type="adjustment",
            quantity=-quantity,
            reference_id=reference_id,
            reason=reason,
        )
    )
    return inv


async def confirm_reserved_stock(
    db: AsyncSession,
    product_id: str,
    quantity: int,
    reference_id: str,
) -> None:
    res = await db.execute(select(Inventory).where(Inventory.product_id == product_id))
    inv = res.scalars().first()
    if inv:
        inv.quantity_reserved = max(0, inv.quantity_reserved - quantity)
        db.add(
            StockMovement(
                product_id=product_id,
                movement_type="sale",
                quantity=-quantity,
                reference_id=reference_id,
                reason="Payment confirmed; stock deducted",
            )
        )


async def release_reserved_stock(
    db: AsyncSession,
    product_id: str,
    quantity: int,
    reference_id: str,
    reason: str = "Order cancelled / payment failed",
) -> None:
    res = await db.execute(select(Inventory).where(Inventory.product_id == product_id))
    inv = res.scalars().first()
    if inv:
        release_qty = min(inv.quantity_reserved, quantity)
        inv.quantity_reserved -= release_qty
        inv.quantity_available += release_qty
        db.add(
            StockMovement(
                product_id=product_id,
                movement_type="cancellation",
                quantity=release_qty,
                reference_id=reference_id,
                reason=reason,
            )
        )


async def add_stock(
    db: AsyncSession,
    product_id: str,
    quantity: int,
    movement_type: str,
    reference_id: str | None,
    reason: str,
) -> Inventory:
    res = await db.execute(select(Inventory).where(Inventory.product_id == product_id))
    inv = res.scalars().first()
    if not inv:
        inv = Inventory(product_id=product_id, quantity_available=0, quantity_reserved=0)
        db.add(inv)
        await db.flush()

    inv.quantity_available += quantity
    db.add(
        StockMovement(
            product_id=product_id,
            movement_type=movement_type,
            quantity=quantity,
            reference_id=reference_id,
            reason=reason,
        )
    )
    return inv
