# Đổi địa chỉ 3 cấp và 2 cấp

Trang web đổi qua lại giữa địa chỉ cũ (tỉnh, huyện, xã, trước 01/07/2025) và địa chỉ mới (tỉnh, phường/xã). Không dùng dịch vụ trả phí, không cần khóa API, không gửi địa chỉ người dùng đi đâu.

- `index.html`: giao diện, bảng theo nghị quyết và phần đổi địa chỉ. Mở riêng file này vẫn dùng được khi không có mạng, nhưng không có bản đồ.
- `geo.json.gz`: ranh giới, tên đường và số nhà của các khu vực có nhiều khả năng.
- `server.js`: phục vụ hai file trên ở cổng 80, không cần thư viện ngoài.

## Cách đổi

1. Bảng theo nghị quyết cho biết các kết quả hợp lệ. Nếu chỉ có một thì dùng luôn.
2. Nếu có nhiều kết quả, trang tìm tên đường (kể cả ngõ, hẻm) trong dữ liệu bản đồ:
   - Đường chỉ nằm ở một nơi: chọn luôn.
   - Đường qua nhiều nơi: xét các số nhà gần đó.
   - Đường là ranh giới: xét bên số chẵn, số lẻ.
3. Không đủ chắc thì hiện bản đồ để người dùng bấm chọn.

## Dữ liệu

Kiểm tra lần cuối: 30/12/2026.

| Nội dung | Nguồn | Giấy phép |
| --- | --- | --- |
| Bảng đổi cũ, mới | [vietnamadminunits](https://github.com/tranngocminhhieu/vietnamadminunits) | MIT |
| Ranh giới mới | [OCHA/HDX cod-ab-vnm](https://data.humdata.org/dataset/cod-ab-vnm) | CC BY-IGO |
| Ranh giới cũ | [Kontur 28/06/2023](https://data.humdata.org/dataset/kontur-boundaries-viet-nam), OpenStreetMap | ODbL |
| Đường, số nhà | [OpenStreetMap qua Geofabrik](https://download.geofabrik.de/asia/vietnam.html) | ODbL |

`geo.json.gz` là cơ sở dữ liệu dẫn xuất từ OpenStreetMap, © những người đóng góp OpenStreetMap, phát hành theo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

Bảng đổi đã đối chiếu từng khoản với 34 nghị quyết 1654 đến 1687/NQ-UBTVQH15 (bản Công báo). Đã sửa 3 chỗ:

- Xã Hải Lạng (Tiên Yên) không vào xã Hải Hòa (NQ 1679).
- Thị trấn Thủ Thừa chỉ vào xã Thủ Thừa (NQ 1682).
- Bổ sung một phần đất xã Văn Khê (Mê Linh) vào xã Ô Diên (NQ 1656).

Đã cập nhật năm 2026:

- NQ 237/NQ-UBTVQH16: 10 xã Đồng Nai lên phường, từ 30/4/2026.
- NQ 388/NQ-UBTVQH16: 12 xã Bắc Ninh lên phường, từ 20/9/2026.
- Đồng Nai, Quảng Ninh, Bắc Ninh là thành phố trực thuộc Trung ương.

## Giới hạn

- Ranh giới cũ chỉ có cho khoảng 3.850 trong 10.040 phường/xã, chủ yếu ở TP.HCM, Hà Nội và miền Nam. Nơi thiếu, chiều 2 cấp sang 3 cấp phải tự chọn.
- Ranh giới có thể lệch vài mét so với thực tế.
- Đây là công cụ tham khảo, không thay thế văn bản chính thức.
