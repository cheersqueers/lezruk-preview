// Google Analytics и пиксель Meta только с согласия. Пока человек не нажал «Ок», с сайта к Google и Meta ничего не уходит.
// Выбор хранится в этом браузере (localStorage, ключ lr-consent): "ads" (статистика и реклама), "no".
// Старое "yes" (до пикселя, согласие только на статистику): GA грузим, а окно показываем ещё раз.
(function () {
  'use strict';
  var GA_ID = 'G-Y4J8C53RYX';
  // Пиксель Meta «Лес рук сайт» в бизнес-портфолио «Лес рук» (создан 5.12.2026).
  var PIXEL_ID = '1163316456054485';
  var KEY = 'lr-consent';

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadGA() {
    if (window.__lrGA) return;
    window.__lrGA = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });
  }

  // Базовый код пикселя Meta (developers.facebook.com/docs/meta-pixel/get-started).
  function loadPixel() {
    if (window.__lrFB) return;
    window.__lrFB = true;
    var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  function banner() {
    var css = document.createElement('style');
    css.textContent =
      '.lr-cc{position:fixed;left:16px;bottom:16px;z-index:50;max-width:400px;width:calc(100% - 32px);' +
      'background:#1a3025;color:#DDEEE7;border:1px solid rgba(221,238,231,.18);border-radius:20px;' +
      'padding:18px 20px;box-shadow:0 12px 40px rgba(0,0,0,.28);font:400 15px/1.5 "Ubuntu","Segoe UI",system-ui,sans-serif}' +
      '.lr-cc p{margin:0 0 14px}' +
      '.lr-cc .r{display:flex;align-items:center;gap:18px}' +
      '.lr-cc button{font:500 15px/1 "Ubuntu","Segoe UI",system-ui,sans-serif;cursor:pointer;border:0}' +
      '.lr-cc .y{background:#EBEC7A;color:#1a3025;border-radius:999px;padding:11px 20px}' +
      '.lr-cc .n{background:none;color:#DDEEE7;opacity:.8;padding:11px 2px;text-decoration:underline;text-underline-offset:3px}' +
      '.lr-cc .n:hover{opacity:1}' +
      '.lr-cc button:focus-visible{outline:3px solid #EBEC7A;outline-offset:3px}';
    document.head.appendChild(css);
    var el = document.createElement('div');
    el.className = 'lr-cc';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Согласие на статистику');
    el.innerHTML =
      '<p>Сайт использует куки для анонимной статистики и рекламы. Так мы делаем его удобнее и находим новых читательниц.</p>' +
      '<div class="r"><button type="button" class="y">Ок</button><button type="button" class="n">Без куки</button></div>';
    el.querySelector('.y').onclick = function () { set('ads'); el.remove(); loadGA(); loadPixel(); };
    el.querySelector('.n').onclick = function () { set('no'); el.remove(); };
    document.body.appendChild(el);
  }

  // Клики по важным ссылкам: оплата идёт в Telegram, поэтому главный сигнал для нас — нажатие «Подписаться».
  // Срабатывает, только если человек нажал «Ок» и счётчик загружен.
  document.addEventListener('click', function (e) {
    if (!window.__lrGA || !window.gtag) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.href, name = null;
    if (/tribute\/app/.test(h)) name = /gift/.test(location.pathname) ? 'gift_click' : 'subscribe_click';
    else if (/lezruk\.online/.test(h)) name = 'login_click';
    else if (/t\.me\/lezruk_bot/.test(h)) name = 'contact_click';
    else if (/survey/.test(h)) name = 'survey_click';
    else if (/#price$/.test(h)) name = 'price_click';
    else if (/instagram\.com/.test(h)) name = 'instagram_click';
    if (name) window.gtag('event', name, { link_text: (a.textContent || '').trim().slice(0, 60), page_path: location.pathname, transport_type: 'beacon' });
    // Для рекламы Meta: нажатие «Подписаться» или «Подарить» = начало оформления. Саму оплату Meta не видит, она в Telegram.
    if (window.__lrFB && window.fbq && (name === 'subscribe_click' || name === 'gift_click')) window.fbq('track', 'InitiateCheckout', { content_category: name === 'gift_click' ? 'gift' : 'subscription' });
  }, true);

  var c = get();
  if (c === 'ads') { loadGA(); loadPixel(); }
  else if (c !== 'no') {
    if (c === 'yes') loadGA();
    if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
  }
})();
