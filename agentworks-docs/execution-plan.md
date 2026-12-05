# Execution Plan — Take Ownership Web Shop

## Tóm tắt

**Dự án**: Greenfield — xây mới hoàn toàn  
**Mode**: Lean — một unit of work duy nhất  
**Addons**: Tắt (Security Essentials: OFF, Property Testing: OFF)  
**Ưu tiên**: Luồng mua hàng chạy được end-to-end trước, Extras để sau  

---

## Phân tích rủi ro

| Tiêu chí | Đánh giá |
|---|---|
| Mức rủi ro | Thấp — greenfield, stack cố định, yêu cầu rõ |
| Rollback | Dễ — chưa có dữ liệu production |
| Testing | Vừa — 3 lớp test (Vitest, pytest, Playwright) |

---

## Sơ đồ thực thi

```
DEFINE PHASE
  [x] Workspace Scan          DONE
  [x] Requirements Analysis   DONE
  [x] Delivery Planning       DONE (file này)
  [-] Codebase Analysis       SKIP — greenfield
  [-] User Stories            SKIP — lean mode, yêu cầu rõ
  [-] Solution Design         SKIP — lean mode
  [-] Work Breakdown          SKIP — một unit duy nhất

DELIVER PHASE
  [-] Functional Design       SKIP — lean mode
  [-] NFR Check               SKIP — stack cố định
  [-] NFR Design              SKIP — lean mode
  [-] Infrastructure Design   SKIP — local only
  [ ] Implementation          EXECUTE (Plan + Generate)
  [ ] Build and Verify        EXECUTE

OPERATE PHASE
  [-] Operate                 PLACEHOLDER
```

---

## Các giai đoạn sẽ thực thi

### Implementation (Part 1 — Lập kế hoạch chi tiết, Part 2 — Viết code)

**Thứ tự triển khai theo dependency:**

#### Bước 1 — Nền tảng dự án
- [ ] 1.1 `package.json` gốc: scripts `dev`, `seed`, `test`; workspace `frontend/`
- [ ] 1.2 `pyproject.toml` + `uv.lock`: FastAPI, SQLAlchemy, pytest, uvicorn
- [ ] 1.3 Vite + React + TypeScript trong `frontend/`

#### Bước 2 — Backend: Database và models
- [ ] 2.1 `backend/app/db.py`: tạo engine SQLite, auto-seed từ `seed/seed-products.json` nếu DB trống
- [ ] 2.2 `backend/app/models.py`: bảng `products`, `orders`, `order_lines` qua SQLAlchemy Core
- [ ] 2.3 `backend/seed.py`: reset DB, nạp lại 10 sản phẩm mẫu, xóa đơn hàng

#### Bước 3 — Backend: Rules và routes
- [ ] 3.1 `backend/app/rules/shipping.py`: tính phí ship (≥500k → 0, <500k → 30k)
- [ ] 3.2 `backend/app/rules/stock.py`: kiểm tra stock trước khi đặt hàng
- [ ] 3.3 `backend/app/routes/products.py`: GET /products, GET /products/{id}, POST /products, PUT /products/{id}
- [ ] 3.4 `backend/app/routes/orders.py`: POST /orders (đặt hàng + trừ stock), GET /orders
- [ ] 3.5 `backend/app/main.py`: mount routes, serve ảnh từ `seed/images/`, CORS cho localhost
- [ ] 3.6 `backend/app/routes/images.py` (hoặc static mount): serve `seed/images/`

#### Bước 4 — Frontend: API client và shared components
- [ ] 4.1 `frontend/src/api.ts`: hàm gọi backend (products, orders)
- [ ] 4.2 `frontend/src/components/MoneyFormat.tsx`: format VND (`190.000 ₫`)
- [ ] 4.3 `frontend/src/components/GradeBadge.tsx`: badge màu theo grade
- [ ] 4.4 `frontend/src/components/BatteryBar.tsx`: thanh pin + số %
- [ ] 4.5 `frontend/src/components/Header.tsx`: logo + số lượng giỏ hàng (tổng units)
- [ ] 4.6 `frontend/src/context/CartContext.tsx`: state giỏ hàng (React Context)
- [ ] 4.7 `frontend/src/index.css`: brand colors, fonts (Instrument Sans, Instrument Serif, JetBrains Mono)

#### Bước 5 — Frontend: Store pages
- [ ] 5.1 `frontend/src/pages/Home.tsx`: grid sản phẩm, search, filter category/grade, badge "Sold out"
- [ ] 5.2 `frontend/src/pages/Product.tsx`: chi tiết sản phẩm, qty picker, thêm vào giỏ
- [ ] 5.3 `frontend/src/pages/Cart.tsx`: danh sách giỏ, thay đổi qty, xóa, tạm tính/ship/tổng
- [ ] 5.4 `frontend/src/pages/Checkout.tsx`: form 4 trường, validate required, gửi đơn
- [ ] 5.5 `frontend/src/pages/Confirmation.tsx`: mã đơn, tổng tiền

#### Bước 6 — Frontend: Admin pages
- [ ] 6.1 `frontend/src/pages/AdminProducts.tsx`: bảng sản phẩm, nút Add/Edit, form modal
- [ ] 6.2 `frontend/src/pages/AdminOrders.tsx`: bảng đơn hàng, mới nhất trên cùng
- [ ] 6.3 `frontend/src/App.tsx`: routing (React Router), layout chung

#### Bước 7 — Tests
- [ ] 7.1 `frontend/tests/money.test.ts` (Vitest): format tiền VND
- [ ] 7.2 `frontend/tests/shipping.test.ts` (Vitest): tính phí ship
- [ ] 7.3 `backend/tests/test_shipping.py` (pytest): quy tắc ship ≥500k / <500k
- [ ] 7.4 `backend/tests/test_stock.py` (pytest): trừ stock khi đặt, từ chối khi hết/vượt mức
- [ ] 7.5 `e2e/order.spec.ts` (Playwright): luồng mua hàng end-to-end

---

## Tiêu chí kiểm tra (Acceptance Criteria)

### AC-1: Hiển thị sản phẩm
- Home page hiện đủ 10 sản phẩm mẫu với ảnh, giá, grade badge, % pin
- Search theo tên không phân biệt hoa/thường cho kết quả đúng
- Filter theo category và grade cho kết quả đúng
- Sản phẩm hết hàng (stock=0) hiển thị badge "Sold out", không thể thêm vào giỏ

### AC-2: Giỏ hàng
- Badge giỏ hàng ở header đếm **tổng số lượng** (không phải số loại sản phẩm)
- Thêm 2 chiếc cùng loại → header hiện **2**, không phải 1
- Thay đổi số lượng trong giỏ cập nhật badge ngay lập tức
- Phí ship: tạm tính ≥ 500.000 ₫ → miễn phí; < 500.000 ₫ → 30.000 ₫
- Tổng = tạm tính + phí ship, hiển thị đúng định dạng VND

### AC-3: Luồng mua hàng
- Khách có thể: chọn sản phẩm → thêm vào giỏ → checkout → nhận mã đơn
- Form checkout: thiếu bất kỳ trường nào → báo lỗi, không tạo đơn
- Sau khi đặt hàng thành công: stock sản phẩm giảm đúng số lượng đã mua
- Đơn hàng mới xuất hiện ngay trong trang Admin → Orders
- Không thể mua vượt quá stock hoặc mua sản phẩm đã hết hàng

### AC-4: Admin
- Admin có thể thêm sản phẩm mới (không cần ảnh cũng được)
- Admin sửa sản phẩm → trang store hiển thị thay đổi ngay (không cần restart)
- Bảng Orders hiển thị mới nhất trên cùng

### AC-5: Bền dữ liệu
- Đơn hàng và tồn kho vẫn đúng sau khi tắt rồi mở lại app (restart)
- Database mới tự nạp đúng 10 sản phẩm và có 0 đơn hàng
- `npm run seed` reset về 10 sản phẩm mẫu, xóa mọi đơn hàng

### AC-6: Các lệnh npm
- `npm install` chạy từ thư mục gốc: cài frontend (Node) và backend (uv sync)
- `npm run dev` chạy từ thư mục gốc: khởi động cả backend lẫn frontend
- `npm run seed` chạy từ thư mục gốc: reset DB
- `npm test` chạy từ thư mục gốc: chạy Vitest + pytest + Playwright, **tự khởi động app** cho Playwright
- Mọi test dùng DB riêng, không ảnh hưởng dữ liệu thực

### AC-7: Chất lượng
- Luồng mua hàng không có lỗi trong console của Chrome
- Giao diện theo đúng brand: font Instrument Sans, màu Sea Green/Marigold/Coral, panel bo tròn

---

## Cấu trúc file sẽ tạo

```
package.json
pyproject.toml
uv.lock
backend/
  app/
    main.py
    db.py
    models.py
    rules/
      shipping.py
      stock.py
    routes/
      products.py
      orders.py
  seed.py
  tests/
    conftest.py
    test_shipping.py
    test_stock.py
frontend/
  package.json
  vite.config.ts
  tsconfig.json
  index.html
  src/
    main.tsx
    App.tsx
    index.css
    api.ts
    context/
      CartContext.tsx
    components/
      Header.tsx
      GradeBadge.tsx
      BatteryBar.tsx
      MoneyFormat.tsx
    pages/
      Home.tsx
      Product.tsx
      Cart.tsx
      Checkout.tsx
      Confirmation.tsx
      AdminProducts.tsx
      AdminOrders.tsx
  tests/
    money.test.ts
    shipping.test.ts
e2e/
  order.spec.ts
  playwright.config.ts
```

---

## Ghi chú kỹ thuật

| Vấn đề | Quyết định |
|---|---|
| Auto-seed | `db.py` kiểm tra bảng products rỗng → tự seed khi khởi động |
| Ảnh sản phẩm | Backend serve static từ `seed/images/` tại route `/images/` |
| CORS | FastAPI cho phép `http://localhost:5173` |
| Cart state | React Context + localStorage (đủ cho local app) |
| Playwright | `webServer` config tự start app; dùng DB test riêng qua env var |
| Tiền | Integer VND trong DB; format chỉ ở frontend |
| npm scripts | `concurrently` chạy backend + frontend song song trong `dev` |

---

## File cần xem để duyệt

**Trước khi triển khai, bạn cần đọc:**
- `agentworks-docs/execution-plan.md` (file này)

**Quyết định cần chốt:**
1. Kế hoạch triển khai theo thứ tự 7 bước có ổn không?
2. 7 tiêu chí AC có đủ không, hay cần bổ sung?
3. Có thay đổi gì về cấu trúc file hoặc quyết định kỹ thuật không?

Trả lời **APPROVE** để bắt đầu triển khai, hoặc nêu điều chỉnh cụ thể.
