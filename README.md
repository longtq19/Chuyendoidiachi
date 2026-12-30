# Đổi địa chỉ 3 cấp và 2 cấp

Trang web đổi qua lại giữa địa chỉ cũ (tỉnh, huyện, xã, trước 01/07/2025) và địa chỉ mới (tỉnh, phường/xã).

- `index.html`: toàn bộ giao diện, dữ liệu và phần đổi địa chỉ. Mở riêng file này vẫn dùng được khi không có mạng (không có Google Maps).
- `server.js`: phục vụ trang ở cổng 80 và gọi Google Geocoding API, để khóa API không lộ ra trình duyệt. Không cần thư viện ngoài.

## Cách đổi

1. Bảng theo nghị quyết cho biết các kết quả hợp lệ. Nếu chỉ có một thì dùng luôn, không gọi Google.
2. Nếu có nhiều kết quả, hoặc chưa nhận ra phường/xã, trang nhờ Google Maps định vị số nhà để chọn.
3. Từ 2/2026 Google bỏ cấp quận/huyện, nên chiều 2 cấp sang 3 cấp có thể chỉ là ước lượng theo khoảng cách. Trang luôn ghi rõ và cho đổi lại.

## Biến môi trường

| Tên | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `GOOGLE_MAPS_API_KEY` | Không | Khóa có bật Geocoding API. Không có thì trang chỉ dùng bảng nghị quyết. |
| `GOOGLE_DAILY_LIMIT` | Không | Số lượt gọi Google tối đa mỗi ngày (UTC), mặc định 300. Đếm lại từ đầu khi khởi động lại. |
| `GOOGLE_PER_MINUTE` | Không | Số lượt tối đa mỗi phút cho mỗi IP, mặc định 40. |

Không đưa khóa vào repo. Nên giới hạn khóa theo IP máy chủ và chỉ cho Geocoding API.

## Dữ liệu

Kiểm tra lần cuối: 30/12/2026.

- Bảng gốc: [vietnamadminunits](https://github.com/tranngocminhhieu/vietnamadminunits) (MIT).
- Đã đối chiếu từng khoản với 34 nghị quyết 1654 đến 1687/NQ-UBTVQH15 (bản Công báo). Đã sửa 3 chỗ:
  - Xã Hải Lạng (Tiên Yên) không vào xã Hải Hòa (NQ 1679).
  - Thị trấn Thủ Thừa chỉ vào xã Thủ Thừa (NQ 1682).
  - Bổ sung một phần đất xã Văn Khê (Mê Linh) vào xã Ô Diên (NQ 1656).
- Đã cập nhật năm 2026:
  - NQ 237/NQ-UBTVQH16: 10 xã Đồng Nai lên phường, từ 30/4/2026.
  - NQ 388/NQ-UBTVQH16: 12 xã Bắc Ninh lên phường, từ 20/9/2026.
  - Đồng Nai, Quảng Ninh, Bắc Ninh là thành phố trực thuộc Trung ương.

Đây là công cụ tham khảo, không thay thế văn bản chính thức.
