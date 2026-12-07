# Adscope

App tiếng Việt để tra cứu và lưu liên kết quảng cáo Facebook và Instagram.

Chạy bằng Node.js 22 trở lên.

```sh
node server.mjs
```

App phục vụ cổng 3000 theo mặc định. Đặt biến môi trường `PORT` nếu cần dùng cổng khác.

- **Khám phá mẫu** có dữ liệu minh họa để thử bộ lọc, sắp xếp và lưu quảng cáo.
- **Dữ liệu Meta** tạo liên kết tìm kiếm trên Thư viện quảng cáo Meta từ bộ lọc hiện tại. Với quảng cáo ở Việt Nam, mở kết quả trên Meta, sao chép liên kết có ID quảng cáo, rồi dùng **Thêm liên kết**.
- Để tìm quảng cáo đã phân phối tại EU ngay trong app, cấp quyền [Meta Ad Library API](https://www.facebook.com/ads/library/api/) và cấu hình `META_AD_LIBRARY_TOKEN` trong môi trường máy chủ trước khi chạy. Biến `META_GRAPH_VERSION` có giá trị mặc định `v27.0`. Chọn một quốc gia EU để dùng API. Máy chủ giữ token và trả dữ liệu quảng cáo chọn lọc cho trình duyệt.
- Bộ sưu tập được lưu bằng localStorage trong từng trình duyệt. Các liên kết nhập thủ công lưu ID và tên thương hiệu do người dùng nhập. Nội dung quảng cáo có thể xem trên Meta.
