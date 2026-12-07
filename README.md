# Adscope

App tiếng Việt để tra cứu quảng cáo Facebook và Instagram, lưu liên kết và ghi chú nghiên cứu.

Chạy bằng Node.js 22 trở lên.

```sh
node server.mjs
```

App phục vụ cổng 3000 theo mặc định. Đặt biến môi trường `PORT` nếu cần dùng cổng khác.

## Tra cứu và lưu quảng cáo

1. Trong **Thư viện Meta**, nhập từ khóa hoặc tên thương hiệu. Thị trường mặc định là Việt Nam.
2. Bấm **Mở trên Meta**, rồi sao chép liên kết hoặc ID thư viện từ thẻ quảng cáo.
3. Chọn **Thêm liên kết** trong Adscope. Điền tiêu đề, thương hiệu, nhãn phân cách bằng dấu phẩy và ghi chú nếu cần. Nhập lại cùng ID sẽ cập nhật mục đã có.
4. Trong **Đã lưu**, bạn có thể tìm theo thương hiệu, tiêu đề, ID, nhãn hoặc ghi chú. Mở **Chi tiết → Chỉnh sửa** để cập nhật hoặc **Mở Meta** để xem quảng cáo gốc.

Bộ sưu tập dùng localStorage của trình duyệt. **Xuất CSV** tải toàn bộ bộ sưu tập về máy. **Khám phá mẫu** có dữ liệu minh họa để thử các bộ lọc.

## Meta Ad Library API

Để tìm quảng cáo đã phân phối tại EU ngay trong app, cấp quyền [Meta Ad Library API](https://www.facebook.com/ads/library/api/) và cấu hình `META_AD_LIBRARY_TOKEN` trong môi trường máy chủ trước khi chạy. Biến `META_GRAPH_VERSION` có giá trị mặc định `v27.0`. Chọn một quốc gia EU để dùng API. Máy chủ giữ token và trả dữ liệu quảng cáo chọn lọc cho trình duyệt. Khi chưa cấu hình token hoặc khi tra cứu tại Việt Nam, kết quả mở trực tiếp trong Thư viện Meta.
