from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.permissions import require_admin
from app.models.category import Category
from app.models.product import Product, ProductImage, ProductVariant
from app.models.inventory import Inventory, StockMovement
from app.models.review import Review
from app.models.user import User

router = APIRouter(tags=["Catalog"])


class CategoryCreate(BaseModel):
    name: str
    slug: str
    description: str | None = None
    image: str | None = None


class ProductCreate(BaseModel):
    name: str
    slug: str
    sku: str
    category_id: str | None = None
    description: str | None = None
    material: str | None = None
    dimensions: str | None = None
    base_price: float
    hsn_code: str = "4419"
    gst_rate: float = 12.0
    image_url: str = "/images/kitchen.jpg"
    initial_stock: int = 10


class ProductUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    material: str | None = None
    base_price: float | None = None
    hsn_code: str | None = None
    gst_rate: float | None = None
    status: str | None = None


def serialize_product(p: Product) -> dict:
    return {
        "id": p.id,
        "category_id": p.category_id,
        "name": p.name,
        "slug": p.slug,
        "sku": p.sku,
        "description": p.description,
        "material": p.material,
        "dimensions": p.dimensions,
        "base_price": float(p.base_price),
        "hsn_code": p.hsn_code,
        "gst_rate": float(p.gst_rate),
        "status": p.status,
        "images": [img.image_url for img in p.images] if p.images else ["/images/kitchen.jpg"],
        "variants": [
            {
                "id": v.id,
                "sku": v.sku,
                "size": v.size,
                "finish": v.finish,
                "price": float(v.price),
            }
            for v in (p.variants or [])
        ],
        "stock": {
            "available": p.inventory.quantity_available if p.inventory else 0,
            "reserved": p.inventory.quantity_reserved if p.inventory else 0,
            "low_stock": (
                p.inventory.quantity_available <= p.inventory.low_stock_threshold
                if p.inventory
                else True
            ),
        },
    }


@router.get("/categories")
async def list_categories(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Category).where(Category.status == "active"))
    return [
        {
            "id": c.id,
            "name": c.name,
            "slug": c.slug,
            "description": c.description,
            "image": c.image,
        }
        for c in res.scalars().all()
    ]


@router.post("/admin/categories")
async def create_category(
    req: CategoryCreate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    cat = Category(
        name=req.name,
        slug=req.slug,
        description=req.description,
        image=req.image,
    )
    db.add(cat)
    await db.commit()
    await db.refresh(cat)
    return {"id": cat.id, "name": cat.name, "slug": cat.slug}


@router.get("/products")
async def list_products(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = (
        select(Product)
        .options(
            selectinload(Product.images),
            selectinload(Product.variants),
            selectinload(Product.inventory),
        )
        .where(Product.status == "active")
    )

    if category:
        cat_res = await db.execute(select(Category).where(Category.slug == category))
        cat_obj = cat_res.scalars().first()
        if cat_obj:
            query = query.where(Product.category_id == cat_obj.id)

    res = await db.execute(query)
    products = res.scalars().all()

    if search:
        term = search.lower()
        products = [
            p
            for p in products
            if term in p.name.lower()
            or term in p.sku.lower()
            or (p.description and term in p.description.lower())
        ]

    if sort == "price_asc":
        products.sort(key=lambda x: float(x.base_price))
    elif sort == "price_desc":
        products.sort(key=lambda x: float(x.base_price), reverse=True)

    return [serialize_product(p) for p in products]


@router.get("/products/{slug}")
async def get_product_detail(slug: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(Product)
        .options(
            selectinload(Product.images),
            selectinload(Product.variants),
            selectinload(Product.inventory),
        )
        .where(Product.slug == slug)
    )
    prod = res.scalars().first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    rev_res = await db.execute(
        select(Review).options(selectinload(Review.user)).where(Review.product_id == prod.id)
    )
    reviews = [
        {
            "id": r.id,
            "user_name": r.user.name if r.user else "Verified Buyer",
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.isoformat(),
        }
        for r in rev_res.scalars().all()
    ]

    data = serialize_product(prod)
    data["reviews"] = reviews
    return data


@router.post("/admin/products")
async def create_product(
    req: ProductCreate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    prod = Product(
        name=req.name,
        slug=req.slug,
        sku=req.sku,
        category_id=req.category_id,
        description=req.description,
        material=req.material,
        dimensions=req.dimensions,
        base_price=req.base_price,
        hsn_code=req.hsn_code,
        gst_rate=req.gst_rate,
        status="active",
    )
    db.add(prod)
    await db.flush()

    db.add(ProductImage(product_id=prod.id, image_url=req.image_url, sort_order=0))
    db.add(
        ProductVariant(
            product_id=prod.id,
            sku=f"{req.sku}-STD",
            size="Standard",
            finish="Natural Matte Oil",
            price=req.base_price,
        )
    )
    db.add(
        Inventory(
            product_id=prod.id,
            quantity_available=req.initial_stock,
            quantity_reserved=0,
            low_stock_threshold=5,
        )
    )
    if req.initial_stock > 0:
        db.add(
            StockMovement(
                product_id=prod.id,
                movement_type="purchase",
                quantity=req.initial_stock,
                reference_id="ADMIN-CREATE",
                reason="Initial product stock",
            )
        )
    await db.commit()
    return {"id": prod.id, "sku": prod.sku, "message": "Product created"}


@router.put("/admin/products/{product_id}")
async def update_product(
    product_id: str,
    req: ProductUpdate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Product).where(Product.id == product_id))
    prod = res.scalars().first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    for field, val in req.model_dump(exclude_unset=True).items():
        setattr(prod, field, val)
    await db.commit()
    return {"id": prod.id, "message": "Product updated"}


@router.delete("/admin/products/{product_id}")
async def archive_product(
    product_id: str,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Product).where(Product.id == product_id))
    prod = res.scalars().first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    prod.status = "archived"
    await db.commit()
    return {"message": "Product archived"}
