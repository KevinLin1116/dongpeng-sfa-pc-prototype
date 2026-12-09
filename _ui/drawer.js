/* ── 抽屉预览层 ────────────────────────────────────────────────
   把「点一条数据 → 换一个页面」改成「点一条数据 → 当前屏滑出一层抽屉」。
   抽屉里用 iframe 加载目标页并带上 embed=1（由 _ui/ds.js 接管：隐藏外壳、去掉卡片外观），
   所以目标页不用为抽屉做任何改动，单独打开还是完整页面。

   用法：
     DSDrawer.open({ title:'任务清单预览', sub:'<span>TL-xxxx</span>', src:'任务清单.html?id=TL-xxxx' })
     DSDrawer.open({ ... , side:'left', width:'min(820px,calc(100vw - 176px))' })
     DSDrawer.close();        // 关最上面一层
     DSDrawer.closeAll();

   标题行三件东西：标题 + sub（编号 + 状态胶囊）+ 主操作（编辑/停用/保存…）+ 关闭。
   主操作由内层详情页通过 _ui/detail-actions.js 报上来（{type:'ds:actions'}），
   画在关闭按钮左侧，点击回传 {type:'ds:act', i}，内层页自己执行。

   支持多层叠加（抽屉套抽屉）：每层自带遮罩，关掉一层露出下一层。
   关闭方式：右上角 × / 点遮罩 / Esc / 内层页面 postMessage({type:'ds:close'})。
   关键：底下的原页从没被卸载，关掉后 tab、筛选条件、滚动位置全部保持原样。 */
(function () {
  'use strict';
  if (window.DSDrawer) return;

  var X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  var stack = [];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 给地址补上 embed=1，其它查询参数原样保留 */
  function withEmbed(src) {
    if (!src) return 'about:blank';
    var hash = '', i = src.indexOf('#');
    if (i >= 0) { hash = src.slice(i); src = src.slice(0, i); }
    if (/[?&]embed=1(&|$)/.test(src)) return src + hash;
    return src + (src.indexOf('?') >= 0 ? '&' : '?') + 'embed=1' + hash;
  }

  /* 标题行里的状态胶囊：状态属于「这一条是什么」，统一放在 dsk 头部，正文里不再单开一行。
     用法：DSDrawer.st('已完成','ok') → '<span class="dsk-st ok">已完成</span>'
     tone 取 ok / run / warn / err / mute，不传按 mute 处理。 */
  function st(text, tone) {
    if (text == null || text === '') return '';
    var t = /^(ok|run|warn|err|mute)$/.test(tone) ? tone : 'mute';
    return '<span class="dsk-st ' + t + '">' + esc(text) + '</span>';
  }

  /* 作业区左边界 = 侧栏右边缘（收起态会变，所以实时量，不写死 176/216） */
  function shellLeft() {
    var el = document.querySelector('.app-main') || document.querySelector('.main') || document.querySelector('.ws');
    return el ? Math.round(el.getBoundingClientRect().left) : 0;
  }

  /* 抽屉只服务「详情页里再看详情页」这一层：铺满作业区，左边留 GAP 露一条底页，
     右边留 8 是浮板内缩。宽度跟着作业区算，不写死 1180——屏幕一宽就该更宽。 */
  var GAP = 24;
  function defaultWidth() {
    if (window.innerWidth <= 960) return '100%';
    var w = window.innerWidth - shellLeft() - GAP - 8;
    return Math.max(560, w) + 'px';
  }

  /* 叠层时宽度必须和底下那一层完全一致：后开的层直接继承最底层的宽度，
     这样关掉一层就原样露出下一层，不会出现「上层窄一点、背后露一条边」的错位。 */
  function stackWidth(opt) {
    if (stack.length && stack[0].el && stack[0].el.style.width) return stack[0].el.style.width;
    return opt.width || defaultWidth();
  }

  function syncLock() {
    document.body.classList.toggle('dsk-lock', stack.length > 0);
  }

  function closeItem(item) {
    if (!item || item.closed) return;
    item.closed = true;
    item.mask.classList.remove('on');
    var idx = stack.indexOf(item);
    if (idx >= 0) stack.splice(idx, 1);
    syncLock();
    if (typeof item.onClose === 'function') { try { item.onClose(); } catch (e) {} }
    setTimeout(function () {
      if (item.mask.parentNode) item.mask.parentNode.removeChild(item.mask);
    }, 340);
  }

  function open(opt) {
    opt = opt || {};
    var isEmb = (document.documentElement.classList.contains('ds-embed') || /[?&]embed=1(&|$)/.test(location.search)) &&
      window.parent && window.parent !== window;
    if (isEmb) {
      try {
        window.parent.postMessage({
          type: 'ds:open',
          opt: {
            title: opt.title,
            side: opt.side,
            sub: opt.sub,
            src: opt.src,
            html: opt.html,
            maskClose: opt.maskClose
          }
        }, '*');
      } catch (e) {}
      return {
        close: function () {
          try { window.parent.postMessage({ type: 'ds:close' }, '*'); } catch (e) {}
        }
      };
    }
    var side = opt.side === 'left' ? 'left' : 'right';
    var lvl = stack.length;

    var mask = document.createElement('div');
    mask.className = 'dsk-mask';
    mask.dataset.side = side;
    mask.dataset.lvl = String(lvl);
    mask.style.zIndex = String(1200 + lvl * 2);
    var bodyHtml = (opt.html && !opt.src)
      ? '<div class="dsk-bd dsk-bd-html">' + opt.html + '</div>'
      : '<div class="dsk-bd"><iframe title="' + esc(opt.title || '预览') + '" src="' + esc(withEmbed(opt.src)) + '"></iframe></div>';
    mask.innerHTML =
      '<div class="dsk" role="dialog" aria-modal="true" aria-label="' + esc(opt.title || '预览') +
      '" style="width:' + stackWidth(opt) + '">' +
        '<div class="dsk-hd">' +
          '<span class="dsk-tt">' + esc(opt.title || '预览') + '</span>' +
          (opt.sub ? '<span class="dsk-sub">' + opt.sub + '</span>' : '') +
          '<div class="dsk-acts"></div>' +
          '<button class="dsk-x" type="button" aria-label="关闭" title="关闭">' + X_SVG + '</button>' +
        '</div>' +
        bodyHtml +
      '</div>';

    document.body.appendChild(mask);

    var item = {
      mask: mask,
      el: mask.querySelector('.dsk'),
      frame: mask.querySelector('iframe'),
      onClose: opt.onClose,
      closed: false,
      close: function () { closeItem(item); },
      /* 同一层里换了内容（选择类型 → 具体新建表单）时，标题跟着换，不用重开一层 */
      setTitle: function (text) {
        var el = mask.querySelector('.dsk-tt');
        if (el) el.textContent = text || '';
      },
      /* 抽屉里改了状态（启停用、延期、取消…）就地换掉标题行的胶囊，不用关掉重开 */
      setSub: function (html) {
        var el = mask.querySelector('.dsk-sub');
        if (!el) {
          var hd = mask.querySelector('.dsk-hd');
          if (!hd) return;
          el = document.createElement('span');
          el.className = 'dsk-sub';
          hd.insertBefore(el, hd.querySelector('.dsk-acts') || hd.querySelector('.dsk-x'));
        }
        el.innerHTML = html || '';
      },
      /* 详情页的主操作长在标题行、关闭按钮左侧：内层页把按钮清单报上来，这里只负责画，
         点击回传 {type:'ds:act', i}，具体做什么仍由内层页自己决定 */
      setActions: function (list) {
        var host = mask.querySelector('.dsk-acts');
        if (!host) return;
        host.innerHTML = '';
        (list || []).forEach(function (a, i) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'dsk-btn' + (a.tone === 'primary' ? ' primary' : '');
          b.textContent = a.t || '';
          b.dataset.i = String(i);
          b.addEventListener('click', function (e) {
            e.stopPropagation();
            try { item.frame.contentWindow.postMessage({ type: 'ds:act', i: i }, '*'); } catch (err) {}
          });
          host.appendChild(b);
        });
      }
    };

    mask.querySelector('.dsk-x').addEventListener('click', function (e) {
      e.stopPropagation();
      item.close();
    });
    /* 点遮罩关闭；只有最上层响应，避免一次点击连关两层 */
    mask.addEventListener('mousedown', function (e) {
      if (e.target !== mask) return;
      if (opt.maskClose === false) return;
      if (stack[stack.length - 1] !== item) return;
      item.close();
    });

    stack.push(item);
    syncLock();
    /* 先让浏览器把初始位移算出来（强制一次重排），再加 .on 触发过渡；
       不用 rAF：无头浏览/后台标签页里 rAF 不一定被调度，抽屉会卡在屏外 */
    void mask.offsetWidth;
    mask.classList.add('on');
    return item;
  }

  function itemForSource(srcWin) {
    if (srcWin) {
      for (var i = stack.length - 1; i >= 0; i--) {
        if (stack[i].frame && stack[i].frame.contentWindow === srcWin) return stack[i];
      }
    }
    return stack[stack.length - 1];
  }

  /* 内层页面想主动关掉抽屉（比如「保存成功」「取消」）时：
     parent.postMessage({type:'ds:close'}, '*') */
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || typeof d !== 'object') return;
    /* 嵌套抽屉请求向上传递到最外层宿主的 DSDrawer 打开，保持与底层抽屉完全同宽同位置覆盖 */
    if (d.type === 'ds:open' && d.opt) {
      open(d.opt);
      return;
    }
    /* 内层页面改了状态：就地换掉对应抽屉标题行的胶囊，抽屉不动 */
    if (d.type === 'ds:sub') {
      var cur = itemForSource(e.source);
      if (cur && cur.setSub) cur.setSub(d.html);
      return;
    }
    /* 内层页面在同一层里换了内容：标题跟着换 */
    if (d.type === 'ds:title') {
      var curt = itemForSource(e.source);
      if (curt && curt.setTitle) curt.setTitle(d.text);
      return;
    }
    /* 内层详情页把「编辑 / 停用 / 保存」这类主操作报上来，画到标题行关闭按钮左侧 */
    if (d.type === 'ds:actions') {
      var top0 = itemForSource(e.source);
      if (top0 && top0.setActions) top0.setActions(d.items);
      return;
    }
    /* 内层页面保存完：先收抽屉，再让外面的列表重新读一次数据 */
    if (d.type === 'ds:reload' || d.type === 'created' || d.type === 'saved') {
      var top = stack[stack.length - 1];
      if (top) top.close();
      setTimeout(function () { location.reload(); }, 360);
      return;
    }
    /* 'close' 是老页面（任务项设计器）自带的嵌入协议，一并认 */
    if (d.type !== 'ds:close' && d.type !== 'close') return;
    var item = stack[stack.length - 1];
    if (item) item.close();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !stack.length) return;
    var item = stack[stack.length - 1];
    if (item) item.close();
  });

  window.DSDrawer = {
    open: open,
    st: st,
    close: function () { var i = stack[stack.length - 1]; if (i) i.close(); },
    closeAll: function () { stack.slice().forEach(function (i) { i.close(); }); },
    isOpen: function () { return stack.length > 0; },
    get size() { return stack.length; }
  };
})();
