"""Shipping fee rule.

Free shipping when subtotal >= 500_000 VND, otherwise 30_000 VND.
"""

FREE_SHIPPING_THRESHOLD = 500_000
SHIPPING_FEE = 30_000


def calculate_shipping(subtotal: int) -> int:
    """Return the shipping fee for the given subtotal (VND integers)."""
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        return 0
    return SHIPPING_FEE


def calculate_total(subtotal: int) -> tuple[int, int]:
    """Return (shipping_fee, total) for the given subtotal."""
    fee = calculate_shipping(subtotal)
    return fee, subtotal + fee
