// «Пока присматриваетесь?» (с 16.12.2026, формулировки согласовала Татьяна): под кнопками подписки
// человек может одним касанием сказать, чего ему не хватает. Ответ анонимный: без куки, без ID и без IP,
// на сервер уходит только код ответа, страница, метки рекламы и, если человек сам вписал, его слова.
// Блок появляется в каждом элементе с атрибутом data-lr-why; data-lr-why="dark" — для тёмного фона.
(function () {
  var URL_WHY = 'https://lezruk.online/api/why';
  var LOCAL = /^(localhost|127\.)/.test(location.hostname);
  var OPTS = [
    ['price', 'Пока дорого'],
    ['unclear', 'Не до конца понятно, что внутри'],
    ['notread', 'Не знаю, буду ли читать'],
    ['trace', 'Боюсь, что оплата засветится'],
    ['pay', 'Неудобно оплатить'],
    ['onlythis', 'Интересна только эта статья'],
    ['think', 'Ещё думаю'],
    ['other', 'Другое ✍️']
  ];
  var PAGE = (location.pathname.replace(/\.html$/, '').replace(/^\/+|\/+$/g, '').toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 30)) || 'home';
  var T = {};
  try { T = JSON.parse(sessionStorage.getItem('lr-utm') || '{}') || {}; } catch (e) {}
  try {
    var u = new URLSearchParams(location.search);
    ['source', 'campaign', 'content'].forEach(function (k) { var v = u.get('utm_' + k); if (v) T[k] = v.slice(0, 40); });
  } catch (e) {}
  function send(o) {
    if (LOCAL) return;
    o.w = 'site'; o.p = PAGE; o.s = T.source || ''; o.m = T.campaign || ''; o.c = T.content || '';
    var body = JSON.stringify(o);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(URL_WHY, body)) return;
      fetch(URL_WHY, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', credentials: 'omit' });
    } catch (e) {}
  }
  var CSS = '.lr-why{margin-top:16px;font-family:inherit;text-align:left}' +
    '.lr-why>button.lr-why-t{all:unset;cursor:pointer;font-size:14.5px;line-height:1.45;color:#536a60;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(37,67,50,.35)}' +
    '.lr-why .lr-why-q{margin:12px 0 10px;font-size:15px;line-height:1.45;color:#254332}' +
    '.lr-why .lr-why-ch{display:flex;flex-wrap:wrap;gap:8px}' +
    '.lr-why .lr-why-ch button{font:inherit;font-size:14px;line-height:1.3;border:1.5px solid rgba(37,67,50,.35);background:#fff;color:#254332;border-radius:999px;padding:8px 14px;cursor:pointer}' +
    '.lr-why .lr-why-ch button:hover{border-color:#254332}' +
    '.lr-why textarea{display:block;width:100%;box-sizing:border-box;margin-top:10px;font:inherit;font-size:14px;border:1.5px solid rgba(37,67,50,.35);border-radius:14px;padding:10px 12px;min-height:72px;color:#181513;background:#fff}' +
    '.lr-why .lr-why-send{font:inherit;font-size:14px;margin-top:8px;border:0;border-radius:999px;padding:9px 18px;background:#254332;color:#F2F0FE;cursor:pointer}' +
    '.lr-why .lr-why-ok{margin:10px 0 0;font-size:14.5px;color:#254332}' +
    '.lr-why.dark>button.lr-why-t{color:rgba(255,255,255,.78);text-decoration-color:rgba(255,255,255,.4)}' +
    '.lr-why.dark .lr-why-q,.lr-why.dark .lr-why-ok{color:#fff}' +
    '.lr-why.dark .lr-why-ch button{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}' +
    '.lr-why.dark .lr-why-ch button:hover{border-color:#fff}' +
    '.lr-why.dark .lr-why-send{background:#EBEC7A;color:#1a3025}';
  function build(host) {
    var box = document.createElement('div');
    box.className = 'lr-why' + (host.getAttribute('data-lr-why') === 'dark' ? ' dark' : '');
    var t = document.createElement('button');
    t.type = 'button'; t.className = 'lr-why-t'; t.setAttribute('aria-expanded', 'false');
    t.textContent = 'Пока присматриваетесь? Нам интересно, чего вам не хватает 🌳';
    var panel = document.createElement('div'); panel.hidden = true;
    panel.innerHTML = '<p class="lr-why-q">Спасибо, что заглянули! Выберите, что ближе. Мы не узнаем, кто ответил, а Лес станет немного лучше</p><div class="lr-why-ch"></div>';
    var ch = panel.querySelector('.lr-why-ch');
    OPTS.forEach(function (o) {
      if (o[0] === 'onlythis' && (PAGE === 'home' || PAGE === 'index')) return; // на главной статьи нет
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1];
      b.onclick = function () {
        if (o[0] !== 'other') { send({ a: o[0] }); done(); return; }
        ch.hidden = true;
        var ta = document.createElement('textarea'); ta.maxLength = 500; ta.placeholder = 'Напишите, как вам удобно';
        var go = document.createElement('button'); go.type = 'button'; go.className = 'lr-why-send'; go.textContent = 'Отправить';
        go.onclick = function () { send({ a: 'other', t: ta.value.trim().slice(0, 500) }); done(); };
        panel.appendChild(ta); panel.appendChild(go); ta.focus();
      };
      ch.appendChild(b);
    });
    function done() { panel.innerHTML = '<p class="lr-why-ok">Спасибо 💚 Ваш ответ правда нам поможет</p>'; }
    t.onclick = function () {
      var open = panel.hidden; panel.hidden = !open; t.setAttribute('aria-expanded', String(open));
      if (open && !box.dataset.opened) { box.dataset.opened = '1'; send({ a: 'open' }); }
    };
    box.appendChild(t); box.appendChild(panel);
    host.appendChild(box);
  }
  function init() {
    var hosts = document.querySelectorAll('[data-lr-why]');
    if (!hosts.length) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    [].forEach.call(hosts, build);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
