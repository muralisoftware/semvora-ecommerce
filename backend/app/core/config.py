from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "SEMVORA E-Commerce API"
    APP_ENV: str = "development"
    API_V1_PREFIX: str = "/api/v1"
    SECRET_KEY: str = "semvora-dev-secret-change-in-production-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Supports PostgreSQL (postgresql+asyncpg://...) and SQLite (sqlite+aiosqlite:///...)
    DATABASE_URL: str = "sqlite+aiosqlite:///./semvora_ecommerce.db"
    FRONTEND_URL: str = "http://localhost:3002"
    CORS_ORIGINS: List[str] = [
        "http://localhost:3002",
        "http://127.0.0.1:3002",
    ]

    # Business Origin State for GST (CGST+SGST vs IGST)
    SELLER_STATE: str = "Tamil Nadu"
    SELLER_GSTIN: str = "33AABCS1234F1Z5"

    # Razorpay
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    RAZORPAY_WEBHOOK_SECRET: str = ""

    # Cloudinary
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
