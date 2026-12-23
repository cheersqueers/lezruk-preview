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
    // Только просмотр страницы (PageView). Нажатия «Подписаться» в Meta не отправляем (решили 10.12.2026 с консультанткой). Без этой строки пиксель сам отправляет в Meta тексты
    // нажатых кнопок и описание страницы (developers.facebook.com/documentation/meta-pixel/advanced, «Manual Only mode»).
    // Решили после проверки пикселя 10.12.2026.
    window.fbq('set', 'autoConfig', false, PIXEL_ID);
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  function banner() {
    var css = document.createElement('style');
    css.textContent =
      '.lr-cc{position:fixed;left:12px;bottom:12px;z-index:50;max-width:calc(100% - 24px);display:flex;align-items:center;gap:12px;' +
      'background:#F2F0FE;color:#254332;border-radius:999px;padding:6px 6px 6px 16px;' +
      'box-shadow:0 4px 18px rgba(26,48,37,.16);font:400 13px/1.3 "Ubuntu","Segoe UI",system-ui,sans-serif}' +
      '.lr-cc p{margin:0}' +
      '.lr-cc .r{display:flex;align-items:center;gap:10px;flex:none}' +
      '.lr-cc button{font:500 13px/1 "Ubuntu","Segoe UI",system-ui,sans-serif;cursor:pointer;border:0}' +
      '.lr-cc .y{background:#254332;color:#EBEC7A;border-radius:999px;padding:9px 16px}' +
      '.lr-cc .n{background:none;color:#254332;opacity:.65;padding:9px 2px;text-decoration:underline;text-underline-offset:3px}' +
      '.lr-cc .n:hover{opacity:1}' +
      '.lr-cc button:focus-visible{outline:2px solid #BB397C;outline-offset:2px}';
    document.head.appendChild(css);
    var el = document.createElement('div');
    el.className = 'lr-cc';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Согласие на статистику');
    el.innerHTML =
      '<p>Куки для анонимной статистики</p>' +
      '<div class="r"><button type="button" class="y">Ок</button><button type="button" class="n">Без куки</button></div>';
    el.querySelector('.y').onclick = function () { set('yes'); el.remove(); loadGA(); loadPixel(); hit('ok'); };
    el.querySelector('.n').onclick = function () { set('no'); el.remove(); hit('nocookie'); };
    document.body.appendChild(el);
    // Сколько людей увидели окно и что выбрали: так знаем, какую долю заходов видят Google Analytics и пиксель.
    hit('banner');
  }

  // Наши ссылки на оплату. В текстах бывают ссылки на чужие каналы в Tribute (например, «Картофель» в статье
  // о слиянии): их не считаем нажатием «Подписаться» (исправлено 10.12.2026).
  var OUR_TRIBUTE = /tribute\/app\?startapp=sqZc(\b|$)/;
  var OUR_BOOSTY = /boosty\.to\/lezruk(\/|\?|#|$)/;

  // Клики по важным ссылкам: оплата идёт в Telegram, поэтому главный сигнал для нас — нажатие «Подписаться».
  // Срабатывает, только если человек нажал «Ок» и счётчик загружен.
  document.addEventListener('click', function (e) {
    if (!window.__lrGA || !window.gtag) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.href, name = null, PAGE_GA = location.pathname.replace(/\.html$/, '').replace(/^\/+|\/+$/g, '');
    if (OUR_TRIBUTE.test(h)) name = /gift/.test(location.pathname) ? 'gift_click' : 'subscribe_click';
    else if (OUR_BOOSTY.test(h)) name = 'boosty_click';
    else if (/lezruk\.online/.test(h)) name = 'login_click';
    else if (/t\.me\/lezruk_bot/.test(h)) name = 'contact_click';
    else if (/survey/.test(h)) name = 'survey_click';
    else if (/#price$/.test(h)) name = 'price_click';
    else if (/instagram\.com/.test(h)) name = 'instagram_click';
    else if (/\/sliyanie(\.html)?([?#]|$)/.test(h) && PAGE_GA !== 'sliyanie') name = 'free_read_click';
    if (name) window.gtag('event', name, { link_text: (a.textContent || '').trim().slice(0, 60), page_path: location.pathname, transport_type: 'beacon' });
    // Для рекламы Meta: нажатие «Подписаться» или «Подарить» = начало оформления. Саму оплату Meta не видит, она в Telegram.
  }, true);

  // Свой счётчик без куки (решила Татьяна 7.12.2026): работает и без «Ок», потому что ничего не хранит в браузере
  // и не узнаёт человека. Шлёт на сервер кабинета только событие и метки ссылки (utm_source, utm_campaign, utm_content).
  // Там это складывается в числа за день по меткам. Нужен, чтобы видеть, с какой рекламы нажимают «Подписаться».
  var SITE_URL = 'https://lezruk.online/api/site';
  // Визиты команды не считаем (с 23.12.2026). Один раз открыть любую страницу с «?komanda=1» — и этот браузер
  // больше не попадает в счётчик сайта; «?komanda=0» возвращает обратно. Пометка хранится только в этом браузере.
  // У Инстаграма свой браузер, его нужно отметить отдельно.
  var TEAM = (function () {
    try {
      var v = new URLSearchParams(location.search).get('komanda');
      if (v === '1') localStorage.setItem('lr-komanda', '1');
      if (v === '0') localStorage.removeItem('lr-komanda');
      if (v === '1' || v === '0') {
        var n = document.createElement('div');
        n.setAttribute('role', 'status');
        n.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;z-index:60;margin:auto;max-width:420px;padding:14px 18px;border-radius:18px;background:#254332;color:#EBEC7A;font:500 15px/1.4 "Ubuntu",system-ui,sans-serif;text-align:center';
        n.textContent = v === '1' ? 'Готово: этот браузер больше не считаем в статистике.' : 'Этот браузер снова считается в статистике.';
        var add = function () { document.body.appendChild(n); setTimeout(function () { n.remove(); }, 6000); };
        if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
      }
      return localStorage.getItem('lr-komanda') === '1';
    } catch (e) { return false; }
  })();
  // Со своего компьютера (проверка страниц) и из браузеров команды ничего не отправляем.
  var LOCAL = TEAM || /^(localhost|127\.)/.test(location.hostname);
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
  // Тип устройства без куки и без данных о человеке: телефон (m), планшет (t) или компьютер (d).
  var DEV = (function () {
    var ua = navigator.userAgent || '';
    if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 't';
    if ((navigator.userAgentData && navigator.userAgentData.mobile) || /Mobi|iPhone|iPod|Android/i.test(ua)) return 'm';
    return 'd';
  })();
  // Какая это страница: главная, статья и т. д. (с 10.12.2026). Нужна, чтобы отделить статью от главной.
  var PAGE = (location.pathname.replace(/\.html$/, '').replace(/^\/+|\/+$/g, '').toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 30)) || 'home';
  function hit(ev) {
    if (LOCAL) return;
    var body = JSON.stringify({ e: ev, s: T.source || '', m: T.campaign || '', c: T.content || '', d: DEV, p: PAGE, v: 2 });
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
    if (OUR_TRIBUTE.test(h)) ev = /gift/.test(location.pathname) ? 'gift' : 'sub';
    else if (OUR_BOOSTY.test(h)) ev = /gift/.test(location.pathname) ? 'gift_boosty' : 'boosty';
    else if (/lezruk\.online/.test(h)) { ev = 'login'; carryTags(a); }
    else if (/#price$/.test(h)) ev = 'price';
    // Переход в открытую статью «Слияние» с главной (карточка тест-драйва, с 10.12.2026).
    else if (/\/sliyanie(\.html)?([?#]|$)/.test(h) && PAGE !== 'sliyanie') ev = 'free';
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
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { seen(); offer(); io.disconnect(); } }); }, { rootMargin: '0px 0px -40% 0px' });
    io.observe(el);
  }
  // Чтение статьи (с 10.12.2026), только на страницах со статьёй (article.a-text или [data-lr-article]).
  // end — дошли до конца текста статьи. t1/t3/t6 — активное время на странице: 1, 3 и 6 минут.
  // Активное время считаем как Chartbeat (help.chartbeat.com, «Engagement Tracking»): вкладка открыта,
  // и за последние 5 секунд было движение: прокрутка, мышь, клавиша (касание добавили сами: на телефоне
  // листают пальцем). Пока человек ничего не делает
  // или ушёл на другую вкладку, время не идёт. Один раз за заход, ничего о человеке не узнаём.
  function watchArticle() {
    var art = document.querySelector('[data-lr-article]') || document.querySelector('article.a-text');
    if (!art) return;
    if (window.IntersectionObserver) {
      var mark = document.createElement('div');
      mark.setAttribute('aria-hidden', 'true');
      mark.style.cssText = 'height:1px;margin:0;padding:0';
      art.appendChild(mark);
      var end = once('end');
      var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { end(); io.disconnect(); } }); });
      io.observe(mark);
    }
    var last = Date.now(), sec = 0, marks = [[60, once('t1')], [180, once('t3')], [360, once('t6')]];
    var poke = function () { last = Date.now(); };
    ['scroll', 'mousemove', 'mousedown', 'keydown', 'touchstart', 'focus', 'resize'].forEach(function (n) { window.addEventListener(n, poke, { passive: true }); });
    var timer = setInterval(function () {
      if (document.visibilityState !== 'visible' || Date.now() - last > 5000) return;
      sec++;
      marks.forEach(function (m) { if (sec >= m[0]) m[1](); });
      if (sec >= 360) clearInterval(timer);
    }, 1000);
  }
  // Другие места с ценой (с 11.12.2026): плашка внизу экрана (#stick, показывается классом .on) и предложение
  // внутри статьи ([data-lr-offer]). offer_seen — человек увидел цену хоть где-то, один раз за заход.
  var offer = once('offer_seen');
  function watchOffers() {
    var st = document.getElementById('stick');
    if (st && window.MutationObserver) {
      var ss = once('stick_seen');
      var chk = function () { if (st.classList.contains('on')) { ss(); offer(); } };
      new MutationObserver(chk).observe(st, { attributes: true, attributeFilter: ['class'] });
      chk();
    }
    var inl = document.querySelectorAll('[data-lr-offer]');
    if (inl.length && window.IntersectionObserver) {
      var is = once('inline_seen');
      var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { is(); offer(); io.disconnect(); } }); }, { threshold: 0.5 });
      [].forEach.call(inl, function (el) { io.observe(el); });
    }
  }
  // Сколько времени страница была открыта на экране (с 11.12.2026): v5, v15, v30, v60, v180 — прошло 5, 15, 30 секунд,
  // 1 и 3 минуты, пока вкладка видна. Отсюда распределение «до 5 с, 5–15 с, … больше 3 мин». Здесь время идёт,
  // даже если человек просто читает и не листает; «активное» время (t1/t3/t6) строже.
  function watchTime() {
    var sec = 0, marks = [[5, once('v5')], [15, once('v15')], [30, once('v30')], [60, once('v60')], [180, once('v180')]];
    var timer = setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      sec++;
      marks.forEach(function (m) { if (sec >= m[0]) m[1](); });
      if (sec >= 180) clearInterval(timer);
    }, 1000);
  }
  // Карта страницы (с 17.12.2026, решила Татьяна): докуда долистали, на каком блоке ушли и что нажимали.
  // Блоки — заголовки h2, секции без заголовка (первый экран) и подвал, по порядку на странице: «03·Что вас ждёт внутри».
  // Блок «увиден», когда его верх попал на экран. Нажатия — ссылки, кнопки и раскрытые вопросы (summary), подписью
  // «номер блока·текст». Всё копится и уходит одной пачкой, когда человек уходит со страницы или сворачивает вкладку.
  // Ничего не храним в браузере и не узнаём человека: на сервер идут только подписи блоков и кнопок.
  var MAP_URL = SITE_URL;
  function watchMap() {
    var SEC_NAME = { hero: 'Первый экран', 'hero-m': 'Первый экран', 'a-hero': 'Начало статьи', gh: 'Первый экран' };
    var els = [].filter.call(document.querySelectorAll('section, h2, footer'), function (el) {
      if (el.closest('.lr-cc')) return false;
      if (!el.getClientRects().length) return false; // скрытые (например, вариант для другого экрана) не считаем
      if (el.tagName === 'SECTION') return !el.querySelector('h2');
      return true;
    });
    if (!els.length) return;
    var clean = function (t) { return String(t || '').replace(/\s+/g, ' ').trim().slice(0, 48); };
    var label = function (el, i) {
      var name = el.tagName === 'FOOTER' ? 'Подвал' : el.tagName === 'H2' ? clean(el.textContent) :
        (el.getAttribute('aria-label') || SEC_NAME[(el.className || '').split(' ').filter(function (c) { return SEC_NAME[c]; })[0]] || el.id || 'Блок без заголовка');
      return (i < 10 ? '0' : '') + i + '·' + clean(name);
    };
    var L = els.map(label), seen = {}, fresh = [], deep = -1, sentDeep = '', clicks = [];
    // «Дошли до блока» — верх блока хоть раз оказался выше нижнего края экрана. Считаем по прокрутке, а не по
    // IntersectionObserver: при быстром пролистывании короткий заголовок может проскочить экран целиком.
    // Переход по якорю (например, «Цена») тоже засчитывает все блоки выше: по положению на странице они пройдены.
    var check = function () {
      var bottom = window.innerHeight * 0.85;
      var end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4; // долистали до самого низа
      for (var i = deep + 1; i < els.length; i++) {
        if (!end && els[i].getBoundingClientRect().top > bottom) break;
        seen[i] = true; fresh.push(L[i]); deep = i;
      }
    };
    var ticking = false;
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; check(); }); } }, { passive: true });
    window.addEventListener('resize', check, { passive: true });
    check();
    var blockOf = function (node) {
      var k = -1;
      for (var i = 0; i < els.length; i++) {
        var pos = els[i].compareDocumentPosition(node);
        if (els[i] === node || els[i].contains(node) || (pos & Node.DOCUMENT_POSITION_FOLLOWING)) k = i; else break;
      }
      return k < 0 ? '00' : (k < 10 ? '0' : '') + k;
    };
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('a[href], button, summary, [role=button]');
      if (!t || t.closest('.lr-cc')) return;
      var txt = clean(t.getAttribute('aria-label') || t.textContent) || clean((t.getAttribute('href') || '').replace(/^https?:\/\//, ''));
      if (txt && clicks.length < 20) clicks.push(blockOf(t) + '·' + txt);
    }, true);
    var flush = function () {
      var x = deep >= 0 ? L[deep] : '';
      if (!fresh.length && !clicks.length && x === sentDeep) return;
      if (LOCAL) { fresh = []; clicks = []; sentDeep = x; return; }
      var body = JSON.stringify({ e: 'map', p: PAGE, n: fresh, c: clicks, x: x, px: sentDeep });
      fresh = []; clicks = []; sentDeep = x;
      try {
        if (navigator.sendBeacon && navigator.sendBeacon(MAP_URL, body)) return;
        fetch(MAP_URL, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', credentials: 'omit' });
      } catch (e) {}
    };
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
    window.addEventListener('pagehide', flush);
  }
  function watchAll() { watchPrice(); watchArticle(); watchOffers(); watchTime(); watchMap(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchAll); else watchAll();

  var c = get();
  if (c === 'yes') { loadGA(); loadPixel(); }
  else if (c !== 'no') {
    if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
  }
})();
