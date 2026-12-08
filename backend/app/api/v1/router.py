from fastapi import APIRouter
from app.api.v1.endpoints import auth, catalog, cart, orders, payments, inventory, admin

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(catalog.router)
api_router.include_router(cart.router)
api_router.include_router(orders.router)
api_router.include_router(payments.router)
api_router.include_router(inventory.router)
api_router.include_router(admin.router)
