(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = function () { return root.lang === 'en' ? 'en' : 'vi'; };

  /* ---------- Cuộn: dùng cuộn gốc của trình duyệt ----------
     Bản 10kweb bỏ cuộn mượt giả lập: cuộn gốc phản hồi nhanh và quen tay nhất trên mọi thiết bị. */
  var smooth = { on: false, busy: function () { return false; } };

  /* ---------- Ngôn ngữ VI / EN ---------- */
  var langButtons = document.querySelectorAll('[data-set-lang]');
  function setLang(next) {
    root.lang = next;
    langButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.setLang === next)); });
    try { localStorage.setItem('ongcao-lang', next); } catch (e) {}
    renderSeason();
  }
  langButtons.forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });

  /* ---------- Ghi chú bản thử ---------- */
  var note = document.getElementById('draftNote');
  var draftClose = document.getElementById('draftClose');
  if (note && draftClose) draftClose.addEventListener('click', function () {
    note.hidden = true;
    try { sessionStorage.setItem('oc-draft-closed', '1'); } catch (e) {}
  });

  /* ---------- Header khi cuộn ---------- */
  var header = document.getElementById('header');
  function onScrollHeader() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Menu điện thoại ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- Menu thả xuống trên màn rộng ----------
     Học nhịp của mẫu "dropdown navigation": một viên nền mờ trượt theo mục đang rê,
     mũi tên xoay khi mở, một khung menu duy nhất co giãn và trượt sang mục mới
     thay vì đóng rồi mở lại. Cấu trúc header giữ nguyên: menu con dựng bằng JS từ
     dữ liệu dưới đây, nên 7 file HTML không phải sửa. Mở được bằng chuột và bàn phím;
     màn hẹp (nút "Menu") giữ danh sách cũ. */
  (function () {
    var wide = window.matchMedia('(min-width: 1181px)');
    function t(vi, en) { return '<span lang="vi">' + vi + '</span><span lang="en">' + en + '</span>'; }
    // Icon nét mảnh 24 × 24, cùng nét với icon của trang
    var I = {
      book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>',
      pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>',
      seal: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
      bag: '<path d="M6 8h12l-1 12H7zM9 8V6.5a3 3 0 0 1 6 0V8"/>',
      bean: '<path d="M12 3.5c4 0 6.5 3.6 6.5 8.5s-2.5 8.5-6.5 8.5S5.5 16.9 5.5 12 8 3.5 12 3.5z"/><path d="M12 4c-2 3-2 5 0 8s2 5 0 8"/>',
      cup: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3"/>',
      drop: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5z"/>',
      spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
      cal: '<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
      flower: '<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8c-1.6-2.4-1.6-4.6 0-6.3 1.6 1.7 1.6 3.9 0 6.3zM12 14.2c1.6 2.4 1.6 4.6 0 6.3-1.6-1.7-1.6-3.9 0-6.3zM9.8 12c-2.4 1.6-4.6 1.6-6.3 0 1.7-1.6 3.9-1.6 6.3 0zM14.2 12c2.4-1.6 4.6-1.6 6.3 0-1.7 1.6-3.9 1.6-6.3 0z"/>',
      leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>',
      basket: '<path d="M4 10h16l-1.5 9h-13zM8 10l3-6M16 10l-3-6"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
      flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.4 2.6-5 3.4-8.4 1.8 1.2 2.4 3 2.4 4.4.9-.6 1.5-1.8 1.5-3.3 2.4 1.8 4.7 4.2 4.7 7.3 0 3.2-2.4 5.6-6 5.6z"/>',
      news: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
      mail: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4 7l8 6 8-6"/>',
      grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'
    };
    function n(roman) { return '<b class="navpanel__num">' + roman + '</b>'; }
    var MENU = {
      'lich-su': [{ h: t('Năm chương', 'Five chapters'), items: [
        ['lich-su.html#chuong-1', n('I'), t('Những năm đầu', 'The early years'), t('Chương I', 'Chapter I')],
        ['lich-su.html#chuong-2', n('II'), t('Đất mới ở Đắk Mil, Đức Lập', 'New land at Đắk Mil, Đức Lập'), t('Chương II', 'Chapter II')],
        ['lich-su.html#chuong-3', n('III'), t('Mẻ rang bằng tay', 'Roasting by hand'), t('Chương III', 'Chapter III')],
        ['lich-su.html#chuong-4', n('IV'), t('Giữ lời ông', 'Keeping his word'), t('Chương IV', 'Chapter IV')],
        ['lich-su.html#chuong-5', n('V'), t('Ông Cao Coffee hôm nay', 'Ông Cao Coffee today'), t('Chương V', 'Chapter V')]
      ] }],
      've-ong-cao': [{ h: t('Thương hiệu', 'The brand'), items: [
        ['ve-ong-cao.html#cau-chuyen', I.book, t('Câu chuyện thương hiệu', 'Our story'), t('Một nhà, một giống Robusta', 'One family, one Robusta')],
        ['ve-ong-cao.html#nguyen-tac', I.seal, t('Bốn điều nhà mình giữ', 'Four things we keep'), t('Cách nhà mình làm cà phê', 'How the family makes coffee')]
      ] }, { h: t('Nơi chốn', 'Places'), items: [
        ['ve-ong-cao.html#noi-chon', I.pin, t('Nông trại và cửa hàng', 'Farm and shop'), t('Rừng Lạnh, Đức An và TP.HCM', 'Rừng Lạnh, Đức An and HCMC')],
        ['ve-ong-cao.html#ca-phe', I.bean, t('Cà phê của nhà', 'Our coffee'), t('Bốn dòng sản phẩm', 'Four product lines')]
      ] }],
      'san-pham': [{ h: t('Theo loại', 'By type'), items: [
        ['san-pham.html#loc-hat-rang', I.bean, t('Hạt rang', 'Whole bean'), t('Tự xay theo cách pha', 'Grind for your brew')],
        ['san-pham.html#loc-bot', I.cup, t('Cà phê bột', 'Ground'), t('Xay sẵn cho phin', 'Ready for the phin')],
        ['san-pham.html#loc-drip', I.drop, t('Drip bag', 'Drip bag'), t('Túi lọc cho buổi sáng vội', 'For busy mornings')],
        ['san-pham.html#loc-hat-nhan', I.leaf, t('Hạt nhân', 'Green beans'), t('Chưa rang, cho người tự rang', 'Unroasted, for home roasters')]
      ] }, { h: t('Gợi ý', 'Guide'), items: [
        ['san-pham.html#danh-sach', I.grid, t('Tất cả sản phẩm', 'All products'), t('Một giống, bốn cách', 'One bean, four ways')],
        ['san-pham.html#chon-theo-cach-pha', I.spark, t('Chọn theo cách pha', 'Pick by brew method'), t('Phin, máy, cold brew…', 'Phin, espresso, cold brew…')]
      ] }],
      'van-hoa': [{ h: t('Văn hoá cà phê', 'Coffee culture'), items: [
        ['van-hoa.html#tu-phin-den-tach', I.book, t('Từ phin đến tách', 'From phin to cup'), t('Cách người Việt uống cà phê', 'How Vietnam drinks coffee')],
        ['van-hoa.html#meo-pha', I.spark, t('Mẹo pha ở nhà', 'Tips at home'), t('Nước, nhiệt độ, độ xay', 'Water, heat, grind')]
      ] }, { h: t('Hướng dẫn', 'How-to'), items: [
        ['van-hoa.html#pha', I.cup, t('Hướng dẫn pha', 'Brew guide'), t('Tám cách pha, có hẹn giờ', 'Eight methods, with a timer')]
      ] }],
      'mot-nam': [{ h: t('Năm giai đoạn', 'Five stages'), items: [
        ['mot-nam.html#giai-doan-1', I.flower, t('Hoa nở', 'Blossom'), t('Tháng 2–3', 'Feb–Mar')],
        ['mot-nam.html#giai-doan-2', I.leaf, t('Nuôi quả', 'Growing'), t('Tháng 4–10', 'Apr–Oct')],
        ['mot-nam.html#giai-doan-3', I.basket, t('Chín và hái', 'Harvest'), t('Tháng 11–1', 'Nov–Jan')]
      ] }, { h: '&nbsp;', items: [
        ['mot-nam.html#giai-doan-4', I.sun, t('Phơi', 'Drying'), t('Tháng 12–2', 'Dec–Feb')],
        ['mot-nam.html#giai-doan-5', I.flame, t('Rang', 'Roasting'), t('Quanh năm', 'All year')],
        ['mot-nam.html#ycal', I.cal, t('Lịch mùa vụ', 'Season calendar'), t('Cả năm trên một trang', 'The whole year at a glance')]
      ] }],
      'nhat-ky': [{ h: t('Bản tin', 'Newsletter'), items: [
        ['nhat-ky.html#bai-noi-bat', I.news, t('Bài nổi bật', 'Featured'), t('Chuyện mới nhất từ Đức An', 'The latest from Đức An')],
        ['nhat-ky.html#nhan-thu', I.mail, t('Nhận thư mỗi mùa', 'Get the seasonal letter'), t('Không gửi quảng cáo', 'No advertising')]
      ] }, { h: t('Chủ đề', 'Topics'), items: [
        ['nhat-ky.html#loc-nong-trai', I.leaf, t('Nông trại', 'Farm'), t('Mùa vụ và đất', 'Seasons and soil')],
        ['nhat-ky.html#loc-huong-dan', I.cup, t('Hướng dẫn', 'Guides'), t('Pha ngon hơn ở nhà', 'Better coffee at home')],
        ['nhat-ky.html#loc-cau-chuyen', I.book, t('Câu chuyện', 'Stories'), t('Người trong nhà', 'The family')]
      ] }]
    };

    var links = Array.prototype.slice.call(nav.querySelectorAll('a[data-page]'));
    if (!links.length) return;
    var CHEV = '<svg class="nav__chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
    var pill = document.createElement('span');
    pill.className = 'nav__pill'; pill.setAttribute('aria-hidden', 'true');
    nav.insertBefore(pill, nav.firstChild);
    var panel = document.createElement('div');
    panel.className = 'navpanel'; panel.id = 'navPanel';
    panel.innerHTML = '<span class="navpanel__bridge" aria-hidden="true"></span><div class="navpanel__box"><div class="navpanel__in"></div></div>';
    header.appendChild(panel);
    var bridge = panel.firstChild, box = panel.lastChild, inner = box.firstChild;

    links.forEach(function (a) {
      if (!MENU[a.dataset.page]) return;
      a.classList.add('has-sub');
      a.insertAdjacentHTML('beforeend', CHEV);
      a.setAttribute('aria-haspopup', 'true');
      a.setAttribute('aria-expanded', 'false');
      a.setAttribute('aria-controls', 'navPanel');
    });

    function render(key) {
      return MENU[key].map(function (col) {
        return '<div class="navpanel__col"><p class="navpanel__h">' + col.h + '</p><ul>' + col.items.map(function (it) {
          return '<li><a class="navpanel__item" href="' + it[0] + '"><span class="navpanel__ico">' +
            (it[1].indexOf('navpanel__num') > -1 ? it[1] : '<svg viewBox="0 0 24 24" aria-hidden="true">' + it[1] + '</svg>') +
            '</span><span class="navpanel__txt"><span class="navpanel__label">' + it[2] + '</span><span class="navpanel__desc">' + it[3] + '</span></span></a></li>';
        }).join('') + '</ul></div>';
      }).join('');
    }

    // Viên nền trượt theo mục đang rê hoặc đang mở
    function placePill(a) {
      if (!a) { pill.classList.remove('is-on'); return; }
      var first = !pill.classList.contains('is-on');
      if (first) pill.style.transition = 'none';
      pill.style.setProperty('--x', a.offsetLeft + 'px');
      pill.style.setProperty('--w', a.offsetWidth + 'px');
      if (first) { void pill.offsetWidth; pill.style.transition = ''; }
      pill.classList.add('is-on');
    }

    var openKey = null, openLink = null, closeT = null, quiet = false, touch = false;
    function open(a) {
      clearTimeout(closeT);
      var key = a.dataset.page;
      placePill(a);
      if (!MENU[key]) { close(true); placePill(a); return; }
      if (openKey === key) return;
      var wasOpen = panel.classList.contains('is-open');
      // Đổi nội dung, đo kích thước mới; khung trượt và co giãn từ vị trí cũ sang
      inner.classList.add('is-swap');
      inner.innerHTML = render(key);
      var w = inner.scrollWidth, h = inner.scrollHeight;
      var hr = header.getBoundingClientRect(), ar = a.getBoundingClientRect();
      var x = Math.min(Math.max(ar.left - hr.left - 12, 16), hr.width - w - 16);
      if (!wasOpen) box.style.transition = 'none';
      box.style.setProperty('--px', x + 'px');
      box.style.setProperty('--pw', w + 'px');
      box.style.setProperty('--ph', h + 'px');
      if (!wasOpen) { void box.offsetWidth; box.style.transition = ''; }
      // Cầu nối phủ từ đáy mục menu xuống khung, rộng đủ cả mục lẫn khung
      var bl = Math.min(x, ar.left - hr.left), br = Math.max(x + w + 2, ar.right - hr.left);
      bridge.style.left = bl + 'px'; bridge.style.width = (br - bl) + 'px';
      bridge.style.top = (ar.bottom - hr.bottom) + 'px'; bridge.style.height = (hr.bottom - ar.bottom + 10) + 'px';
      requestAnimationFrame(function () { inner.classList.remove('is-swap'); });
      panel.classList.add('is-open');
      if (openLink) openLink.setAttribute('aria-expanded', 'false');
      a.setAttribute('aria-expanded', 'true');
      openKey = key; openLink = a;
    }
    function close(now) {
      clearTimeout(closeT);
      var doClose = function () {
        panel.classList.remove('is-open');
        if (openLink) openLink.setAttribute('aria-expanded', 'false');
        openKey = null; openLink = null;
        placePill(nav.matches(':hover') ? nav.querySelector('a:hover') : null);
      };
      if (now) doClose(); else closeT = setTimeout(doClose, 220);
    }

    links.forEach(function (a) {
      a.addEventListener('pointerenter', function (e) { if (wide.matches && e.pointerType !== 'touch') open(a); });
      // Chuột đang nằm sẵn trên mục khi trang mới tải xong: chỉ cần nhích là mở
      a.addEventListener('pointermove', function (e) { if (wide.matches && e.pointerType !== 'touch' && openLink !== a) open(a); });
      // Chạm trên màn cảm ứng rộng: đi thẳng tới trang, không mở khung
      a.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; });
      a.addEventListener('focus', function () { if (wide.matches && !quiet && !touch) open(a); quiet = false; touch = false; });
      // Bấm sang trang khác: đóng ngay để khung không lọt vào hiệu ứng chuyển trang
      a.addEventListener('click', function () { close(true); placePill(null); });
      a.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' && openLink === a) {
          e.preventDefault();
          var f = panel.querySelector('.navpanel__item'); if (f) f.focus();
        }
      });
    });
    [nav, panel].forEach(function (el) {
      el.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') close(); });
      el.addEventListener('pointerenter', function () { clearTimeout(closeT); });
    });
    panel.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(panel.querySelectorAll('.navpanel__item'));
      var i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        var k = e.key === 'ArrowDown' ? 1 : -1;
        if (i + k < 0 && openLink) { openLink.focus(); return; }
        items[Math.min(items.length - 1, i + k)].focus();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && openKey) {
        var a = openLink, inside = panel.contains(document.activeElement);
        close(true);
        if (a && inside) { quiet = true; a.focus(); }
      }
    });
    header.addEventListener('focusout', function () {
      setTimeout(function () {
        var el = document.activeElement;
        if (!nav.contains(el) && !panel.contains(el)) { close(true); if (!nav.matches(':hover')) placePill(null); }
      }, 0);
    });
    panel.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      close(true); placePill(null);
      // Bấm lại đúng mục đang mở (cùng trang, cùng #): trình duyệt không báo hashchange, tự báo để bộ lọc chạy lại
      var u = new URL(a.href, location.href);
      if (u.pathname === location.pathname && u.hash && u.hash === location.hash) setTimeout(function () { window.dispatchEvent(new HashChangeEvent('hashchange')); }, 0);
    });
    // Rời trang hoặc quay lại bằng nút Back: luôn bắt đầu ở trạng thái đóng
    ['pageswap', 'pagehide'].forEach(function (ev) { window.addEventListener(ev, function () { close(true); placePill(null); }); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { close(true); placePill(null); } });
    wide.addEventListener('change', function () { close(true); });
    window.addEventListener('scroll', function () { if (openKey && !panel.matches(':hover') && !nav.matches(':hover')) close(true); }, { passive: true });
  })();

  /* ---------- Hero: 3 cảnh, thanh tiến trình, giai đoạn trái cà phê ---------- */
  var hero = document.getElementById('hero');
  if (hero) {
  var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero__slide'));
  var scenes = Array.prototype.slice.call(hero.querySelectorAll('.hero__scene'));
  var thumbs = Array.prototype.slice.call(hero.querySelectorAll('#heroThumbs .thumb'));
  var fills = thumbs.map(function (t) { return t.querySelector('.thumb__fill'); });
  var stageLayers = hero.querySelectorAll('.hero__stage');
  var stageChips = hero.querySelectorAll('#heroStages li:not([role="presentation"])');
  var stageList = document.getElementById('heroStages');
  var stagePill = stageList.querySelector('.hero__stages-pill');
  var stageLeads = hero.querySelectorAll('#heroStageLead .hero__lead-item');
  // Viên sáng trượt tới đúng vị trí và độ rộng của giai đoạn đang hiện
  function placeStagePill() {
    var chip = stageChips[curStage];
    if (!chip) return;
    stagePill.style.setProperty('--pill-x', chip.offsetLeft + 'px');
    stagePill.style.setProperty('--pill-w', chip.offsetWidth + 'px');
  }
  if ('ResizeObserver' in window) new ResizeObserver(placeStagePill).observe(stageList);
  var pauseBtn = document.getElementById('heroPause');
  var STAGE_SLIDE = 1;
  var idx = 0, elapsed = 0, last = null, curStage = 0, prevStage = 0;
  var userPaused = reduceMotion, hoverPaused = false;

  function duration(i) { return Number(slides[i].dataset.duration) || 7000; }
  slides.forEach(function (s, i) { s.style.setProperty('--slide-dur', duration(i) / 1000 + 's'); });

  function setStage(n) {
    curStage = n;
    stageLayers.forEach(function (l, k) { l.classList.toggle('is-on', k === n); });
    stageChips.forEach(function (c, k) {
      c.classList.toggle('is-on', k === n);
      if (k === n) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current');
    });
    stageLeads.forEach(function (lead, k) {
      lead.classList.toggle('is-on', k === n);
      if (k === n) lead.removeAttribute('aria-hidden'); else lead.setAttribute('aria-hidden', 'true');
    });
    prevStage = n;
    placeStagePill();
  }

  function go(i) {
    idx = (i + slides.length) % slides.length;
    elapsed = 0;
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === idx); });
    scenes.forEach(function (s, k) {
      var on = k === idx;
      s.classList.toggle('is-active', on);
      s.inert = !on;
    });
    thumbs.forEach(function (t, k) {
      t.classList.toggle('is-active', k === idx);
      if (k === idx) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
      fills[k].style.transform = 'scaleX(' + (k < idx ? 1 : 0) + ')';
    });
    setStage(0);
  }

  function frame(t) {
    if (last === null) last = t;
    var dt = Math.min(t - last, 100);
    last = t;
    if (!userPaused && !hoverPaused) elapsed += dt;
    var p = Math.min(elapsed / duration(idx), 1);
    fills[idx].style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (idx === STAGE_SLIDE) {
      var n = Math.min(Math.floor(p * stageLayers.length), stageLayers.length - 1);
      if (n !== curStage) setStage(n);
    }
    if (p >= 1) go(idx + 1);
    requestAnimationFrame(frame);
  }

  var pauseWave = null; // icon sóng trên nút tạm dừng (tạo sau khi có makeWave)
  function syncPaused() {
    var paused = userPaused || hoverPaused;
    hero.classList.toggle('is-paused', paused);
    if (pauseWave) pauseWave.setLive(!paused);
  }

  var PAUSE_TEXT = { pause: { vi: 'Tạm dừng', en: 'Pause' }, play: { vi: 'Phát tiếp', en: 'Play' } };
  function renderPause() {
    var t = userPaused ? PAUSE_TEXT.play : PAUSE_TEXT.pause;
    pauseBtn.setAttribute('aria-pressed', String(userPaused));
    pauseBtn.querySelector('[lang="vi"]').textContent = t.vi;
    pauseBtn.querySelector('[lang="en"]').textContent = t.en;
  }
  pauseBtn.addEventListener('click', function () {
    userPaused = !userPaused;
    renderPause();
    syncPaused();
  });

  thumbs.forEach(function (t, k) { t.addEventListener('click', function () { go(k); }); });

  // Tạm dừng khi người xem đang rê chuột hoặc dùng bàn phím ở thẻ kính / ảnh nhỏ
  function holdWhileUsing(el) {
    el.addEventListener('mouseenter', function () { hoverPaused = true; syncPaused(); });
    el.addEventListener('mouseleave', function () { hoverPaused = false; syncPaused(); });
    el.addEventListener('focusin', function () { hoverPaused = true; syncPaused(); });
    el.addEventListener('focusout', function () { hoverPaused = false; syncPaused(); });
  }
  holdWhileUsing(document.querySelector('.hero__thumbs'));

  go(0);
  renderPause();
  pauseWave = makeWave(pauseBtn);
  syncPaused();
  requestAnimationFrame(frame);

  /* ---------- Thẻ kính ở hero ---------- */
  var glass = document.getElementById('glass');
  var glassHover = false;
  holdWhileUsing(glass);
  glass.addEventListener('mouseenter', function () { glassHover = true; });
  glass.addEventListener('mouseleave', function () { glassHover = false; });
  glass.addEventListener('focusin', function () { glassHover = true; });
  glass.addEventListener('focusout', function () { glassHover = false; });
  glass.classList.add('is-in');

  var rotating = Array.prototype.slice.call(glass.querySelectorAll('[data-rotate]'));
  rotating.forEach(function (cell) {
    cell.querySelectorAll('.glass__face').forEach(function (f) { f.inert = !f.classList.contains('is-on'); });
  });
  function flip(cell) {
    var faces = cell.querySelectorAll('.glass__face');
    var cur = Array.prototype.findIndex.call(faces, function (f) { return f.classList.contains('is-on'); });
    var next = (cur + 1) % faces.length;
    faces.forEach(function (f, k) { f.classList.toggle('is-on', k === next); f.inert = k !== next; });
  }
  }

  /* ---------- Viền kính sáng theo con trỏ (kiểu Liquid Glass) ---------- */
  // Mỗi thẻ kính có một dải sáng chạy dọc viền. Góc của dải luôn hướng về con trỏ,
  // trượt mượt theo đường ngắn nhất; con trỏ đi nhanh thì dải dày và dài hơn rồi co lại.
  // Kiểm tra theo từng lần di chuyển (không chỉ một lần lúc tải trang): chỉ chạy với chuột hoặc bút,
  // và tắt nếu máy đang bật giảm chuyển động.
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  function lightAllowed(e) { return !motionQuery.matches && (e.pointerType === 'mouse' || e.pointerType === 'pen'); }
  var LIGHT_REST = { la: 315, w: 0.5, rim: 1, arc: 30, gx: 20, gy: 0 };
  // Áp dụng cho mọi vùng có data-light (hero, dải mùa vụ...)
  function setupLight(zone) {
    var lights = [];
    // Thu mọi thẻ kính chưa có viền sáng (gọi lại được khi trang vẽ thêm thẻ kính mới)
    function collect() {
      Array.prototype.forEach.call(zone.querySelectorAll('.lg:not([data-lit])'), function (el) {
        el.setAttribute('data-lit', '');
        var rim = document.createElement('span');
        rim.className = 'lg-rim';
        rim.setAttribute('aria-hidden', 'true');
        el.appendChild(rim);
        lights.push({
          el: el, off: false,
          cur: { la: LIGHT_REST.la, w: LIGHT_REST.w, rim: LIGHT_REST.rim, arc: LIGHT_REST.arc, gx: LIGHT_REST.gx, gy: LIGHT_REST.gy },
          tgt: { la: LIGHT_REST.la, w: LIGHT_REST.w, rim: LIGHT_REST.rim, arc: LIGHT_REST.arc, gx: LIGHT_REST.gx, gy: LIGHT_REST.gy }
        });
      });
    }
    collect();
    refreshLights = collect;

    {
      var px = 0, py = 0, lastMove = 0, lastX = 0, lastY = 0, running = false, inside = false;

      function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
      function angleDiff(a, b) { return ((b - a + 540) % 360) - 180; }

      function aim(speed) {
        var vh = window.innerHeight;
        lights.forEach(function (L) {
          var r = L.el.getBoundingClientRect();
          L.off = !r.width || r.bottom < -40 || r.top > vh + 40;
          if (L.off) return;
          var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          // Góc từ tâm thẻ tới con trỏ, theo quy ước của conic-gradient (0deg = phía trên)
          var la = (Math.atan2(px - cx, -(py - cy)) * 180 / Math.PI + 360) % 360;
          var dx = Math.max(r.left - px, 0, px - r.right);
          var dy = Math.max(r.top - py, 0, py - r.bottom);
          var dist = Math.sqrt(dx * dx + dy * dy);
          L.tgt.la = la;
          L.tgt.w = clamp(1 - dist / 420, 0.55, 1);
          L.tgt.gx = clamp((px - r.left) / r.width * 100, -10, 110);
          L.tgt.gy = clamp((py - r.top) / r.height * 100, -10, 110);
          // Di chuyển nhanh: dải sáng dày và dài hơn
          L.tgt.rim = Math.max(L.tgt.rim, 1 + clamp(speed * 0.6, 0, 0.8));
          L.tgt.arc = Math.max(L.tgt.arc, 30 + clamp(speed * 22, 0, 26));
        });
      }

      // Làm mượt theo thời gian thật (không phụ thuộc số khung hình mỗi giây)
      var lastT = null;
      function ease(tau, dt) { return 1 - Math.exp(-dt / tau); }

      function step(t) {
        var dt = lastT === null ? 16 : Math.min(t - lastT, 80);
        lastT = t;
        var kAngle = ease(110, dt), kGlow = ease(160, dt), kRim = ease(70, dt), kDecay = ease(280, dt), kSheen = ease(120, dt);
        var busy = false;
        lights.forEach(function (L) {
          if (L.off) return;
          var c = L.cur, g = L.tgt;
          // Độ dày và độ dài cung tự co lại khi con trỏ chậm hoặc dừng
          g.rim += (LIGHT_REST.rim - g.rim) * kDecay;
          g.arc += (LIGHT_REST.arc - g.arc) * kDecay;
          var d = angleDiff(c.la, g.la);
          c.la = (c.la + d * kAngle + 360) % 360;
          c.w += (g.w - c.w) * kGlow;
          c.rim += (g.rim - c.rim) * kRim;
          c.arc += (g.arc - c.arc) * kRim;
          c.gx += (g.gx - c.gx) * kSheen;
          c.gy += (g.gy - c.gy) * kSheen;
          if (Math.abs(d) > 0.1 || Math.abs(g.w - c.w) > 0.003 || Math.abs(c.rim - LIGHT_REST.rim) > 0.02 ||
              Math.abs(c.arc - LIGHT_REST.arc) > 0.1 || Math.abs(g.gx - c.gx) > 0.1 || Math.abs(g.gy - c.gy) > 0.1) busy = true;
          var s = L.el.style;
          s.setProperty('--la', c.la.toFixed(1) + 'deg');
          s.setProperty('--lgw', c.w.toFixed(3));
          s.setProperty('--rimw', c.rim.toFixed(2) + 'px');
          s.setProperty('--arc', c.arc.toFixed(1) + 'deg');
          s.setProperty('--gx', c.gx.toFixed(1) + '%');
          s.setProperty('--gy', c.gy.toFixed(1) + '%');
        });
        if (busy) requestAnimationFrame(step); else { running = false; lastT = null; }
      }
      function kick() { if (!running) { running = true; requestAnimationFrame(step); } }

      zone.addEventListener('pointermove', function (e) {
        if (!lightAllowed(e)) return;
        var now = performance.now();
        var dt = Math.max(now - lastMove, 8);
        var speed = Math.sqrt(Math.pow(e.clientX - lastX, 2) + Math.pow(e.clientY - lastY, 2)) / dt; // px mỗi ms
        lastMove = now; lastX = e.clientX; lastY = e.clientY;
        px = e.clientX; py = e.clientY; inside = true;
        aim(Math.min(speed, 3));
        kick();
      });
      zone.addEventListener('pointerleave', function () {
        inside = false;
        lights.forEach(function (L) {
          L.tgt.la = LIGHT_REST.la; L.tgt.w = LIGHT_REST.w; L.tgt.gx = LIGHT_REST.gx; L.tgt.gy = LIGHT_REST.gy;
        });
        kick();
      });
      // Khi cuộn trang, vị trí thẻ đổi so với con trỏ: tính lại góc
      window.addEventListener('scroll', function () { if (inside) { aim(0); kick(); } }, { passive: true });
    }
  }
  var refreshLights = function () {};
  // Bản 10kweb: chỉ thẻ kính lớn ở footer đón ánh sáng theo con trỏ
  var lightZone = document.querySelector('.footer');
  if (lightZone) setupLight(lightZone);

  /* ---------- Dữ liệu các giai đoạn trong năm ---------- */
  // Nội dung tạm: gia đình cần xác nhận tháng, mô tả và ảnh thật cho từng giai đoạn.
  var STAGES = [
    {
      status: { vi: 'Vườn Đức An đang trắng hoa', en: 'The orchard in Đức An is white with blossom' },
      title: { vi: 'Mùa hoa nở, tháng 2–3', en: 'Blossom season, Feb–Mar' },
      lead: { vi: 'Giữa mùa khô, sau những đợt tưới cây, hoa trắng nở kín cành và thơm khắp nông trại trong vài ngày, như lời chào của mùa mới.',
              en: 'In the middle of the dry season, after the watering of the trees, white blossom covers every branch and perfumes the farm for a few days, a greeting from the new season.' },
      photos: [
        { c: 'var(--sky-400)', vi: 'Cành trắng hoa', en: 'Branches in white' },
        { c: 'var(--sky-500)', vi: 'Tưới trước mùa hoa', en: 'Watering before the bloom' },
        { c: 'var(--sky-300)', vi: 'Ong ghé về vườn', en: 'Bees come to the orchard' }
      ]
    },
    {
      status: { vi: 'Từng quả non đang lớn dần trên cành', en: 'Young cherries are swelling on the branches' },
      title: { vi: 'Mùa nuôi quả, tháng 4–10', en: 'Growing season, Apr–Oct' },
      lead: { vi: 'Mùa mưa, quả căng dần trên cành. Cả nhà làm cỏ, bón phân, tỉa cành để cây giữ sức, và chăm lúa, ngô, khoai bên cạnh.',
              en: 'In the rainy season the cherries fill out. The family weeds, feeds and prunes so the trees keep their strength, and tends the rice, corn and sweet potato alongside.' },
      photos: [
        { c: 'var(--sky-700)', vi: 'Chùm quả xanh', en: 'Green cherries in clusters' },
        { c: 'var(--sky-600)', vi: 'Làm cỏ giữa các hàng', en: 'Weeding between the rows' },
        { c: 'var(--slate-500)', vi: 'Mưa chiều phủ nông trại', en: 'Afternoon rain over the farm' }
      ]
    },
    {
      status: { vi: 'Mùa hái đang vào ở Đức An', en: 'Harvest is under way in Đức An' },
      title: { vi: 'Mùa chín và hái, tháng 11–1', en: 'Harvest season, Nov–Jan' },
      lead: { vi: 'Quả dần đổi sang đỏ thắm. Cả nhà chỉ hái quả đã chín, đi nhiều lượt trên mỗi cây, như đợi từng quả tự chín đến đúng lúc.',
              en: 'The cherries turn a deep red. The family picks only what is ripe, going over each tree several times, as if waiting for every cherry to finish ripening in its own time.' },
      photos: [
        { c: 'var(--cherry-700)', vi: 'Quả đỏ trên cành', en: 'Ripe red on the branch', date: '12/11' },
        { c: 'var(--sky-700)', vi: 'Gùi cà phê vừa hái', en: 'A basket just picked', date: '10/11' },
        { c: 'var(--sky-300)', vi: 'Mẻ đầu trên sân phơi', en: 'The first batch on the drying yard', date: '08/11' }
      ]
    },
    {
      status: { vi: 'Sân phơi đang đầy nắng và gió', en: 'The drying yard is full of sun and wind' },
      title: { vi: 'Mùa phơi, tháng 12–2', en: 'Drying season, Dec–Feb' },
      lead: { vi: 'Quả vừa hái được trải đều trên sân phơi, dưới nắng và gió cao nguyên. Mỗi ngày được đảo bằng tay cho đến khi khô đều, không vội.',
              en: 'Freshly picked cherries are spread across the yard under the highland sun and wind, and turned by hand each day until they dry evenly, with no rush.' },
      photos: [
        { c: 'var(--sky-300)', vi: 'Sân phơi lúc bình minh', en: 'The yard at dawn' },
        { c: 'var(--sky-700)', vi: 'Đảo cà phê bằng cào', en: 'Raking the cherries' },
        { c: 'var(--sky-500)', vi: 'Thử độ khô bằng tay', en: 'Testing dryness by hand' }
      ]
    },
    {
      status: { vi: 'Xưởng nhỏ đang bốc hương', en: 'The little roastery is sending up its aroma' },
      title: { vi: 'Rang, quanh năm', en: 'Roasting, all year' },
      lead: { vi: 'Hạt khô được tách vỏ, rang từng mẻ nhỏ trong xưởng của gia đình quanh năm, rồi đóng gói khi mùi thơm vừa lên.',
              en: 'Dried beans are hulled and roasted in small batches in the family roastery all year, then packed while the aroma is at its peak.' },
      photos: [
        { c: 'var(--slate-400)', vi: 'Hạt sau khi tách vỏ', en: 'Green beans after hulling' },
        { c: 'var(--sky-700)', vi: 'Mẻ rang buổi sáng', en: 'The morning roast' },
        { c: 'var(--slate-500)', vi: 'Đóng gói ngay tại xưởng', en: 'Packing at the roastery' }
      ]
    }
  ];
  var STAGE_TEXT = {
    now: { vi: 'bây giờ', en: 'now' },
    pastSeason: { vi: 'mùa trước', en: 'last season' },
    live: { vi: 'Đang diễn ra', en: 'Live' }
  };

  // Tháng của từng giai đoạn (tạm). Giai đoạn hiện tại: giai đoạn đầu tiên khớp tháng này,
  // bỏ qua "Rang" vì diễn ra quanh năm.
  var STAGE_MONTHS = [[2, 3], [4, 5, 6, 7, 8, 9, 10], [11, 12, 1], [12, 1, 2], null];
  var month = new Date().getMonth() + 1;
  var nowIdx = STAGE_MONTHS.findIndex(function (m) { return m && m.indexOf(month) > -1; });
  if (nowIdx < 0) nowIdx = STAGE_MONTHS.length - 1;

  /* ---------- Icon sóng "đang diễn ra" ---------- */
  // Một đường sóng có đỉnh lớn ở giữa, chạy liên tục và "thở" nhẹ.
  // Khi người xem đang xem giai đoạn khác, sóng lặng dần thành đường thẳng.
  function makeWave(host) {
    var path = host.querySelector('path');
    var W = 44, H = 22, N = 44;
    var amp = 1, ampTarget = 1, phase = 0, last = null, visible = true, rafId = null;
    function draw(t) {
      var breathe = 0.82 + 0.18 * Math.sin(t / 700);
      var d = '';
      for (var i = 0; i <= N; i++) {
        var x = 2 + (W - 4) * i / N;
        var u = i / N;
        var env = Math.exp(-Math.pow((u - 0.58) / 0.16, 2)) + 0.18 * Math.exp(-Math.pow((u - 0.25) / 0.12, 2));
        var y = H / 2 - Math.sin(u * 18 - phase) * env * 8 * amp * breathe;
        d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
      }
      path.setAttribute('d', d);
    }
    function loop(t) {
      if (last === null) last = t;
      var dt = Math.min(t - last, 80); last = t;
      phase += dt * 0.006;
      amp += (ampTarget - amp) * (1 - Math.exp(-dt / 260));
      draw(t);
      rafId = visible ? requestAnimationFrame(loop) : null;
    }
    function start() { if (!rafId && !reduceMotion) { last = null; rafId = requestAnimationFrame(loop); } }
    if (reduceMotion) { draw(0); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
      }).observe(host);
    } else { start(); }
    return {
      setLive: function (live) {
        ampTarget = live ? 1 : 0.06;
        host.classList.toggle('is-paused', !live);
        if (reduceMotion) { amp = ampTarget; draw(0); }
      }
    };
  }
  // Vẽ lại các phần phụ thuộc ngôn ngữ (section hành trình gắn thêm vào hàm này)
  function renderSeason() {
    var glassSeason = document.getElementById('glassSeason');
    if (glassSeason) glassSeason.textContent = STAGES[nowIdx].status[lang()];
  }
  renderSeason();

  /* ---------- Section hành trình: một năm trên đường lượn ---------- */
  (function () {
    var section = document.getElementById('hanh-trinh');
    if (!section) return;
    var btns = Array.prototype.slice.call(section.querySelectorAll('.jnode'));
    var layers = Array.prototype.slice.call(section.querySelectorAll('.journey__layer'));
    var prints = Array.prototype.slice.call(section.querySelectorAll('.print'));
    var stageEl = document.getElementById('journeyStage');
    var leadEl = document.getElementById('journeyLead');
    var kickerEl = document.getElementById('journeyKicker');
    var backBtn = document.getElementById('journeyBack');
    var track = document.getElementById('journeyTrack');
    var done = document.getElementById('journeyDone');
    var linkPath = document.getElementById('journeyLink');
    var routePath = document.getElementById('journeyRoute');
    var etaEl = document.getElementById('journeyEta');
    var jWave = makeWave(document.getElementById('journeyWave'));
    var NODES = [[100, 300], [300, 140], [500, 300], [700, 140], [900, 300]];
    var TEXT = {
      live: { vi: 'Đang diễn ra', en: 'Happening now' },
      past: { vi: 'Xem lại giai đoạn', en: 'Another stage' },
      today: { vi: 'Hôm nay', en: 'Today' }
    };
    var today = new Date();
    var view = nowIdx;

    function todayLabel(l) {
      var d = today.getDate(), m = today.getMonth() + 1;
      if (l === 'en') {
        var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return TEXT.today.en + ', ' + MONTHS[m - 1] + ' ' + d;
      }
      return TEXT.today.vi + ', ' + (d < 10 ? '0' : '') + d + '/' + (m < 10 ? '0' : '') + m;
    }

    // Độ dài đường tính tới từng vòng tròn
    var total = track.getTotalLength();
    var nodeLen = NODES.map(function (n) {
      var best = 0, bestD = Infinity;
      for (var s = 0; s <= total; s += 2) {
        var p = track.getPointAtLength(s);
        var dd = (p.x - n[0]) * (p.x - n[0]) + (p.y - n[1]) * (p.y - n[1]);
        if (dd < bestD) { bestD = dd; best = s; }
      }
      return best;
    });
    var doneLen = nodeLen[nowIdx];
    var fromLen = nowIdx > 0 ? nodeLen[nowIdx - 1] : 0;

    // Icon vẽ dần bằng nét: đo độ dài thật của từng nét để ẩn rồi vẽ lại
    section.querySelectorAll('.jnode__ring svg path, .jnode__ring svg circle, .jnode__ring svg ellipse').forEach(function (shape) {
      var len = Math.ceil(shape.getTotalLength ? shape.getTotalLength() : 0) + 1;
      if (len > 1) { shape.style.setProperty('--len', String(len)); shape.classList.add('draw'); }
    });

    var DRAW_MS = 1800;
    done.style.strokeDasharray = total + ' ' + total;
    done.style.strokeDashoffset = String(total);
    var introDone = false;
    function runIntro() {
      if (introDone) return;
      introDone = true;
      btns.forEach(function (b) { b.classList.add('is-in'); });
      // Đường năm vẽ một lần, từ đầu năm tới hôm nay
      done.style.transition = reduceMotion ? 'none' : 'stroke-dashoffset ' + DRAW_MS + 'ms cubic-bezier(0.19, 1, 0.22, 1)';
      done.style.strokeDashoffset = String(total - doneLen);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var en = entries[0];
        if (en.isIntersecting) runIntro();
        if (!en.isIntersecting && view !== nowIdx) setView(nowIdx, true);
      }, { threshold: 0.25 }).observe(section);
    } else { runIntro(); }

    function showSegment(path, a, b, fromEnd, animate) {
      var seg = Math.max(b - a, 0);
      if (animate && !reduceMotion) {
        path.style.transition = 'none';
        path.style.strokeDasharray = '0 ' + total;
        path.style.strokeDashoffset = String(-(fromEnd ? b : a));
        void path.getBoundingClientRect();
        path.style.transition = '';
      }
      path.style.strokeDasharray = seg + ' ' + total;
      path.style.strokeDashoffset = String(-a);
    }
    var ETA = {
      soon: { vi: 'Còn khoảng {n} tháng', en: 'In about {n} months' },
      one: { vi: 'Còn khoảng 1 tháng', en: 'In about a month' },
      now: { vi: 'Đang trong mùa', en: 'In season now' },
      always: { vi: 'Quanh năm', en: 'All year' }
    };
    function etaText(k, l) {
      var m = STAGE_MONTHS[k];
      if (!m) return ETA.always[l];
      if (m.indexOf(month) > -1) return ETA.now[l];
      var diff = (m[0] - month + 12) % 12;
      return diff === 1 ? ETA.one[l] : ETA.soon[l].replace('{n}', diff);
    }
    // Xem giai đoạn khác: vẽ đường trắng từ hôm nay tới giai đoạn đó, kèm nhãn còn bao lâu
    function paintRoute() {
      if (view === nowIdx) {
        routePath.classList.remove('is-on');
        etaEl.classList.remove('is-on');
        return;
      }
      var a = Math.min(nodeLen[nowIdx], nodeLen[view]);
      var b = Math.max(nodeLen[nowIdx], nodeLen[view]);
      showSegment(routePath, a, b, view < nowIdx, true);
      routePath.classList.add('is-on');
      // Nhãn đặt ngay dưới viên đang xem
      var mapRect = etaEl.parentElement.getBoundingClientRect();
      var pill = btns[view].querySelector('.jnode__ring').getBoundingClientRect();
      etaEl.style.setProperty('--ex', (pill.left + pill.width / 2 - mapRect.left) + 'px');
      etaEl.style.setProperty('--ey', (pill.bottom - mapRect.top + 18) + 'px');
      etaEl.textContent = etaText(view, lang());
      etaEl.classList.remove('is-on');
      void etaEl.offsetWidth;
      etaEl.classList.add('is-on');
    }

    function paint() {
      var l = lang();
      var isNow = view === nowIdx;
      var st = STAGES[view];
      kickerEl.textContent = (isNow ? TEXT.live : TEXT.past)[l];
      stageEl.textContent = isNow ? STAGES[nowIdx].status[l] : st.title[l];
      leadEl.textContent = st.lead[l];
      backBtn.hidden = isNow;
      layers.forEach(function (layer, k) { layer.classList.toggle('is-on', k === view); });
      prints.forEach(function (fig, k) {
        var p = st.photos[k];
        fig.querySelector('.ph').style.setProperty('--ph', p.c);
        fig.querySelector('.ph__label').textContent = (l === 'en' ? 'Placeholder: ' : 'Ảnh tạm: ') + p[l].toLowerCase();
        var cap = fig.querySelector('figcaption');
        cap.textContent = p[l];
        var small = document.createElement('small');
        small.className = 'tam';
        small.textContent = isNow && p.date ? p.date : STAGE_TEXT.pastSeason[l];
        cap.appendChild(small);
      });
      btns.forEach(function (b, k) {
        var always = k === btns.length - 1;
        b.classList.toggle('is-now', k === nowIdx);
        b.classList.toggle('is-view', k === view && k !== nowIdx);
        b.classList.toggle('is-done', k < nowIdx);
        b.classList.toggle('is-future', k > nowIdx && !always);
        b.setAttribute('aria-selected', String(k === view));
        b.tabIndex = k === view ? 0 : -1;
        var badge = b.querySelector('.jnode__now');
        if (k === nowIdx) {
          if (!badge) { badge = document.createElement('span'); badge.className = 'jnode__now'; b.appendChild(badge); }
          badge.textContent = todayLabel(l);
        } else if (badge) { badge.remove(); }
      });
      document.getElementById('journeyDetail').setAttribute('aria-labelledby', 'jstage-' + view);
      jWave.setLive(isNow);
      paintRoute();
    }

    var timer;
    function setView(i, instant) {
      i = (i + btns.length) % btns.length;
      if (i === view) return;
      view = i;
      clearTimeout(timer);
      if (reduceMotion || instant) { paint(); return; }
      section.classList.add('is-swapping');
      timer = setTimeout(function () { paint(); section.classList.remove('is-swapping'); }, 200);
    }

    btns.forEach(function (b, k) {
      b.addEventListener('click', function () { setView(k); });
      b.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        var lo = nodeLen[Math.max(k - 1, 0)], hi = nodeLen[Math.min(k + 1, btns.length - 1)];
        showSegment(linkPath, lo, hi, false, false);
        linkPath.classList.add('is-on');
        if (btns[k - 1]) btns[k - 1].classList.add('is-linked');
        if (btns[k + 1]) btns[k + 1].classList.add('is-linked');
      });
      b.addEventListener('pointerleave', function () {
        linkPath.classList.remove('is-on');
        btns.forEach(function (x) { x.classList.remove('is-linked'); });
      });
      b.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = view + 1;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = view - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = btns.length - 1;
        if (next === null) return;
        e.preventDefault();
        setView(next);
        btns[(next + btns.length) % btns.length].focus();
      });
    });
    backBtn.addEventListener('click', function () { setView(nowIdx); btns[nowIdx].focus(); });


    paint();
    // Đổi ngôn ngữ thì vẽ lại section hành trình
    var renderSeasonBase = renderSeason;
    renderSeason = function () { renderSeasonBase(); paint(); };
  })();

  /* ---------- Dải sản phẩm dưới hero: đứng yên ----------
     Khung sản phẩm cao bằng 1/6 hero: đo chiều cao hero thật. Màn hẹp thì kéo ngang. */
  (function () {
    var heroEl = document.getElementById('hero');
    if (!heroEl || !document.getElementById('pstripTrack')) return;
    function syncHeroHeight() { root.style.setProperty('--hero-h', heroEl.offsetHeight + 'px'); }
    syncHeroHeight();
    window.addEventListener('resize', syncHeroHeight);
  })();

  /* ---------- Ảnh mở khi cuộn tới, dùng chung cho mọi trang ----------
     .rv-img: ảnh mở từ dưới lên rồi lùi về kích thước thật. Chữ không ẩn chờ cuộn:
     nội dung luôn có sẵn, chỉ ảnh có một nhịp mở. */
  (function () {
    var items = document.querySelectorAll('[data-rv], .rv-img');
    if (!('IntersectionObserver' in window) || reduceMotion) { Array.prototype.forEach.call(items, function (el) { el.classList.add('is-in'); }); }
    else {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      Array.prototype.forEach.call(items, function (el) { io.observe(el); });
    }
  })();

  /* ---------- Chuyển trang khi trình duyệt chưa có View Transitions ----------
     Trình duyệt mới dùng @view-transition trong CSS; trình duyệt cũ: trang mờ dần rồi mới chuyển. */
  (function () {
    if (reduceMotion || 'CSSViewTransitionRule' in window) return;
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
      e.preventDefault();
      root.classList.add('pt-leave');
      setTimeout(function () { location.href = url.href; }, 380);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) root.classList.remove('pt-leave'); });
  })();

  /* ---------- Hiện khi cuộn tới ---------- */
  function onceVisible(el, fn, threshold) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { fn(); io.disconnect(); } });
    }, { threshold: threshold || 0.4 });
    io.observe(el);
  }

  // Section văn hoá: nội dung và đường kẻ dọc hiện ra khi cuộn tới (một lần)
  var cultureEl = document.querySelector('.culture');
  if (cultureEl) onceVisible(cultureEl, function () { cultureEl.classList.add('is-in'); }, 0.15);

  if (cultureEl) {
    // Trạng thái trực tiếp theo giờ Việt Nam: nông trại đón khách thứ Hai – thứ Sáu, 8:00 – 16:00
    var farmStatus = document.getElementById('farmStatus');
    var shopStatus = document.getElementById('shopStatus');
    var farmWave = farmStatus ? makeWave(farmStatus.querySelector('.live-wave')) : null;
    var shopWave = shopStatus ? makeWave(shopStatus.querySelector('.live-wave')) : null;
    var STATUS = {
      open: { vi: 'Đang đón khách', en: 'Open for visits now' },
      closed: { vi: 'Ngoài giờ đón khách', en: 'Closed for visits now' },
      shop: { vi: 'Sắp khai trương, giữa năm 2027', en: 'Opening mid-2027' }
    };
    var farmOpenNow = function () {
      try {
        var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date());
        var wd = '', hr = 0;
        parts.forEach(function (p) { if (p.type === 'weekday') wd = p.value; if (p.type === 'hour') hr = Number(p.value); });
        return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(wd) > -1 && hr >= 8 && hr < 16;
      } catch (e) { return false; }
    };
    var paintStatus = function () {
      var l = lang();
      if (farmStatus) {
        var open = farmOpenNow();
        farmStatus.classList.toggle('is-open', open);
        farmStatus.querySelector('.place__status-text').textContent = (open ? STATUS.open : STATUS.closed)[l];
        farmWave.setLive(open);
      }
      if (shopStatus) {
        shopStatus.querySelector('.place__status-text').textContent = STATUS.shop[l];
        shopWave.setLive(false);
      }
    };
    paintStatus();
    setInterval(paintStatus, 60000);
    var renderSeasonPrev = renderSeason;
    renderSeason = function () { renderSeasonPrev(); paintStatus(); };
  }

  /* ---------- Ba section cuối: hiện khi cuộn tới ---------- */
  document.querySelectorAll('[data-reveal]').forEach(function (sec) {
    onceVisible(sec, function () { sec.classList.add('is-in'); }, 0.18);
  });

  /* ---------- Chuyện ông Cao: vòng tư liệu ----------
     Bản 10kweb: không tự chạy vòng, không chấm sáng, không trôi theo cuộn.
     Mốc đầu tiên mở sẵn; rê chuột hoặc dùng bàn phím để xem mốc khác. */
  (function () {
    var story = document.querySelector('.story');
    var orbit = document.getElementById('storyOrbit');
    if (!story || !orbit) return;
    var memos = Array.prototype.slice.call(orbit.querySelectorAll('.memo[data-i]'));
    var lines = Array.prototype.slice.call(orbit.querySelectorAll('.memo-line'));
    story.classList.add('is-in');
    var cur = -1;
    function show(i) {
      if (i === cur) return;
      cur = i;
      memos.forEach(function (m, k) { m.classList.toggle('is-on', k === i); });
      lines.forEach(function (l, k) { l.classList.toggle('is-on', k === i); });
    }
    if (memos.length) show(0);
    memos.forEach(function (m, k) {
      m.addEventListener('mouseenter', function () { show(k); });
      m.addEventListener('focus', function () { show(k); });
    });
  })();

  /* ---------- Footer: nền đứng yên, thẻ kính trượt lên phủ qua (nhịp học theo Delta) ---------- */
  (function () {
    var foot = document.querySelector('.footer');
    var pre = document.getElementById('footerPre');
    var panel = document.getElementById('footerPanel');
    var glass = document.getElementById('footerGlass');
    var hero = document.getElementById('footerHero');
    var bg = pre && pre.querySelector('.footer__bg');
    if (!foot || !pre || !panel || !glass || !hero || !bg) return;
    onceVisible(pre, function () { foot.classList.add('is-in'); }, 0.35);
    if (reduceMotion) return;

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    var KEYS = ['off', 'gi', 'gr', 'hs', 'ho', 'hy', 'bs', 'by'];
    var cur = null, tgt = {};

    // Giá trị đích theo vị trí cuộn. Thẻ kính: trễ hơn nội dung trang một đoạn rồi bắt kịp,
    // mép kính từ tràn ra ngoài khung co vào cách mép 16px, góc bo dần.
    function targets() {
      var vh = window.innerHeight, vw = window.innerWidth;
      var mobile = vw < 761;
      var ft = foot.getBoundingClientRect().top;
      var pt = ft + panel.offsetTop;                      // vị trí tự nhiên của thẻ (chưa tính độ trễ)
      // Nhịp bắt kịp tuyến tính như Delta: bắt đầu khi thẻ vừa ló lên, xong đúng lúc cuộn tới cuối trang
      var settle = vh - foot.offsetHeight + panel.offsetTop;   // vị trí của thẻ khi đã cuộn hết trang
      var p = clamp((vh * 0.95 - pt) / Math.max(vh * 0.95 - settle, 1), 0, 1);
      var OFF = mobile ? Math.min(90, vh * 0.11) : Math.min(150, vh * 0.17);
      var edge = mobile ? 8 : 16;
      tgt.off = (1 - p) * OFF;
      tgt.gi = -vw * 0.03 + p * (edge + vw * 0.03);
      tgt.gr = p * (mobile ? 16 : 20);
      // Câu slogan thu nhỏ và lùi lại khi thẻ kính kéo lên
      var s = clamp((vh - pt) / Math.max(vh - settle, 1), 0, 1);
      tgt.hs = 1 - s * 0.16;
      tgt.ho = 1 - s * 0.6;
      tgt.hy = -s * vh * 0.05;
      // Nền: phóng 1.1 và lệch lên khi footer còn ở dưới, về 1 khi footer chạm đỉnh màn hình
      var q = 1 - clamp(ft / vh, 0, 1);
      tgt.bs = 1.1 - q * 0.1;
      tgt.by = -(1 - q) * vh * 0.2;
    }
    function apply() {
      panel.style.transform = 'translate3d(0,' + cur.off.toFixed(2) + 'px,0)';
      glass.style.setProperty('--gi', cur.gi.toFixed(2) + 'px');
      glass.style.setProperty('--gr', cur.gr.toFixed(2) + 'px');
      hero.style.transform = 'translate3d(0,' + cur.hy.toFixed(2) + 'px,0) scale(' + cur.hs.toFixed(4) + ')';
      hero.style.opacity = cur.ho.toFixed(3);
      bg.style.transform = 'translate3d(0,' + cur.by.toFixed(2) + 'px,0) scale(' + cur.bs.toFixed(4) + ')';
    }
    // Làm mượt theo thời gian thật: mọi giá trị trôi dần về đích, tạo cảm giác có quán tính
    var running = false, lastT = null, TAU = smooth.on ? 70 : 140;
    function step(t) {
      var dt = lastT === null ? 16 : Math.min(t - lastT, 64);
      lastT = t;
      targets();
      var k = 1 - Math.exp(-dt / TAU), busy = false;
      KEYS.forEach(function (key) {
        var d = tgt[key] - cur[key];
        cur[key] += d * k;
        if (Math.abs(d) > (key === 'hs' || key === 'ho' || key === 'bs' ? 0.0005 : 0.05)) busy = true;
      });
      apply();
      if (busy) requestAnimationFrame(step); else { running = false; lastT = null; }
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(step); } }
    targets();
    cur = {}; KEYS.forEach(function (key) { cur[key] = tgt[key]; });
    apply();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
  })();

  /* ---------- Giỏ hàng (bản thử, chỉ đếm) ---------- */
  var count = 0;
  var countEl = document.getElementById('cartCount');
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2400);
  }
  document.querySelectorAll('[data-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      count += 1;
      countEl.textContent = String(count);
      countEl.classList.add('has-items', 'bump');
      setTimeout(function () { countEl.classList.remove('bump'); }, 250);
      showToast(lang() === 'en' ? 'Added ' + btn.dataset.add + ' to your cart' : 'Đã thêm ' + btn.dataset.add + ' vào giỏ');
    });
  });

  /* ---------- Đăng ký nhận tin ---------- */
  var form = document.getElementById('signup');
  var email = document.getElementById('email');
  var msg = document.getElementById('signupMsg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    email.setAttribute('aria-invalid', String(!ok));
    msg.classList.toggle('is-error', !ok);
    if (!ok) {
      msg.textContent = lang() === 'en' ? 'Enter a valid email, like name@email.com.' : 'Nhập email hợp lệ, ví dụ ten@email.com.';
      email.focus();
      return;
    }
    msg.textContent = lang() === 'en' ? 'Signed up. Your first letter arrives next season.' : 'Đã đăng ký. Lá thư đầu tiên sẽ đến vào mùa tới.';
    form.reset();
  });
  email.addEventListener('input', function () {
    email.removeAttribute('aria-invalid');
    msg.textContent = '';
    msg.classList.remove('is-error');
  });

  // Đồng bộ nút ngôn ngữ với ngôn ngữ đã lưu
  setLang(lang());
  window.OngCao = {
    lang: lang, reduceMotion: reduceMotion, onceVisible: onceVisible, makeWave: makeWave,
    stages: STAGES, stageMonths: STAGE_MONTHS, nowIdx: nowIdx,
    smoothScroll: smooth.on, refreshLights: function () { refreshLights(); }
  };
})();
