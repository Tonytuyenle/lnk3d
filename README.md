# Phần mềm thiết kế LOCK&KING

Một phần mềm, **3 chế độ** – chọn bằng nút trên thanh trên cùng:

| Chế độ | Làm được gì | Link mở thẳng |
|---|---|---|
| **Kệ trưng bày** | Kệ đảo 3D 4 mặt: chọn sản phẩm từng tầng, đổi màu, sửa banner, xuất PDF / file xem 3D | https://tonytuyenle.github.io/lnk3d/ |
| **Xe tải quảng cáo** | Xe tải nhẹ 3D dán decal: sửa tên NPP, hotline, khẩu hiệu, màu; xem trước từng tấm; **xuất bản in PDF đúng kích thước thật** | https://tonytuyenle.github.io/lnk3d/#xe |
| **Văn phòng** | 2 phòng: **Phòng tiếp khách** và **Showroom trưng bày**. **3D từ ảnh**: dựng 3D trực tiếp từ ảnh gốc (ở **Góc ảnh gốc** khớp từng điểm ảnh với ảnh thật), kéo để xoay, chụm/cuộn để lại gần. Showroom: bật/tắt **bàn đảo** và **cây xanh cạnh cột**, chọn **sản phẩm LOCK&KING cho từng ô kệ** (tự chia đều, tự vừa chiều cao). Kèm **Ảnh gốc** và **Mô hình** (chỉ phòng tiếp khách: thử đổi màu tường, gỗ, sofa) | https://tonytuyenle.github.io/lnk3d/#vp |

Phần mềm nhớ chế độ dùng lần trước. Ảnh phối cảnh có sẵn: `xe-tai/anh-3D/` (7 góc xe) và `van-phong/anh-3D/` (6 góc phòng).

- Chạy bằng trình duyệt (Chrome, Edge, Cốc Cốc…), **không cần cài đặt**, **không cần Internet**.
- Dữ liệu chỉ nằm trên máy của bạn, không gửi đi đâu.

---

## 1. Cách mở

**Link công khai (GitHub Pages, mở được trên mọi điện thoại/máy tính):** https://tonytuyenle.github.io/lnk3d/
- Mỗi người lưu dữ liệu riêng trong trình duyệt của mình (giống bản trên máy). Chuyển cho nhau bằng **Sao lưu** → **Nhập dữ liệu**.
- Mỗi lần đẩy code mới lên nhánh `main` của kho GitHub, link này tự cập nhật sau khoảng 1 phút.

**Trên claude.ai (dùng chung cả nhóm):** https://claude.ai/artifact/XhaGb5uKqEvpeLZmmtGZqN
- Mẫu kệ và sản phẩm thêm mới lưu chung: ai lưu thì người khác mở link là thấy.
- Người được chia sẻ ở mức *Chỉ xem* thì xem được nhưng không lưu thay đổi.

**Trên máy (không cần Internet):** nhấp đúp vào file **`index.html`**. Dữ liệu bản trên máy và bản web tách riêng; chuyển qua lại bằng **Sao lưu** → **Nhập dữ liệu**.

> Muốn đem sang máy khác thì chép **cả thư mục `PhanMemThietKe`**, không chép riêng file `index.html`.
> Các mẫu kệ và sản phẩm bạn tự thêm thì mang theo bằng nút **Sao lưu** → **Nhập dữ liệu** (xem mục 5).

---

## 2. Màn hình chính

| Vùng | Dùng để |
|---|---|
| **Thanh trên cùng** | Chọn mẫu kệ, tạo mẫu mới, nhân bản, xóa; xuất file xem 3D; sao lưu / nhập dữ liệu |
| **Bảng bên trái** | Sửa nội dung theo từng thẻ: Chung · Banner · Hông nồi · Hông chảo · Mặt sau · Sản phẩm |
| **Khung 3D bên phải** | Xem kệ. Kéo chuột để xoay, cuộn chuột để phóng to/thu nhỏ, các nút trên khung để nhảy tới từng góc |

Kệ đảo có 4 mặt:

| Mặt | Nội dung |
|---|---|
| **Mặt trước** | Banner hộp đèn quảng cáo sản phẩm chính |
| **Hông phải** | Kệ kính 3 tầng bày nồi, bộ nồi, chảo |
| **Hông trái** | Vách treo chảo (2 hàng móc) + bậc trưng bày phía dưới |
| **Mặt sau** | Kệ 3 tầng bày đồ điện; có thể đặt thêm một món lên trên (vd: nồi trên bếp từ) |

**Trên điện thoại / máy tính bảng:** khung 3D ghim ở nửa trên màn hình, thanh thẻ ghim ngay dưới, bảng sửa cuộn bên dưới. Vuốt một ngón để xoay kệ, **chụm hai ngón** để phóng to/thu nhỏ; xoay ngang máy thì kệ tự vừa lại màn hình.

Khi bấm sang thẻ nào, khung 3D **tự xoay** tới mặt đó. Mọi thay đổi **tự lưu** (xem dòng trạng thái dưới bảng bên trái).

---

## 3. Các thao tác

| Việc cần làm | Cách làm |
|---|---|
| Đổi màu kệ | Thẻ **Chung** → bấm một bảng màu có sẵn, hoặc tự chọn 3 màu: màu kệ, nền banner, màu nhấn |
| Sửa banner | Thẻ **Banner** → chọn sản phẩm chính, sửa tên, công nghệ, câu nhấn mạnh, con số lớn, 3 điểm nổi bật |
| Thêm sản phẩm vào tầng | Ô **+ Thêm sản phẩm vào tầng này…** ở dưới mỗi tầng |
| Đổi thứ tự / bỏ sản phẩm | Nút **‹ ›** để dời trái/phải, **×** để bỏ khỏi tầng |
| Chữ trên biển | Ô **Chữ trên biển** ở mỗi mặt. Để trống thì chỉ hiện logo ở giữa |
| Treo chảo | Thẻ **Hông chảo** → số cột móc treo (2–8), bật/tắt tem tròn "Chính hãng" |
| Mẫu kệ mới | **+ Mẫu mới** (bắt đầu từ mẫu chuẩn) hoặc **Nhân bản** (chép mẫu đang mở) |

Sản phẩm trong một tầng **tự chia đều**, cùng chiều cao, có bảng tên ngay dưới. Nên để **3–4 món mỗi tầng** cho cân đối.

---

## 4. Thêm sản phẩm mới

1. Thẻ **Sản phẩm** → **+ Thêm sản phẩm mới**.
2. Chọn ảnh (ảnh chụp trên nền trắng hoặc xám nhạt, như ảnh trên web Lock&King).
3. Phần mềm **tự tách nền**, xem kết quả trên nền ô caro:
   - Còn sót nền → kéo **Độ nhạy tách nền** lên.
   - Bị ăn lẹm vào sản phẩm (sản phẩm màu trắng) → kéo **Độ nhạy** xuống 3–5.
   - Còn vệt sàn trắng dưới đáy → tích **Xóa cả vệt sàn/bóng trắng**.
   - Ảnh có logo ở trên → giữ **Bỏ logo ở phần trên ảnh** khoảng 19%. Ảnh không có logo thì kéo về 0%.
   - Ảnh PNG đã tách nền sẵn → tích **Ảnh đã tách nền sẵn**.
4. Đặt tên, chọn nhóm (Chảo, Bộ nồi, Đồ điện…) → **Lưu sản phẩm**.

Sản phẩm mới dùng được ngay ở mọi mẫu kệ. Sản phẩm tự thêm có thể **đổi tên** hoặc **xóa**; 18 sản phẩm có sẵn thì không xóa được.

---

## 5. Gửi cho mọi người & sao lưu

| Nút | Kết quả |
|---|---|
| **Xuất PDF** | Tạo PDF 6 trang khổ A4 ngang của **mẫu kệ đang mở**: bìa, 2 góc chéo, banner (kèm toàn bộ chữ để đối chiếu khi in), hông kệ nồi, hông treo chảo, mặt sau (kèm danh sách sản phẩm từng tầng có ảnh). Phần mềm mở trang in và tự hiện hộp **In** → chọn máy in **"Lưu dưới dạng PDF"** → **Lưu**. Ở bản web, phần mềm tải về một file `…_in-PDF.html`; mở file đó bằng Chrome/Edge là hộp In tự hiện ra |
| **Xuất file xem 3D** | Tải về 1 file `.html` (khoảng 3–4 MB). Gửi qua Zalo/email, người nhận mở bằng trình duyệt là xoay xem được kệ, **không cần phần mềm** |
| **Sao lưu** | Tải về 1 file `.json` chứa **tất cả mẫu kệ + sản phẩm tự thêm** |
| **Nhập dữ liệu** | Nạp file sao lưu (của mình hoặc đồng nghiệp gửi). Mẫu trùng mã sẽ được ghi đè bằng bản nhập |

> Dữ liệu được nhớ trong trình duyệt. Nếu xóa lịch sử/dữ liệu duyệt web hoặc đổi trình duyệt thì sẽ mất, vì vậy **hãy bấm Sao lưu định kỳ** và giữ file `.json`.

Muốn đưa lên web cho mọi người xem bằng link: dùng file từ **Xuất file xem 3D** và đăng lên nơi lưu trữ web của công ty (hoặc nhờ Claude đăng thành trang Artifact như bản đã gửi trước đây).

---

## 6. Cấu trúc mã nguồn

```
PhanMemThietKe/
├── index.html                 Giao diện chính (mở file này)
├── css/
│   └── style.css              Giao diện phần mềm (màu, bố cục)
└── js/                        (nạp theo đúng thứ tự dưới đây)
    ├── du-lieu-san-pham.js    18 sản phẩm có sẵn (ảnh đã tách nền) + logo
    ├── scene.js               Bộ dựng kệ 3D – dùng chung cho phần mềm và file xuất
    ├── store.js               Lưu trữ (IndexedDB), bảng màu, mẫu kệ chuẩn
    ├── cutout.js              Tách nền ảnh sản phẩm trong trình duyệt
    ├── editor.js              Bảng chỉnh sửa bên trái, thư viện sản phẩm
    ├── export.js              Xuất file xem 3D, sao lưu, nhập dữ liệu
    ├── pdf.js                 Xuất PDF phối cảnh 6 trang (trang in A4 ngang)
    ├── vp-anh-goc.js          Ảnh gốc các phòng nhúng sẵn (để dựng 3D chạy cả khi mở file trên máy)
    ├── vp-cay.js              Vẽ cây xanh trang trí (bàng Singapore, chậu gốm trắng) cho showroom
    ├── vp-anh3d.js            3D từ ảnh gốc: ước lượng máy ảnh, chiếu ngược ảnh lên tường/sàn/trần,
    │                          tách đồ nội thất thành tấm/khối riêng, đặt sản phẩm lên kệ
    ├── vp-canh.js             Dữ liệu từng phòng: máy ảnh, kích thước, đường viền đồ vật, các ô kệ,
    │                          cách bày sản phẩm mẫu của showroom (SR_MAC_DINH)
    └── main.js                Khởi động, gắn nút trên thanh trên cùng
```

Ghi chú cho người sửa code:
- **HTML + CSS + JavaScript thuần**, không framework, không cần build. Các file JS là script thường, dùng biến toàn cục, nên **giữ đúng thứ tự** `<script>` trong `index.html`.
- Kệ 3D dựng bằng **CSS 3D** (mỗi mặt là một thẻ `div` được xoay trong không gian), đơn vị 1 cm = 4 px. Kích thước kệ: dài 240 cm, rộng 120 cm, cao 212 cm (sửa trong hàm `render` của `scene.js`).
- Khi in, trình duyệt bỏ chế độ sắp xếp chiều sâu 3D, nên trang in gọi `KeScene().mount(el, { static: true })`: bộ dựng tự ẩn các mặt quay lưng và xếp lớp (z-index) từ xa tới gần cho từng góc nhìn (hàm `xepLop` trong `scene.js`).
- Hàm `KeScene()` tự chứa toàn bộ CSS và mã dựng; nút **Xuất file xem 3D** chép nguyên hàm này vào file xuất, nên sửa `scene.js` là file xuất cũng đổi theo.
- Một mẫu kệ là một object JSON: `theme` (3 màu), `banner` (chữ, sản phẩm chính), `faces.pots.rows`, `faces.back.rows` (3 tầng, mỗi tầng là danh sách mã sản phẩm; ở mặt sau một ô có thể là `[mã, mã_đặt_lên_trên]`), `faces.pans` (biển, số móc, bậc dưới). Mẫu chuẩn nằm trong hàm `thietKeMacDinh()` của `store.js`.
- Mỗi lần sửa JS/CSS rồi đẩy lên GitHub, đổi số `?v=…` ở các thẻ `<script>`/`<link>` trong `index.html` để trình duyệt tải bản mới, không dùng lẫn bản cũ trong bộ nhớ đệm.
- Dữ liệu lưu trong IndexedDB tên `phan-mem-thiet-ke-lockking` (2 kho: `designs`, `products`).
