# Take Ownership

## Chạy ứng dụng

Từ thư mục gốc, chạy `npm install`, sau đó chạy `npm run dev`.
URL frontend đã dùng để kiểm tra là http://localhost:5173/.

## Kết quả kiểm tra

Đã thử trên trình duyệt: xem sản phẩm, thêm vào giỏ, đặt hàng, nhận mã đơn, kiểm tra tồn kho giảm và xem đơn trong trang quản trị.

- Backend: 17/17 test đạt.
- Frontend: 10/10 test đạt.
- E2E: 3/3 test đạt.

## Phần làm thêm

- **Giữ giỏ hàng sau khi tải lại trang.** Giỏ hàng được lưu bằng `localStorage`, nên các sản phẩm và số lượng đã chọn vẫn còn sau khi nhấn F5.
- **Sắp xếp sản phẩm theo giá.** Có thể sắp xếp theo giá tăng hoặc giảm và kết hợp với bộ lọc.
- **Kiểm tra thông tin liên hệ khi đặt hàng.** Số điện thoại phải có 10 chữ số và bắt đầu bằng `0`. Nếu số điện thoại hoặc email sai định dạng, form báo lỗi và chưa tạo đơn.
- **Tổng quan quản trị.** Hiển thị doanh thu gồm phí vận chuyển của các đơn chưa hủy, tổng số đơn hàng và danh sách sản phẩm còn từ 0 đến 3 chiếc.
- **Hủy đơn và hoàn kho.** Quản trị viên có thể hủy đơn ở trạng thái Mới. Sau khi xác nhận hủy, số lượng đã đặt được cộng lại vào tồn kho.
- **Tra cứu đơn hàng.** Khách có thể nhập số điện thoại đã dùng khi đặt hàng để xem mã đơn và trạng thái.
- **Chi tiết đơn hàng trong Admin.** Bấm mã đơn để xem thông tin nhận hàng, sản phẩm, trạng thái và tổng tiền.