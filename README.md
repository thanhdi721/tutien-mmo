# Vân Kiếm V10

Game tu tiên trên trình duyệt. Chạy từ thư mục gốc với Node.js 24, không cần cài thư viện ngoài.

```sh
npm test
npm start
```

Mở http://127.0.0.1:4173/ và chọn Đăng ký tài khoản. Dùng hai tab độc lập với hai đạo hiệu để thử Đấu trường. Một người tạo phòng PK, người còn lại mở danh sách rồi bấm So tài. Phòng chờ hết hạn sau 120 giây. Giữ trang mở để đồng bộ trận. Máy chủ xử lý các lệnh kỹ năng và tự đánh, quyết định kết quả và xếp hạng theo lực chiến, tầng và số trận thắng. Chơi khách dùng dữ liệu V9 trên máy riêng, không đưa vào bảng online.

## Triển khai

- server/node.js chạy HTTP và SQLite, tự áp dụng các tệp drizzle/*.sql theo thứ tự. Sao lưu .data/game.sqlite bằng công cụ backup SQLite. Giữ thư mục .data trên ổ đĩa bền vững. Dùng PORT để đổi cổng và npm start -- --host 0.0.0.0 để nghe trên mọi giao diện trong mạng thử nghiệm.
- Khi mở ra Internet, đặt sau reverse proxy HTTPS, giới hạn lưu lượng, ghi đè CF-Connecting-IP bằng IP đã xác minh, chặn truy cập trực tiếp cổng Node. Phiên theo tab hết hạn sau 7 ngày. Chưa có khôi phục mật khẩu, kiểm thử tải lớn hay dọn lịch sử trận tự động.
- npm run build tạo lại dist/client và dist/server/index.js từ public và server. Với Workers, gắn D1 tên DB, áp dụng SQL theo thứ tự một lần, gắn tài nguyên tĩnh ASSETS và chuyển /api/* cho Worker. Không dùng hosting chỉ hỗ trợ tệp tĩnh cho bản online.
- build.mjs lấy các đoạn quy tắc từ mã client để máy chủ dùng chung công thức. Sau khi sửa public, chạy lại kiểm thử và khởi động lại máy chủ. tests/api.test.js dùng cơ sở dữ liệu trong bộ nhớ.
