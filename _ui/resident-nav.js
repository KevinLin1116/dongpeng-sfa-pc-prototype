/* ─────────────────────────────────────────────────────────
   常驻任务试点 · 副本页高亮补丁
   ---------------------------------------------------------
   ds.js 的 MENU 是全平台唯一来源，试点阶段不改共享文件。
   后台只有一个入口（任务类型），所以这里不再插入任何菜单项，
   只把副本页的高亮映射回它所属的正式菜单。

   页面只需在外壳渲染之后引入：
     <script src="_ui/resident-nav.js"></script>
   ───────────────────────────────────────────────────────── */
(function () {
  'use strict';

  /* 副本页 → 该高亮的菜单项（副本页在 MENU 里没有登记） */
  var ACTIVE = {
    '常驻-任务类型列表.html': '任务类型列表.html',
    '常驻-任务类型编辑.html': '任务类型列表.html',
    '常驻-任务项执行结果.html': '任务项执行结果.html'
  };

  function file() {
    var p = location.pathname.split('/').pop() || '';
    try { return decodeURIComponent(p); } catch (e) { return p; }
  }

  function patch() {
    var nav = document.querySelector('.app-sb .sb-nav');
    if (!nav) return false;

    var want = ACTIVE[file()];
    if (!want) return true;
    var on = nav.querySelector('a[href="' + want + '"]');
    if (!on) return true;
    Array.prototype.slice.call(nav.querySelectorAll('.nav-i.on')).forEach(function (a) {
      a.classList.remove('on');
      a.removeAttribute('aria-current');
    });
    on.classList.add('on');
    on.setAttribute('aria-current', 'page');
    var grp = on.closest('.nav-group');
    if (grp) grp.classList.remove('collapsed');
    return true;
  }

  function boot() {
    /* 抽屉里（嵌入态）不渲染侧栏，直接退出 */
    if (document.documentElement.classList.contains('ds-embed')) return;
    if (patch()) return;
    var n = 0;
    var timer = setInterval(function () {
      if (patch() || ++n > 40) clearInterval(timer);
    }, 50);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  } else {
    setTimeout(boot, 0);
  }
})();
