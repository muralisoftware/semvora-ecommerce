from app.core.config import settings


def calculate_item_gst(
    taxable_value: float,
    gst_rate: float,
    shipping_state: str,
) -> dict:
    """
    Calculate GST dynamically using product's HSN GST rate and place of supply.
    Intra-state (Tamil Nadu -> Tamil Nadu): splits into CGST + SGST.
    Inter-state: applies full IGST.
    """
    is_intra_state = (
        shipping_state.strip().lower() == settings.SELLER_STATE.strip().lower()
    )
    total_tax = round(taxable_value * (float(gst_rate) / 100.0), 2)

    if is_intra_state:
        cgst = round(total_tax / 2.0, 2)
        sgst = round(total_tax - cgst, 2)
        igst = 0.0
    else:
        cgst = 0.0
        sgst = 0.0
        igst = total_tax

    return {
        "taxable_value": round(taxable_value, 2),
        "gst_rate": float(gst_rate),
        "total_tax": total_tax,
        "cgst": cgst,
        "sgst": sgst,
        "igst": igst,
        "is_intra_state": is_intra_state,
    }
