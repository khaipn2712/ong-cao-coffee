# Ông Cao Coffee: yêu cầu hình ảnh và video

Bản này liệt kê **mọi ảnh và video** trang web cần, kèm kích thước, nội dung, bố cục, màu và prompt để toàn bộ bộ ảnh đồng nhất. Số đo lấy từ trang thật ở bề ngang 1440px (máy tính) và 375px (điện thoại).

## Tổng quan

| Nhóm | Số lượng | Nguồn |
|---|---|---|
| A. Ảnh nền toàn màn (hero, giai đoạn, footer) | 16 ảnh + 1 video | Chụp mới |
| B. Ảnh tư liệu gia đình | 10 | **Scan ảnh và giấy tờ thật**, không dùng AI |
| C. Ảnh nông trại, xưởng rang, cửa hàng | 12 | Chụp mới |
| D. Ảnh in theo giai đoạn (trang chủ) | 15 | Chụp mới |
| E. Ảnh sản phẩm | 8 sản phẩm × 2 kiểu | Chụp studio |
| F. Ảnh bài nhật ký | 13 | Chụp mới (dùng lại ảnh nhóm C, D được) |
| G. Ảnh nhỏ cắt từ ảnh khác | 12 | Không chụp riêng |

**Thứ tự ưu tiên chụp:**
- **Đợt 1** (đủ để ra mắt): hero (A1–A5), chân dung ông Cao (B1), 8 ảnh sản phẩm (E), nền 5 giai đoạn (A6–A10).
- **Đợt 2:** tư liệu (B), nông trại và xưởng (C), ảnh in (D).
- **Đợt 3:** ảnh bài nhật ký (F), video (V1–V2).

---

## 1. Hướng ảnh chung

Một câu để nhớ: **"Sổ tay của nhà": ảnh thật, ánh sáng tự nhiên, trong và hơi mát, nhiều khoảng thở, một điểm đỏ.**

### Màu

Ảnh phải ngồi được trên bốn màu của trang:

| Vai trò | Màu | Trong ảnh nghĩa là |
|---|---|---|
| Mực | `#13304F` | Bóng đổ ngả xanh mực, không ngả nâu đen |
| Giấy | `#FBFAF6` / `#F6F4EC` | Vùng sáng trắng kem, không vàng |
| Sương | `#EEF5FB` | Trời và sương sớm xanh rất nhạt |
| Dấu đỏ | `#C8213A` | **Một** điểm nhấn đỏ mỗi ảnh khi có thể: quả chín, áo, con dấu, bao bì |

**Tránh:**
- Tông nâu sepia, cam, vàng ấm quá tay.
- Xanh lá quá rực.
- HDR, ảnh quá nét kiểu quảng cáo.
- Ánh flash.
- Vignette đậm.

### Ánh sáng

- Nắng sớm (6:00–7:30) hoặc chiều muộn (16:00–17:30), ánh xiên mềm. Ngày nhiều mây mỏng càng tốt.
- Trong nhà dùng ánh cửa sổ một phía, không đèn vàng.

### Bố cục

- **Chủ thể lệch một phía** theo quy tắc một phần ba, chừa khoảng trống lớn cho chữ (xem "vùng chữ" ở từng ảnh).
- **Góc máy ngang tầm mắt người làm**, hoặc nhìn từ trên xuống cho đồ vật. Không góc rộng méo hình.
- **Ống kính** 35mm cho cảnh, 50mm cho người, 85–100mm cho chi tiết. Khẩu f/2.8–f/4 để nền mờ nhẹ.
- **Người thật, việc thật:** đôi tay đang làm, không nhìn vào máy, không tạo dáng.

### Hậu kỳ (giống nhau cho cả bộ)

- **Cân bằng trắng:** 5200–5600K, bỏ ám vàng.
- **Màu:** vàng và cam giảm 10–15%, xanh lá giảm 15–20%. Bóng tối kéo nhẹ về xanh mực, vùng sáng giữ trắng kem.
- **Tương phản** vừa phải, đen không bị bệt (điểm đen khoảng 8–10%).
- **Hạt** rất nhẹ, khoảng 5–8%, như phim.
- Dùng **một preset chung** cho cả bộ. Chỉnh xong ảnh đầu tiên thì lưu preset và áp cho mọi ảnh còn lại.

### Kỹ thuật xuất

- **Định dạng:** WebP chất lượng 80 (hoặc JPEG 82), hệ màu sRGB.
- **Kích thước:** gấp đôi khung hiển thị lớn nhất (màn Retina), ghi ở từng ảnh.
- **Tên file:** chữ thường, không dấu, nối bằng gạch ngang. Ví dụ `hero-ong-cao-va-cac-chau.webp`.
- **Thư mục:** `assets/img/`. Ảnh có bản riêng cho điện thoại thêm hậu tố `-m`, ví dụ `hero-ong-cao-va-cac-chau-m.webp`.
- **Dung lượng:** ảnh nền toàn màn dưới 350KB, ảnh thường dưới 180KB, ảnh nhỏ dưới 60KB.

---

## 2. Prompt gốc để đồng bộ ảnh

### Khi nào được dùng AI

- **Được dùng AI (✅):** ảnh không khí như đồi, vườn, sương, hoa, quả, sân phơi, đồ vật chung chung. Dùng cho ảnh tạm, hoặc làm bảng tham chiếu (moodboard) gửi người chụp.
- **Không dùng AI (⛔):** ông Cao, người trong nhà, ảnh tư liệu, giấy tờ năm 1954, bao bì thật, xưởng rang và cửa hàng thật. Ảnh AI đặt vào chỗ "tư liệu gia đình" sẽ là thông tin sai với khách. Những ảnh này phải là ảnh thật.
- **Khi đưa ảnh AI lên trang**, kể cả tạm thời, ghi rõ trong chú thích là "ảnh minh hoạ".

### Prompt gốc (tiếng Anh, dán vào cuối mọi prompt)

```text
documentary editorial photograph, Central Highlands of Vietnam, Robusta coffee farm on red basalt soil at Đức An, Lâm Đồng, natural soft side light, early morning haze, slightly cool clean colour grade, deep ink-navy shadows, creamy off-white highlights, restrained palette of ink blue, cream paper and mist blue with a single small accent of cherry red, muted desaturated greens, no orange cast, subtle 35mm film grain, shot on a 35mm lens at f/2.8, honest unposed moment, generous negative space, calm and quiet, high detail, realistic
```

### Prompt loại trừ (negative prompt)

```text
stock photo look, HDR, oversaturated, sepia, brown tint, orange tint, heavy vignette, lens flare, text, logo, watermark, plastic skin, extra fingers, distorted hands, posed smile looking at camera, studio backdrop, cartoon, illustration, 3D render, tilt-shift
```

### Cách giữ cả bộ đồng nhất

1. Tạo trước 3 ảnh "chuẩn": A1 (hero), C1 (vườn) và một ảnh chi tiết (D1). Chọn ảnh ưng nhất làm **ảnh tham chiếu phong cách**: `--sref` trong Midjourney, "Style reference" trong Firefly hoặc Imagen.
2. Mọi ảnh sau dùng **cùng prompt gốc, cùng ảnh tham chiếu, cùng seed** nếu công cụ cho phép. Chỉ đổi dòng mô tả chủ thể và tỉ lệ `--ar`.
3. Chạy tất cả qua **cùng preset hậu kỳ** ở mục 1.
4. Midjourney: thêm `--style raw --stylize 50` để ảnh ít "nghệ thuật hoá".

**Cấu trúc một prompt:**

```text
[Chủ thể]. [Bố cục và vùng trống]. [Ánh sáng và thời điểm]. + prompt gốc + --ar [tỉ lệ]
```

---

## 3. Danh sách chi tiết

Cách đọc bảng:
- **Xuất:** kích thước file cần giao.
- **ĐT:** bản riêng cho điện thoại (nếu cần).
- **Vùng chữ:** phần ảnh sẽ có chữ hoặc nút đè lên, phải trơn và tối vừa đủ.

### A. Ảnh nền toàn màn

Các ảnh này có lớp phủ mực đè lên, nên chủ thể phải đủ sáng và đủ rõ.

| ID | Nội dung | Vị trí | Xuất | ĐT | Bố cục, vùng chữ | Màu, ánh sáng | Nguồn |
|---|---|---|---|---|---|---|---|
| A1 | Ông Cao (ảnh cũ) bên các cháu hôm nay, hoặc các cháu cầm ảnh ông giữa vườn | Trang chủ, hero cảnh 1 | 2880×1600 (16:9) | 1080×2160 (1:2) | Người ở **nửa phải**, ngang tầm mắt. **Vùng chữ: 45% bên trái và 40% phía dưới**. Bản ĐT: người ở nửa trên | Nắng sớm xiên từ phải, nền vườn mờ, áo người có thể một điểm đỏ | ⛔ ảnh thật |
| A2 | Mầm cà phê non trong bầu đất đỏ, hàng bầu ươm | Hero cảnh 2, giai đoạn "Cây con" | 2880×1600 | 1080×2160 | Mầm ở 1/3 phải, chụp thấp sát đất, hậu cảnh hàng bầu mờ. Vùng chữ trái dưới | Đất đỏ bazan trầm (giảm cam), lá xanh dịu, sương | ✅ |
| A3 | Hoa cà phê trắng phủ kín cành | Hero cảnh 2, giai đoạn "Hoa nở" | 2880×1600 | 1080×2160 | Cận cành hoa chéo từ phải trên xuống, nền là đồi mờ | Trắng kem chủ đạo, trời xanh sương | ✅ |
| A4 | Chùm quả Robusta chín đỏ trên cành | Hero cảnh 2, giai đoạn "Kết trái" | 2880×1600 | 1080×2160 | Chùm quả ở 1/3 phải, rõ nét; phần còn lại mờ | **Điểm đỏ của bộ ảnh**: quả đỏ anh đào, lá xanh trầm | ✅ |
| A5 | Đôi tay đảo hạt trong mẻ rang | Hero cảnh 3 | 2880×1600 | 1080×2160 | Tay và chảo hoặc trống rang ở nửa phải, khói nhẹ bay lên trái | Ánh cửa sổ một phía, khói xanh xám, hạt nâu đậm (chấp nhận được vì là chủ thể) | ⛔ xưởng thật |
| A6 | Hoa cà phê trắng phủ kín vườn (toàn cảnh) | Trang chủ, nền "Một năm", giai đoạn 1 | 2880×2500 (≈8:7) | 1200×2400 (1:2) | Toàn cảnh đồi, đường chân trời ở 1/3 trên. Toàn bộ có lớp phủ tối, chữ ở giữa | Sáng sớm có sương, tông xanh sương | ✅ |
| A7 | Vườn mùa mưa, quả xanh trên cành | Nền "Một năm", giai đoạn 2 | 2880×2500 | 1200×2400 | Hàng cây chạy sâu vào trong khung | Trời mây xám xanh, lá ướt | ✅ |
| A8 | Người nhà hái quả giữa vườn | Nền "Một năm", giai đoạn 3 | 2880×2500 | 1200×2400 | Người nhỏ trong khung, lệch phải, không nhìn máy | Nắng chiều, một điểm đỏ (quả hoặc khăn) | ⛔ người thật |
| A9 | Sân phơi đầy quả, rực nắng | Nền "Một năm", giai đoạn 4 | 2880×2500 | 1200×2400 | Nhìn từ trên cao, các luống quả tạo đường kẻ chéo | Nắng gắt nhưng giảm vàng, bóng xanh | ✅ |
| A10 | Góc xưởng rang của nhà | Nền "Một năm", giai đoạn 5 | 2880×2500 | 1200×2400 | Máy rang ở 1/3 phải, cửa sổ sáng bên trái | Tối, ánh cửa sổ, khói nhẹ | ⛔ xưởng thật |
| A11 | Cành trắng hoa (cận) | Trang "Một năm", thẻ giai đoạn 1 | 2400×1320 (≈16:9) | 1080×1920 (9:16) | **Vùng chữ: nửa dưới bên trái** (tiêu đề lớn) | Như A3, hơi tối hơn | ✅ |
| A12 | Chùm quả xanh | Thẻ giai đoạn 2 | 2400×1320 | 1080×1920 | Chùm quả ở góc phải trên | Xanh trầm, mưa | ✅ |
| A13 | Quả đỏ trên cành | Thẻ giai đoạn 3 | 2400×1320 | 1080×1920 | Quả ở góc phải trên | Đỏ anh đào nổi trên nền tối | ✅ |
| A14 | Sân phơi lúc bình minh | Thẻ giai đoạn 4 | 2400×1320 | 1080×1920 | Đường chân trời thấp, trời rộng phía trên | Bình minh xanh sương, ánh hồng rất nhẹ | ✅ |
| A15 | Mẻ rang buổi sáng | Thẻ giai đoạn 5 | 2400×1320 | 1080×1920 | Hạt rơi khỏi trống rang ở phải | Ánh cửa sổ, khói | ⛔ xưởng thật |
| A16 | Vườn cà phê Rừng Lạnh lúc sáng sớm | Footer, mọi trang | 2880×1620 (16:9) | 1080×1920 | **Vùng chữ ở giữa** (khẩu hiệu lớn), nửa dưới bị thẻ kính phủ | Sương dày, xanh sương, rất dịu | ✅ (hoặc video V2) |

### B. Ảnh tư liệu gia đình (scan, không dùng AI)

Scan 600 dpi, giữ nguyên vết thời gian và mép giấy. Không tô màu, không phục chế bằng AI. Chỉ chỉnh cân bằng trắng về trung tính, để ảnh cũ ngả xám xanh thay vì nâu. Trang sẽ đặt các ảnh này trong khung có viền trắng như ảnh in.

| ID | Nội dung | Dùng ở | Xuất | Tỉ lệ | Ghi chú |
|---|---|---|---|---|---|
| B1 | Chân dung ông Nguyễn Bá Cao (1930–2009) | Trang chủ (vòng tư liệu, ở giữa); ô kính hero | 1200×1500 | 4:5 | Ảnh quan trọng nhất của trang. Mặt ông ở 1/3 trên |
| B2 | Ông Cao thời trẻ | Trang chủ, vòng tư liệu | 1000×1250 | 4:5 | Cắt vuông được cho điện thoại |
| B3 | Một trang giấy có chữ tay của ông | Trang chủ; Lịch sử chương 4 | 1000×1300 | 3:4 | Chụp phẳng từ trên, ánh sáng đều, thấy rõ nét chữ |
| B4 | Ông Cao thuở làm nông ở Đức Lập | Trang chủ; Lịch sử chương 2; Về Ông Cao | 1000×1250 | 4:5 | |
| B5 | Chiếc máy rang cũ | Trang chủ; Lịch sử chương 3 | 1000×1000 | 1:1 | Nếu máy còn: chụp mới, ánh cửa sổ, nền tối |
| B6 | Nhà mình năm 1997 | Trang chủ; Lịch sử chương 3 | 1400×1050 | 4:3 | |
| B7 | Những hàng cà phê đầu tiên ở Đức An | Trang chủ; Lịch sử chương 4 | 1400×1050 | 4:3 | |
| B8 | Quê nhà của ông | Lịch sử chương 1 | 1400×1050 | 4:3 | |
| B9 | Giấy tờ đi đường năm 1954 | Lịch sử chương 1 | 900×1200 | 3:4 | Chụp phẳng; che số giấy tờ cá nhân nếu cần |
| B10 | Vùng Đắk Mil những năm đầu | Lịch sử chương 2 | 1400×1050 | 4:3 | |

### C. Nông trại, xưởng rang, cửa hàng

| ID | Nội dung | Dùng ở | Xuất | Tỉ lệ | Bố cục, màu | Nguồn |
|---|---|---|---|---|---|---|
| C1 | Lối đi giữa vườn cà phê ở nông trại | Trang chủ, "Nông trại Rừng Lạnh" | 1200×840 | 10:7 | Lối đi chạy sâu ở giữa, cây hai bên, sương | ✅ |
| C2 | Cửa hàng đang được xây | Trang chủ; Lịch sử chương 5 | 1400×1000 | 7:5 | Mặt tiền hoặc bên trong, ánh ban ngày, công nhân không nhìn máy | ⛔ thật |
| C3 | Cả nhà bên chiếc máy rang cũ | Lịch sử, ảnh bìa | 2400×1030 | 21:9 | Ảnh ngang rất rộng, người xếp hàng ngang ở 2/3 dưới. Bản ĐT 4:3 | ⛔ thật |
| C4 | Những gói cà phê Ông Cao đầu tiên | Lịch sử chương 5 | 1400×1060 | 4:3 | Gói cũ đặt trên bàn gỗ sáng, nhìn từ trên | ⛔ thật |
| C5 | Vườn cà phê Rừng Lạnh | Về Ông Cao, đầu trang | 800×800 | 1:1 | Toàn cảnh đồi buổi sớm | ✅ |
| C6 | Gói cà phê đầu tiên của nhà | Về Ông Cao, đầu trang | 800×620 | 4:3 | Có thể dùng chung C4 | ⛔ thật |
| C7 | Mẻ rang buổi sáng | Về Ông Cao, đầu trang | 800×1000 | 4:5 | Có thể dùng chung A15 | ⛔ thật |
| C8 | Phin nhôm trên bàn | Về Ông Cao, đầu trang | 800×800 | 1:1 | Phin nhỏ giọt trên ly thuỷ tinh, bàn gỗ sáng, nền giấy kem | ✅ |
| C9 | Cả nhà tiếp khách ở nông trại | Về Ông Cao, "Gần như người nhà" | 1000×1250 | 4:5 | Bàn trà ngoài vườn, người cười nói, không nhìn máy | ⛔ thật |
| C10 | Ngày rang ghi tay trên gói | Về Ông Cao, "Thật như hạt" | 1000×1250 | 4:5 | Cận tay cầm bút ghi ngày trên nhãn | ⛔ thật |
| C11 | Đảo mẻ rang bằng tay | Về Ông Cao, "Chậm và bằng tay" | 1000×1250 | 4:5 | Có thể dùng chung A5 (cắt dọc) | ⛔ thật |
| C12 | Cây che bóng giữa vườn | Về Ông Cao, "Tử tế với đất" | 1000×1250 | 4:5 | Cây lớn che bóng giữa hàng cà phê, ánh xuyên lá | ✅ |

### D. Ảnh in theo giai đoạn (trang chủ, section "Một năm trên đất Đức An")

Mỗi giai đoạn có 3 ảnh dọc, hiển thị như ảnh in xếp chồng. **Xuất 800×1000 (4:5)**, chủ thể ở giữa, cận cảnh, màu như ảnh nền giai đoạn đó.

| Giai đoạn | D-1 | D-2 | D-3 |
|---|---|---|---|
| Hoa nở (tháng 2–3) | Cành trắng hoa ✅ | Tưới trước mùa hoa ✅ | Ong ghé về vườn ✅ |
| Nuôi quả (tháng 4–10) | Chùm quả xanh ✅ | Làm cỏ giữa các hàng ⛔ | Mưa chiều phủ nông trại ✅ |
| Chín và hái (tháng 11–1) | Quả đỏ trên cành ✅ | Gùi cà phê vừa hái ⛔ | Mẻ đầu trên sân phơi ✅ |
| Phơi (tháng 12–2) | Sân phơi lúc bình minh ✅ | Đảo cà phê bằng cào ⛔ | Thử độ khô bằng tay ⛔ |
| Rang (quanh năm) | Hạt sau khi tách vỏ ✅ | Mẻ rang buổi sáng ⛔ | Đóng gói ngay tại xưởng ⛔ |

Đặt tên file theo dạng `giai-doan-3-qua-do-tren-canh.webp`. Danh sách này nằm trong `assets/main.js`, mục `STAGES` → `photos`.

### E. Ảnh sản phẩm (chụp studio, không dùng AI)

Mỗi sản phẩm cần **2 kiểu ảnh**:

1. **Ảnh thẻ:** 2000×2500 (4:5). Gói đứng giữa trên nền giấy trơn màu `#EDEADF`, chiếm 65% chiều cao khung. Ánh sáng mềm từ trái, bóng đổ ngắn bên phải.
2. **Ảnh tách nền:** PNG hoặc WebP nền trong suốt, cao 1600px, giữ bóng đổ mềm. Dùng cho dải sản phẩm dưới hero, ô kính hero và vòng tròn ở trang Sản phẩm.

Cả 8 sản phẩm chụp **cùng góc** (thẳng, hạ máy khoảng 10° so với tâm gói), **cùng tiêu cự** (90–100mm) và **cùng khoảng cách**, để đặt cạnh nhau thẳng hàng.

| ID | Sản phẩm | Quy cách | Màu bao bì (theo thiết kế trang) |
|---|---|---|---|
| E1 | Signature 100% Robusta | Hạt rang 500g | Gói đỏ `#8E1426`, chữ trắng |
| E2 | Signature pha phin | Bột 500g | Gói trắng kem, chữ đỏ `#C8213A` |
| E3 | Robusta rang mộc | Hạt rang 500g | Gói trắng kem, chữ xanh `#1A4880` |
| E4 | Bột pha máy | Xay mịn 250g | Gói xanh sương `#BFDDF2`, chữ mực |
| E5 | Bột pha phin | 250g | Gói mực `#13304F`, chữ giấy |
| E6 | Drip bag Ông Cao | Hộp 10 túi × 12g | Hộp trắng, chữ xanh `#1F5A99`; thêm một ảnh túi lọc đặt trên ly |
| E7 | Hạt nhân Robusta | Chưa rang 1kg | Túi xanh rất nhạt `#DCEBF7` |
| E8 | Hạt nhân cho quán | Bao 30kg | Bao gai màu giấy, chữ xanh; chụp nghiêng 3/4 |

Nếu bao bì thật khác màu trên, thì chụp theo bao bì thật, và mình chỉnh màu khung trên trang cho khớp.

### F. Ảnh bài nhật ký

**Xuất 1600×1200 (4:3)** cho bài nổi bật và **1200×900 (4:3)** cho các bài khác. Ảnh nhỏ ở trang chủ cắt vuông từ chính ảnh này. Chủ thể ở giữa; góc trên trái chừa chỗ cho nhãn chủ đề.

| ID | Bài | Chủ đề | Gợi ý ảnh | Nguồn |
|---|---|---|---|---|
| F1 | Mùa hái 2026 gọi tên (bài nổi bật) | Nông trại | Tay hái quả đỏ, gùi phía sau | ⛔ thật |
| F2 | Tìm độ xay vừa tay cho phin | Hướng dẫn | Ba đống bột xay thô, vừa, mịn trên giấy kem, nhìn từ trên | ✅ |
| F3 | Một ngày dài trên sân phơi | Nông trại | Dấu cào trên luống quả, nhìn từ trên | ✅ |
| F4 | Chiếc máy rang cũ của nhà | Câu chuyện | Dùng B5 | ⛔ thật |
| F5 | Pha cold brew Robusta tại nhà | Hướng dẫn | Bình thuỷ tinh, đá, ánh cửa sổ | ✅ |
| F6 | Hoa cà phê nở trắng đồi Đức An | Nông trại | Dùng A3 hoặc A6 | ✅ |
| F7 | Cửa hàng đầu tiên đang được xây | Cửa hàng | Dùng C2 | ⛔ thật |
| F8 | Lá thư tay của ông | Câu chuyện | Dùng B3 | ⛔ thật |
| F9 | Drip bag cho buổi sáng vội | Hướng dẫn | Túi lọc trên ly, hơi nước, bàn sáng | ⛔ sản phẩm thật |
| F10 | Cây che bóng và đất đỏ | Nông trại | Dùng C12 hoặc cận đất đỏ | ✅ |
| F11 | Moka pot: nghe tiếng là biết | Hướng dẫn | Moka trên bếp, hơi nước, nền tối | ✅ |
| F12 | Năm 1997, mẻ rang đầu tiên | Câu chuyện | Dùng B6 | ⛔ thật |
| F13 | Chọn ghế, chọn đèn cho quán | Cửa hàng | Mẫu ghế, đèn, vải đặt cạnh nhau | ⛔ thật |

### G. Ảnh nhỏ cắt từ ảnh khác (không chụp riêng)

| Vị trí | Cắt từ | Xuất |
|---|---|---|
| Hero, 3 ảnh nhỏ dưới thanh tiến trình | A1, A2, A5 | 200×124 |
| Hero, ô kính "Hôm nay ở nông trại" | A8 hoặc D (giai đoạn hiện tại) | 400×260 |
| Hero, ô kính "Cửa hàng" | C2 | 400×236 |
| Hero, ô kính "Signature" | E1 (ảnh tách nền) | 320×210 |
| Hero, ô kính "Chuyện ông Cao" | B1 | 220×250 |
| Hero, ô kính "Nhật ký" | F1 | 220×250 |
| Trang chủ, 2 bài mới bên cạnh bài nổi bật | F2, F3 | 240×240 |
| Về Ông Cao, đầu trang: "Ông Cao thuở làm nông", "Quả chín đỏ trên cành" | B4, A4 | 400×480 |

### V. Video (không bắt buộc)

| ID | Nội dung | Dùng ở | Thông số |
|---|---|---|---|
| V1 | Cảnh động chậm cho hero: sương trôi qua đồi, hoa rung nhẹ, tay đảo hạt | Thay ảnh A1–A5 nếu muốn | 1920×1080 và bản ĐT 1080×1920, 8–12 giây lặp liền mạch, không tiếng, quay 50fps rồi làm chậm 50%, H.264 MP4 + WebM, dưới 4MB, kèm một ảnh tĩnh (poster) |
| V2 | Sương sớm ở vườn Rừng Lạnh, máy đứng yên | Footer, thay ảnh A16 | 1920×1080, 10–15 giây lặp, dưới 3MB, kèm ảnh tĩnh |

**Quy tắc cho video:**
- Máy đứng yên trên chân máy hoặc lia rất chậm, không rung.
- Màu chỉnh theo cùng preset với ảnh.
- Người bật chế độ giảm chuyển động trên máy chỉ thấy ảnh tĩnh, trang tự xử lý việc này.

---

## 4. Prompt cho từng ảnh được dùng AI

Dán prompt gốc ở mục 2 vào sau mỗi dòng dưới đây.

```text
A2  Young coffee seedlings in black nursery bags filled with red basalt soil, low camera close to the ground, one seedling sharp in the right third, rows blurred behind, empty soft space on the left. Early morning mist. --ar 16:9
A3  A coffee branch covered in white blossom crossing diagonally from upper right, distant hills soft and pale behind, airy empty sky on the left. Early morning. --ar 16:9
A4  A cluster of ripe cherry-red Robusta coffee cherries on a branch in the right third, sharp, dark green leaves, everything else softly blurred, deep shadow on the left for text. Late afternoon side light. --ar 16:9
A6  Wide view of a hillside coffee farm in full white blossom, horizon in the upper third, layered hills fading into morning mist. --ar 8:7
A7  Rows of coffee trees in the rainy season with green cherries, wet leaves, path leading deep into the frame, overcast blue-grey sky. --ar 8:7
A9  Top-down view of a coffee drying yard with long raked rows of red and brown cherries forming diagonal lines, strong sun with blue shadows. --ar 8:7
A11 Close-up of white coffee blossom on a branch in the upper right, dark soft background, lower left empty for a headline. --ar 16:9
A12 Cluster of green coffee cherries in the upper right, rain drops, dark muted background. --ar 16:9
A13 Ripe red coffee cherries on a branch in the upper right glowing against a dark background. --ar 16:9
A14 Coffee drying yard at dawn, low horizon, wide pale blue sky with a faint pink glow, cherries spread in rows. --ar 16:9
A16 Coffee farm at dawn in thick mist, soft rows of trees fading into white haze, very calm, open centre for a headline. --ar 16:9
C1  A narrow dirt path between rows of coffee trees running into the distance, morning mist, quiet. --ar 10:7
C5  A coffee-covered hillside in the Central Highlands at sunrise, soft haze. --ar 1:1
C8  An aluminium Vietnamese phin filter dripping coffee into a small glass on a pale wooden table, cream paper background, window light from the left. --ar 1:1
C12 A large shade tree standing among rows of coffee trees, light filtering through its leaves, red soil on the ground. --ar 4:5
D   Hoa nở: white coffee blossom close-up / a garden hose watering the base of a coffee tree / a bee on coffee blossom. --ar 4:5
D   Nuôi quả: green coffee cherries in a cluster / afternoon rain over the coffee farm. --ar 4:5
D   Chín và hái: red cherries on the branch / the first batch of cherries spread on a drying yard. --ar 4:5
D   Phơi: drying yard at dawn. --ar 4:5
D   Rang: green coffee beans after hulling in a woven bamboo tray, top-down. --ar 4:5
F2  Three small piles of ground coffee, coarse, medium and fine, on cream paper, top-down, a spoon beside them. --ar 4:3
F3  Rake marks through rows of drying coffee cherries, top-down, sun and blue shadows. --ar 4:3
F5  Cold brew coffee in a glass carafe with ice, window light, cream background. --ar 4:3
F11 A moka pot on a gas stove with a thin wisp of steam, dark kitchen, side light. --ar 4:3
```

---

## 5. Giao nhận

- [ ] Ảnh đặt tên đúng quy tắc, đúng kích thước, dung lượng như mục 1.
- [ ] Ảnh có người trong nhà: có sự đồng ý của người trong ảnh.
- [ ] Ảnh AI (nếu dùng tạm): ghi "ảnh minh hoạ" trong chú thích.
- [ ] Ảnh nền toàn màn có bản điện thoại (`-m`).
- [ ] Gửi kèm file preset màu đã dùng để lần chụp sau vẫn đồng nhất.

**Cách thay ảnh vào trang:**
- Thay khối `<div class="... ph ..." style="--ph: ...">…</div>` bằng `<img class="(giữ class bố cục cũ, bỏ ph)" src="assets/img/ten-anh.webp" alt="mô tả ngắn" width="…" height="…" loading="lazy" decoding="async">`.
- Ảnh hero đầu trang không đặt `loading="lazy"`, và thêm `fetchpriority="high"`.
- Ảnh có bản điện thoại dùng `<picture>` với `<source media="(max-width: 760px)" srcset="…-m.webp">`.
