"""Stock validation rules."""


class StockError(Exception):
    pass


def validate_stock(available: int, requested: int, product_name: str = "") -> None:
    """Raise StockError when the requested quantity cannot be fulfilled."""
    label = f" for '{product_name}'" if product_name else ""
    if available == 0:
        raise StockError(f"Product{label} is out of stock.")
    if requested > available:
        raise StockError(
            f"Only {available} unit(s) available{label}, but {requested} requested."
        )
    if requested < 1:
        raise StockError("Quantity must be at least 1.")
