import { test, expect } from "@playwright/test";

test("full purchase flow: add to cart → checkout → confirmation → stock down → admin shows order", async ({
  page,
}) => {
  // 1. Home page loads with products
  await page.goto("/");
  await expect(page.locator('[data-testid^="product-card-"]')).toHaveCount(10, {
    timeout: 10_000,
  });

  // 2. Click a product that is in stock (d05 = Google Pixel 6, stock 8)
  await page.locator('[data-testid="product-card-d05"]').click();
  await expect(page).toHaveURL(/\/products\/d05/);

  // 3. Record stock before purchase
  const stockText = await page.locator('[data-testid="product-stock"]').textContent();
  const stockBefore = parseInt(stockText ?? "0");

  // 4. Add to cart
  await page.locator('[data-testid="add-to-cart-btn"]').click();

  // 5. Cart badge should show 1
  await expect(page.locator('[data-testid="cart-badge"]')).toHaveText("1");

  // 6. Go to checkout
  await page.locator('[data-testid="cart-nav-link"]').click();
  await page.locator('[data-testid="checkout-btn"]').click();
  await expect(page).toHaveURL(/\/checkout/);

  // 7. Fill in checkout form
  await page.locator('[data-testid="checkout-customer_name"]').fill("Nguyen Test E2E");
  await page.locator('[data-testid="checkout-customer_phone"]').fill("0901234567");
  await page.locator('[data-testid="checkout-customer_email"]').fill("test@example.com");
  await page.locator('[data-testid="checkout-customer_address"]').fill("123 E2E Street, HCM");

  // 8. Place order
  await page.locator('[data-testid="place-order-btn"]').click();

  // 9. Confirmation page shows order code
  await expect(page).toHaveURL(/\/confirmation/);
  const orderCode = await page.locator('[data-testid="order-code"]').textContent();
  expect(orderCode).toMatch(/^TO-/);

  // 10. Navigate back to product page and check stock decreased
  await page.goto("/products/d05");
  const stockAfterText = await page.locator('[data-testid="product-stock"]').textContent();
  const stockAfter = parseInt(stockAfterText ?? "0");
  expect(stockAfter).toBe(stockBefore - 1);

  // 11. Admin orders page shows the new order
  await page.goto("/admin/orders");
  await expect(page.locator(`[data-testid="order-code-${orderCode}"]`)).toBeVisible();
});

test("cart badge counts total units not distinct items", async ({ page }) => {
  await page.goto("/products/d09"); // Sạc USB-C, stock 30
  await page.locator('[data-testid="qty-input"]').fill("2");
  await page.locator('[data-testid="add-to-cart-btn"]').click();
  await expect(page.locator('[data-testid="cart-badge"]')).toHaveText("2");
});

test("checkout requires all fields", async ({ page }) => {
  // Add item first
  await page.goto("/products/d05");
  await page.locator('[data-testid="add-to-cart-btn"]').click();
  // Wait for cart badge to confirm item is saved to localStorage before reload
  await expect(page.locator('[data-testid="cart-badge"]')).toHaveText("1");

  // Navigate to checkout via full page load — cart must survive from localStorage
  await page.goto("/checkout");

  // Submit empty form
  await page.locator('[data-testid="place-order-btn"]').click();

  // Should NOT navigate away — errors should appear
  await expect(page).toHaveURL(/\/checkout/);
  await expect(page.locator(".form-error").first()).toBeVisible();
});
