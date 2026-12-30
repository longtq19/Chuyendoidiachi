# Chuyển đổi địa chỉ 3 cấp sang 2 cấp

Trang web một file (`index.html`), chạy hoàn toàn trên trình duyệt. Địa chỉ người dùng nhập không gửi đi đâu.

## Chức năng

- Dán địa chỉ cũ, trang tự tách và điền các ô (hiểu viết tắt, không dấu, không dấu phẩy).
- Chọn tay Tỉnh → Huyện → Xã cũ.
- Phường/xã bị tách: hiện các nơi mới để chọn, ghi rõ nơi chỉ nhận đất mà không nhận dân.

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

## Triển khai

`Dockerfile` phục vụ trang bằng nginx ở cổng 80.
