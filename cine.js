/* MMH Wikipedia v2.0 — bộ máy minh họa thủ thuật toàn màn hình.
   Bố cục: trái = danh sách dụng cụ · thiết bị theo quy trình (sáng lên theo bước) · giữa = hình giải phẫu biến đổi theo bước ·
   dưới = các bước theo quy trình kỹ thuật Bộ Y tế. Dụng cụ MANI = ảnh thật (img/p), dụng cụ khác = vector (inst.js).
   Kịch bản: window.STORIES[id] (stories.js). Mỗi bước có 1..n cảnh (shot): cam, tools (khung hình chính), fx (hiệu ứng mô), cap (chú thích).
   CINE.mount(el, story) ⇒ trình phát. Tua được (seek) chính xác: trạng thái mô = áp hiệu ứng các cảnh trước + cảnh hiện tại. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function sm(t) { return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function IM(k) { return (window.IMGMETA || {})[k] || null; }

  /* ---------- công cụ trong cảnh ---------- */
  // trả về {node, w, h, tip:[px,py], nat: hướng mũi gốc (độ)}
  function makeTool(spec) {
    var g = document.createElementNS(NS, 'g'), inner = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'cine-tool'); g.appendChild(inner);
    var w, h, tip, nat;
    if (spec.img) {
      var m = IM(spec.img) || { w: 1000, h: 200, tip: [0, .5, 180] };
      w = spec.w || 600; h = w * m.h / m.w;
      var t = spec.tip || m.tip || [0, .5, 180];
      tip = [t[0] * w, (spec.flipY ? 1 - t[1] : t[1]) * h]; nat = spec.nat != null ? spec.nat : (t[2] != null ? (spec.flipY ? -t[2] : t[2]) : 180);
      var im = document.createElementNS(NS, 'image');
      im.setAttribute('href', 'img/p/' + spec.img + '.webp'); im.setAttribute('width', w); im.setAttribute('height', h);
      im.setAttribute('preserveAspectRatio', 'none');
      if (spec.flipY) im.setAttribute('transform', 'translate(0 ' + h + ') scale(1 -1)'); // lật dọc (mũi móc hướng ra ngoài)
      inner.appendChild(im);
      if (spec.shadow !== false) inner.setAttribute('filter', 'url(#a-tool)');
    } else {
      var d = window.INST.tool(spec.inst); var s = (spec.w || d.w) / d.w;
      w = d.w * s; h = d.h * s; tip = [d.tip[0] * s, d.tip[1] * s]; nat = d.pt;
      inner.innerHTML = '<g transform="scale(' + s + ')">' + d.svg + '</g>';
      if (spec.shadow !== false) inner.setAttribute('filter', 'url(#a-tool)');
    }
    return { node: g, inner: inner, w: w, h: h, tip: tip, nat: nat, spec: spec };
  }
  function kfAt(kf, t, lin) {
    if (!kf || !kf.length) return null;
    if (t <= kf[0][0]) return kf[0];
    for (var i = 1; i < kf.length; i++) {
      if (t <= kf[i][0]) {
        var a = kf[i - 1], b = kf[i], u0 = clamp((t - a[0]) / ((b[0] - a[0]) || 1), 0, 1), u = lin && b[5] !== 'e' ? u0 : ease(u0), r = [t];
        for (var j = 1; j < Math.max(a.length, b.length); j++) r.push(lerp(a[j] == null ? (j === 4 ? 1 : 0) : a[j], b[j] == null ? (j === 4 ? 1 : 0) : b[j], u));
        return r;
      }
    }
    return kf[kf.length - 1];
  }
  function placeTool(T, k, time) {
    if (!k) { T.node.setAttribute('opacity', 0); return; }
    var x = k[1], y = k[2], a = k[3], o = k[4] == null ? 1 : k[4];
    if (T.spec.spin) { x += Math.sin(time / 23) * .8; y += Math.cos(time / 19) * .8; }
    // dụng cụ đi qua vết mổ: thân luôn xoay quanh vết mổ (điểm tựa), không đi lệch khỏi đường rạch
    if (T.spec.port) {
      var P0 = T.spec.port, C0 = T.spec.portC || [800, 470];
      var rP = Math.hypot(P0[0] - C0[0], P0[1] - C0[1]), rT = Math.hypot(x - C0[0], y - C0[1]), dd = Math.hypot(x - P0[0], y - P0[1]);
      var w = clamp((rP - rT) / 18, 0, 1) * clamp((dd - 4) / 14, 0, 1);
      if (w > 0) { var pa = Math.atan2(y - P0[1], x - P0[0]) * 180 / Math.PI, da = ((pa - a) % 360 + 540) % 360 - 180; a += da * w; }
    }
    if (T.spec.wiggle) a += Math.sin(time / 120) * T.spec.wiggle;
    T.node.setAttribute('opacity', o);
    T.node.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (a - T.nat).toFixed(2) + ') translate(' + (-T.tip[0]).toFixed(2) + ' ' + (-T.tip[1]).toFixed(2) + ')');
  }

  /* ---------- hiệu ứng mô ---------- */
  var LEN = new WeakMap();
  function fxApply(root, fx, p) {
    var el = root.querySelector('#' + fx.id); if (!el) return;
    var q = fx.lin ? p : sm(p), from = fx.from, to = fx.to;
    if (fx.k === 'draw') {
      var L = LEN.get(el); if (L == null) { try { L = el.getTotalLength(); } catch (e) { L = 1000; } LEN.set(el, L); el.style.strokeDasharray = L + ' ' + L; }
      var a = from == null ? 0 : from, b = to == null ? 1 : to;
      el.style.strokeDashoffset = (L * (1 - lerp(a, b, q))).toFixed(2);
      if (fx.show !== false) el.style.opacity = q > 0 || a > 0 ? 1 : 0;
    } else if (fx.k === 'fade') {
      el.style.opacity = lerp(from == null ? 0 : from, to == null ? 1 : to, q);
    } else if (fx.k === 'attr') {
      el.setAttribute(fx.attr, lerp(from, to, q).toFixed(3));
    } else if (fx.k === 'tf') {
      var f = from || [0, 0, 0, 1, 1], t = to || [0, 0, 0, 1, 1], c = fx.c || [0, 0];
      var v = f.map(function (x, i) { return lerp(x, t[i], q); });
      el.setAttribute('transform', 'translate(' + v[0].toFixed(2) + ' ' + v[1].toFixed(2) + ') rotate(' + v[2].toFixed(2) + ' ' + c[0] + ' ' + c[1] + ') translate(' + c[0] + ' ' + c[1] + ') scale(' + v[3].toFixed(4) + ' ' + (v[4] == null ? v[3] : v[4]).toFixed(4) + ') translate(' + (-c[0]) + ' ' + (-c[1]) + ')');
    }
  }

  /* ---------- dựng trình phát ---------- */
  function mount(el, S) {
    var shots = [], stepFirst = [];
    S.steps.forEach(function (st, si) {
      stepFirst.push(shots.length);
      st.shots.forEach(function (sh, k) { sh.si = si; sh.k = k; shots.push(sh); });
    });
    var KIT = {}; S.kit.forEach(function (k) { KIT[k.k] = k; });
    var GR = S.kitGroups || [['mani', 'Sản phẩm MANI'], ['tb', 'Thiết bị'], ['vp', 'Dụng cụ vi phẫu'], ['vt', 'Vật tư'], ['th', 'Thuốc']];
    var kitHtml = GR.map(function (g) {
      var items = S.kit.filter(function (k) { return (k.mani ? 'mani' : k.grp) === g[0]; });
      if (!items.length) return '';
      return '<div class="ck-g"><div class="ck-h">' + esc(g[1]) + '</div>' + items.map(function (k) {
        if (k.mani) return '<a class="ck-i mani" data-k="' + k.k + '" href="#/' + S.ck + '/sp/' + k.mani.g + '"><span class="ck-pic"><img src="img/p/' + k.mani.thumb + '.webp" alt="" loading="lazy"></span><span class="ck-t"><b>' + esc(k.mani.n) + '</b><small>' + esc(k.n) + '</small></span></a>';
        return '<div class="ck-i" data-k="' + k.k + '"><span class="ck-ic">' + (k.icon ? window.INST.icon(k.icon) : '') + '</span><span class="ck-t"><b>' + esc(k.n) + '</b>' + (k.d ? '<small>' + esc(k.d) + '</small>' : '') + '</span></div>';
      }).join('') + '</div>';
    }).join('');
    el.innerHTML =
      '<section class="cine" tabindex="0" aria-label="Minh họa ' + esc(S.title) + '">' +
      '<aside class="cine-kit"><div class="ck-top"><div class="ck-k">Dụng cụ · thiết bị</div><div class="ck-src">' + esc(S.qd) + '</div></div><div class="ck-list">' + kitHtml + '</div></aside>' +
      '<div class="cine-main"><div class="cine-stage"><div class="cine-ttl"><span>Minh họa thủ thuật</span><b>' + esc(S.short || S.title) + '</b></div>' +
      '<svg class="cine-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet"><defs></defs><g class="cine-views"></g><g class="cine-tools"></g></svg>' +
      '<div class="cine-inset" hidden><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><g class="cine-views"></g><g class="cine-tools"></g></svg><span class="ci-l"></span></div>' +
      '<div class="cine-reveal" hidden></div>' +
      '<div class="cine-cap"><div class="cc-step"></div><h3 class="cc-h"></h3><p class="cc-q"></p><div class="cc-mani"></div></div>' +
      '<div class="cine-ctl"><button class="cb-prev" aria-label="Bước trước"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button class="cb-play" aria-label="Phát / tạm dừng"><svg viewBox="0 0 24 24" class="i-pause"><rect x="6.5" y="5" width="3.6" height="14" rx="1"/><rect x="13.9" y="5" width="3.6" height="14" rx="1"/></svg><svg viewBox="0 0 24 24" class="i-play"><path d="M7 5l12 7-12 7z"/></svg></button><button class="cb-next" aria-label="Bước sau"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button><button class="cb-full" aria-label="Toàn màn hình"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>' +
      '</div>' +
      '<ol class="cine-steps">' + S.steps.map(function (st, i) { return '<li data-s="' + i + '"><button><span class="cs-n">' + (i + 1) + '</span><span class="cs-t">' + esc(st.label) + '</span><span class="cs-bar"><i></i></span></button></li>'; }).join('') + '</ol>' +
      '</div></section>';
    var root = el.querySelector('.cine'), svg = root.querySelector('.cine-svg'), views = svg.querySelector('.cine-views'), toolsG = svg.querySelector('.cine-tools');
    var inset = root.querySelector('.cine-inset'), isvg = inset.querySelector('svg'), iviews = isvg.querySelector('.cine-views'), itools = isvg.querySelector('.cine-tools');
    svg.querySelector('defs').outerHTML = window.ANAT.defs + window.INST.defs;
    // mỗi view 1 lớp (+ lớp phủ của kịch bản)
    var VL = {}, IVL = {};
    Object.keys(S.views).forEach(function (v) {
      var o = S.views[v] || {}, g = document.createElementNS(NS, 'g');
      g.setAttribute('data-view', v); g.innerHTML = window.ANAT.draw(v, o) + (S.overlay && S.overlay[v] ? '<g class="ov">' + S.overlay[v] + '</g>' : '');
      g.style.opacity = 0; views.appendChild(g); VL[v] = g;
      if (S.insetViews && S.insetViews.indexOf(v) >= 0) {
        var gi = document.createElementNS(NS, 'g'); gi.setAttribute('data-view', v); gi.innerHTML = g.innerHTML; iviews.appendChild(gi); IVL[v] = gi;
      }
    });
    // công cụ: dựng sẵn theo cảnh
    shots.forEach(function (sh) {
      sh.T = (sh.tools || []).map(function (sp) { var T = makeTool(sp); T.node.setAttribute('opacity', 0); (sp.inset ? itools : toolsG).appendChild(T.node); return T; });
    });
    var stepsEl = root.querySelectorAll('.cine-steps li'), kitEl = root.querySelectorAll('.ck-i');
    var cap = { step: root.querySelector('.cc-step'), h: root.querySelector('.cc-h'), q: root.querySelector('.cc-q'), mani: root.querySelector('.cc-mani') };
    var revealEl = root.querySelector('.cine-reveal');

    var cur = -1, t0 = 0, tShot = 0, playing = !RM, raf = 0, camFrom = null, lastStep = -1;
    function camOf(i) { for (var j = i; j >= 0; j--) if (shots[j].cam) return shots[j].cam; return [0, 0, 1600, 900]; }
    function viewOf(i) { for (var j = i; j >= 0; j--) if (shots[j].view) return shots[j].view; return Object.keys(S.views)[0]; }
    function durOf(sh) { return RM ? 900 : Math.round((sh.dur || 4200) * (sh.hero || sh.reveal || sh.demo ? 1 : (S.pace || 1))); }
    function words(s) { return esc(s).split(/(\s+)/).map(function (w, i) { return /^\s+$/.test(w) ? w : '<span style="--d:' + (i * 18) + 'ms">' + w + '</span>'; }).join(''); }

    function allFx(fn) { shots.forEach(function (sh, i) { (sh.fx || []).forEach(function (fx) { fn(fx, i); }); }); }
    function scope(fx) { return fx.inset ? isvg : svg; }
    function setState(i) {
      // trạng thái mô chính xác khi tua: đặt p=0 từ cuối về đầu, rồi p=1 cho các cảnh trước
      for (var j = shots.length - 1; j >= 0; j--) (shots[j].fx || []).forEach(function (fx) { fxApply(scope(fx), fx, 0); });
      for (var k = 0; k < i; k++) (shots[k].fx || []).forEach(function (fx) { fxApply(scope(fx), fx, 1); });
    }
    function enter(i, keepCam) {
      var prev = cur; cur = clamp(i, 0, shots.length - 1); var sh = shots[cur], st = S.steps[sh.si];
      camFrom = keepCam && prev >= 0 ? curCam() : camOf(prev < 0 ? cur : prev);
      if (prev < 0 || Math.abs(prev - cur) !== 1 || cur < prev) camFrom = prev < 0 ? camOf(cur) : camFrom;
      setState(cur);
      shots.forEach(function (s2, j) { s2.T.forEach(function (T) { if (j !== cur) T.node.setAttribute('opacity', 0); }); });
      t0 = performance.now(); tShot = 0;
      // bước
      stepsEl.forEach(function (li, j) { li.classList.toggle('on', j === sh.si); li.classList.toggle('done', j < sh.si); });
      var on = {}; (st.use || []).forEach(function (k) { on[k] = 1; }); (sh.use || []).forEach(function (k) { on[k] = 1; });
      var used = {}; S.steps.slice(0, sh.si).forEach(function (s0) { (s0.use || []).forEach(function (k) { used[k] = 1; }); });
      kitEl.forEach(function (n) { var k = n.getAttribute('data-k'); n.classList.toggle('on', !!on[k]); n.classList.toggle('used', !on[k] && !!used[k]); });
      var first = root.querySelector('.ck-i.on'); if (first && lastStep !== sh.si) { var L = root.querySelector('.ck-list'); if (L.scrollHeight > L.clientHeight + 4) L.scrollTo({ top: Math.max(0, first.offsetTop - L.offsetTop - 40), behavior: RM ? 'auto' : 'smooth' }); }
      // chú thích
      if (lastStep !== sh.si || sh.cap) {
        cap.step.innerHTML = 'Bước ' + (sh.si + 1) + '<span>/' + S.steps.length + '</span>' + (st.no ? ' · ' + esc(st.no) : '');
        cap.h.textContent = st.label;
        cap.q.innerHTML = words(sh.cap || st.q); cap.q.classList.remove('go'); void cap.q.offsetWidth; cap.q.classList.add('go');
      }
      var m = sh.mani || (sh.k === 0 ? st.mani : null);
      if (m) { cap.mani.innerHTML = '<a href="#/' + S.ck + '/sp/' + m.g + '"><img src="img/p/' + m.img + '.webp" alt=""><span><b>' + esc(m.n) + '</b>' + (m.code ? '<small>' + esc(m.code) + '</small>' : '') + (m.why ? '<em>' + esc(m.why) + '</em>' : '') + '</span></a>'; cap.mani.classList.remove('go'); void cap.mani.offsetWidth; cap.mani.classList.add('go'); }
      else if (lastStep !== sh.si) { cap.mani.innerHTML = ''; }
      lastStep = sh.si;
      // khung phụ (mặt cắt)
      if (sh.inset) { inset.hidden = false; inset.classList.toggle('lg', !!sh.inset.lg); Object.keys(IVL).forEach(function (v) { IVL[v].style.opacity = v === sh.inset.view ? 1 : 0; }); isvg.setAttribute('viewBox', sh.inset.cam.join(' ')); inset.querySelector('.ci-l').textContent = sh.inset.label || ''; }
      else inset.hidden = true;
      // giới thiệu sản phẩm toàn khung
      if (sh.demo) {
        var DM = sh.demo, DD = durOf(sh) / 1000, nP = (DM.pts || []).length;
        revealEl.hidden = false;
        revealEl.innerHTML = '<div class="cr-hero cr-demo"><div class="crd-stage"><svg class="crd-svg" viewBox="' + (DM.vb || '0 0 1000 640') + '" preserveAspectRatio="xMidYMid meet"><g class="crd-g"></g></svg></div>' +
          '<div class="crh-t"><div class="crh-k">' + esc(DM.k || 'Lợi ích khi thao tác') + '</div><h4>' + esc(DM.n) + '</h4>' + (DM.sub ? '<p class="crh-s">' + esc(DM.sub) + '</p>' : '') +
          '<ul>' + (DM.pts || []).map(function (t, j) { var at = (DM.at && DM.at[j] != null) ? DM.at[j] : (.12 + j * (.62 / Math.max(1, nP))); return '<li style="animation-delay:' + (at * DD).toFixed(2) + 's">' + esc(t) + '</li>'; }).join('') + '</ul>' +
          (DM.src ? '<p class="crh-c" style="animation-delay:' + (.8 * DD).toFixed(2) + 's">' + esc(DM.src) + '</p>' : '') + '</div></div>';
        sh._dg = revealEl.querySelector('.crd-g'); sh._dk = ''; var DX = window.DEMOS && window.DEMOS[DM.anim]; if (DX) { sh._dg.innerHTML = DX.init(DM); DX.frame(sh._dg, 0, DM); }
      } else if (sh.hero) {
        var H = sh.hero; revealEl.hidden = false;
        revealEl.innerHTML = '<div class="cr-hero"><div class="crh-pic"><img class="crh-main" src="img/p/' + H.img + '.webp" alt="">' + (H.img2 ? '<img class="crh-2" src="img/p/' + H.img2 + '.webp" alt="">' : '') + '</div>' +
          '<div class="crh-t"><div class="crh-k">Sản phẩm MANI ở bước này</div><h4>' + esc(H.n) + '</h4>' + (H.sub ? '<p class="crh-s">' + esc(H.sub) + '</p>' : '') +
          '<ul>' + (H.pts || []).map(function (t, j) { return '<li style="--i:' + j + '">' + esc(t) + '</li>'; }).join('') + '</ul>' + (H.code ? '<p class="crh-c" style="--i:' + (H.pts || []).length + '">' + esc(H.code) + '</p>' : '') +
          (H.g ? '<a class="crh-a" href="#/' + S.ck + '/sp/' + H.g + '">Xem nhóm sản phẩm</a>' : '') + '</div></div>';
      } else if (sh.reveal) { revealEl.hidden = false; revealEl.innerHTML = '<div class="cr-in">' + sh.reveal.map(function (r, j) { return '<figure style="--i:' + j + '"><img src="img/p/' + r.img + '.webp" alt=""><figcaption><b>' + esc(r.n) + '</b>' + (r.d ? '<small>' + esc(r.d) + '</small>' : '') + '</figcaption></figure>'; }).join('') + '</div>'; }
      else { revealEl.hidden = true; revealEl.innerHTML = ''; }
      root.classList.toggle('revealing', !!sh.reveal); root.classList.toggle('heroing', !!(sh.hero || sh.demo));
      frame(performance.now());
    }
    var camNow = [0, 0, 1600, 900];
    function curCam() { return camNow.slice(); }
    function frame(now) {
      var sh = shots[cur]; if (!sh) return;
      var D = durOf(sh); tShot = playing ? now - t0 : tShot; var p = clamp(tShot / D, 0, 1);
      // máy quay
      var to = camOf(cur), ct = clamp(tShot / (RM ? 1 : (sh.ct || 1300)), 0, 1), e = ease(ct), c = camFrom || to;
      var cam = [lerp(c[0], to[0], e), lerp(c[1], to[1], e), lerp(c[2], to[2], e), lerp(c[3], to[3], e)];
      if (!RM && sh.drift !== false) { var z = 1 - .018 * sm(p); var cx = cam[0] + cam[2] / 2, cy = cam[1] + cam[3] / 2; cam = [cx - cam[2] * z / 2, cy - cam[3] * z / 2, cam[2] * z, cam[3] * z]; }
      camNow = cam; svg.setAttribute('viewBox', cam.map(function (v) { return v.toFixed(2); }).join(' '));
      // chuyển lớp giải phẫu
      var v = viewOf(cur), pv = cur > 0 ? viewOf(cur - 1) : v, vf = v === pv ? 1 : sm(clamp(tShot / 700, 0, 1));
      if (v !== pv && sh.turn && !RM) {
        // chuyển góc nhìn kiểu xoay nhãn cầu: lớp cũ thu hẹp theo chiều ngang, lớp mới mở ra (cùng tâm khung hình)
        var tt = clamp(tShot / (sh.turnMs || 1400), 0, 1), cxT = cam[0] + cam[2] / 2, a1 = sm(clamp(tt * 2, 0, 1)), a2 = sm(clamp(tt * 2 - 1, 0, 1));
        Object.keys(VL).forEach(function (k) {
          if (k === pv) { VL[k].style.opacity = 1 - a1 * .35; VL[k].setAttribute('transform', 'translate(' + cxT + ' 0) scale(' + Math.max(.001, 1 - a1).toFixed(4) + ' 1) translate(' + (-cxT) + ' 0)'); VL[k].style.visibility = a1 >= 1 ? 'hidden' : ''; }
          else if (k === v) { VL[k].style.opacity = .65 + a2 * .35; VL[k].setAttribute('transform', 'translate(' + cxT + ' 0) scale(' + Math.max(.001, a2).toFixed(4) + ' 1) translate(' + (-cxT) + ' 0)'); VL[k].style.visibility = a2 <= 0 ? 'hidden' : ''; }
          else { VL[k].style.opacity = 0; VL[k].removeAttribute('transform'); VL[k].style.visibility = ''; }
        });
      } else Object.keys(VL).forEach(function (k) { VL[k].style.opacity = k === v ? vf : (k === pv ? 1 - vf : 0); VL[k].removeAttribute('transform'); VL[k].style.visibility = ''; });
      if (sh.demo && sh._dg && window.DEMOS && window.DEMOS[sh.demo.anim]) { var dk = p.toFixed(4); if (dk !== sh._dk) { sh._dk = dk; window.DEMOS[sh.demo.anim].frame(sh._dg, p, sh.demo); } }
      // hiệu ứng
      (sh.fx || []).forEach(function (fx) { var a = fx.t ? fx.t[0] : 0, b = fx.t ? fx.t[1] : 1; fxApply(scope(fx), fx, clamp((p - a) / ((b - a) || 1), 0, 1)); });
      // dụng cụ
      sh.T.forEach(function (T) { placeTool(T, kfAt(T.spec.kf, p, T.spec.lin), now); });
      // thanh tiến độ bước
      var si = sh.si, n = S.steps[si].shots.length, sp = (sh.k + p) / n;
      var bar = stepsEl[si].querySelector('i'); if (bar) bar.style.width = (sp * 100).toFixed(1) + '%';
      if (playing && p >= 1) {
        if (cur < shots.length - 1) enter(cur + 1); else { playing = false; root.classList.add('ended'); syncPlay(); }
      }
    }
    function loop(now) { frame(now); raf = requestAnimationFrame(loop); }
    function syncPlay() { root.classList.toggle('paused', !playing); }
    function play(on) { if (on && root.classList.contains('ended')) { root.classList.remove('ended'); enter(0); } playing = on; if (on) t0 = performance.now() - tShot; syncPlay(); }
    root.querySelector('.cb-play').onclick = function () { play(!playing); };
    root.querySelector('.cb-prev').onclick = function () { var si = shots[cur].si; enter(stepFirst[shots[cur].k > 0 || tShot > 1500 ? si : Math.max(0, si - 1)]); };
    root.querySelector('.cb-next').onclick = function () { var si = shots[cur].si; if (si < S.steps.length - 1) enter(stepFirst[si + 1]); };
    root.querySelector('.cb-full').onclick = function () { var f = el.querySelector('.cine'); if (document.fullscreenElement) document.exitFullscreen(); else if (f.requestFullscreen) f.requestFullscreen().catch(function () { root.classList.toggle('maxi'); }); else root.classList.toggle('maxi'); };
    stepsEl.forEach(function (li, j) { li.querySelector('button').onclick = function () { root.classList.remove('ended'); enter(stepFirst[j]); if (!playing) play(true); }; });
    root.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); play(!playing); }
      else if (e.key === 'ArrowRight') root.querySelector('.cb-next').click();
      else if (e.key === 'ArrowLeft') root.querySelector('.cb-prev').click();
    });
    // tự dừng khi ra khỏi màn hình
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (x) { if (!x.isIntersecting && playing) { play(false); root.dataset.auto = '1'; } else if (x.isIntersecting && root.dataset.auto === '1') { root.dataset.auto = ''; play(true); } }); }, { threshold: .25 }).observe(root);
    enter(0); syncPlay(); raf = requestAnimationFrame(loop);
    return { root: root, go: function (i) { enter(stepFirst[i] || 0); }, play: play,
      seek: function (i, p) { playing = false; syncPlay(); enter(i); tShot = p * durOf(shots[cur]); t0 = performance.now() - tShot; frame(performance.now()); }, stop: function () { cancelAnimationFrame(raf); }, shots: shots };
  }
  window.CINE = { mount: mount };
})();
