import hmac
import hashlib
import uuid
import razorpay
from app.core.config import settings


def get_razorpay_client():
    if settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET:
        return razorpay.Client(
            auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
        )
    return None


def create_razorpay_order(amount_paise: int, receipt: str) -> dict:
    client = get_razorpay_client()
    if client:
        return client.order.create(
            {
                "amount": amount_paise,
                "currency": "INR",
                "receipt": receipt,
                "payment_capture": 1,
            }
        )
    # Sandbox / offline dev simulation when API keys are not yet configured
    return {
        "id": f"order_sim_{uuid.uuid4().hex[:12]}",
        "entity": "order",
        "amount": amount_paise,
        "currency": "INR",
        "receipt": receipt,
        "status": "created",
        "simulated": True,
    }


def verify_razorpay_signature(
    razorpay_order_id: str,
    razorpay_payment_id: str,
    razorpay_signature: str,
) -> bool:
    if razorpay_order_id.startswith("order_sim_"):
        return True
    if not settings.RAZORPAY_KEY_SECRET:
        return False
    msg = f"{razorpay_order_id}|{razorpay_payment_id}".encode("utf-8")
    expected = hmac.new(
        settings.RAZORPAY_KEY_SECRET.encode("utf-8"),
        msg,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, razorpay_signature)


def verify_webhook_signature(body: bytes, signature: str) -> bool:
    if not settings.RAZORPAY_WEBHOOK_SECRET:
        return True
    expected = hmac.new(
        settings.RAZORPAY_WEBHOOK_SECRET.encode("utf-8"),
        body,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
