// Google Analytics и пиксель Meta только с согласия. Пока человек не нажал «Ок», с сайта к Google и Meta ничего не уходит.
// Выбор хранится в этом браузере (localStorage, ключ lr-consent): "yes" или "no".
// Текст окна не меняли (решила Татьяна 5.12.2026).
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
    // Только наши события (PageView и InitiateCheckout). Без этой строки пиксель сам отправляет в Meta тексты
    // нажатых кнопок и описание страницы (developers.facebook.com/documentation/meta-pixel/advanced, «Manual Only mode»).
    // Решили после проверки пикселя 10.12.2026.
    window.fbq('set', 'autoConfig', false, PIXEL_ID);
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
      '<p>Сайт использует куки для анонимной статистики. Так мы делаем его удобнее.</p>' +
      '<div class="r"><button type="button" class="y">Ок</button><button type="button" class="n">Без куки</button></div>';
    el.querySelector('.y').onclick = function () { set('yes'); el.remove(); loadGA(); loadPixel(); hit('ok'); };
    el.querySelector('.n').onclick = function () { set('no'); el.remove(); hit('nocookie'); };
    document.body.appendChild(el);
    // Сколько людей увидели окно и что выбрали: так знаем, какую долю заходов видят Google Analytics и пиксель.
    hit('banner');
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

  // Свой счётчик без куки (решила Татьяна 7.12.2026): работает и без «Ок», потому что ничего не хранит в браузере
  // и не узнаёт человека. Шлёт на сервер кабинета только событие и метки ссылки (utm_source, utm_campaign, utm_content).
  // Там это складывается в числа за день по меткам. Нужен, чтобы видеть, с какой рекламы нажимают «Подписаться».
  var SITE_URL = 'https://lezruk.online/api/site';
  var LOCAL = /^(localhost|127\.)/.test(location.hostname);
  // Метки ссылки запоминаем на время вкладки (sessionStorage, удаляется при закрытии): на следующих страницах сайта
  // и при переходе в кабинет человек остаётся «из рекламы X». Ничего, кроме трёх меток, не храним.
  var T = (function () {
    var q = {}, any = false;
    try {
      var u = new URLSearchParams(location.search);
      ['source', 'campaign', 'content'].forEach(function (k) { var v = u.get('utm_' + k); if (v) { q[k] = v.slice(0, 40); any = true; } });
      if (any) { sessionStorage.setItem('lr-utm', JSON.stringify(q)); return q; }
      return JSON.parse(sessionStorage.getItem('lr-utm') || '{}') || {};
    } catch (e) { return q; }
  })();
  function hit(ev) {
    if (LOCAL) return;
    var body = JSON.stringify({ e: ev, s: T.source || '', m: T.campaign || '', c: T.content || '' });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(SITE_URL, body)) return;
      fetch(SITE_URL, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', credentials: 'omit' });
    } catch (e) {}
  }
  // Ссылка в кабинет уносит метки с собой, иначе там не видно, из какой рекламы пришли.
  function carryTags(a) {
    if (!T.source && !T.campaign && !T.content) return;
    try {
      var u = new URL(a.href);
      if (u.searchParams.get('utm_source')) return;
      ['source', 'campaign', 'content'].forEach(function (k) { if (T[k]) u.searchParams.set('utm_' + k, T[k]); });
      a.href = u.toString();
    } catch (e) {}
  }
  hit('view');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.href, ev = null;
    if (/tribute\/app/.test(h)) ev = /gift/.test(location.pathname) ? 'gift' : 'sub';
    else if (/lezruk\.online/.test(h)) { ev = 'login'; carryTags(a); }
    else if (/#price$/.test(h)) ev = 'price';
    if (ev) hit(ev);
  }, true);
  // Докуда дочитывают: долистали до середины страницы и увидели блок с ценой. Каждое один раз за заход.
  function once(ev) { var done = false; return function () { if (!done) { done = true; hit(ev); } }; }
  var half = once('half');
  window.addEventListener('scroll', function () {
    var d = document.documentElement;
    if (d.scrollHeight > d.clientHeight && (window.scrollY + d.clientHeight) / d.scrollHeight >= 0.5) half();
  }, { passive: true });
  function watchPrice() {
    var el = document.getElementById('price');
    if (!el || !window.IntersectionObserver) return;
    var seen = once('price_seen');
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { seen(); io.disconnect(); } }); }, { rootMargin: '0px 0px -40% 0px' });
    io.observe(el);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchPrice); else watchPrice();

  var c = get();
  if (c === 'yes') { loadGA(); loadPixel(); }
  else if (c !== 'no') {
    if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
  }
})();
