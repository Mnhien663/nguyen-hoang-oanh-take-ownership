# Requirements — Take Ownership Web Shop

Nguồn gốc: `docs/requirements.md`, `docs/BRAND.md`, `docs/TECH_STACK.md`, `seed/seed-products.json`.

---

## 1. Phạm vi bắt buộc

### 1.1 Store — trang khách hàng

| Trang | Yêu cầu |
|---|---|
| **Home** | Grid sản phẩm: ảnh, tên, giá, badge grade, % pin (số). Tìm kiếm theo tên (không phân biệt hoa/thường). Lọc theo category và grade. Hàng hết hàng hiển thị "Sold out". |
| **Product** | Ảnh, mô tả, giá, grade + ý nghĩa, thanh pin, tồn kho, chọn số lượng, nút "Thêm vào giỏ". |
| **Cart** (header + trang) | Số lượng item trong giỏ luôn hiện ở header. Trang cart: thay đổi số lượng, xóa dòng, xem tạm tính/phí ship/tổng. |
| **Checkout** | Form: họ tên, số điện thoại, email, địa chỉ — tất cả bắt buộc; ô trống thì báo lỗi, không tạo đơn. Sau khi đặt → trang xác nhận hiện mã đơn và tổng tiền. |

### 1.2 Admin — trang quản trị

| Trang | Yêu cầu |
|---|---|
| **Products** | Bảng sản phẩm (grade, pin). Thêm và sửa sản phẩm. Ảnh tùy chọn (dùng ảnh có sẵn trong `seed/images/` hoặc để trống). |
| **Orders** | Bảng đơn hàng mới nhất trên cùng: mã đơn, khách, tổng, trạng thái. |

---

## 2. Quy tắc nghiệp vụ

### 2.1 Dữ liệu sản phẩm

```
Product: id, name, category, grade, battery (int 0–100 | null), price (VND int), stock (int), description, image (path)
```

- **Category**: `laptop`, `dien-thoai`, `may-tinh-bang`, `phu-kien`
- **Grade**: A (Like new), B (Light wear), C (Visible wear), Parts (For parts)
- **Battery**: bắt buộc cho laptop/phone/tablet; null cho phụ kiện

### 2.2 Dữ liệu đơn hàng

```
Order: order_code, customer (name, phone, email, address),
       lines [{product_id, name, quantity, unit_price}],
       shipping_fee, total, status, created_at
```

- **Status**: New → Shipping → Completed | Cancelled
- Đơn mới luôn bắt đầu là `New`

### 2.3 Tiền tệ và phí ship

| Điều kiện | Phí ship |
|---|---|
| Tạm tính ≥ 500.000 ₫ | Miễn phí (0 ₫) |
| Tạm tính < 500.000 ₫ | 30.000 ₫ |

- Tổng = tạm tính + phí ship
- Hiển thị: `190.000 ₫` (dấu `.` phân nghìn, ký hiệu ₫)

### 2.4 Tồn kho

- Không thể mua sản phẩm hết hàng (stock = 0)
- Không thể mua vượt quá stock hiện có
- Đặt hàng thành công → trừ stock tương ứng
- Backend là nguồn thật của giá và stock; frontend không tự tính tổng để lưu

### 2.5 Grade badge colors

| Grade | Màu badge |
|---|---|
| A | Sea Green `#06D6A0` |
| B | Marigold `#FFC145` |
| C | Coral `#F78C6B` |
| Parts | Raspberry `#EF476F` |

---

## 3. Dữ liệu mẫu

- 10 sản phẩm trong `seed/seed-products.json` — giữ nguyên id, name, category, grade, battery, price, stock
- Ảnh trong `seed/images/` — backend serve qua `/images/{filename}`
- Lần đầu chạy không có internet → database tự seed từ file JSON
- `npm run seed` reset về dữ liệu mẫu, xóa mọi đơn hàng

---

## 4. Stack kỹ thuật

| Thành phần | Công nghệ |
|---|---|
| Frontend | React + Vite + TypeScript, Node 22.12+ |
| Backend | FastAPI + Python 3.12 + uv |
| Database | SQLite qua SQLAlchemy Core (không raw SQL) |
| Routing | React Router |
| HTTP client | Axios hoặc fetch |

---

## 5. Brand

- **Font**: Instrument Sans (heading/body), Instrument Serif (accent), JetBrains Mono (số/code)
- **Background**: `#F0F4F5` (page), white (card/panel)
- **Text**: Midnight `#073B4C`
- **Primary**: Sea Green `#06D6A0`; **Secondary**: Marigold `#FFC145`; **Tertiary**: Coral `#F78C6B`
- Panel: bo tròn, không viền
- Tránh: viền một cạnh, gradient thừa

---

## 6. Test yêu cầu

| Loại | Nội dung |
|---|---|
| Vitest (frontend) | Hàm format tiền, tính phí ship |
| pytest (backend) | Quy tắc ship (≥500k free, <500k 30k) và stock (trừ khi đặt, từ chối khi hết) |
| Playwright e2e | Luồng: thêm vào giỏ → checkout → xác nhận → stock giảm → đơn xuất hiện trong admin |

- Tests dùng database riêng, không ảnh hưởng dữ liệu thực
- Playwright chạy trên Chrome đã cài (`channel: 'chrome'`)

---

## 7. Ngoài phạm vi (Extras — làm sau nếu còn thời gian)

- Sắp xếp theo giá/pin
- Giỏ hàng tồn sau refresh
- Validate số điện thoại (10 số, bắt đầu `0`) và email
- Xóa sản phẩm (có xác nhận)
- Thay đổi trạng thái đơn (Cancelled → hoàn stock)
- Tra cứu đơn theo số điện thoại
- Trang tổng quan admin (doanh thu, số đơn, hàng sắp hết)
