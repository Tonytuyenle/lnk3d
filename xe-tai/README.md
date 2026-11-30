# Thiết kế dán xe tải – LOCK&KING

Thiết kế decal quảng cáo cho xe tải phân phối LOCK&KING: **xe tải 3D xoay được**, **bản dán phẳng từng tấm** và **file PDF in đúng kích thước thật**.

- Chạy bằng trình duyệt (Chrome, Edge…), không cần cài đặt, không cần Internet.
- Muốn đem sang máy khác thì chép **cả thư mục `ThietKeXeTai`**.

## 1. Cách mở

Nhấp đúp **`index.html`**.

| Vùng | Dùng để |
|---|---|
| Bảng bên trái | Sửa **tên NPP**, **hotline**, khẩu hiệu, câu phụ, dòng nhóm sản phẩm, chọn **màu** (xanh bạc hà / sage / xanh thương hiệu) |
| Xe 3D | Kéo để xoay (điện thoại: vuốt, chụm 2 ngón để phóng to). Nút trên cùng nhảy tới 6 góc nhìn |
| Bản dán phẳng | Xem trước từng tấm, ghi kích thước thật và số lượng |
| **Xuất bản in PDF** | Mở bản in, hộp In tự hiện → chọn **Lưu dưới dạng PDF**, Lề = **Không** → Lưu |

Nội dung sửa được tự nhớ trong trình duyệt. Mỗi NPP chỉ cần đổi tên + hotline rồi xuất PDF.

## 2. Các tấm dán (xe tải nhỏ thùng kín nhôm: thùng dài 3 m × rộng 1,65 m × cao 1,78 m)

| Tấm | Kích thước (R × C) | Số lượng | Nội dung |
|---|---|---|---|
| Hông trái – tấm trên | 290 × 86 cm | 1 | Logo, khẩu hiệu "Lựa chọn hoàn hảo" phía đầu xe, cụm sản phẩm trên bục phía đuôi xe |
| Hông trái – tấm dưới | 290 × 80 cm | 1 | Tên NPP + hotline phía đầu xe, dàn sản phẩm trên bệ trắng |
| Hông phải – tấm trên / dưới | 290 × 86 / 290 × 80 cm | 1 + 1 | Giống hông trái nhưng lật bố cục để chữ luôn ở phía đầu xe |
| Cửa sau (2 cánh) | 160 × 170 cm | 1 | Dán liền một tấm rồi rọc theo khe giữa 2 cánh |
| Tem cửa cabin | 62 × 26 cm | 2 | Logo + tên NPP |

## 3. Lưu ý trước khi in thật

- **Đo lại xe thật**: kích thước trên là xe mẫu. Sửa trong `js/artwork.js` (biến `TAM`) nếu xe khác cỡ, rồi kiểm tra lại bố cục.
- **Tràn lề**: xưởng in cần cộng thêm 3–5 cm mỗi cạnh.
- **Ảnh sản phẩm**: ảnh trong thiết kế lấy từ ảnh web (~520 px) – đủ để duyệt mẫu, **chưa đủ nét để in khổ 3 m**. Khi in thật cần thay bằng ảnh gốc độ phân giải cao của LOCK&KING. Chữ và mảng màu là vector nên in to không vỡ.
- **Hotline**: để trống thì trên xe hiện dấu chấm – nhớ điền trước khi in.

## 4. File trong thư mục `xuat/`

- `Ban_in_dan_xe_NPP_Phu_Gia.pdf` – 7 trang: bìa (bảng kích thước + lưu ý) và 6 tấm dán, mỗi trang đúng kích thước thật.
- `anh-3D/` (trên GitHub nằm ở `xe-tai/anh-3D/`) – 7 ảnh phối cảnh xe (2000 × 1250 px): góc trước – hông trái, hông trái, hông phải, góc sau – hông phải, phía sau, góc trước – hông phải, đầu xe.

Xe mẫu là xe tải nhẹ cabin lật đời mới: kính lái nghiêng, đèn pha LED, ca-lăng crôm, gương xe tải, cánh gió mui nối lên nóc thùng, thùng nhôm có đèn hông, thanh chắn hông inox, bình dầu, vè và cụm đèn hậu.

**Xem trên web / điện thoại:** https://tonytuyenle.github.io/lnk3d/xe-tai/

## 5. Cấu trúc mã nguồn

```
ThietKeXeTai/
├── index.html        Trang làm việc
├── css/style.css     Giao diện trang
└── js/
    ├── du-lieu.js    Ảnh sản phẩm (đã tách nền) + logo
    ├── artwork.js    Thiết kế các tấm dán (đơn vị cm, dùng chung cho 3D và bản in) + tạo bản in
    ├── truck3d.js    Xe tải 3D bằng CSS 3D
    └── app.js        Ô nhập, xem trước, nút xuất bản in
```

Mọi kích thước trong `artwork.js` viết dạng `calc(var(--u) * n)` với n là cm: trên xe 3D `--u` là số px cho 1 cm, trong bản in `--u = 1cm` nên in ra đúng kích thước thật.
