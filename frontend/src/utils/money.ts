/**
 * Format an integer VND amount as "190.000 ₫".
 * Uses period as thousands separator per Vietnamese convention.
 */
export function formatVND(amount: number): string {
  return amount.toLocaleString("vi-VN") + " ₫";
}

export const FREE_SHIPPING_THRESHOLD = 500_000;
export const SHIPPING_FEE = 30_000;

export function calcShipping(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

export function calcTotal(subtotal: number): {
  shipping: number;
  total: number;
} {
  const shipping = calcShipping(subtotal);
  return { shipping, total: subtotal + shipping };
}
