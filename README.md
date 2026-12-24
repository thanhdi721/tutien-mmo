# Vân Kiếm · Tĩnh Tâm Tu Luyện

Game tu tiên treo máy V9 chạy trong trình duyệt. Mã nguồn HTML, CSS, JavaScript và hình PNG và WebP dùng trong game nằm trong `dist/`. Không cần cài thư viện hay biên dịch.

## Chạy trên máy

Từ thư mục dự án, chạy `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` và mở http://127.0.0.1:8080/. Trên Windows có thể thay `python3` bằng `py`.

Khi triển khai lên máy chủ tĩnh, chọn thư mục gốc là `dist/`. Tiến độ lưu trong trình duyệt theo địa chỉ web. Đấu trường dùng đối thủ mô phỏng, chưa có máy chủ nhiều người chơi.

## Mã nguồn

- `index.html`, `hud.css`, `idle.js`, `motion.js` — màn hình tu luyện và hoạt động.
- `character.js`, `character.css` — nhân vật, chỉ số và vật phẩm.
- `battle.js`, `fight.js`, `battle.css`, `tower.js` — giao chiến và phó bản.
- `spirit.js` — hiệu ứng kỹ năng, linh thú và va chạm của bốn phái.
- `spirit0.webp` đến `spirit3.webp` — 12 tư thế mỗi linh thú. Chọn phái → Xem tuyệt kỹ để xem trước.
- `frames5.js`, `paths.js`, `v5.css` — hoạt ảnh, môn phái và giao diện chiến đấu.

## Cửu Thiên · V9

- Chọn **Tiếp tục** để tải nhân vật khách V8, hoặc tạo hồ sơ mới với đạo hiệu và PIN 4–8 chữ số. Sử dụng localhost hoặc HTTPS để hỗ trợ Web Crypto. PIN chỉ khóa giao diện trên máy. Người có quyền truy cập bộ nhớ trình duyệt có thể đọc và thay đổi dữ liệu. Không dùng lại PIN quan trọng.
- Dữ liệu gắn với từng origin và trình duyệt. Xóa dữ liệu trang sẽ xóa nhân vật. Bảng hạng so sánh các hồ sơ cùng trình duyệt với đối thủ máy tùy chọn.
- `gate.js` quản lý hồ sơ và chọn phái. `dao.js` tính điểm và chỉ số bổ sung. `cultivation.js` cùng `cultivation.css` quản lý Tiên Các, kỹ năng, luyện đan, ngoại trang và xếp hạng.
- Mỗi nhân vật nhận một lần 600 linh thạch, 12 tinh thạch và 6 ngọc khi vào V9. Tại Tiên Các, trang bị một món mỗi loại thần binh, pháp bảo và pháp khí. Mỗi món có 20 cấp cường hóa, 5 sao tinh luyện và 3 ô ngọc. Cấp kỹ năng lưu riêng theo phái.
