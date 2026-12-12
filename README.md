# Ông Cao Coffee

Website bản thử của Ông Cao Coffee: HTML, CSS và JavaScript thuần, không cần bước build.

## Hai phiên bản

| Tên | Ở đâu | Nội dung |
|---|---|---|
| `original` | nhánh `original` và tag `original` | Bản gốc trước khi sửa theo bảng tiêu chí "$10K Checklist" |
| `10kweb` | nhánh `10kweb` | Bản sửa theo bảng tiêu chí: màu tiết chế, 2 họ chữ, ít chuyển động, font tự lưu, thẻ chia sẻ |

Quay lại bản gốc trên máy:

```bash
git switch original
```

Đưa trang đang chạy trên GitHub Pages về bản gốc (ghi đè nhánh `main`, chỉ làm khi chắc chắn):

```bash
git switch main && git reset --hard refs/tags/original && git push --force-with-lease origin main
```

## Cấu trúc

| File | Nội dung |
|---|---|
| `index.html` | Trang chủ |
| `lich-su.html` | Lịch sử: từ 1954, chuyện nhà trong từng mẻ rang |
| `ve-ong-cao.html` | Về thương hiệu |
| `san-pham.html` | Sản phẩm |
| `van-hoa.html` | Văn hoá cà phê và hướng dẫn pha |
| `mot-nam.html` | Một năm trên đất Đức An |
| `nhat-ky.html` | Nhật ký (bản tin) |
| `assets/styles.css` | Kiểu dùng chung và trang chủ; **hệ màu và font nằm ở đầu file** |
| `assets/pages.css` | Kiểu riêng của các trang con |
| `assets/main.js` | Hiệu ứng dùng chung cho mọi trang và trang chủ |
| `assets/pages.js` | Hiệu ứng riêng của các trang con |
| `assets/fonts/` | Fraunces và Archivo, tự lưu, chỉ giữ bộ ký tự Latin và tiếng Việt |
| `assets/img/` | Họa tiết đường đồng mức, favicon, icon, ảnh chia sẻ (OG) |
| `danh-sach-anh.md` | Yêu cầu ảnh và video: nội dung, kích thước, bố cục, màu, prompt |
| `quan-ly-anh.xlsx` | Bảng quản lý ảnh (chuyển từ `danh-sach-anh.md`): yêu cầu, trạng thái, tiến độ |
| `cong-cu/dua-anh-vao-web.py` | Lệnh đưa ảnh từ `anh-moi/` vào trang |
| `assets/img/anh.json`, `anh.js` | Danh mục ảnh đã đưa lên trang, do lệnh trên tự ghi. Không sửa tay |
| `noi-dung-website.md` | Bảng nội dung cũ của trang chủ (chưa cập nhật theo bản mới) |

## Hệ thiết kế (bản 10kweb)

- **Màu:** mực xanh (`--sky-*`), đỏ con dấu (`--cherry-*`, chỉ để nhấn), giấy (`--paper-*`), sương (`--mist`). Màu từng dòng sản phẩm chỉ nằm trên bao bì.
- **Chữ:** Fraunces cho tiêu đề, Archivo cho chữ thường và nhãn. Không thêm họ chữ thứ ba.
- **Chuyển động:** giữ 3 hiệu ứng đặc trưng (thẻ kính footer, chuyển trang, ảnh mở theo mặt nạ). Chữ không ẩn chờ cuộn.
- **Ảnh chờ:** khối `.ph` có đường đồng mức mờ; thay bằng ảnh thật theo `danh-sach-anh.md`.

## Thêm ảnh vào trang

Mỗi ảnh có một **mã** (A1, B3, D2-1, E1-N…) ghi trong `quan-ly-anh.xlsx`. Mỗi chỗ đặt ảnh trên trang mang mã đó (`data-asset="A1"`), nên chỉ cần đặt tên file đúng mã.

**Ảnh để ở đâu:**

| Loại | Nơi lưu | Ghi chú |
|---|---|---|
| Ảnh gốc (RAW, bản scan, file Photoshop) | OneDrive, thư mục `Ong Cao – Anh goc/`, chia theo nhóm A–G | Không đưa vào dự án |
| Ảnh chờ đưa lên | `anh-moi/` trong dự án | Không đưa lên GitHub (có trong `.gitignore`) |
| Ảnh đã xử lý cho web | `assets/img/` | Lệnh tự tạo, có đưa lên GitHub |

**Đặt tên file trong `anh-moi/`:** bắt đầu bằng mã ảnh, phần sau đặt gì cũng được.

| Tên file | Nghĩa |
|---|---|
| `A1.jpg`, `A1-ban-chon.jpg` | Ảnh cho A1 |
| `A1-m.jpg` | Bản riêng cho điện thoại. Không có thì lệnh tự cắt giữa ảnh chính |
| `A1-x30.jpg`, `A1-x30-y40.jpg` | Điểm cắt: tâm khung ở 30% chiều ngang (và 40% chiều dọc), tính từ mép trái và mép trên. Dùng khi chủ thể không ở giữa ảnh, áp dụng cho cả bản chính lẫn bản điện thoại tự cắt. Không ghi thì cắt từ giữa |
| `A2-ai.png` | Ảnh tạo bằng AI: trang tự ghi "Ảnh minh hoạ" ở góc ảnh |
| `E1-N.png` | Ảnh sản phẩm tách nền, giữ nền trong suốt |

Nhận JPG, PNG, WebP, TIFF. Ảnh iPhone dạng HEIC thì xuất sang JPG trước. Video chưa tự đưa vào được.

**Chạy (lần đầu cài thư viện):**

```bash
python3 -m pip install --user pillow openpyxl
```

```bash
python3 cong-cu/dua-anh-vao-web.py
```

Lệnh này:
1. Xoá logo AI ở góc dưới phải nếu có (dấu sao 4 cánh màu trắng của ảnh tạo bằng Gemini). Logo Gemini luôn nằm ở cùng chỗ: tâm cách mép phải và mép dưới 1/6 cạnh ngắn của ảnh, rộng khoảng 1/15 cạnh ngắn, với ảnh ngang, dọc hay vuông. Lệnh so độ sáng ngay trong và ngay ngoài viền sao ở chỗ đó để biết có logo không. Logo nhạt thì tách lớp trắng ra, giữ nguyên vân nền; logo đậm thì vá bằng mảng nền bên cạnh theo đúng hình sao. Ảnh đã bị cắt lệch thì lệnh dò logo theo hình và màu trong góc dưới phải. Có logo: ghi "Đã xoá logo AI ở góc dưới phải" vào cột Cảnh báo. Ảnh không có logo được dùng thẳng, không đổi gì. Màn hình báo từng ảnh: `✦ … có logo …, đã xoá trước khi dùng` hoặc `· … không có logo, dùng thẳng`. Ảnh gốc còn logo vẫn được lưu trong `anh-moi/da-xu-ly/`.
2. Cắt ảnh (từ giữa, hoặc quanh điểm cắt ghi trong tên file) và thu về đúng kích thước trong Excel, nén WebP. Nếu ảnh vượt giới hạn dung lượng, lệnh hạ chất lượng tới 55; vẫn nặng (ảnh nhiều chi tiết như sân phơi, tán lá) thì khử nhiễu nhẹ và thu nhỏ tối đa còn 80% kích thước, ghi lại trong cột Cảnh báo. Ảnh vẫn vượt sau đó được giữ ở bản nhẹ nhất và báo lại.
3. Tự cắt các ảnh nhỏ nhóm G từ ảnh gốc của chúng, ví dụ G1 từ A1.
4. Chèn ảnh vào mọi chỗ mang mã đó trên 7 trang. Chỗ ghi "dùng lại ảnh" trong Excel (ví dụ C6 dùng C4) tự lấy ảnh kia.
5. Ghi vào `quan-ly-anh.xlsx`:
   - **Sheet Danh sách:** trạng thái, ngày nhận, tên file, dung lượng, và 5 cột xanh ở cuối: kích thước thực tế, bản điện thoại thực tế, file gốc, cảnh báo (ảnh nhỏ hơn yêu cầu, vượt dung lượng, ảnh tự cắt nên xem lại…), giờ cập nhật.
   - **Sheet Nhật ký:** thêm một dòng cho mỗi việc đã làm (thêm, thay, gỡ, tự cắt).
   - Nếu Excel đang mở, trang web vẫn được cập nhật. Đóng Excel rồi chạy lại lệnh, không cần thêm ảnh, là phần Excel được ghi bù.
6. Chuyển ảnh gốc sang `anh-moi/da-xu-ly/`.

Muốn thay ảnh thì bỏ ảnh mới cùng mã vào `anh-moi/` rồi chạy lại. Các lệnh khác:

```bash
python3 cong-cu/dua-anh-vao-web.py --xoa A1 B3
```

```bash
python3 cong-cu/dua-anh-vao-web.py --kiem-tra
```

`--xoa` gỡ ảnh khỏi trang và trả lại khối ảnh chờ; `--kiem-tra` chỉ in tình trạng, không đổi file nào.

**Sau khi chạy:** xem thử trên máy (mục dưới). Đặc biệt kiểm tra chỗ cắt của bản điện thoại và ảnh nhỏ. Cắt chưa đẹp thì gửi riêng file `-m` hoặc file G đã cắt tay. Mô tả ảnh (alt) lấy từ chú thích tạm của từng chỗ, nên đọc lại trong HTML. Ưng rồi mới đẩy lên GitHub.

## Chạy thử trên máy

```bash
python3 -m http.server 8123 --bind 127.0.0.1
```

Rồi mở <http://localhost:8123>.

## Đưa lên mạng

Mỗi lần `git push` lên nhánh `main`, trang tự cập nhật (sau khi đã nối GitHub Pages hoặc Hostinger).

- **GitHub Pages:** Settings → Pages → Deploy from a branch → `main`, thư mục `/ (root)`. File `.nojekyll` giúp GitHub phục vụ thẳng HTML tĩnh.
- **Hostinger:** hPanel → Advanced → Git → dán địa chỉ repo, nhánh `main`, thư mục `public_html`, bật Auto Deployment.

## Lưu ý khi sửa

- **Tăng số phiên bản** sau mỗi lần sửa CSS hoặc JS, ví dụ `styles.css?v=100` → `?v=101`, trong **cả 7 file HTML**, để trình duyệt không dùng bản cũ.
- **Header và footer được chép lại trong cả 7 file HTML.** Sửa menu hay footer thì sửa ở mọi file.
- **Nội dung tạm** có class `tam` (gạch chân chấm). Thay bằng nội dung thật rồi bỏ class.
- **Link chưa có đích** (bài viết, chi tiết sản phẩm, chính sách, mạng xã hội) mang `aria-disabled="true"` và không có `href`. Khi có trang thật, thêm `href` và bỏ thuộc tính này.
- **Khi có tên miền riêng:** thay `https://khaipn2712.github.io/ong-cao-coffee/` trong thẻ `canonical`, `og:url`, `og:image` và khối JSON-LD ở đầu mỗi file HTML.
- **Khi ra mắt chính thức:** xoá dòng `<meta name="robots" content="noindex, nofollow">` ở đầu mỗi file HTML và xoá khối `draft-note` ("Bản thử…").
