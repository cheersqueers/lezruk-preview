// Неразрывные пробелы: короткие слова («и», «в», «за», «для», «не»…) не остаются в конце строки,
// а цифры не отрываются от € и ₽. Работает на всей странице и на том, что появляется потом.
// В текст на сервере ничего не записывается: меняется только то, как строки переносятся на экране.
(function () {
  'use strict';
  var SKIP = 'script,style,textarea,input,code,pre,[contenteditable="true"],.ed-area,.ui-ed,h1,h2,header';
  // Слово из 1-3 букв после пробела или начала строки, дальше обычный пробел.
  var SHORT = /(^|[\s («„"'—–-])([A-Za-zА-Яа-яЁё]{1,3}) (?=\S)/g;
  var MONEY = /(\d) ([€₽$%])/g;
  var DASH = / ([—–])/g;
  function fix(s) {
    var out = s.replace(SHORT, '$1$2 ').replace(SHORT, '$1$2 ');
    return out.replace(MONEY, '$1 $2').replace(DASH, ' $1');
  }
  function skipped(el) { return !el || (el.closest && el.closest(SKIP)); }
  function node(t) {
    if (!t.data || t.data.indexOf(' ') < 0 || skipped(t.parentNode)) return;
    var v = fix(t.data);
    if (v !== t.data) t.data = v;
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return node(root);
    if (root.nodeType !== 1 || skipped(root)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, list = [];
    while ((t = w.nextNode())) list.push(t);
    list.forEach(node);
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') node(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
