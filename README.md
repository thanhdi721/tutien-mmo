# Vân Kiếm · Tĩnh Tâm Tu Luyện

Game tu tiên treo máy V8 chạy trong trình duyệt. Mã nguồn HTML, CSS, JavaScript và hình PNG và WebP dùng trong game nằm trong `dist/`. Không cần cài thư viện hay biên dịch.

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
