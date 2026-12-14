/* MMH Wikipedia · cửa vào bằng mã truy cập (v2.5, 14/12/2026, người dùng yêu cầu: chia sẻ cho người ngoài bằng 1 mã).
   - Người ngoài: nhập mã 6 số ⇒ nhớ trên máy 30 ngày (localStorage mmhw_gate).
   - Nhân sự MMH đã đăng nhập Training Hub / Report Hub / CRM trên trình duyệt này (localStorage mmh_tk, cùng trang github.io) ⇒ vào thẳng.
   - App tĩnh, không có máy chủ: mã chỉ chặn ở trình duyệt, KHÔNG phải bảo mật thật (ai đọc mã nguồn vẫn xem được dữ liệu).
     Vì vậy kho này chỉ chứa thông tin công khai. Mã lưu dạng băm SHA-256("mmhw:" + mã).
   Đổi mã: printf 'mmhw:<mã mới>' | sha256sum ⇒ thay HASH bên dưới, tăng GEN (mọi máy đã nhập mã cũ phải nhập lại). */
(function () {
  'use strict';
  var HASH = '8cf584d6e4bb73be5ae63103bd7bff9c4e116f1c0115fd797329c821e0bc0e12';
  var GEN = 1, DAYS = 30, KEY = 'mmhw_gate';
  var root = document.documentElement;

  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function staff() { var o = get('mmh_tk'); return !!(o && o.tk && o.user && (!o.exp || Date.now() < o.exp)); }
  function passed() { var o = get(KEY); return !!(o && o.g === GEN && o.h === HASH && o.x > Date.now()); }

  if (staff() || passed()) return;
  root.classList.add('gated');

  function sha(s) {
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.reject(new Error('nocrypto'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }

  function mount() {
    var d = document.createElement('div');
    d.id = 'gate'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'gt-h');
    d.innerHTML =
      '<form class="gt-card" id="gt-f" autocomplete="off" novalidate>' +
        '<div class="gt-brand"><span class="gt-logo"><img src="img/mani.png" alt="MANI"></span><span>MMH WIKIPEDIA<small>Thủ thuật · BHYT · Sản phẩm MMH</small></span></div>' +
        '<h1 id="gt-h">Nhập mã truy cập</h1>' +
        '<p>Tra cứu thủ thuật nhãn khoa và nha khoa theo danh mục, quy trình kỹ thuật của Bộ Y tế, giá, bảo hiểm y tế và sản phẩm MANI. Vui lòng nhập mã 6 số được MANI Medical Hanoi cung cấp.</p>' +
        '<label for="gt-c">Mã truy cập</label>' +
        '<input id="gt-c" class="gt-in" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="••••••" aria-describedby="gt-e">' +
        '<button class="gt-go" type="submit">Vào xem</button>' +
        '<div class="gt-err" id="gt-e" aria-live="polite"></div>' +
        '<p class="gt-sm">Nhân sự MMH đã đăng nhập Training Hub, Report Hub hoặc CRM trên trình duyệt này sẽ vào thẳng, không cần mã. Máy đã nhập đúng mã được ghi nhớ ' + DAYS + ' ngày.</p>' +
      '</form>';
    document.body.appendChild(d);
    var f = d.querySelector('#gt-f'), inp = d.querySelector('#gt-c'), er = d.querySelector('#gt-e'), btn = d.querySelector('.gt-go'), busy = false;
    inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); er.textContent = ''; d.classList.remove('bad'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var c = inp.value.replace(/\D/g, '');
      if (c.length !== 6) { fail('Vui lòng nhập đủ 6 số.'); return; }
      busy = true; btn.disabled = true;
      sha('mmhw:' + c).then(function (h) {
        busy = false; btn.disabled = false;
        if (h !== HASH) { fail('Mã chưa đúng. Vui lòng kiểm tra lại.'); return; }
        try { localStorage.setItem(KEY, JSON.stringify({ g: GEN, h: HASH, x: Date.now() + DAYS * 864e5 })); } catch (x) {}
        d.classList.add('ok');
        setTimeout(function () { root.classList.remove('gated'); d.remove(); }, 320);
      }, function () { busy = false; btn.disabled = false; fail('Trình duyệt này chưa hỗ trợ kiểm tra mã. Vui lòng mở bằng Chrome, Edge hoặc Safari bản mới.'); });
    });
    function fail(m) { er.textContent = m; d.classList.remove('bad'); void d.offsetWidth; d.classList.add('bad'); inp.select(); }
    setTimeout(function () { try { inp.focus(); } catch (x) {} }, 60);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
