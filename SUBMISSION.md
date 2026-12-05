# Take Ownership

## Chạy ứng dụng
Từ thư mục gốc, chạy npm install rồi npm run dev.
URL frontend đã dùng để kiểm tra: http://localhost:5173/

## Kết quả kiểm tra
Đã thử trên trình duyệt: xem sản phẩm, thêm vào giỏ, đặt hàng, nhận mã đơn, kiểm tra tồn kho giảm và xem đơn trong trang quản trị.
Giỏ hàng giữ nguyên số lượng sau khi tải lại trang
Backend: 17/17 test đạt. Frontend: 10/10 test đạt. E2E 3/3 test đạt.

## Phần làm thêm
Giỏ hàng được lưu bằng localStorage. Sau khi tải lại trang, các sản phẩm và số lượng đã chọn vẫn được giữ nguyên.
Sắp xếp sản phẩm theo giá tăng hoặc giảm, kết hợp được với bộ lọc
