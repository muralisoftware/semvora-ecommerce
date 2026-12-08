# SEMVORA — Complete E-Commerce Platform

A full-stack e-commerce platform for **SEMVORA** (*"Excellence Rooted in Heritage"*), built with **Next.js 15 (TypeScript + Tailwind CSS)**, **Python FastAPI**, and **SQLAlchemy 2** with **PostgreSQL / SQLite** support, **HSN-aware GST billing**, **inventory movement ledger**, and **Razorpay** integration.

---

## 1. Architecture & Tech Stack

| Layer | Technology | Port / Path |
| :--- | :--- | :--- |
| **Customer Storefront & Admin UI** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons | `http://localhost:3002` |
| **Backend REST API** | Python 3.10+, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2 (Async) | `http://localhost:8002` |
| **API Documentation** | FastAPI Swagger UI & ReDoc | `http://localhost:8002/docs` |
| **Database** | PostgreSQL 16 (`asyncpg`) or SQLite (`aiosqlite` default for local dev) | `database/schema.sql` |
| **Auth & Security** | JWT Access/Refresh Tokens (`python-jose`) + Argon2 (`argon2-cffi`) + RBAC | `backend/app/core/` |
| **Payments** | Razorpay Orders, HMAC-SHA256 Signature Verification & Idempotent Webhooks | `backend/app/integrations/razorpay.py` |

---

## 2. How to Run Locally

### Prerequisites
- **Python** `3.10+`
- **Node.js** `18.18+` (recommended `v20+` or `v22+`) and **npm** `9+`

### Step 1 — Start the FastAPI Backend (Port `8002`)
```bash
cd /var/www/html/personal/semvora-ecommerce/backend

# Create virtual environment (first time only)
python3.10 -m venv venv

# Install Python dependencies (first time only)
./venv/bin/pip install -r requirements.txt

# Start the API server
./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8002
```
> On first startup, FastAPI automatically creates all database tables and seeds demo users, 5 categories, 7 wooden products, suppliers, initial stock movement records, and promo coupons.

Verify backend health:
- Health check: `http://localhost:8002/health`
- Swagger API Docs: `http://localhost:8002/docs`

### Step 2 — Start the Next.js Frontend (Port `3002`)
Open a second terminal:
```bash
cd /var/www/html/personal/semvora-ecommerce/frontend

# Install Node dependencies (first time only)
npm install

# Development mode:
npm run dev

# OR Production mode:
npm run build
npm run start
```
Open **`http://localhost:3002`** in your browser.

### Optional — Run with Docker Compose (PostgreSQL + Backend + Frontend)
```bash
cd /var/www/html/personal/semvora-ecommerce
docker compose up --build
```

---

## 3. Demo Accounts & Promo Coupons

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@semvora.com` | `SemvoraAdmin@2026` | Full Admin Dashboard, Products, Inventory, Suppliers, POs, Orders, Coupons |
| **Customer** | `customer@semvora.com` | `Customer@2026` | Storefront, Cart, Wishlist, Checkout, Order Tracking, GST Invoices |

You can also use the **1-Click Quick Demo Access** buttons on **`http://localhost:3002/login`**.

### Active Promo Coupons
- `HERITAGE10` — **10% off** (minimum order ₹500)
- `WELCOME150` — **₹150 off** (minimum order ₹1,000)

---

## 4. How to Use the Platform

### A. Customer Storefront (`http://localhost:3002`)
1. **Browse & Filter (`/`, `/shop`, `/categories`)**:
   - Search by product name or SKU (e.g., `SEM-KIT-001`), filter by category, and sort by price.
2. **Product Details (`/product/[slug]`)**:
   - View material specifications, dimensions, HSN code, applicable GST rate, and real-time available stock.
   - Add items to your **Cart** or save them to your **Wishlist** (`/wishlist`).
3. **Cart & Checkout (`/cart`, `/checkout`)**:
   - Adjust quantities in `/cart` and proceed to `/checkout`.
   - Enter your shipping address and select **State (Place of Supply)**:
     - **Tamil Nadu** (same state as seller): Automatically splits GST into **CGST + SGST**.
     - **Any other state** (e.g., Karnataka, Maharashtra): Automatically applies **IGST**.
   - Apply a coupon (`HERITAGE10` or `WELCOME150`) and click **Pay & Place Order (Razorpay)**.
   - Checkout atomically reserves inventory, creates the Razorpay order, verifies the payment signature on the backend, deducts reserved stock, and generates a GST tax invoice (`INV-SEM-xxxxxx`).
4. **Order Tracking & GST Invoices (`/orders`, `/account`)**:
   - View order status (`pending`, `confirmed`, `processing`, `shipped`, `delivered`), courier tracking numbers, and open your itemized **GST Tax Invoice**.

### B. Admin Dashboard (`http://localhost:3002/admin/dashboard`)
Sign in as `admin@semvora.com` (or click **Super Admin** on `/login`) to access:
1. **Overview (`/admin/dashboard`)**:
   - Live KPIs: Total Sales, Total Orders, Pending Orders, Total Customers, Active Products, Low-Stock Alerts, and Recent Orders.
2. **Products (`/admin/products`)**:
   - View all SKUs, HSN codes, GST rates, and create new products with initial stock.
3. **Inventory & Stock Audit Ledger (`/admin/inventory`)**:
   - Inspect `quantity_available` vs `quantity_reserved` per SKU.
   - Perform manual stock adjustments (`adjustment`, `damaged`, `return`) and inspect the complete `stock_movements` history.
4. **Wholesale Suppliers & Purchase Orders (`/admin/suppliers`)**:
   - View suppliers with GSTIN, create Purchase Orders (`PO-xxxxx`), and click **Receive Goods** to automatically increment available stock and log a `purchase` movement.
5. **Orders & Fulfillment (`/admin/orders`)**:
   - Transition orders across `pending -> confirmed -> processing -> shipped -> delivered` (or `cancelled`, which automatically releases reserved stock back to inventory). Marking `shipped` generates courier & tracking info.
6. **Customers & Coupons (`/admin/customers`, `/admin/coupons`)**:
   - View registered customers and create new percentage or fixed-amount promo coupons.

---

## 5. Environment Configuration

### Backend (`backend/.env`)
```env
APP_NAME=SEMVORA
APP_ENV=development
SECRET_KEY=change-this-secret

# Default local SQLite (works out of the box):
DATABASE_URL=sqlite+aiosqlite:///./semvora_ecommerce.db

# For PostgreSQL 16:
# DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/semvora_db

FRONTEND_URL=http://localhost:3002
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_APP_NAME=SEMVORA
NEXT_PUBLIC_API_URL=http://localhost:8002/api/v1
NEXT_PUBLIC_RAZORPAY_KEY_ID=
```

---

## 6. Project Structure

```text
semvora-ecommerce/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/   # auth, catalog, cart, orders, payments, inventory, admin
│   │   ├── core/               # config, database, security (Argon2+JWT), RBAC permissions
│   │   ├── integrations/       # razorpay.py
│   │   ├── models/             # SQLAlchemy 2 models
│   │   ├── services/           # gst_service.py, inventory_service.py, seeder.py
│   │   └── main.py             # FastAPI entrypoint
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/images/          # Product & editorial photography
│   ├── public/brand/           # SEMVORA SVG logos
│   ├── src/
│   │   ├── app/(store)/        # Customer storefront pages
│   │   ├── app/(auth)/         # Login & Register pages
│   │   ├── app/admin/          # Admin dashboard pages
│   │   ├── components/         # Header, Footer, CartContext, ProductCard
│   │   └── lib/api-client.ts   # Typed API client
│   └── package.json
├── database/schema.sql         # PostgreSQL 16 DDL reference
├── docker-compose.yml
└── README.md
```

---

## 7. End-to-End Project Flows

### A. System Architecture Flow
```mermaid
flowchart LR
    C["Customer Browser\n(Next.js Storefront)"] --> API["FastAPI REST API\n(/api/v1)"]
    A["Admin Browser\n(Next.js Admin Panel)"] --> API
    API --> AUTH["JWT + Argon2 RBAC"]
    API --> GST["HSN GST Engine\n(CGST+SGST / IGST)"]
    API --> INV["Inventory Ledger\n(Reserve / Deduct / Release)"]
    API --> DB[("PostgreSQL / SQLite\nSQLAlchemy 2")]
    API <--> RZP["Razorpay Orders\n& Webhooks"]
```

### B. Customer Checkout, GST & Razorpay Payment Flow
```mermaid
sequenceDiagram
    participant U as Customer (Next.js)
    participant F as FastAPI (/api/v1)
    participant D as Database
    participant R as Razorpay

    U->>F: POST /checkout/preview (items, state, coupon)
    F-->>U: Subtotal, Discount, CGST+SGST or IGST, Shipping, Total
    U->>F: POST /checkout/place-order
    F->>D: Reserve stock (available -> reserved) + log movement
    F->>D: Create Order (pending) + OrderItems snapshot + GST Invoice
    F-->>U: order_id, order_number, invoice_number
    U->>F: POST /payments/razorpay/create-order
    F->>R: Create Razorpay Order (integer paise)
    R-->>U: razorpay_order_id
    U->>F: POST /payments/razorpay/verify (order_id, payment_id, signature)
    F->>F: Verify HMAC-SHA256 signature
    F->>D: Mark payment captured + Order confirmed + Deduct reserved stock
    F-->>U: Confirmed Order & Tax Invoice
```

**Step-by-Step Summary:**
1. Customer adds products to Cart (`/shop` or `/product/[slug]`) and opens `/checkout`.
2. Choosing **Tamil Nadu** splits each item's HSN GST rate into **CGST + SGST**; any other state applies **IGST**.
3. Clicking **Pay & Place Order** atomically moves stock from `quantity_available` to `quantity_reserved`, snapshots product name/SKU/HSN/price into `order_items`, and creates the `Invoice` (`INV-SEM-xxxxxx`).
4. Backend creates the Razorpay order in integer paise, verifies the payment signature on `/payments/razorpay/verify`, confirms the order, and permanently deducts `quantity_reserved` with a `sale` entry in `stock_movements`.

### C. Wholesale Supplier & Inventory Flow
```mermaid
flowchart TD
    PO["Admin Creates Purchase Order\n(/admin/suppliers)"] --> ORD["PO Status: ordered"]
    ORD --> RCV["Admin Clicks 'Receive Goods'\n(POST /admin/purchases/{id}/receive)"]
    RCV --> INC["Inventory quantity_available Increases"]
    INC --> LOG["StockMovement Logged\n(type: purchase)"]
```

### D. Order Fulfillment & Cancellation Stock Release Flow
```mermaid
flowchart LR
    P["pending"] --> C["confirmed\n(Payment Captured)"]
    C --> PR["processing"]
    PR --> S["shipped\n(Courier & Tracking Assigned)"]
    S --> D["delivered"]
    P -->|Admin Cancels| X["cancelled\n(Reserved Stock Released Back to Available)"]
    C -->|Admin Cancels| X
```

1. Admins update order status in `/admin/orders` (`PATCH /api/v1/admin/orders/{id}/status`).
2. Every status change is recorded in `order_status_history` with the admin's email and timestamp.
3. Moving an order to **shipped** records the courier and tracking number in `shipments`.
4. Moving an order to **cancelled** automatically calls `release_reserved_stock()`, returning `quantity_reserved` back to `quantity_available` and logging a `cancellation` entry in `stock_movements`.

