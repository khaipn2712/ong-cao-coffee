#!/usr/bin/env python3
"""Đưa ảnh mới vào trang web Ông Cao Coffee.

Cách dùng (chạy ở thư mục dự án):
    python3 cong-cu/dua-anh-vao-web.py            # xử lý mọi ảnh trong anh-moi/
    python3 cong-cu/dua-anh-vao-web.py --xoa A1   # gỡ ảnh A1 khỏi trang, trả lại khối ảnh chờ
    python3 cong-cu/dua-anh-vao-web.py --kiem-tra # chỉ in tình trạng, không đổi gì

Quy tắc tên file trong anh-moi/:
    A1.jpg, A1-ban-chon.jpg   ảnh cho A1 (phần sau mã đặt gì cũng được)
    A1-m.jpg                  bản riêng cho điện thoại (không có thì tự cắt từ ảnh chính)
    A1-x30.jpg, A1-x30-y40    điểm cắt: tâm khung ở 30% chiều ngang, 40% chiều dọc (mặc định giữa ảnh)
    A2-ai.png                 ảnh tạo bằng AI: trang tự ghi "Ảnh minh hoạ"
    E1-N.png                  ảnh sản phẩm tách nền (giữ nền trong suốt)

Lệnh này:
    1. đọc yêu cầu từng ảnh trong quan-ly-anh.xlsx (sheet Danh sách),
    2. xoá logo AI (sao 4 cánh) ở góc dưới phải nếu có,
       cắt và thu ảnh về đúng kích thước, nén WebP trong giới hạn dung lượng,
    3. tự cắt các ảnh nhỏ (nhóm G) từ ảnh gốc của chúng,
    4. chèn ảnh vào mọi chỗ có data-asset="<mã>" trong 7 trang HTML,
    5. ghi trạng thái, tên file, dung lượng vào quan-ly-anh.xlsx,
    6. chuyển ảnh gốc sang anh-moi/da-xu-ly/.
"""
import argparse, datetime, hashlib, html, json, math, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, 'anh-moi')
DONE = os.path.join(INBOX, 'da-xu-ly')
IMG_DIR = os.path.join(ROOT, 'assets', 'img')
MANIFEST = os.path.join(IMG_DIR, 'anh.json')
MANIFEST_JS = os.path.join(IMG_DIR, 'anh.js')
XLSX = os.path.join(ROOT, 'quan-ly-anh.xlsx')
PAGES = ['index.html', 'lich-su.html', 've-ong-cao.html', 'san-pham.html', 'van-hoa.html', 'mot-nam.html', 'nhat-ky.html']
IMAGE_EXT = {'.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff'}
VIDEO_EXT = {'.mp4', '.mov', '.webm', '.m4v'}
MOBILE_MAX = 760  # khớp với điểm ngắt điện thoại của trang
PENDING = os.path.join(INBOX, '.cho-ghi-excel.json')  # nhật ký chờ ghi khi Excel đang mở

try:
    from PIL import Image, ImageChops, ImageFilter, ImageOps, ImageStat
    from openpyxl import load_workbook
except ImportError:
    sys.exit('Thiếu thư viện. Chạy một lần:\n  python3 -m pip install --user pillow openpyxl')


def say(*a):
    print(*a, flush=True)


LOG = []  # việc đã làm trong lần chạy này, ghi vào sheet Nhật ký


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M')


def log(id_, action, src='', entry=None, warn=''):
    e = entry or {}
    LOG.append(dict(t=now(), id=id_, action=action, src=src, file=e.get('file', ''),
                    size='%d×%d' % (e['w'], e['h']) if e.get('w') else '', kb=e.get('kb'),
                    warn=warn or '; '.join(e.get('warn', []))))


def skip(f, id_, why, dry):
    # Chỉ báo trên màn hình: file vẫn nằm trong anh-moi/, ghi vào nhật ký sẽ lặp lại mỗi lần chạy
    say('  ⚠ %s: %s' % (f, why))


# ---------- Đọc yêu cầu từ Excel ----------
def read_specs():
    if not os.path.exists(XLSX):
        sys.exit('Không thấy quan-ly-anh.xlsx ở thư mục dự án.')
    wb = load_workbook(XLSX)
    ws = wb['Danh sách']
    head = {str(c.value).strip(): c.column for c in ws[4] if c.value}
    specs = {}
    for row in ws.iter_rows(min_row=5):
        id_ = row[head['ID'] - 1].value
        if not id_:
            continue
        get = lambda name: row[head[name] - 1].value or ''
        size = str(get('Kích thước xuất'))
        m = re.match(r'(\d+)×(\d+)', size)
        h_only = re.match(r'cao (\d+)px', size)
        mob = re.match(r'(\d+)×(\d+)', str(get('Bản điện thoại')))
        src_txt = '%s %s %s' % (get('Nguồn (theo md)'), get('Ghi chú'), get('Bố cục, vùng chữ'))
        ref = re.search(r'(?:Cắt từ|Dùng lại ảnh có sẵn:|dùng chung|Dùng) ([A-G]\d+(?:-[TNL])?)', src_txt)
        ref = ref.group(1) if ref else None
        if ref == 'E1' and str(id_).startswith('G'):
            ref = 'E1-N'
        specs[str(id_)] = dict(
            id=str(id_), group=str(get('Nhóm')), w=int(m.group(1)) if m else None, h=int(m.group(2)) if m else
            (int(h_only.group(1)) if h_only else None), height_only=bool(h_only),
            mw=int(mob.group(1)) if mob else None, mh=int(mob.group(2)) if mob else None,
            fname=str(get('Tên file gợi ý')) or '%s.webp' % str(id_).lower(),
            fname_m=str(get('Tên file bản ĐT')), kb=float(get('Giới hạn (KB)') or 180),
            alt=str(get('Nội dung')), ref=ref, row=row[0].row, kind=str(get('Loại')))
    return wb, ws, head, specs


# ---------- Xử lý ảnh ----------
def fit(im, w, h, fx=.5, fy=.5):
    """Cắt phủ kín khung w×h quanh điểm (fx, fy) của ảnh (mặc định giữa ảnh); không phóng to ảnh nhỏ hơn khung."""
    sw, sh = im.size
    scale = max(w / sw, h / sh)
    if scale > 1:  # ảnh nhỏ hơn yêu cầu: giữ tỉ lệ khung, lấy cỡ lớn nhất có thể
        k = min(sw / w, sh / h)
        w, h = int(w * k), int(h * k)
        scale = max(w / sw, h / sh)
    im = im.resize((max(1, round(sw * scale)), max(1, round(sh * scale))), Image.LANCZOS)
    x = min(max(0, round(im.width * fx - w / 2)), im.width - w)
    y = min(max(0, round(im.height * fy - h / 2)), im.height - h)
    return im.crop((x, y, x + w, y + h))


def focus(fn):
    """Điểm cắt ghi trong tên file: x30 = tâm ở 30% chiều ngang, y40 = 40% chiều dọc."""
    base = os.path.splitext(fn)[0].lower()
    fx = re.search(r'[-_ ]x(\d{1,3})(?=$|[-_ .])', base)
    fy = re.search(r'[-_ ]y(\d{1,3})(?=$|[-_ .])', base)
    return (min(int(fx.group(1)), 100) / 100 if fx else .5, min(int(fy.group(1)), 100) / 100 if fy else .5)

def contain(im, w, h):
    """Đặt trọn ảnh (nền trong suốt) vào khung w×h."""
    im = im.copy()
    im.thumbnail((w, h), Image.LANCZOS)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.paste(im, ((w - im.width) // 2, (h - im.height) // 2), im if im.mode == 'RGBA' else None)
    return out


# ---------- Xoá logo AI ở góc dưới phải ----------
# Ảnh tạo bằng Gemini có logo sao 4 cánh màu trắng ở góc dưới phải. Đo từ ảnh thật (ngang,
# dọc, vuông đều đúng): tâm logo cách mép phải và mép dưới 1/6 cạnh ngắn, bán kính 1/30.4
# cạnh ngắn, hình |x|^0.71 + |y|^0.71 <= 1, lớp trắng phủ 25–60%.
# Kiểm tra: so độ sáng ngay trong và ngay ngoài viền sao ở ~96 điểm; logo thật làm phía
# trong sáng hơn ở hầu hết các điểm. Xoá: logo nhạt thì tách lớp trắng ra (giữ nguyên vân
# nền), logo đậm thì vá bằng mảng nền bên cạnh theo đúng hình sao. Ảnh bị cắt lệch thì
# dùng cách dò dự phòng. Ảnh không có logo được giữ nguyên.
P = 0.71


def star_mask(w, h, cx, cy, r, ss=4):
    """Mặt nạ mềm (L) cỡ w×h của sao tâm (cx, cy) bán kính r, khử răng cưa."""
    big = Image.new('L', (w * ss, h * ss), 0)
    px = big.load()
    for y in range(h * ss):
        dy = abs((y + .5) / ss - cy) / r
        if dy >= 1:
            continue
        lim = (1 - dy ** P) ** (1 / P) * r
        for x in range(max(0, int((cx - lim) * ss)), min(w * ss, int((cx + lim) * ss) + 1)):
            px[x, y] = 255
    return big.resize((w, h), Image.BOX)


def edge_pairs(gray, cx, cy, r, n=96):
    """Lấy cặp (trong, ngoài) sát viền sao ở n điểm quanh viền."""
    px = gray.load()
    W, H = gray.size
    d = max(2, r * .08)
    out = []
    for i in range(n):
        t = 2 * math.pi * (i + .5) / n
        c, s = math.cos(t), math.sin(t)
        x = r * math.copysign(abs(c) ** (2 / P), c)
        y = r * math.copysign(abs(s) ** (2 / P), s)
        # pháp tuyến của |x|^p+|y|^p=1
        if abs(x) < 1e-6 or abs(y) < 1e-6:
            continue
        nx = math.copysign(abs(x / r) ** (P - 1), x)
        ny = math.copysign(abs(y / r) ** (P - 1), y)
        k = math.hypot(nx, ny)
        nx, ny = nx / k, ny / k
        xi, yi = cx + x - nx * d, cy + y - ny * d
        xo, yo = cx + x + nx * d, cy + y + ny * d
        if not (0 <= xo < W and 0 <= yo < H and 0 <= xi < W and 0 <= yi < H):
            continue
        out.append((px[int(xi), int(yi)], px[int(xo), int(yo)]))
    return out


def score(gray, cx, cy, r):
    pairs = edge_pairs(gray, cx, cy, r)
    if len(pairs) < 40:
        return 0, 0, 0
    hits = sum(1 for a, b in pairs if a > b + 3)
    alphas = sorted((a - b) / max(1, 255 - b) for a, b in pairs)
    return hits / len(pairs), alphas[len(alphas) // 2], sum(a - b for a, b in pairs) / len(pairs)


def find_logo(im):
    """Trả về (cx, cy, r, alpha) nếu ảnh có logo, hoặc None."""
    W, H = im.size
    s = min(W, H)
    pcx, pcy, pr = W - s / 6 - .5, H - s / 6 - .5, s / 30.4
    if pr < 6:
        return None
    gray = im.convert('L')
    best = None
    top = 0
    steps = (-1.5, -1, -.5, 0, .5, 1, 1.5)
    for dy in steps:
        for dx in steps:
            fr, al, diff = score(gray, pcx + dx, pcy + dy, pr)
            top = max(top, fr)
            if best is None or diff > best[5]:
                best = (fr, al, pcx + dx, pcy + dy, pr, diff)
    fr, al, cx, cy, r, _ = best
    if top < .85 or not (.2 <= al <= .8):
        return None
    return cx, cy, r, al


def remove_logo(im):
    """Trả về (ảnh đã xoá, (cx, cy, r, alpha)) hoặc (ảnh, None)."""
    found = find_logo(im)
    if not found:
        return patch_box(im)
    cx, cy, r, al = found
    if al >= .45:
        return patch_fill(im, cx, cy, r), (round(cx), round(cy), round(r, 1), round(al, 2))
    al = min(max(al, .15), .7)
    x0, y0 = int(cx - r * 1.3), int(cy - r * 1.3)
    n = int(r * 2.6) + 2
    rgb = im.convert('RGB')
    box = rgb.crop((x0, y0, x0 + n, y0 + n))
    m = star_mask(n, n, cx - x0, cy - y0, r * 1.03).filter(ImageFilter.GaussianBlur(max(.5, r / 70)))
    mp, bp = m.load(), box.load()
    fixed = box.copy()
    fp = fixed.load()
    for y in range(n):
        for x in range(n):
            w = mp[x, y] / 255 * al
            if w > 0:
                p = bp[x, y]
                fp[x, y] = tuple(max(0, min(255, round((p[i] - 255 * w) / (1 - w)))) for i in range(3))
    # Dải viền: còn sót vệt mảnh do lệch dưới 1px, trộn nhẹ với bản lọc trung vị
    band = ImageChops.subtract(m.filter(ImageFilter.MaxFilter(7)), m.filter(ImageFilter.MinFilter(5)))
    band = band.point(lambda v: 255 if v > 0 else 0).filter(ImageFilter.GaussianBlur(1))
    fixed = Image.composite(fixed.filter(ImageFilter.MedianFilter(5)), fixed, band)
    out = im.copy() if im.mode in ('RGB', 'RGBA') else im.convert('RGB')
    if out.mode == 'RGBA':
        fixed = fixed.convert('RGBA')
        fixed.putalpha(im.crop((x0, y0, x0 + n, y0 + n)).getchannel('A'))
    out.paste(fixed, (x0, y0))
    return out, (round(cx), round(cy), round(r, 1), round(al, 2))


def patch_fill(im, cx, cy, r):
    """Logo đậm: vá bằng mảng nền lân cận có vân khớp nhất với vành quanh logo."""
    W, H = im.size
    rgb = im.convert('RGB')
    h = int(r * 1.6)
    x0, y0, n = int(cx - h), int(cy - h), 2 * h + 1
    base = star_mask(n, n, cx - x0, cy - y0, r).point(lambda v: 255 if v > 0 else 0)
    grow = lambda px: base.filter(ImageFilter.MaxFilter(2 * max(1, int(px)) + 1))
    hole = grow(r * .12)
    ring = grow(r * .45)
    ring = ImageChops.subtract(ring, hole.point(lambda v: 255 if v > 0 else 0))
    target = rgb.crop((x0, y0, x0 + n, y0 + n))
    best = None
    for k in (1.0, 1.4, 1.9):
        d = int(r * 2.2 * k)
        for dx, dy in ((-d, 0), (0, -d), (-d, -d), (d, 0), (0, d), (d, -d), (-d, d), (d, d)):
            sx, sy = x0 + dx, y0 + dy
            if sx < 0 or sy < 0 or sx + n > W or sy + n > H:
                continue
            src = rgb.crop((sx, sy, sx + n, sy + n))
            err = ImageStat.Stat(ImageChops.difference(target, src).convert('L'), ring).mean[0]
            if best is None or err < best[0]:
                best = (err, src)
    if not best:
        return im
    feather = grow(r * .16).filter(ImageFilter.GaussianBlur(max(1, r / 20)))
    fixed = Image.composite(best[1], target, feather)
    out = im.copy() if im.mode in ('RGB', 'RGBA') else im.convert('RGB')
    if out.mode == 'RGBA':
        fixed = fixed.convert('RGBA')
        fixed.putalpha(im.crop((x0, y0, x0 + n, y0 + n)).getchannel('A'))
    out.paste(fixed, (x0, y0))
    return out


def find_logo_free(im):
    """Dự phòng cho ảnh đã bị cắt lệch: tìm sao 4 cánh trắng ở góc dưới phải theo hình và màu."""
    W, H = im.size
    # Vùng tìm: góc dưới phải
    rx0, ry0, rx1, ry1 = int(W * .70), int(H * .60), W, H
    reg = im.crop((rx0, ry0, rx1, ry1)).convert('L')
    # Thu nhỏ để chạy nhanh, giữ logo khoảng 30–50px
    k = max(1, round(W / 1400))
    small = reg.resize((reg.width // k, reg.height // k), Image.BILINEAR)
    sw = small.width
    bg = small.filter(ImageFilter.GaussianBlur(max(6, W // k // 60)))
    diff = ImageChops.subtract(small, bg)
    best = None
    for thr in (40, 30, 22, 15):
        mask = diff.point(lambda v: 255 if v > thr else 0)
        mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
        for comp in components(mask):
            x0, y0, x1, y1, n = comp
            w, h = x1 - x0, y1 - y0
            s = max(w, h)
            if not (W / k * .02 <= s <= W / k * .07):
                continue
            if not (.75 <= w / max(h, 1) <= 1.33):
                continue
            fill = n / (w * h)
            if not (.30 <= fill <= .70):  # sao 4 cánh lấp khoảng 40–55% khung
                continue
            if not star_shape(mask.crop((x0, y0, x1, y1))):
                continue
            if not neutral_box(im, (rx0 + x0 * k, ry0 + y0 * k, rx0 + x1 * k, ry0 + y1 * k)):
                continue
            cx, cy = rx0 + (x0 + x1) / 2 * k, ry0 + (y0 + y1) / 2 * k
            score = abs(cx - W * .907) + abs(cy - H * .833)
            if best is None or score < best[0]:
                best = (score, x0, y0, x1, y1)
        if best:
            break
    if not best:
        return None
    _, x0, y0, x1, y1 = best
    s = max(x1 - x0, y1 - y0)
    pad = max(2, s // 6)
    box = (rx0 + (x0 - pad) * k, ry0 + (y0 - pad) * k, rx0 + (x1 + pad) * k, ry0 + (y1 + pad) * k)
    return box


def star_shape(m):
    """Sao 4 cánh: ô giữa gần như đặc, 4 góc khung gần như trống."""
    w, h = m.size
    q = lambda box: ImageStat.Stat(m.crop(box)).mean[0] / 255
    cw, ch = max(1, w // 4), max(1, h // 4)
    centre = q((w // 2 - cw // 2, h // 2 - ch // 2, w // 2 + cw // 2 + 1, h // 2 + ch // 2 + 1))
    corners = [q((0, 0, cw, ch)), q((w - cw, 0, w, ch)), q((0, h - ch, cw, h)), q((w - cw, h - ch, w, h))]
    return centre > .85 and max(corners) < .15


def neutral_box(im, box):
    """Logo trắng làm sáng đều 3 kênh màu so với vành xung quanh (lá xanh, quả đỏ thì không)."""
    x0, y0, x1, y1 = [int(v) for v in box]
    w, h = x1 - x0, y1 - y0
    rgb = im.convert('RGB')
    inner = rgb.crop((x0 + w * 3 // 8, y0 + h * 3 // 8, x1 - w * 3 // 8, y1 - h * 3 // 8))
    outer = rgb.crop((x0 - w // 2, y0 - h // 2, x1 + w // 2, y1 + h // 2))
    ring = Image.new('L', outer.size, 255)
    ring.paste(0, (w // 4, h // 4, outer.width - w // 4, outer.height - h // 4))
    a = ImageStat.Stat(inner).mean
    b = ImageStat.Stat(outer, ring).mean
    d = [a[i] - b[i] for i in range(3)]
    lift = sum(d) / 3
    return lift > 12 and max(d) - min(d) < .45 * lift


def components(mask):
    """Tìm các vùng liền nhau (4 hướng) trong ảnh trắng đen nhỏ."""
    w, h = mask.size
    px = mask.load()
    seen = bytearray(w * h)
    out = []
    for y in range(h):
        for x in range(w):
            if px[x, y] and not seen[y * w + x]:
                stack = [(x, y)]
                seen[y * w + x] = 1
                x0 = x1 = x
                y0 = y1 = y
                n = 0
                while stack:
                    cx, cy = stack.pop()
                    n += 1
                    x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny] and not seen[ny * w + nx]:
                            seen[ny * w + nx] = 1
                            stack.append((nx, ny))
                if n >= 20:
                    out.append((x0, y0, x1 + 1, y1 + 1, n))
    return out


def patch_box(im):
    """Lấp vùng logo bằng mảng nền bên cạnh khớp nhất, viền hoà mềm. Trả về (ảnh, khung) hoặc (ảnh, None)."""
    box = find_logo_free(im)
    if not box:
        return im, None
    W, H = im.size
    x0, y0, x1, y1 = [int(v) for v in box]
    s = max(x1 - x0, y1 - y0)
    ring = s // 3
    # Vùng so khớp: khung logo mở rộng thêm một vành
    ox0, oy0, ox1, oy1 = x0 - ring, y0 - ring, x1 + ring, y1 + ring
    outer_w, outer_h = ox1 - ox0, oy1 - oy0
    ring_mask = Image.new('L', (outer_w, outer_h), 255)
    ring_mask.paste(0, (ring, ring, ring + (x1 - x0), ring + (y1 - y0)))
    rgb = im.convert('RGB')
    target = rgb.crop((ox0, oy0, ox1, oy1))
    best = None
    step = int(s * 1.15)
    for dx, dy in [(-step, 0), (step, 0), (0, -step), (0, step), (-step, -step), (step, -step),
                   (-step, step), (step, step), (-2 * step, 0), (0, -2 * step)]:
        sx0, sy0 = ox0 + dx, oy0 + dy
        if sx0 < 0 or sy0 < 0 or sx0 + outer_w > W or sy0 + outer_h > H:
            continue
        src = rgb.crop((sx0, sy0, sx0 + outer_w, sy0 + outer_h))
        d = ImageChops.difference(target, src).convert('L')
        err = ImageStat.Stat(d, ring_mask).mean[0]
        if best is None or err < best[0]:
            best = (err, src)
    if not best:
        return im, None
    src = best[1]
    # Mặt nạ hoà: đặc ở khung logo, mềm dần ra vành
    feather = Image.new('L', (outer_w, outer_h), 0)
    feather.paste(255, (ring // 2, ring // 2, outer_w - ring // 2, outer_h - ring // 2))
    feather = feather.filter(ImageFilter.GaussianBlur(ring / 3))
    patched = Image.composite(src, target, feather)
    out = im.copy()
    if out.mode == 'RGBA':
        patched = patched.convert('RGBA')
        patched.putalpha(im.crop((ox0, oy0, ox1, oy1)).getchannel('A'))
    out.paste(patched, (ox0, oy0))
    return out, (x0, y0, x1, y1)


def save_webp(im, path, kb):
    """Nén WebP chất lượng 80, hạ dần tới 55. Nếu vẫn vượt giới hạn dung lượng
    (ảnh nhiều chi tiết như sân phơi, tán lá, sỏi) thì khử nhiễu nhẹ rồi thu nhỏ
    từng bậc 10%, tối đa còn 80% để không mất nét. Vẫn vượt thì giữ bản nhẹ nhất và báo.
    Trả về (KB, chất lượng, kích thước thật)."""
    if im.mode not in ('RGB', 'RGBA'):
        im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
    steps = [(1, False, q) for q in (80, 75, 70, 65, 60, 55)]
    steps += [(s, True, q) for s in (1, .9, .8) for q in (60, 55, 50)]
    soft = None
    for scale, denoise, q in steps:
        out = im
        if denoise:
            soft = soft or im.filter(ImageFilter.MedianFilter(3))
            out = soft
        if scale < 1:
            out = out.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        out.save(path, 'WEBP', quality=q, method=6)
        size = os.path.getsize(path) / 1024
        if size <= kb:
            break
    return round(size), q, out.size


def shrunk_note(want, got):
    """Ghi chú khi ảnh đã bị thu nhỏ để vừa dung lượng."""
    return 'Thu nhỏ còn %d×%d (%d%%) cho vừa dung lượng' % (got[0], got[1], round(100 * got[0] / want[0]))


def open_image(path, keep_alpha):
    im = Image.open(path)
    im = ImageOps.exif_transpose(im)
    if keep_alpha and ('A' in im.getbands() or im.mode == 'P'):
        return im.convert('RGBA')
    return im.convert('RGB')


def open_clean(path, keep_alpha, name, notes, dry=False):
    """Mở ảnh trong anh-moi/, kiểm tra logo sao 4 cánh ở góc dưới phải.
    Có logo: xoá rồi mới dùng. Không có: dùng thẳng ảnh như cũ."""
    im, box = remove_logo(open_image(path, keep_alpha))
    if box:
        notes.append('Đã xoá logo AI ở góc dưới phải')
        say('  ✦ %s: có logo sao 4 cánh ở góc dưới phải, %s.' % (name, 'sẽ xoá' if dry else 'đã xoá trước khi dùng'))
    else:
        say('  · %s: không có logo, dùng thẳng.' % name)
    return im


def digest(path):
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]


def parse_name(fn):
    base, ext = os.path.splitext(fn)
    m = re.match(r'(?i)^(e\d-[tnl]|d\d-\d|[a-gv]\d{1,2})(?=$|[-_ .])(.*)$', base)
    if not m:
        return None
    id_ = m.group(1).upper()
    rest = m.group(2).lower()
    tags = set(re.split(r'[-_ .]+', rest)) - {''}
    return id_, 'm' in tags, 'ai' in tags, ext.lower()


def process_inbox(specs, manifest, dry):
    os.makedirs(DONE, exist_ok=True)
    files = sorted(f for f in os.listdir(INBOX) if os.path.isfile(os.path.join(INBOX, f)) and not f.startswith('.'))
    if not files:
        say('anh-moi/ đang trống.')
    jobs, mobiles = {}, {}
    for f in files:
        p = parse_name(f)
        if not p:
            skip(f, '', 'tên file không bắt đầu bằng mã ảnh (ví dụ A1, B3, D2-1, E1-N). Bỏ qua.', dry)
            continue
        id_, is_m, is_ai, ext = p
        if ext in VIDEO_EXT:
            skip(f, id_, 'video chưa tự đưa vào được, để nguyên trong anh-moi/.', dry)
            continue
        if ext not in IMAGE_EXT:
            skip(f, id_, 'định dạng %s chưa hỗ trợ (dùng JPG, PNG, WebP, TIFF). Bỏ qua.' % ext, dry)
            continue
        if id_ not in specs:
            skip(f, id_, 'mã %s không có trong quan-ly-anh.xlsx. Bỏ qua.' % id_, dry)
            continue
        (mobiles if is_m else jobs)[id_] = (f, is_ai)
    for id_ in mobiles:
        if id_ not in jobs and id_ not in manifest:
            skip(mobiles[id_][0], id_, 'có bản điện thoại nhưng chưa có ảnh chính. Bỏ qua.', dry)
    done = []
    for id_, (f, is_ai) in jobs.items():
        sp = specs[id_]
        src = os.path.join(INBOX, f)
        alpha = sp['height_only'] or id_.endswith('-N')
        warn = []
        im = open_clean(src, alpha, f, warn, dry)
        if sp['height_only']:
            h = min(sp['h'], im.height)
            out = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
        elif sp['w']:
            out = fit(im, sp['w'], sp['h'], *focus(f))
        else:
            out = im
        if out.size != (sp['w'] or out.width, sp['h'] or out.height) and not sp['height_only']:
            warn.append('Ảnh nhỏ hơn yêu cầu %d×%d' % (sp['w'], sp['h']))
            say('  ⚠ %s: ảnh nhỏ hơn yêu cầu %d×%d, chỉ ra được %d×%d.' % (f, sp['w'], sp['h'], *out.size))
        if sp['height_only'] and im.height < sp['h']:
            warn.append('Ảnh thấp hơn yêu cầu %dpx' % sp['h'])
        if is_ai:
            warn.append('Ảnh AI: trang ghi "Ảnh minh hoạ"')
        action = 'Thay ảnh' if id_ in manifest else 'Thêm ảnh'
        entry = dict(file=sp['fname'], w=out.width, h=out.height, ai=is_ai, src=f, at=now(), warn=warn)
        if not dry:
            path = os.path.join(IMG_DIR, sp['fname'])
            entry['kb'], q, got = save_webp(out, path, sp['kb'])
            entry['v'] = digest(path)
            if got != out.size:
                entry['w'], entry['h'] = got
                warn.append(shrunk_note(out.size, got))
                say('  ↓ %s: %s.' % (f, shrunk_note(out.size, got)))
            if entry['kb'] > sp['kb']:
                warn.append('%dKB, vượt giới hạn %dKB' % (entry['kb'], sp['kb']))
                say('  ⚠ %s: %dKB, vẫn vượt giới hạn %dKB dù đã nén tới chất lượng %d.' % (f, entry['kb'], sp['kb'], q))
        # Bản điện thoại
        if sp['mw']:
            mf = mobiles.get(id_)
            mnotes = []
            mim = open_clean(os.path.join(INBOX, mf[0]), alpha, mf[0], mnotes, dry) if mf else im
            if mnotes and not any(w.startswith('Đã xoá logo') for w in warn):
                warn.append(mnotes[0] + ' (bản điện thoại)')
            mout = fit(mim, sp['mw'], sp['mh'], *focus(mf[0] if mf else f))
            mname = sp['fname_m'] or sp['fname'].replace('.webp', '-m.webp')
            entry.update(m=mname, mw=mout.width, mh=mout.height, m_src=mf[0] if mf else '(tự cắt)')
            if not mf:
                fx, fy = focus(f)
                warn.append('Bản điện thoại tự cắt từ giữa ảnh, nên xem lại' if (fx, fy) == (.5, .5) else
                            'Bản điện thoại tự cắt quanh điểm x%d y%d' % (fx * 100, fy * 100))
            if not dry:
                mpath = os.path.join(IMG_DIR, mname)
                entry['mkb'], _, mgot = save_webp(mout, mpath, sp['kb'])
                entry['mv'] = digest(mpath)
                entry['mw'], entry['mh'] = mgot
        manifest[id_] = entry
        done.append(id_)
        if not dry:
            log(id_, action, src=f + (' + ' + mobiles[id_][0] if id_ in mobiles else ''), entry=entry)
        say('  ✓ %s → assets/img/%s (%d×%d%s%s)' % (f, sp['fname'], entry['w'], entry['h'],
            ', %dKB' % entry['kb'] if 'kb' in entry else '', ', có bản điện thoại' if sp['mw'] else ''))
        if not dry:
            for name in [f] + ([mobiles[id_][0]] if id_ in mobiles else []):
                dst = os.path.join(DONE, name)
                if os.path.exists(dst):
                    b, e = os.path.splitext(name)
                    dst = os.path.join(DONE, '%s-%s%s' % (b, datetime.datetime.now().strftime('%Y%m%d-%H%M%S'), e))
                shutil.move(os.path.join(INBOX, name), dst)
    # Bản điện thoại gửi riêng cho ảnh đã có từ trước
    for id_, (f, _) in mobiles.items():
        if id_ in jobs or id_ not in manifest or not specs[id_]['mw']:
            continue
        sp = specs[id_]
        mout = fit(open_clean(os.path.join(INBOX, f), False, f, [], dry), sp['mw'], sp['mh'], *focus(f))
        mname = sp['fname_m'] or sp['fname'].replace('.webp', '-m.webp')
        if not dry:
            mpath = os.path.join(IMG_DIR, mname)
            kb, _, mgot = save_webp(mout, mpath, sp['kb'])
            e = manifest[id_]
            e.update(m=mname, mw=mgot[0], mh=mgot[1], mkb=kb, mv=digest(mpath), m_src=f, at=now())
            e['warn'] = [w for w in e.get('warn', []) if not w.startswith('Bản điện thoại tự cắt')]
            log(id_, 'Thay bản điện thoại', src=f, entry=e)
            shutil.move(os.path.join(INBOX, f), os.path.join(DONE, f))
        say('  ✓ %s → bản điện thoại của %s' % (f, id_))
        done.append(id_)
    return done


def derive_crops(specs, manifest, dry):
    """Nhóm G: cắt ảnh nhỏ từ ảnh gốc khi ảnh gốc mới hơn (hoặc chưa có ảnh nhỏ)."""
    made = []
    for id_, sp in specs.items():
        if sp['group'] != 'G' or not sp['ref'] or sp['ref'] not in manifest or not sp['w']:
            continue
        mine, src = manifest.get(id_), manifest[sp['ref']]
        if mine and not mine.get('from'):
            continue  # đã có ảnh nhỏ cắt tay, giữ nguyên
        if mine and mine.get('from_v') == src.get('v'):
            continue
        src_path = os.path.join(IMG_DIR, src['file'])
        if dry and not os.path.exists(src_path):
            say('  ✓ %s: sẽ cắt từ %s (%d×%d)' % (id_, sp['ref'], sp['w'], sp['h']))
            continue  # chế độ kiểm tra: ảnh gốc chưa được ghi ra
        im = open_image(src_path, True)
        out = contain(im, sp['w'], sp['h']) if im.mode == 'RGBA' else fit(im, sp['w'], sp['h'])
        entry = dict(file=sp['fname'], w=out.width, h=out.height, ai=src.get('ai', False),
                     **{'from': sp['ref'], 'from_v': src.get('v')}, at=now(),
                     warn=['Tự cắt từ %s, nên xem lại chỗ cắt' % sp['ref']])
        if not dry:
            path = os.path.join(IMG_DIR, sp['fname'])
            entry['kb'], _, got = save_webp(out, path, sp['kb'])
            entry['w'], entry['h'] = got
            entry['v'] = digest(path)
        manifest[id_] = entry
        made.append(id_)
        if not dry:
            log(id_, 'Tự cắt từ %s' % sp['ref'], src=src.get('src', ''), entry=entry)
        say('  ✓ %s: cắt từ %s → assets/img/%s (%d×%d)' % (id_, sp['ref'], sp['fname'], out.width, out.height))
    return made


def resolve(id_, specs, manifest):
    """Ảnh cho một chỗ đặt: ảnh của chính nó, hoặc ảnh được ghi 'dùng lại' trong Excel."""
    if id_ in manifest:
        return manifest[id_], None
    ref = specs.get(id_, {}).get('ref')
    if ref and ref in manifest and specs[id_]['group'] != 'G':
        return manifest[ref], ref
    return None, None


# ---------- Chèn vào HTML ----------
OPEN_TAG = re.compile(r'<(div|span)\b([^>]*\bdata-asset="([^"]+)"[^>]*)>')
INJECTED = re.compile(r'\s*(?:<picture class="ph__img"[^>]*>.*?</picture>|<img class="ph__img"[^>]*>)(?:<span class="ph__ai"[^>]*>.*?</span>)?', re.S)


def img_markup(entry, alt, eager, slot_id):
    src = 'assets/img/%s?v=%s' % (entry['file'], entry.get('v', '0'))
    load = ' fetchpriority="high"' if eager else ' loading="lazy"'
    img = '<img%s src="%s" alt="%s" width="%d" height="%d"%s decoding="async">' % (
        '' if entry.get('m') else ' class="ph__img" data-anh="%s"' % slot_id, src, html.escape(alt, quote=True),
        entry['w'], entry['h'], load)
    if entry.get('m'):
        msrc = 'assets/img/%s?v=%s' % (entry['m'], entry.get('mv', '0'))
        img = '<picture class="ph__img" data-anh="%s"><source media="(max-width: %dpx)" srcset="%s" width="%d" height="%d">%s</picture>' % (
            slot_id, MOBILE_MAX, msrc, entry['mw'], entry['mh'], img)
    if entry.get('ai'):
        img += '<span class="ph__ai" lang="vi">Ảnh minh hoạ</span>'
    return img


def clean_alt(t):
    return re.sub(r'\s+—\s+ảnh .*$', '', t).strip()


def slot_alt(inner, fallback):
    """Mô tả ảnh: lấy chú thích tiếng Việt của khối ảnh chờ (đúng ngữ cảnh từng trang), không có thì lấy cột Nội dung."""
    nxt = inner.find('data-asset=')
    m = re.search(r'class="ph__label[^"]*"><span lang="vi">([^<]+)</span>', inner[:nxt if nxt > 0 else 500][:500])
    if m:
        t = re.sub(r'^(Ảnh nền tạm|Ảnh tạm|Ảnh hoặc video tạm):\s*', '', html.unescape(m.group(1))).strip()
        if t and t.lower() not in ('ảnh', 'ảnh bài viết'):
            return t[0].upper() + t[1:]
    return fallback


def set_class(attrs, name, on):
    m = re.search(r'class="([^"]*)"', attrs)
    cls = [c for c in m.group(1).split() if c != name] + ([name] if on else [])
    return attrs[:m.start()] + 'class="%s"' % ' '.join(cls) + attrs[m.end():]


def render_pages(specs, manifest, dry):
    placed = {}
    for page in PAGES:
        path = os.path.join(ROOT, page)
        s = open(path, encoding='utf-8').read()
        out, pos = [], 0
        for m in OPEN_TAG.finditer(s):
            if m.start() < pos:
                continue
            attrs, slot = m.group(2), m.group(3)
            out.append(s[pos:m.start()])
            rest = s[m.end():]
            inj = INJECTED.match(rest)
            skip = inj.end() if inj else 0
            entry, via = resolve(slot, specs, manifest)
            attrs = set_class(attrs, 'has-img', bool(entry))
            attrs = set_class(attrs, 'is-ai', bool(entry and entry.get('ai')))
            out.append('<%s%s>' % (m.group(1), attrs))
            if entry:
                hidden = 'aria-hidden="true"' in attrs
                sp = specs.get(slot, {})
                if sp.get('group') == 'G' and sp.get('ref') in specs:
                    alt = clean_alt(specs[sp['ref']]['alt'])  # ảnh nhỏ: mô tả theo ảnh gốc
                else:
                    alt = slot_alt(rest[skip:], clean_alt(sp.get('alt', '')))
                alt = '' if hidden else alt
                out.append(img_markup(entry, alt, 'data-asset-eager' in attrs, slot))
                placed.setdefault(slot, []).append(page)
            pos = m.end() + skip
        out.append(s[pos:])
        new = ''.join(out)
        if new != s and not dry:
            open(path, 'w', encoding='utf-8').write(new)
    return placed


def write_manifest(specs, manifest, dry):
    if dry:
        return
    with open(MANIFEST, 'w', encoding='utf-8') as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=1, sort_keys=True)
    # Bản cho JavaScript (ảnh in theo giai đoạn ở trang chủ do JS vẽ)
    pub = {}
    for id_ in specs:
        entry, _ = resolve(id_, specs, manifest)
        if entry:
            pub[id_] = dict(src='assets/img/%s?v=%s' % (entry['file'], entry.get('v', '0')), w=entry['w'],
                            h=entry['h'], alt=specs[id_]['alt'], ai=bool(entry.get('ai')))
    body = json.dumps(pub, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    with open(MANIFEST_JS, 'w', encoding='utf-8') as fh:
        fh.write('/* Tự sinh bởi cong-cu/dua-anh-vao-web.py. Không sửa tay. */\nwindow.ANH = %s;\n' % body)
    v = hashlib.sha1(body.encode()).hexdigest()[:8]
    p = os.path.join(ROOT, 'index.html')
    s = open(p, encoding='utf-8').read()
    s2 = re.sub(r'assets/img/anh\.js\?v=[\w]+', 'assets/img/anh.js?v=' + v, s)
    if s2 != s:
        open(p, 'w', encoding='utf-8').write(s2)


AUTO_COLS = [  # cột lệnh tự ghi, thêm vào cuối sheet Danh sách nếu chưa có
    ('Kích thước thực tế', 14), ('Bản ĐT thực tế', 14), ('File gốc', 30), ('Cảnh báo', 34), ('Cập nhật lúc', 16)]
LOG_HEAD = [('Thời gian', 16), ('Mã', 8), ('Việc', 20), ('File gốc', 32), ('File trên web', 40),
            ('Kích thước', 12), ('Dung lượng (KB)', 12), ('Cảnh báo', 50)]


def ensure_columns(ws, head):
    from copy import copy
    from openpyxl.comments import Comment
    from openpyxl.styles import PatternFill
    from openpyxl.utils import get_column_letter
    tpl = ws.cell(row=4, column=head['Kích thước xuất'])
    added = False
    for name, width in AUTO_COLS:
        if name in head:
            continue
        c = ws.cell(row=4, column=ws.max_column + 1, value=name)
        c.font, c.border, c.alignment = copy(tpl.font), copy(tpl.border), copy(tpl.alignment)
        c.fill = PatternFill('solid', fgColor='1A4880')
        c.comment = Comment('Lệnh đưa ảnh (cong-cu/dua-anh-vao-web.py) tự ghi cột này. Không cần điền.', 'Ông Cao')
        ws.column_dimensions[get_column_letter(c.column)].width = width
        head[name] = c.column
        added = True
    if added:
        last = max(head.values())
        ws.auto_filter.ref = 'A4:%s%d' % (get_column_letter(last), ws.max_row)
    return head


def log_sheet(wb):
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.utils import get_column_letter
    if 'Nhật ký' in wb.sheetnames:
        return wb['Nhật ký']
    ws = wb.create_sheet('Nhật ký')
    ws['A1'] = 'Nhật ký đưa ảnh lên web'
    ws['A1'].font = Font(name='Arial', size=16, bold=True, color='13304F')
    ws['A2'] = 'Mỗi lần chạy lệnh đưa ảnh, mỗi việc ghi thêm một dòng (mới nhất ở cuối). Lệnh tự ghi, không cần điền.'
    ws['A2'].font = Font(name='Arial', size=10, italic=True, color='5B6B7C')
    for i, (name, width) in enumerate(LOG_HEAD, 1):
        c = ws.cell(row=4, column=i, value=name)
        c.font = Font(name='Arial', size=10, bold=True, color='FFFFFF')
        c.fill = PatternFill('solid', fgColor='13304F')
        c.alignment = Alignment(vertical='center', wrap_text=True)
        ws.column_dimensions[get_column_letter(i)].width = width
    ws.freeze_panes = 'A5'
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.tabColor = '13304F'
    return ws


def queue_log():
    """Excel đang mở: giữ nhật ký lại, lần chạy sau ghi bù."""
    if not LOG:
        return
    old = json.load(open(PENDING, encoding='utf-8')) if os.path.exists(PENDING) else []
    with open(PENDING, 'w', encoding='utf-8') as fh:
        json.dump(old + LOG, fh, ensure_ascii=False, indent=1)


def update_excel(wb, ws, head, specs, manifest, placed, dry):
    from openpyxl.styles import Alignment, Font
    if dry:
        return
    lock = os.path.join(ROOT, '~$' + os.path.basename(XLSX))
    if os.path.exists(lock):
        queue_log()
        say('\n⚠ quan-ly-anh.xlsx đang mở trong Excel nên chưa ghi được. Trang web đã cập nhật xong. '
            'Đóng Excel rồi chạy lại lệnh (không cần thêm ảnh), trạng thái và nhật ký sẽ được ghi bù.')
        return
    head = ensure_columns(ws, head)
    col = lambda name: head[name]
    cell_font, wrap = Font(name='Arial', size=10), Alignment(wrap_text=True, vertical='top')
    def put(r, name, v):
        c = ws.cell(row=r, column=col(name))
        c.value = v
        if name in dict(AUTO_COLS):
            c.font, c.alignment = cell_font, wrap
    for id_, sp in specs.items():
        entry, via = resolve(id_, specs, manifest)
        r = sp['row']
        status = ws.cell(row=r, column=col('Trạng thái'))
        if status.value == 'Bỏ':
            continue
        # Nhóm D do JavaScript vẽ ở trang chủ (đọc assets/img/anh.js), không nằm sẵn trong HTML
        if entry and (id_ in placed or sp['group'] == 'D'):
            status.value = 'Tạm dùng ảnh AI' if entry.get('ai') else 'Đã đưa lên trang'
        elif entry:
            status.value = 'Tạm dùng ảnh AI' if entry.get('ai') else 'Đã hậu kỳ'
        elif status.value in ('Đã đưa lên trang', 'Tạm dùng ảnh AI', 'Đã hậu kỳ'):
            status.value = 'Chưa bắt đầu'  # ảnh đã gỡ
        if entry:
            put(r, 'Tên file thực tế', entry['file'] + (' (dùng ảnh %s)' % via if via else ''))
            put(r, 'Dung lượng thực tế (KB)', entry.get('kb'))
            put(r, 'Kích thước thực tế', '%d×%d' % (entry['w'], entry['h']))
            put(r, 'Bản ĐT thực tế', '%d×%d' % (entry['mw'], entry['mh']) if entry.get('m') else None)
            put(r, 'File gốc', ('Dùng ảnh %s: ' % via if via else '') + (entry.get('src') or ('cắt từ ' + entry['from'] if entry.get('from') else '')))
            put(r, 'Cảnh báo', '; '.join(entry.get('warn', [])) or None)
            put(r, 'Cập nhật lúc', entry.get('at'))
            d = ws.cell(row=r, column=col('Ngày nhận'))
            if not d.value and entry.get('at'):
                d.value = datetime.date.fromisoformat(entry['at'][:10])
        elif ws.cell(row=r, column=col('Tên file thực tế')).value:
            for name in ('Tên file thực tế', 'Dung lượng thực tế (KB)', 'Ngày nhận', 'Kích thước thực tế',
                         'Bản ĐT thực tế', 'File gốc', 'Cảnh báo'):
                put(r, name, None)
            put(r, 'Cập nhật lúc', now())
    # Nhật ký: phần chờ từ lần trước + lần này
    pending = json.load(open(PENDING, encoding='utf-8')) if os.path.exists(PENDING) else []
    lw = log_sheet(wb)
    for e in pending + LOG:
        r = lw.max_row + 1
        for i, v in enumerate([e['t'], e['id'], e['action'], e['src'], e['file'], e['size'], e['kb'], e['warn']], 1):
            c = lw.cell(row=r, column=i, value=v if v not in ('', None) else None)
            c.font, c.alignment = cell_font, wrap
    try:
        from openpyxl.workbook.properties import CalcProperties
        wb.calculation = CalcProperties(fullCalcOnLoad=True)
        wb.save(XLSX)
        if os.path.exists(PENDING):
            os.remove(PENDING)
        n = len(pending) + len(LOG)
        say('\nĐã ghi trạng thái vào quan-ly-anh.xlsx%s.' % (', thêm %d dòng nhật ký' % n if n else ''))
    except PermissionError:
        queue_log()
        say('\n⚠ Không ghi được quan-ly-anh.xlsx (file đang bị khoá). Đóng Excel rồi chạy lại lệnh để ghi bù.')


def remove(ids, specs, manifest):
    for id_ in ids:
        id_ = id_.upper()
        entry = manifest.pop(id_, None)
        if not entry:
            say('  %s: chưa có ảnh trên trang.' % id_)
            continue
        for key in ('file', 'm'):
            if entry.get(key):
                p = os.path.join(IMG_DIR, entry[key])
                if os.path.exists(p):
                    os.remove(p)
        say('  ✓ Đã gỡ %s' % id_)
        log(id_, 'Gỡ ảnh', src=entry.get('src', ''), entry=dict(entry, kb=None, warn=[]))
        # Ảnh nhỏ tự cắt từ ảnh này cũng gỡ theo
        for g, e in list(manifest.items()):
            if e.get('from') == id_:
                remove([g], specs, manifest)


def main():
    ap = argparse.ArgumentParser(description='Đưa ảnh từ anh-moi/ vào trang web.')
    ap.add_argument('--xoa', nargs='+', metavar='MÃ', help='gỡ ảnh khỏi trang, ví dụ --xoa A1 B3')
    ap.add_argument('--kiem-tra', action='store_true', help='chỉ in tình trạng, không đổi file nào')
    a = ap.parse_args()
    dry = a.kiem_tra
    os.makedirs(INBOX, exist_ok=True)
    wb, ws, head, specs = read_specs()
    manifest = json.load(open(MANIFEST, encoding='utf-8')) if os.path.exists(MANIFEST) else {}
    if a.xoa:
        say('Gỡ ảnh:')
        remove(a.xoa, specs, manifest)
    else:
        say('Ảnh mới trong anh-moi/:')
        process_inbox(specs, manifest, dry)
        derive_crops(specs, manifest, dry)
    placed = render_pages(specs, manifest, dry)
    write_manifest(specs, manifest, dry)
    update_excel(wb, ws, head, specs, manifest, placed, dry)
    slots = sum(len(v) for v in placed.values())
    need = [i for i, sp in specs.items() if sp['kind'] == 'Ảnh' and not resolve(i, specs, manifest)[0]]
    say('\nĐang có ảnh: %d mã, hiện ở %d chỗ trên trang. Còn thiếu %d ảnh.' % (len(placed), slots, len(need)))
    if dry:
        say('(Chế độ kiểm tra: chưa đổi file nào.)')
    else:
        say('Xem thử: python3 -m http.server 8123 --bind 127.0.0.1  rồi mở http://localhost:8123')


if __name__ == '__main__':
    main()
