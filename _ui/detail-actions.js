/* ── 详情页主操作搬到抽屉标题行 ────────────────────────────────
   规范：查看/编辑一条数据落在右滑抽屉里，抽屉标题行从左到右是
     「标题 → 编号 → 状态胶囊 → 主操作（编辑/停用/保存…）→ 关闭」
   主操作必须和关闭按钮同一行、且在关闭按钮左侧，正文里不再另起一行放按钮。

   内层页面只需要说一句「哪块是我的操作区」：
     DSDA.lift('.detail-actions');            // 详情页的编辑 / 停用
     DSDA.lift('.head-act');                  // 编辑页的取消 / 保存
     DSDA.lift('.head-left, .head-act');      // 操作分散在两块时一起报（按 DOM 顺序）

   它做的事：把这块里的按钮搬到外层抽屉标题行，页内那块隐藏；
   点标题行上的按钮 → 外层回传 {type:'ds:act', i} → 这里点原来那颗按钮，
   页面原有的 onclick / 事件绑定一行都不用改。

   独立打开（非抽屉）时 lift 直接返回，按钮留在页内原处。 */
(function () {
  'use strict';
  if (window.DSDA) return;

  var hosts = [];
  var els = [];
  var observer = null;

  function isEmbed() {
    return document.documentElement.classList.contains('ds-embed');
  }

  /* ds-embed 由 _ui/ds.js 在 body 末尾加，页面主脚本可能跑在它前面，
     所以这里试探几次直到「确实是抽屉里」；独立打开时探完就停，不发消息。 */
  var tries = 0;
  function retry() {
    if (isEmbed()) { post(); return; }
    if (tries++ > 30) return;
    setTimeout(retry, 40);
  }

  function text(el) {
    return String(el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /* 主次判断：只有明确的主按钮（渐变底）在标题行上强调，其余一律次级 */
  function tone(el) {
    var c = ' ' + (el.className || '') + ' ';
    return / btn-primary | status-toggle enable /.test(c) ? 'primary' : '';
  }

  function post() {
    if (!isEmbed()) return;
    try {
      parent.postMessage({
        type: 'ds:actions',
        items: els.map(function (el) { return { t: text(el), tone: tone(el) }; })
      }, '*');
    } catch (e) {}
  }

  function collect() {
    els = [];
    hosts.forEach(function (host) {
      Array.prototype.forEach.call(host.querySelectorAll('button, a'), function (el) {
        if (el.disabled || el.hidden || !text(el)) return;
        els.push(el);
      });
    });
    /* 顺序：次级在前、主按钮贴最后（紧挨关闭按钮），即「取消 | 保存」。
       页内这些容器被 ds.js 的 normalizeActions 排成「主按钮第一位」，
       那是列表页工具条（新建/导出）的规则，放到「取消 + 保存」上会把顺序颠倒。 */
    els = els.map(function (el, i) { return { el: el, r: tone(el) === 'primary' ? 1 : 0, i: i }; })
      .sort(function (a, b) { return a.r - b.r || a.i - b.i; })
      .map(function (o) { return o.el; });
    post();
  }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.type !== 'ds:act') return;
    var el = els[d.i];
    if (el) { try { el.click(); } catch (err) {} }
  });

  window.DSDA = {
    /* 页面渲染完调一次；重复调用会重新解析操作区，闭旧观察器 */
    lift: function (sel) {
      if (observer) { observer.disconnect(); observer = null; }
      hosts = Array.prototype.slice.call(document.querySelectorAll(sel)).filter(Boolean);
      if (!hosts.length) return;
      /* 这个类只在 html.ds-embed 下生效，独立打开时加了也不影响显示 */
      hosts.forEach(function (h) { h.classList.add('dsda-src'); });
      collect();
      /* 状态一变按钮就从「停用」变「启用」、编辑页的「下一步」会换成「保存」，
         盯着操作区重报一次，标题行跟着变，不用关掉重开抽屉 */
      if (window.MutationObserver) {
        observer = new MutationObserver(function () { collect(); });
        hosts.forEach(function (h) {
          observer.observe(h, { childList: true, subtree: true, attributes: true, characterData: true });
        });
      }
      tries = 0;
      retry();
    },
    /* 操作区被整块重绘、换了节点时手动重取 */
    sync: function () {
      if (!isEmbed()) return;
      var alive = hosts.length && hosts.every(function (h) { return document.contains(h); });
      if (alive) collect();
    }
  };

  var css = document.createElement('style');
  css.textContent = 'html.ds-embed .dsda-src{display:none!important}';
  (document.head || document.documentElement).appendChild(css);
})();
