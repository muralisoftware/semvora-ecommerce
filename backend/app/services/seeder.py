from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.security import get_password_hash
from app.models.user import User, Address
from app.models.category import Category
from app.models.product import Product, ProductImage, ProductVariant
from app.models.inventory import Inventory, StockMovement
from app.models.supplier import Supplier
from app.models.payment import Coupon


async def seed_database(db: AsyncSession) -> None:
    existing_admin = await db.execute(select(User).where(User.email == "admin@semvora.com"))
    if existing_admin.scalars().first():
        return

    # 1. Seed Users
    admin_user = User(
        name="SEMVORA Owner",
        email="admin@semvora.com",
        phone="+91 98400 11223",
        password_hash=get_password_hash("SemvoraAdmin@2026"),
        role="super_admin",
        status="active",
    )
    customer_user = User(
        name="Ananya Sundaram",
        email="customer@semvora.com",
        phone="+91 98400 55667",
        password_hash=get_password_hash("Customer@2026"),
        role="customer",
        status="active",
    )
    db.add_all([admin_user, customer_user])
    await db.flush()

    db.add(
        Address(
            user_id=customer_user.id,
            address_type="shipping",
            full_name="Ananya Sundaram",
            phone="+91 98400 55667",
            address="42 East Coast Road, Thiruvanmiyur",
            city="Chennai",
            state="Tamil Nadu",
            pincode="600041",
            is_default=True,
        )
    )

    # 2. Seed Categories
    categories_data = [
        ("Kitchen & Dining", "kitchen-dining", "Handcrafted serving trays, chopping boards, and spice racks.", "/images/kitchen.jpg"),
        ("Home Décor", "home-decor", "Architectural wall accents, key holders, and warm timber vessels.", "/images/decor.jpg"),
        ("Wooden Organizers", "wooden-organizers", "Precision-milled desk caddies and valet trays.", "/images/organizers.jpg"),
        ("Lifestyle Accessories", "lifestyle-accessories", "Ergonomic wooden mobile stands and laptop risers.", "/images/lifestyle.jpg"),
        ("Handcrafted Gifts", "handcrafted-gifts", "Heirloom wooden gift sets for celebrations.", "/images/gifts.jpg"),
    ]
    cat_map = {}
    for name, slug, desc, img in categories_data:
        cat = Category(name=name, slug=slug, description=desc, image=img, status="active")
        db.add(cat)
        cat_map[slug] = cat
    await db.flush()

    # 3. Seed Suppliers
    supplier_1 = Supplier(
        name="Kaveri Timber & Craft Guild",
        phone="+91 422 254 8890",
        email="supply@kaveritimber.in",
        address="18 Pollachi Timber Yard, Coimbatore, Tamil Nadu",
        gstin="33AABCK9921M1Z2",
    )
    supplier_2 = Supplier(
        name="Chettinad Heritage Woodworks",
        phone="+91 4565 224 110",
        email="orders@chettinadwood.in",
        address="7 Craft Street, Karaikudi, Tamil Nadu",
        gstin="33AABCC4412K1Z8",
    )
    db.add_all([supplier_1, supplier_2])
    await db.flush()

    # 4. Seed Products + Images + Variants + Inventory + Initial Stock Movements
    products_data = [
        {
            "cat": "kitchen-dining",
            "name": "Premium Wooden Chopping Board",
            "slug": "premium-wooden-chopping-board",
            "sku": "SEM-KIT-001",
            "desc": "End-grain seasoned hardwood chopping board with recessed juice groove and chamfered finger lifts.",
            "material": "Seasoned Indian Teakwood · Food-Safe Beeswax",
            "dimensions": "38 × 26 × 3 cm",
            "price": 899.00,
            "hsn": "4419",
            "gst": 12.00,
            "img": "/images/kitchen.jpg",
            "stock": 42,
        },
        {
            "cat": "kitchen-dining",
            "name": "Kaveri Fluted Serving Tray",
            "slug": "kaveri-fluted-serving-tray",
            "sku": "SEM-KIT-002",
            "desc": "Generously proportioned serving tray with chamfered architectural edges and carved side grips.",
            "material": "Solid Indian Teakwood · Natural Botanical Oil",
            "dimensions": "42 × 28 × 4 cm",
            "price": 1899.00,
            "hsn": "4419",
            "gst": 12.00,
            "img": "/images/kitchen.jpg",
            "stock": 28,
        },
        {
            "cat": "kitchen-dining",
            "name": "Chettinad Modular Spice Rack",
            "slug": "chettinad-modular-spice-rack",
            "sku": "SEM-KIT-003",
            "desc": "Inspired by traditional South Indian masala boxes, crafted as a two-tier rack with mortise-and-tenon joinery.",
            "material": "Solid Rosewood (Sheesham) · Matte Food-Safe Oil",
            "dimensions": "34 × 14 × 24 cm",
            "price": 2450.00,
            "hsn": "4419",
            "gst": 12.00,
            "img": "/images/spice.jpg",
            "stock": 18,
        },
        {
            "cat": "lifestyle-accessories",
            "name": "Sthambha Acoustic Mobile Stand",
            "slug": "sthambha-acoustic-mobile-stand",
            "sku": "SEM-ACC-001",
            "desc": "Minimalist angled desk dock carved from a single solid timber block with concealed charging channel.",
            "material": "Dark Walnut-Toned Acacia · Hand-Rubbed Oil",
            "dimensions": "11 × 9 × 8.5 cm",
            "price": 649.00,
            "hsn": "4420",
            "gst": 12.00,
            "img": "/images/mobile.jpg",
            "stock": 65,
        },
        {
            "cat": "home-decor",
            "name": "Thinnai Wall Key & Mail Holder",
            "slug": "thinnai-wall-key-holder",
            "sku": "SEM-DEC-001",
            "desc": "Architectural entryway ledge featuring fluted wood paneling, solid brass pegs, and a top mail shelf.",
            "material": "Solid Teakwood · Brushed Brass Pegs",
            "dimensions": "36 × 10 × 12 cm",
            "price": 1399.00,
            "hsn": "4420",
            "gst": 12.00,
            "img": "/images/decor.jpg",
            "stock": 24,
        },
        {
            "cat": "wooden-organizers",
            "name": "Vannam Modular Desk Organizer",
            "slug": "vannam-modular-desk-organizer",
            "sku": "SEM-ORG-001",
            "desc": "Multi-bay desk & vanity organizer crafted to house stationery, watches, eyewear, and daily essentials.",
            "material": "Aged Acacia & Teak · Satin Beeswax Finish",
            "dimensions": "28 × 18 × 5.5 cm",
            "price": 1650.00,
            "hsn": "4420",
            "gst": 12.00,
            "img": "/images/organizers.jpg",
            "stock": 4,  # Deliberately low stock so admin low-stock alert shows immediately!
        },
        {
            "cat": "handcrafted-gifts",
            "name": "Heritage Housewarming Gift Set",
            "slug": "heritage-housewarming-gift-set",
            "sku": "SEM-GFT-001",
            "desc": "Curated keepsake gift box pairing a carved teak serving tray, coaster quartet, and beeswax care balm.",
            "material": "Indian Teakwood · Keepsake Box",
            "dimensions": "44 × 30 × 8 cm",
            "price": 3299.00,
            "hsn": "4420",
            "gst": 18.00,
            "img": "/images/gifts.jpg",
            "stock": 14,
        },
    ]

    for item in products_data:
        prod = Product(
            category_id=cat_map[item["cat"]].id,
            name=item["name"],
            slug=item["slug"],
            sku=item["sku"],
            description=item["desc"],
            material=item["material"],
            dimensions=item["dimensions"],
            base_price=item["price"],
            hsn_code=item["hsn"],
            gst_rate=item["gst"],
            status="active",
        )
        db.add(prod)
        await db.flush()

        db.add(ProductImage(product_id=prod.id, image_url=item["img"], sort_order=0))
        db.add(
            ProductVariant(
                product_id=prod.id,
                sku=f"{item['sku']}-STD",
                size="Standard",
                finish="Natural Matte Oil",
                price=item["price"],
            )
        )
        db.add(
            Inventory(
                product_id=prod.id,
                quantity_available=item["stock"],
                quantity_reserved=0,
                low_stock_threshold=5,
            )
        )
        db.add(
            StockMovement(
                product_id=prod.id,
                movement_type="purchase",
                quantity=item["stock"],
                reference_id="PO-SEED-2026",
                reason="Initial wholesale stock intake",
            )
        )

    # 5. Seed Coupons
    db.add_all(
        [
            Coupon(code="HERITAGE10", discount_type="percent", discount_value=10.0, min_order_amount=500.0, active=True),
            Coupon(code="WELCOME150", discount_type="fixed", discount_value=150.0, min_order_amount=1000.0, active=True),
        ]
    )

    await db.commit()
