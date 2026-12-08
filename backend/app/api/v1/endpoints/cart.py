from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.permissions import get_current_user
from app.models.order import Cart, CartItem, Wishlist, WishlistItem
from app.models.product import Product
from app.models.user import User

router = APIRouter(tags=["Cart & Wishlist"])


class CartItemAdd(BaseModel):
    product_id: str
    variant_id: str | None = None
    quantity: int = 1


class CartItemUpdate(BaseModel):
    quantity: int


async def _get_or_create_cart(db: AsyncSession, user_id: str) -> Cart:
    res = await db.execute(
        select(Cart)
        .options(
            selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.images)
        )
        .where(Cart.user_id == user_id)
    )
    cart = res.scalars().first()
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        await db.commit()
        res = await db.execute(
            select(Cart)
            .options(
                selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.images)
            )
            .where(Cart.user_id == user_id)
        )
        cart = res.scalars().first()
    return cart


@router.get("/cart")
async def view_cart(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    cart = await _get_or_create_cart(db, current_user.id)
    items = []
    subtotal = 0.0
    for item in cart.items:
        price = float(item.product.base_price)
        line_total = price * item.quantity
        subtotal += line_total
        items.append(
            {
                "id": item.id,
                "product_id": item.product_id,
                "name": item.product.name,
                "slug": item.product.slug,
                "sku": item.product.sku,
                "price": price,
                "quantity": item.quantity,
                "line_total": round(line_total, 2),
                "image": item.product.images[0].image_url if item.product.images else "/images/kitchen.jpg",
            }
        )
    return {"id": cart.id, "items": items, "subtotal": round(subtotal, 2)}


@router.post("/cart/items")
async def add_to_cart(
    req: CartItemAdd,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    cart = await _get_or_create_cart(db, current_user.id)
    for item in cart.items:
        if item.product_id == req.product_id and item.variant_id == req.variant_id:
            item.quantity += req.quantity
            await db.commit()
            return {"message": "Cart updated"}

    db.add(
        CartItem(
            cart_id=cart.id,
            product_id=req.product_id,
            variant_id=req.variant_id,
            quantity=req.quantity,
        )
    )
    await db.commit()
    return {"message": "Added to cart"}


@router.put("/cart/items/{item_id}")
async def update_cart_item(
    item_id: str,
    req: CartItemUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(CartItem).where(CartItem.id == item_id))
    item = res.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    if req.quantity <= 0:
        await db.delete(item)
    else:
        item.quantity = req.quantity
    await db.commit()
    return {"message": "Cart item updated"}


@router.delete("/cart/items/{item_id}")
async def remove_cart_item(
    item_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(CartItem).where(CartItem.id == item_id))
    item = res.scalars().first()
    if item:
        await db.delete(item)
        await db.commit()
    return {"message": "Item removed"}


@router.get("/wishlist")
async def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Wishlist)
        .options(
            selectinload(Wishlist.items).selectinload(WishlistItem.product).selectinload(Product.images)
        )
        .where(Wishlist.user_id == current_user.id)
    )
    wl = res.scalars().first()
    if not wl:
        return {"items": []}
    return {
        "items": [
            {
                "id": wi.id,
                "product_id": wi.product_id,
                "name": wi.product.name,
                "slug": wi.product.slug,
                "price": float(wi.product.base_price),
                "image": wi.product.images[0].image_url if wi.product.images else "/images/kitchen.jpg",
            }
            for wi in wl.items
        ]
    }


@router.post("/wishlist/{product_id}")
async def toggle_wishlist(
    product_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Wishlist).options(selectinload(Wishlist.items)).where(Wishlist.user_id == current_user.id)
    )
    wl = res.scalars().first()
    if not wl:
        wl = Wishlist(user_id=current_user.id)
        db.add(wl)
        await db.flush()
        db.add(WishlistItem(wishlist_id=wl.id, product_id=product_id))
        await db.commit()
        return {"saved": True}

    for wi in wl.items:
        if wi.product_id == product_id:
            await db.delete(wi)
            await db.commit()
            return {"saved": False}

    db.add(WishlistItem(wishlist_id=wl.id, product_id=product_id))
    await db.commit()
    return {"saved": True}
