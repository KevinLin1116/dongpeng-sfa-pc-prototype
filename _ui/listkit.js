/* ─────────────────────────────────────────────────────────
   列表组件 ListKit · 东鹏 SFA
   统一列表页能力：搜索 / 筛选 / 表头排序 / 列显隐 / 导出 / 分页
   用法：
     var LK = ListKit.mount({
       el:'#lk', key:'tasktype', name:'任务类型',
       rows: TYPES,                       // 直接给数组，改完调 LK.render()
       search:{ph:'搜索名称或编码', keys:['name','code']},
       columns:[{k,t,w,pin,hide,align,cell,text,get,flt}]
     });
   列定义：
     k    唯一键（导出、筛选都用它）
     t    表头
     w    宽度（px 或 %）
     pin  'first' 固定在首列 / 'last' 固定在末列（不参与显隐与排序）
     hide 默认隐藏（用户可在列设置里打开）
     cell (row)=>html       text (row)=>纯文本（导出用）      get (row)=>参与筛选的值
     flt  {type:'enum'|'text'|'num'|'date', label, opts:[[v,label]]}
   ───────────────────────────────────────────────────────── */
(function (global) {
  'use strict';

  var SVG = {
    search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    filter: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/></svg>',
    cols: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d="M15 4v16"/></svg>',
    down: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
    close: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>',
    grip: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="7" r="1.4"/><circle cx="15" cy="7" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="17" r="1.4"/><circle cx="15" cy="17" r="1.4"/></svg>',
    up: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 14l6-6 6 6"/></svg>',
    dn: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 10l6 6 6-6"/></svg>',
    prev: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
    clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    cal: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    empty: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/><path d="M9 13h6"/></svg>'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function strip(h) {
    var d = document.createElement('div');
    d.innerHTML = h == null ? '' : h;
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /* 统一时间样式：YYYY-MM-DD HH:mm 一行显示，年月日与时分同字号 */
  function dt(s) {
    var v = String(s == null ? '' : s).trim();
    if (v.length < 16) return '<span class="lk-dt"><b>' + esc(v || '—') + '</b></span>';
    return '<span class="lk-dt"><b>' + esc(v.slice(0, 10)) + '</b><span>' + esc(v.slice(11, 16)) + '</span></span>';
  }
  /* ── 审计字段：全站列表统一「创建人 / 创建时间 / 修改人 / 最后修改时间」 ──
     示例数据由 ListKit 统一补（只在字段缺省时补，不覆盖页面自己的业务字段）；
     页面在 columns 末尾展开 ...ListKit.auditCols() 即可，四列默认隐藏、列设置可放开。
     页面若已占用某个 key（例如待办中心用 created 存「接收时间」），用 opt 改名或 skip 跳过。 */
  var AUDIT_NAMES = ['王敏','陈志强','刘畅','苏婷','郑阳','林文凯','吴倩','周涛'];
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function auditRows(rows) {
    var list = rows || [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || typeof r !== 'object') continue;
      var n = i % AUDIT_NAMES.length;
      var made = '2026-' + pad2(7 + (i % 5)) + '-' + pad2(2 + (i * 3) % 26) + ' '
               + pad2(9 + (i * 2) % 9) + ':' + pad2((i * 7) % 60);
      var changed = '2026-11-' + pad2(2 + (i * 2) % 12) + ' '
                  + pad2(9 + (i * 3) % 9) + ':' + pad2((i * 11) % 60);
      if (r.creator == null) r.creator = r.by || AUDIT_NAMES[n];
      if (r.created == null) r.created = made;
      if (r.editor == null) r.editor = r.updatedBy || AUDIT_NAMES[(n + 3) % AUDIT_NAMES.length];
      if (r.updatedBy == null) r.updatedBy = r.editor;
      if (r.up == null) r.up = r.updated || changed;
      /* 已被业务字段占用 created / up 的页面，审计列可用这两个别名 */
      if (r.auCreated == null) r.auCreated = made;
      if (r.auUpdated == null) r.auUpdated = r.updated || changed;
    }
    return list;
  }
  function auditCols(opt) {
    opt = opt || {};
    var ks = {
      creator: opt.creator || 'creator',
      created: opt.created || 'created',
      editor:  opt.editor  || 'editor',
      up:      opt.up      || 'up'
    };
    var skip = opt.skip || [];
    var defs = [
      ['creator', '创建人', '100px', {type:'text', label:'创建人'},
        function (r) { return r[ks.creator] ? esc(r[ks.creator]) : '<span class="lk-zero">—</span>'; },
        function (r) { return r[ks.creator] || ''; }],
      ['created', '创建时间', '152px', {type:'date', label:'创建时间'},
        function (r) { return dt(r[ks.created]); },
        function (r) { return r[ks.created]; }],
      ['editor', '修改人', '100px', {type:'text', label:'修改人'},
        function (r) { return r[ks.editor] ? esc(r[ks.editor]) : '<span class="lk-zero">—</span>'; },
        function (r) { return r[ks.editor] || ''; }],
      ['up', '最后修改时间', '152px', {type:'date', label:'最后修改时间'},
        function (r) { return dt(r[ks.up]); },
        function (r) { return r[ks.up]; }]
    ];
    return defs.filter(function (d) { return skip.indexOf(d[0]) < 0; }).map(function (d) {
      return {k: ks[d[0]], t: d[1], w: d[2], hide: true, flt: d[3], cell: d[4], text: d[5]};
    });
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function num(n) { return Number(n || 0).toLocaleString('zh-CN'); }
  function today() {
    var d = new Date(), p = function (x) { return String(x).padStart(2, '0'); };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.querySelector('.lk-toast');
    if (!t) { t = el('div', 'lk-toast'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  var SEQ = 0;

  function mount(cfg) {
    var host = typeof cfg.el === 'string' ? document.querySelector(cfg.el) : cfg.el;
    if (!host) return null;

    host.classList.add('lk');
    host.innerHTML = '';

    var cols = cfg.columns.map(function (c) {
      var o = {};
      for (var p in c) o[p] = c[p];
      /* Numeric measures align consistently even when older page configs omit align. */
      var numericTitle = /(?:数量|次数|金额|百分比|完成率|执行率|出勤天数|天数|合计|得分|分数|比率|占比|比例|总数|条数|产品数|分组数)/.test(String(c.t || ''));
      o.align = c.align || (numericTitle ? 'right' : 'left');
      return o;
    });
    var byKey = {};
    cols.forEach(function (c) { byKey[c.k] = c; });
    if (cfg.search === undefined) cfg.search = {
      label: cfg.name || '内容',
      ph: '名称、编号或内容',
      keys: cols.filter(function (c) { return c.pin !== 'last' && c.searchable !== false; }).map(function (c) { return c.k; })
    };
    else if (cfg.search && (!Array.isArray(cfg.search.keys) || !cfg.search.keys.length)) {
      cfg.search.keys = cols.filter(function (c) { return c.pin !== 'last' && c.searchable !== false; }).map(function (c) { return c.k; });
    }
    var allKeys = cols.map(function (c) { return c.k; });
    var firstKeys = cols.filter(function (c) { return c.pin === 'first'; }).map(function (c) { return c.k; });
    var lastKeys = cols.filter(function (c) { return c.pin === 'last'; }).map(function (c) { return c.k; });
    var freeKeys = cols.filter(function (c) { return !c.pin; }).map(function (c) { return c.k; });

    var selMode = !!cfg.select;
    var rowKey = cfg.rowKey || function (r) { return r[cfg.keyField || 'no'] || r.id; };
    var rowClick = typeof cfg.onRowClick === 'function' ? cfg.onRowClick : null;

    var st = {
      kw: '',
      f: {},                 // 已生效筛选：key -> 值 或 {op,v}
      order: freeKeys.slice(),   // 只存可排序列，固定列不参与
      hide: {},
      w: {},                 // 手动拖过的列宽：key -> 占总宽比例
      page: 1,
      sort: { k: '', dir: 'asc' },
      size: cfg.pageSize || 20
    };
    var sel = {};            // 选中集合：key -> row（跨页保留）
    cols.forEach(function (c) { if (c.hide) st.hide[c.k] = 1; });

    var storeKey = 'sfa.lk.' + (cfg.key || ('k' + (++SEQ)));
    try {
      var saved = JSON.parse(localStorage.getItem(storeKey) || 'null');
      if (saved) {
        if (Array.isArray(saved.order) && saved.order.length) {
          var o = saved.order.filter(function (k) { return freeKeys.indexOf(k) >= 0; });
          freeKeys.forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); });
          st.order = o;
        }
        if (Array.isArray(saved.hide)) {
          /* 老列按用户存下来的显隐；这次新加的列（不在 saved.order 里）仍按 hide:true 默认隐藏，
             否则用户旧的 localStorage 会把新加的审计字段一股脑顶出来 */
          var savedHidden = {};
          saved.hide.forEach(function (k) { savedHidden[k] = 1; });
          var known = saved.order || [];
          var nh = {};
          cols.forEach(function (c) {
            if (c.pin || !c.k) return;
            var isKnown = known.indexOf(c.k) >= 0;
            if (isKnown ? !!savedHidden[c.k] : !!c.hide) nh[c.k] = 1;
          });
          st.hide = nh;
        }
        if (saved.size) st.size = saved.size;
        if (saved.w && typeof saved.w === 'object') {
          Object.keys(saved.w).forEach(function (k) {
            var r = Number(saved.w[k]);
            if (byKey[k] && r > 0 && r < 1) st.w[k] = r;
          });
        }
      }
    } catch (e) {}

    function persist() {
      try {
        localStorage.setItem(storeKey, JSON.stringify({
          order: st.order, hide: Object.keys(st.hide), size: st.size, w: st.w
        }));
      } catch (e) {}
    }

    /* 每次取数统一补审计字段（幂等，页面无需自己造数据） */
    function rows() { return auditRows(typeof cfg.rows === 'function' ? cfg.rows() : (cfg.rows || [])); }

    function valOf(col, r) { return col.get ? col.get(r) : r[col.k]; }

    /* ── 筛选 ───────────────────────────────────────────── */
    function activeCount() { return Object.keys(st.f).length; }

    function match(r) {
      var data = rows();
      if (st.kw && cfg.search) {
        var hay = (cfg.search.keys || []).map(function (k) { return r[k] || ''; }).join(' ').toLowerCase();
        if (hay.indexOf(st.kw.toLowerCase()) < 0) return false;
      }
      for (var k in st.f) {
        var col = byKey[k];
        if (!col || !col.flt) continue;
        var v = st.f[k];
        var op = v && typeof v === 'object' && !Array.isArray(v) ? (v.op || 'eq') : 'eq';
        var value = v && typeof v === 'object' && !Array.isArray(v) && Object.prototype.hasOwnProperty.call(v, 'value') ? v.value : v;
        /* 自定义匹配：数组型字段（任务项、适用任务类型）按「包含任一项」判断 */
        if (col.flt.match) {
          var customMatch = !!col.flt.match(r, value);
          if (op === 'ne' ? customMatch : !customMatch) return false;
          continue;
        }
        var rv = valOf(col, r);
        if (col.flt.type === 'enum' || col.flt.type === 'person' || col.flt.type === 'dept') {
          var arr = Array.isArray(value) ? value.map(String) : [String(value)];
          if (!arr.length) continue;
          var enumMatch = Array.isArray(rv) ? rv.map(String).some(function (x) { return arr.indexOf(x) >= 0; }) : arr.indexOf(String(rv)) >= 0;
          if (op === 'ne' ? enumMatch : !enumMatch) return false;
        } else if (col.flt.type === 'text') {
          var lhs = String(rv == null ? '' : rv).toLowerCase(), rhs = String(value == null ? '' : value).toLowerCase();
          if (op === 'eq' && lhs !== rhs) return false;
          if (op === 'contains' && lhs.indexOf(rhs) < 0) return false;
          if (op === 'not-contains' && lhs.indexOf(rhs) >= 0) return false;
        } else if (col.flt.type === 'num' && col.flt.range) {
          /* 区间型（完成率这类）：头 ～ 尾，两端都可以留空 */
          var rFrom = value && value.from !== undefined ? value.from : '';
          var rTo = value && value.to !== undefined ? value.to : '';
          if (rFrom === '' && rTo === '') continue;
          var nv = Number(rv || 0);
          if (rFrom !== '' && nv < Number(rFrom)) return false;
          if (rTo !== '' && nv > Number(rTo)) return false;
        } else if (col.flt.type === 'num') {
          var numeric = value && typeof value === 'object' && value.v !== undefined ? value.v : value;
          var numericOp = value && typeof value === 'object' && value.op ? value.op : op;
          if (numeric === '' || numeric == null) continue;
          var a = Number(rv || 0), b = Number(numeric);
          if (numericOp === 'eq' && a !== b) return false;
          if (numericOp === 'gt' && a <= b) return false;
          if (numericOp === 'lt' && a >= b) return false;
          if (numericOp === 'lte' && a > b) return false;
          if (numericOp === 'gte' && a < b) return false;
        } else if (col.flt.type === 'date') {
          var dfrom = value.from || '', dto = value.to || '';
          if (!dfrom && !dto) continue;
          var d = String(rv || '').replace('T', ' ').slice(0, 16);
          dfrom = dfrom ? String(dfrom).replace('T', ' ').slice(0, 16) : '';
          dto = dto ? String(dto).replace('T', ' ').slice(0, 16) : '';
          if (dfrom && dfrom.length === 10) dfrom += ' 00:00';
          if (dto && dto.length === 10) dto += ' 23:59';
          if (d && d.length === 10) d += ' 00:00';
          if (!d) return false;
          if (dfrom && d < dfrom) return false;
          if (dto && d > dto) return false;
        } else if (col.flt.type === 'time') {
          var tfrom = value && value.from ? String(value.from).slice(0, 5) : '';
          var tto = value && value.to ? String(value.to).slice(0, 5) : '';
          if (!tfrom && !tto) continue;
          var tv = String(rv || '').trim().slice(0, 5);
          if (!tv) return false;
          if (tfrom && tv < tfrom) return false;
          if (tto && tv > tto) return false;
        }
      }
      return true;
    }

    function filtered() {
      var list = rows().filter(match);
      if (st.sort.k && byKey[st.sort.k]) {
        var sortCol = byKey[st.sort.k], dir = st.sort.dir === 'desc' ? -1 : 1;
        list = list.slice().sort(function (a, b) {
          var av = valOf(sortCol, a), bv = valOf(sortCol, b);
          if (av == null) av = ''; if (bv == null) bv = '';
          var an = Number(av), bn = Number(bv);
          var cmp = String(av) !== '' && String(bv) !== '' && Number.isFinite(an) && Number.isFinite(bn)
            ? an - bn : String(av).localeCompare(String(bv), 'zh-CN', { numeric: true, sensitivity: 'base' });
          return cmp * dir;
        });
      }
      return list;
    }

    function visibleCols() {
      var arr = [];
      var vw = window.innerWidth || 0;
      firstKeys.forEach(function (k) {
        var c = byKey[k];
        if (c && !st.hide[k]) arr.push(c);
      });
      st.order.forEach(function (k) {
        var c = byKey[k];
        if (!c || st.hide[k]) return;
        /* hideUnder：窄屏自动收起这一列（用 JS 而不是 CSS 隐藏，
           否则 colgroup 里仍留着宽度，表格会多出一块空白） */
        if (c.hideUnder && vw && vw < c.hideUnder) return;
        arr.push(c);
      });
      lastKeys.forEach(function (k) {
        var c = byKey[k];
        if (c && !st.hide[k]) arr.push(c);
      });
      return arr;
    }

    /* 固定列加 sticky 类，横向滚动时首末列不跑掉。
       只有「当前真正排第一/最后」的可见列才贴边：列被列设置隐藏后，
       下一个声明了 pin 的列顺位补上，不会出现两列都 sticky 叠在一起。 */
    function pinCls(c, isFirst, isLast) {
      if (c.pin === 'first') return isFirst ? ' lk-pin-l' : '';
      if (c.pin === 'last') return isLast ? ' lk-pin-r' : '';
      return '';
    }

    /* ── 列宽：默认均分，可手动拖拽 ───────────────────────
       算法：水填（water-filling）。先按「可用宽度 / 列数」平分，
       声明了 min 的列若比平均值还宽，就先按 min 定下来，剩下的列
       再分剩余空间，直到没有列需要保底。这样默认视觉上每列等宽，
       只有内容放不下的列（名称、时间、操作）才略宽。
       用户拖过的列存「占总宽的比例」，换屏宽时按比例缩放。 */
    var DEF_MIN = 120, HANDLE_MIN = 60, MAX_COL_W = 800;
    /* 当前列宽换算基准：列多被撑开时会大于容器宽，供历史比例换算 */
    var curBase = 0;

    function minOf(c) {
      if (typeof c.min === 'number') return c.min;
      if (typeof c.w === 'number') return c.w;
      if (typeof c.w === 'string') {
        if (/px$/.test(c.w)) {
          var m = parseInt(c.w, 10);
          if (m > 0) return m;
        }
        if (/%$/.test(c.w)) {
          var pct = parseFloat(c.w);
          if (pct > 0) return Math.max(180, Math.round(pct * 10));
        }
      }
      var titleFloor = c.t ? Math.min(200, c.t.length * 14 + 44) : DEF_MIN;
      return Math.max(DEF_MIN, titleFloor);
    }

    function fill(vc, avail) {
      var mins = vc.map(minOf), sumMin = 0;
      mins.forEach(function (m) { sumMin += m; });
      /* 列多到保底宽度都放不下：不再压缩预设列宽，按保底总宽撑开表格，
         由 .lk-tw 的横向滚动条承接多出来的宽度 */
      if (sumMin >= avail) {
        var out0 = {};
        vc.forEach(function (c, i) { out0[c.k] = mins[i]; });
        return out0;
      }
      var out = {}, free = vc.slice(), left = avail, guard = 0;
      while (free.length && guard++ < 24) {
        var eq = left / free.length;
        var fixed = free.filter(function (c) { return minOf(c) >= eq - 0.5; });
        if (!fixed.length) {
          free.forEach(function (c) { out[c.k] = eq; });
          break;
        }
        fixed.forEach(function (c) { out[c.k] = minOf(c); left -= minOf(c); });
        free = free.filter(function (c) { return fixed.indexOf(c) < 0; });
        if (left < 0) left = 0;
      }
      return out;
    }

    function widthsOf(vc, total) {
      var selW = selMode ? 44 : 0;
      var avail = Math.max(total - selW, vc.length * HANDLE_MIN);
      var sumMin = 0;
      vc.forEach(function (c) { sumMin += minOf(c); });
      /* 列少的场合基准 = 容器宽，表格铺满不留白；
         列多到放不下时基准 = 各列保底宽度之和，表格撑开 → 出横向滚动条 */
      var base = Math.max(avail, sumMin);
      curBase = base;
      var map = {}, touched = Object.keys(st.w || {}), hasPixel = false;
      if (!touched.length) {
        map = fill(vc, base);
      } else {
        var used = 0, rest = [];
        vc.forEach(function (c) {
          var r = st.w[c.k];
          if (r > 1) {
            hasPixel = true;
            map[c.k] = Math.max(HANDLE_MIN, Math.min(MAX_COL_W, Math.round(r)));
            used += map[c.k];
          } else {
            var px = r ? r * base : 0;
            /* 比例算出来还不够保底宽度，说明这一列该回到均分队列 */
            if (r && px >= minOf(c) - 1) { map[c.k] = px; used += px; }
            else rest.push(c);
          }
        });
        if (rest.length) {
          var f2 = fill(rest, Math.max(base - used, rest.length * HANDLE_MIN));
          for (var k in f2) map[k] = f2[k];
        }
      }
      var sum = 0;
      vc.forEach(function (c) { map[c.k] = Math.round(map[c.k]); sum += map[c.k]; });
      /* 未触发自定义像素扩宽时对齐到 base；用户手动拉宽后保持真实总宽以允许横向滚动查看全部内容 */
      if (!hasPixel) {
        var diff = Math.round(base) - sum;
        if (diff) {
          var wid = vc.slice().sort(function (a, b) { return map[b.k] - map[a.k]; })[0];
          map[wid.k] = Math.max(HANDLE_MIN, map[wid.k] + diff);
        }
      }
      return { map: map, sel: selW, avail: Math.max(base, sum) };
    }

    /* 拖拽调列宽：单列独立自由伸缩，整表宽度随之增减，不再挤压相邻列导致拖不动 */
    function colTarget(k) {
      var vc = visibleCols(), i = -1, off = selMode ? 1 : 0;
      for (var n = 0; n < vc.length; n++) if (vc[n].k === k) { i = n; break; }
      if (i < 0) return null;
      var col = colgroup.children[i + off];
      if (!col) return null;
      return { col: col, min: HANDLE_MIN };
    }
    function commitW(k, col) {
      st.w[k] = Math.max(HANDLE_MIN, Math.min(MAX_COL_W, Math.round(parseFloat(col.style.width) || DEF_MIN)));
      persist();
    }
    function startDrag(e, th, k) {
      var target = colTarget(k);
      if (!target) return;
      var x0 = e.clientX;
      var w0 = parseFloat(target.col.style.width) || DEF_MIN;
      var tableW0 = parseFloat(table.style.width) || table.offsetWidth || 0;
      th.classList.add('rz-on');
      document.body.classList.add('lk-resizing');
      function move(ev) {
        var w = Math.max(target.min, Math.min(MAX_COL_W, Math.round(w0 + (ev.clientX - x0))));
        target.col.style.width = w + 'px';
        if (tableW0) table.style.width = Math.max(1, tableW0 + (w - w0)) + 'px';
      }
      function up() {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
        document.body.classList.remove('lk-resizing');
        th.classList.remove('rz-on');
        commitW(k, target.col);
        renderBody();
      }
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    }
    function bindResize() {
      thead.querySelectorAll('.lk-rz').forEach(function (h) {
        var k = h.dataset.k, th = h.parentNode;
        h.addEventListener('mousedown', function (e) {
          if (e.button !== 0) return;
          e.preventDefault(); e.stopPropagation();
          startDrag(e, th, k);
        });
        h.addEventListener('dblclick', function (e) {
          e.preventDefault(); e.stopPropagation();
          st.w = {};
          persist(); renderBody();
          toast('已恢复默认列宽');
        });
        h.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          var target = colTarget(k);
          if (!target) return;
          var w0 = parseFloat(target.col.style.width) || DEF_MIN;
          var tableW0 = parseFloat(table.style.width) || table.offsetWidth || 0;
          var w = Math.max(target.min, Math.min(MAX_COL_W, Math.round(w0 + (e.key === 'ArrowLeft' ? -20 : 20))));
          target.col.style.width = w + 'px';
          if (tableW0) table.style.width = Math.max(1, tableW0 + (w - w0)) + 'px';
          commitW(k, target.col);
          renderBody();
        });
      });
    }

    /* ── 顶部工具栏：仅保留列设置/导出；关键字搜索并入筛选字段 ── */
    var bar = el('div', 'lk-bar');
    var kwInput = null, searchBox = null;

    if (cfg.search) {
      searchBox = el('div', 'lk-search lk-search-inline');
      var searchField = el('div', 'lk-search-field', SVG.search);
      kwInput = document.createElement('input');
      kwInput.type = 'text';
      kwInput.placeholder = cfg.search.ph || (cfg.search.label ? '搜索' + cfg.search.label : '搜索');
      kwInput.setAttribute('aria-label', (cfg.search.label ? cfg.search.label + '，' : '') + kwInput.placeholder);
      searchField.appendChild(kwInput); searchBox.appendChild(searchField);
      kwInput.addEventListener('input', function () {
        st.kw = this.value.trim(); st.page = 1; renderBody();
      });
    }

    /* 筛选：条件字段按页面配置顺序进入统一响应式栅格 */
    var allFlt = cols.filter(function (c) { return c.flt; });
    var barKeys = [], defF = {};

    var right = el('div', 'lk-right');
    var cAnchor = el('div', 'lk-anchor');
    var cBtn = el('button', 'lk-btn');
    cBtn.type = 'button';
    cBtn.setAttribute('aria-haspopup', 'true');
    cBtn.setAttribute('aria-expanded', 'false');
    cBtn.innerHTML = SVG.cols + '<span>列设置</span>';
    cAnchor.appendChild(cBtn);
    var cPop = el('div', 'lk-pop lk-cpop');
    cPop.setAttribute('role', 'dialog');
    cPop.setAttribute('aria-label', '列设置');
    cAnchor.appendChild(cPop);

    /* 导出：默认在工具条；页面把导出放到标题栏时传 exportBtn:false */
    if (cfg.exportBtn !== false) {
      var exBtn = el('button', 'lk-btn');
      exBtn.type = 'button';
      exBtn.innerHTML = SVG.down + '<span>导出</span>';
      exBtn.addEventListener('click', exportCsv);
      right.appendChild(exBtn);
    }
    /* 列设置永远在导出右边：默认排在工具条导出之后；
       导出在标题栏的页面传 colsBtn（选择器或元素），按钮挂到标题栏导出右侧 */
    var colsHost = typeof cfg.colsBtn === 'string' ? document.querySelector(cfg.colsBtn) : (cfg.colsBtn || null);
    (colsHost || right).appendChild(cAnchor);
    /* 列设置外挂 + 导出在标题栏：right 里什么都不剩，工具条就不渲染，免得留一条空行 */
    if (right.children.length) bar.appendChild(right);
    if (!bar.children.length) bar.style.display = 'none';

    host.appendChild(bar);

    /* 条件筛选独立成区：栅格列数完全交给 ds.css 的媒体查询（4 / 2 / 1 列），
       不再按容器宽度动态算列数——列数跟着容器变，列宽就永远对不齐 */
    var fbar = el('div', 'lk-fb');
    host.appendChild(fbar);

    var batch = el('div', 'lk-batch');
    host.appendChild(batch);

    var tw = el('div', 'lk-tw');
    var table = el('table', 'lk-tbl');
    if (cfg.minWidth) table.style.minWidth = cfg.minWidth + 'px';
    var colgroup = document.createElement('colgroup');
    var thead = document.createElement('thead');
    var tbody = document.createElement('tbody');
    table.appendChild(colgroup);
    table.appendChild(thead);
    table.appendChild(tbody);
    tw.appendChild(table);
    var empty = el('div', 'lk-empty');
    empty.hidden = true;
    tw.appendChild(empty);
    host.appendChild(tw);

    var foot = el('div', 'lk-foot');
    host.appendChild(foot);

    /* ── 浮层开关（只剩列设置） ─────────────────────────── */
    function closePops() {
      cPop.classList.remove('on');
      cBtn.setAttribute('aria-expanded', 'false');
    }
    cBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var on = cPop.classList.contains('on');
      closePops();
      if (!on) { buildColPanel(); cPop.classList.add('on'); }
      cBtn.setAttribute('aria-expanded', String(!on));
    });
    cPop.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { closePops(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePops();
    });

    /* ── 筛选：先改草稿，点「筛选」才生效 ───────────────── */
    var draft = {};

    /* 归一化：空值剔除、日期补全 from/to、数组转字符串 */
    function normF(o) {
      var out = {};
      Object.keys(o || {}).sort().forEach(function (k) {
        var col = byKey[k];
        if (!col || !col.flt) return;
        var v = o[k];
        if (col.flt.type === 'date' || col.flt.type === 'time') {
          var dv = v && v.value !== undefined ? v.value : v;
          if (dv && (dv.from || dv.to)) out[k] = { op: 'range', value: { from: dv.from || '', to: dv.to || '' } };
        } else {
          var wrapped = v && typeof v === 'object' && !Array.isArray(v) && Object.prototype.hasOwnProperty.call(v, 'value');
          var fv = wrapped ? v.value : v;
          var fop = wrapped ? v.op : '';
          if (Array.isArray(fv)) {
            if (fv.length) out[k] = { op: fop || 'eq', value: fv.map(String) };
          } else if (fv !== '' && fv != null) {
            out[k] = wrapped ? { op: fop || 'eq', value: fv } : fv;
          }
        }
      });
      return out;
    }

    function sameF(a, b) {
      a = normF(a); b = normF(b);
      var ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      return ka.every(function (k) {
        return kb.indexOf(k) >= 0 && JSON.stringify(a[k]) === JSON.stringify(b[k]);
      });
    }

    /* ── URL 查询参数同步（仅顶层窗口生效，保留页面原有业务参数） ── */
    var canUrlSync = (function () {
      if (cfg.urlSync === false) return false;
      try { return window.self === window.top; } catch (e) { return false; }
    })();
    function readUrlFilters() {
      if (!canUrlSync) return;
      try {
        var sp = new URLSearchParams(location.search);
        var qkw = sp.get('lk_kw');
        if (qkw) {
          st.kw = qkw.trim();
          if (kwInput) kwInput.value = st.kw;
        }
        var qpg = parseInt(sp.get('lk_page') || '', 10);
        if (qpg > 1) st.page = qpg;
        barKeys.forEach(function (k) {
          var raw = sp.get('lk_' + k);
          if (raw == null || raw === '') return;
          var col = byKey[k];
          if (!col || !col.flt) return;
          if ((col.flt.type === 'enum' && col.flt.ctl === 'multi') || ((col.flt.type === 'person' || col.flt.type === 'dept') && col.flt.multi)) {
            var arr = raw.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
            if (arr.length) st.f[k] = { op: 'eq', value: arr };
          } else if (col.flt.type === 'date' || col.flt.type === 'time') {
            var pts = raw.split('~');
            if (pts[0] || pts[1]) st.f[k] = { op: 'range', value: { from: pts[0] || '', to: pts[1] || '' } };
          } else if (col.flt.type === 'num' && col.flt.range) {
            var npts = raw.split('~');
            if (npts[0] !== '' || npts[1] !== '') st.f[k] = { op: 'range', value: { from: npts[0] || '', to: npts[1] || '' } };
          } else {
            st.f[k] = { op: col.flt.type === 'text' ? 'contains' : 'eq', value: raw };
          }
        });
      } catch (e) {}
    }
    function syncUrl() {
      if (!canUrlSync || !window.history || !history.replaceState) return;
      try {
        var sp = new URLSearchParams(location.search);
        Array.prototype.slice.call(sp.keys()).forEach(function (k) {
          if (k.indexOf('lk_') === 0) sp.delete(k);
        });
        if (st.kw) sp.set('lk_kw', st.kw);
        if (st.page > 1) sp.set('lk_page', String(st.page));
        Object.keys(st.f).forEach(function (k) {
          var col = byKey[k];
          if (!col || !col.flt) return;
          var v = st.f[k];
          var val = v && typeof v === 'object' && !Array.isArray(v) && Object.prototype.hasOwnProperty.call(v, 'value') ? v.value : v;
          if (Array.isArray(val) && val.length) sp.set('lk_' + k, val.join(','));
          else if ((col.flt.type === 'date' || col.flt.type === 'time') && val && (val.from || val.to)) sp.set('lk_' + k, (val.from || '') + '~' + (val.to || ''));
          else if (col.flt.type === 'num' && col.flt.range && val && (val.from !== '' || val.to !== '')) sp.set('lk_' + k, (val.from || '') + '~' + (val.to || ''));
          else if (val != null && val !== '' && typeof val !== 'object') sp.set('lk_' + k, String(val));
        });
        var qs = sp.toString();
        var next = location.pathname + (qs ? '?' + qs : '') + location.hash;
        history.replaceState(null, '', next);
      } catch (e) {}
    }

    /* 筛选区超两行折叠状态（按当前栅格列数动态判定，2 行内含操作钮全量展示） */
    var filterExpanded = false;
    function filterCols() {
      if (fbar.isConnected && fbar.clientWidth > 0) {
        var tpl = getComputedStyle(fbar).gridTemplateColumns || '';
        var tracks = tpl && tpl !== 'none' ? tpl.trim().split(/\s+/).filter(Boolean).length : 0;
        if (tracks > 0) return tracks;
        return Math.max(1, Math.floor((fbar.clientWidth + 16) / 288));
      }
      return 4;
    }
    function visibleLimit() {
      if (typeof cfg.collapseAfter === 'number') return cfg.collapseAfter;
      return Math.max(1, filterCols() * 2 - 1);
    }
    function syncFilterCollapse(checkInitialActive) {
      var items = Array.prototype.slice.call(fbar.querySelectorAll(':scope > .lk-fbi'));
      var tg = fbar.querySelector('.lk-fb-toggle');
      if (cfg.filterCollapse === false || !tg) {
        items.forEach(function (elItem) { elItem.classList.remove('lk-fbi-hidden'); });
        if (tg) tg.hidden = true;
        return;
      }
      var limit = visibleLimit();
      if (items.length <= limit) {
        tg.hidden = true;
        items.forEach(function (elItem) { elItem.classList.remove('lk-fbi-hidden'); });
        return;
      }
      if (checkInitialActive && !filterExpanded) {
        for (var fi = limit; fi < items.length; fi++) {
          var fk = items[fi].dataset.k;
          if (fk && st.f[fk] != null) { filterExpanded = true; break; }
        }
      }
      tg.hidden = false;
      var hiddenActive = 0;
      items.forEach(function (elItem, idx) {
        var shouldHide = !filterExpanded && idx >= limit;
        elItem.classList.toggle('lk-fbi-hidden', shouldHide);
        var k = elItem.dataset.k;
        if (shouldHide && k && st.f[k] != null) hiddenActive++;
      });
      var extraCount = Math.max(0, items.length - limit);
      tg.classList.toggle('op', filterExpanded);
      tg.setAttribute('aria-expanded', String(filterExpanded));
      tg.innerHTML = (filterExpanded ? '收起筛选' : '展开筛选 (' + extraCount + ')') +
        (hiddenActive ? '<span class="lk-dot" title="已收起项中有 ' + hiddenActive + ' 个生效筛选"></span>' : '') + SVG.dn;
    }

    /* 点「筛选」：草稿提交为生效条件 */
    function applyF() {
      st.f = normF(draft);
      st.page = 1;
      closeFpops();
      syncBar();
      renderBody();
    }

    /* 重置：回到默认值（默认「启用」等），立即生效 */
    function resetF() {
      var f = {};
      barKeys.forEach(function (k) {
        var d = defF[k];
        if (d == null) return;
        f[k] = Array.isArray(d) ? d.slice() : d;
      });
      st.kw = '';
      if (kwInput) kwInput.value = '';
      st.f = normF(f);
      draft = JSON.parse(JSON.stringify(st.f));
      st.page = 1;
      syncBar();
      renderBody();
    }

    function isDefault() { return sameF(draft, defF); }
    function hasPending() { return !sameF(draft, st.f); }

    function enumSel(k) {
      var v = draft[k];
      if (Array.isArray(v)) return v.map(String);
      if (v && typeof v === 'object' && Array.isArray(v.value)) return v.value.map(String);
      return v == null || v === '' ? [] : [String(v)];
    }

    function filterValue(k) {
      var v = draft[k];
      return v && typeof v === 'object' && !Array.isArray(v) && Object.prototype.hasOwnProperty.call(v, 'value') ? v.value : v;
    }
    function filterOp(k) {
      var v = draft[k];
      /* 已存条件的显式关系优先；否则取字段默认关系（操作符已不外露，见 addOperator） */
      if (v && typeof v === 'object' && !Array.isArray(v) && v.op) return v.op;
      var box = fbar.querySelector('.lk-fbi[data-k="' + k + '"]');
      return (box && box.dataset.op) || 'eq';
    }
    function setFilter(k, op, value) {
      if (value == null || value === '' || (Array.isArray(value) && !value.length)) delete draft[k];
      else draft[k] = { op: op || 'eq', value: value };
      syncBar();
    }

    /* 字段容器：规范里一列只有「标签 + 1 个控件」，
       操作符下拉已去掉（原来它会把 184 的控件挤到 69px）——
       关系改为字段级默认值，存在 wrap.dataset.op 上，由 filterOp() 读取 */
    function addOperator(wrap, col, options, show, defaultOp) {
      var field = el('div', 'lk-fb-field');
      wrap.dataset.opshow = '0';
      wrap.dataset.op = defaultOp || (options && options[0] ? options[0][0] : 'eq');
      wrap.appendChild(field);
      return field;
    }

    function optText(col, v) {
      var opts = col.flt.opts || [];
      for (var i = 0; i < opts.length; i++) if (String(opts[i][0]) === String(v)) return opts[i][1];
      return String(v);
    }

    /* 浮层定位：固定定位 + 跟随触发器；下方空间不足时自动上翻 */
    function placeFloat(pop, trigger) {
      if (!pop || pop.hidden || !trigger) return;
      var r = trigger.getBoundingClientRect();
      var pr = pop.getBoundingClientRect();
      var gutter = 12, gap = 6;
      var left = Math.max(gutter, Math.min(r.left, window.innerWidth - pr.width - gutter));
      var top = r.bottom + gap;
      if (top + pr.height > window.innerHeight - gutter) {
        var up = r.top - pr.height - gap;
        if (up >= gutter) top = up;
        else top = Math.max(gutter, window.innerHeight - pr.height - gutter);
      }
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
    }
    function showFloat(pop, trigger) {
      pop.hidden = false;
      pop.style.visibility = 'hidden';
      placeFloat(pop, trigger);
      pop.style.visibility = '';
    }
    /* 页面或任意滚动容器滚动、窗口缩放时，重算所有已打开的筛选浮层 */
    function trackFloats() {
      document.querySelectorAll('.lk-fbpop').forEach(function (p) {
        if (!p.hidden) placeFloat(p, p._floatTrigger);
      });
    }
    window.addEventListener('scroll', trackFloats, true);
    window.addEventListener('resize', trackFloats);

    function closeFpops(except) {
      fbar.querySelectorAll('.lk-fbpop').forEach(function (p) {
        if (p === except || p.hidden) return;
        p.hidden = true;
        if (p._stopPositionTracking) p._stopPositionTracking();
        var t = p.parentNode.querySelector('.lk-fbsel,.lk-date-trigger');
        if (t) { t.setAttribute('aria-expanded', 'false'); t.classList.remove('op'); }
      });
    }
    document.addEventListener('click', function () { closeFpops(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeFpops(); });

    /* 多选下拉：勾选只改草稿，点「筛选」才生效 */
    function multiItem(col) {
      var k = col.k, f = col.flt;
      var wrap = el('div', 'lk-fbi');
      wrap.dataset.k = k;
      wrap.appendChild(el('span', 'lk-fb-lb', esc(f.label || col.t)));
      var field = addOperator(wrap, col, [['eq','等于'],['ne','不等于']], false);

      var ctl = el('div', 'lk-fb-ctl');
      var trg = document.createElement('button');
      trg.type = 'button';
      trg.className = 'lk-fbsel';
      trg.setAttribute('aria-haspopup', 'true');
      trg.setAttribute('aria-expanded', 'false');
      trg.setAttribute('aria-label', f.label || col.t);
      trg.innerHTML = '<span class="v">全部</span><span class="cv">' + SVG.dn + '</span>';
      ctl.appendChild(trg);
      field.appendChild(ctl);

      var pop = el('div', 'lk-fbpop');
      pop.hidden = true;
      var body = el('div', 'lk-fbopts');
      var allRow = document.createElement('label');
      allRow.className = 'lk-fbopt all';
      allRow.innerHTML = '<input type="checkbox" value=""><span>全部</span>';
      body.appendChild(allRow);
      (f.opts || []).forEach(function (o) {
        var lb = document.createElement('label');
        lb.className = 'lk-fbopt';
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = o[0];
        lb.appendChild(cb);
        lb.appendChild(el('span', '', esc(o[1])));
        body.appendChild(lb);
      });
      pop.appendChild(body);
      ctl.appendChild(pop);

      function toggle(val, on) {
        var arr = enumSel(k);
        var i = arr.indexOf(String(val));
        if (on && i < 0) arr.push(String(val));
        if (!on && i >= 0) arr.splice(i, 1);
        if (arr.length) draft[k] = { op: filterOp(k), value: arr }; else delete draft[k];
        syncBar();
      }
      body.querySelectorAll('input').forEach(function (cb) {
        cb.addEventListener('change', function () {
          if (this.value === '') { delete draft[k]; syncBar(); return; }
          toggle(this.value, this.checked);
        });
      });

      pop._floatTrigger = trg;
      trg.addEventListener('click', function (e) {
        e.stopPropagation();
        var show = pop.hidden;
        closeFpops(pop);
        if (show) showFloat(pop, trg); else pop.hidden = true;
        trg.setAttribute('aria-expanded', String(show));
        trg.classList.toggle('op', show);
      });
      pop.addEventListener('click', function (e) { e.stopPropagation(); });
      return wrap;
    }

    /* 单选下拉：与多选同一套自绘浮层（原生 select 样式无法统一），
       点选即写入草稿并收起浮层，点「筛选」才提交生效 */
    function selectItem(col) {
      var k = col.k, f = col.flt;
      var wrap = el('div', 'lk-fbi');
      wrap.dataset.k = k;
      wrap.appendChild(el('span', 'lk-fb-lb', esc(f.label || col.t)));
      var field = addOperator(wrap, col, [['eq','等于'],['ne','不等于']], false);

      var ctl = el('div', 'lk-fb-ctl');
      var trg = document.createElement('button');
      trg.type = 'button';
      trg.className = 'lk-fbsel';
      trg.setAttribute('aria-haspopup', 'true');
      trg.setAttribute('aria-expanded', 'false');
      trg.setAttribute('aria-label', f.label || col.t);
      trg.innerHTML = '<span class="v">全部</span><span class="cv">' + SVG.dn + '</span>';
      ctl.appendChild(trg);
      field.appendChild(ctl);

      var pop = el('div', 'lk-fbpop single');
      pop.hidden = true;
      /* 不再放红色的「请选择」提示行：第一项已经是「全部」，重复一遍只会让人以为要报错 */
      var body = el('div', 'lk-fbopts');
      [['', '全部']].concat(f.opts || []).forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lk-fbopt';
        b.dataset.v = o[0];
        b.innerHTML = '<span>' + esc(o[1]) + '</span>';
        body.appendChild(b);
      });
      pop.appendChild(body);
      ctl.appendChild(pop);

      body.addEventListener('click', function (e) {
        var b = e.target.closest('.lk-fbopt');
        if (!b) return;
        if (b.dataset.v) draft[k] = { op: filterOp(k), value: b.dataset.v }; else delete draft[k];
        syncBar();
        pop.hidden = true;
        trg.setAttribute('aria-expanded', 'false');
        trg.classList.remove('op');
      });

      pop._floatTrigger = trg;
      trg.addEventListener('click', function (e) {
        e.stopPropagation();
        var show = pop.hidden;
        closeFpops(pop);
        if (show) showFloat(pop, trg); else pop.hidden = true;
        trg.setAttribute('aria-expanded', String(show));
        trg.classList.toggle('op', show);
      });
      pop.addEventListener('click', function (e) { e.stopPropagation(); });
      return wrap;
    }

    /* 时间段：自绘起止日期/时间选择器，跨列表统一交互；dateOnly=true 时仅选年月日 */
    function rangeItem(col) {
      var k = col.k, f = col.flt, dateOnly = !!f.dateOnly;
      var wrap = el('div', 'lk-fbi');
      wrap.dataset.k = k;
      wrap.appendChild(el('span', 'lk-fb-lb', esc(f.label || col.t)));
      var lab = f.label || col.t;
      var phEmpty = dateOnly ? '开始日期 — 结束日期' : '开始时间 — 结束时间';
      /* 容器里只有 1 个触发器，不能再挂 lk-fbrange（那是 1fr auto 1fr 的双输入栅格，
         单个子项会被塞进第 1 列、只占半宽） */
      var ctl = el('div', 'lk-fb-ctl lk-date-ctl');
      var trigger = document.createElement('button');
      trigger.type = 'button'; trigger.className = 'lk-date-trigger';
      trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-label', lab + (dateOnly ? '日期范围' : '时间范围'));
      trigger.innerHTML = (dateOnly ? SVG.cal : SVG.clock) + '<span class="lk-date-summary is-ph">' + phEmpty + '</span>' + SVG.dn;
      ctl.appendChild(trigger);

      var pop = el('div', 'lk-fbpop lk-date-pop');
      pop.hidden = true;
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', lab + (dateOnly ? '日期范围' : '时间范围'));
      pop.innerHTML =
        '<div class="lk-date-presets"></div>' +
        '<div class="lk-date-main">' +
          '<div class="lk-date-fields' + (dateOnly ? ' is-date-only' : '') + '">' +
            '<label class="lk-date-part"><span>开始日期</span><input class="lk-fbdate lk-date-start" type="text" inputmode="numeric" placeholder="yyyy/mm/dd" aria-label="' + esc(lab) + '开始日期"></label>' +
            (dateOnly ? '' : '<label class="lk-date-part"><span>开始时间</span><input class="lk-fbdate lk-time-start" type="time" placeholder="--:--" aria-label="' + esc(lab) + '开始时间"></label>') +
            '<span class="lk-date-separator">›</span>' +
            '<label class="lk-date-part"><span>结束日期</span><input class="lk-fbdate lk-date-end" type="text" inputmode="numeric" placeholder="yyyy/mm/dd" aria-label="' + esc(lab) + '结束日期"></label>' +
            (dateOnly ? '' : '<label class="lk-date-part"><span>结束时间</span><input class="lk-fbdate lk-time-end" type="time" placeholder="--:--" aria-label="' + esc(lab) + '结束时间"></label>') +
          '</div>' +
          '<div class="lk-date-calendars"></div>' +
          '<div class="lk-date-footer"><button type="button" class="lk-btn lk-date-ok">确定</button><button type="button" class="lk-btn lk-date-clear">清空</button></div>' +
        '</div>';
      ctl.appendChild(pop);
      wrap.appendChild(el('div', 'lk-fb-field', '')).appendChild(ctl);

      /* 只放当期与上期，共 10 项：筛历史数据用不到未来区间，
         多出来的「下一年度 / 下季度 / 下月 / 下周」只会把浮层撑长 */
      var presets = [
        ['today', '今天'], ['yesterday', '昨天'],
        ['week', '本周'], ['prev-week', '上周'],
        ['month', '本月'], ['prev-month', '上月'],
        ['quarter', '本季度'], ['prev-quarter', '上季度'],
        ['year', '本年度'], ['prev-year', '上年']
      ];
      pop.querySelector('.lk-date-presets').innerHTML = presets.map(function (item) {
        return '<button type="button" class="lk-date-preset" data-preset="' + item[0] + '">' + item[1] + '</button>';
      }).join('');

      var startDate = pop.querySelector('.lk-date-start');
      var startTime = pop.querySelector('.lk-time-start') || { value: '' };
      var endDate = pop.querySelector('.lk-date-end');
      var endTime = pop.querySelector('.lk-time-end') || { value: '' };
      var calendarHost = pop.querySelector('.lk-date-calendars');
      var viewMonth = new Date(); viewMonth.setDate(1); viewMonth.setHours(0, 0, 0, 0);
      var val = draft[k] || {};
      var selectingEnd = false;

      function positionPopover() {
        if (pop.hidden) return;
        var triggerRect = trigger.getBoundingClientRect();
        var popRect = pop.getBoundingClientRect();
        var gutter = 16;
        var left = Math.max(gutter, Math.min(triggerRect.left, window.innerWidth - popRect.width - gutter));
        var top = triggerRect.bottom + 8;
        if (top + popRect.height > window.innerHeight - gutter) {
          top = triggerRect.top - popRect.height - 8;
        }
        top = Math.max(gutter, Math.min(top, window.innerHeight - popRect.height - gutter));
        pop.style.left = left + 'px';
        pop.style.top = top + 'px';
      }
      function viewportChanged() { positionPopover(); }
      function stopPositionTracking() {
        window.removeEventListener('resize', viewportChanged);
        window.removeEventListener('scroll', viewportChanged, true);
        pop._stopPositionTracking = null;
      }
      pop._stopPositionTracking = stopPositionTracking;

      function pad(n) { return String(n).padStart(2, '0'); }
      function fmtDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
      function normalizeDate(s) {
        var a = String(s || '').trim().match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
        if (!a) return '';
        var y = +a[1], m = +a[2], d = +a[3], date = new Date(y, m - 1, d);
        return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? y + '-' + pad(m) + '-' + pad(d) : '';
      }
      function asDate(s) { var v = normalizeDate(s), a = v.split('-'); return a.length === 3 ? new Date(+a[0], +a[1] - 1, +a[2]) : null; }
      function monthText(d) { return d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月'; }
      function shiftMonth(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }
      function storedParts(s) {
        var a = String(s || '').replace(' ', 'T').split('T');
        return { date: a[0] || '', time: dateOnly ? '' : (a[1] || '').slice(0, 5) };
      }
      function valueFor(date, time, end) {
        var normalized = normalizeDate(date);
        if (!normalized) return '';
        return dateOnly ? normalized : (normalized + 'T' + (time || (end ? '23:59' : '00:00')));
      }
      function currentRange() {
        return {
          from: valueFor(startDate.value, startTime.value, false),
          to: valueFor(endDate.value, endTime.value, true)
        };
      }
      function writeDraft() {
        var r = currentRange();
        if (r.from || r.to) draft[k] = r; else delete draft[k];
        syncBar();
      }
      function loadRange(v) {
        var a = storedParts(v && v.from), b = storedParts(v && v.to);
        startDate.value = a.date.replace(/-/g, '/'); startTime.value = a.time;
        endDate.value = b.date.replace(/-/g, '/'); endTime.value = b.time;
      }
      function presetRange(key) {
        var now = new Date(); now.setHours(0, 0, 0, 0);
        var s, e, y = now.getFullYear(), m = now.getMonth();
        var q = Math.floor(m / 3);
        if (key === 'year' || key === 'prev-year' || key === 'next-year') {
          y += key === 'prev-year' ? -1 : key === 'next-year' ? 1 : 0;
          s = new Date(y, 0, 1); e = new Date(y, 11, 31);
        } else if (key.indexOf('quarter') >= 0) {
          q += key === 'prev-quarter' ? -1 : key === 'next-quarter' ? 1 : 0;
          y += Math.floor(q / 4); q = ((q % 4) + 4) % 4;
          s = new Date(y, q * 3, 1); e = new Date(y, q * 3 + 3, 0);
        } else if (key.indexOf('month') >= 0) {
          var add = key === 'prev-month' ? -1 : key === 'next-month' ? 1 : 0;
          s = new Date(y, m + add, 1); e = new Date(y, m + add + 1, 0);
        } else if (key.indexOf('week') >= 0) {
          var monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7) + (key === 'prev-week' ? -7 : key === 'next-week' ? 7 : 0));
          s = monday; e = new Date(monday); e.setDate(monday.getDate() + 6);
        } else {
          s = new Date(now); e = new Date(now);
          if (key === 'yesterday') { s.setDate(s.getDate() - 1); e.setDate(e.getDate() - 1); }
        }
        startDate.value = fmtDate(s).replace(/-/g, '/'); startTime.value = dateOnly ? '' : '00:00';
        endDate.value = fmtDate(e).replace(/-/g, '/'); endTime.value = dateOnly ? '' : '23:59';
        selectingEnd = false;
        viewMonth = new Date(s.getFullYear(), s.getMonth(), 1);
        writeDraft(); renderCalendars();
        pop.querySelectorAll('.lk-date-preset').forEach(function (b) { b.classList.toggle('on', b.dataset.preset === key); });
      }
      function renderCalendars() {
        var second = shiftMonth(viewMonth, 1);
        var months = [viewMonth, second];
        var from = normalizeDate(startDate.value), to = normalizeDate(endDate.value);
        var today = fmtDate(new Date());
        calendarHost.innerHTML = months.map(function (month, index) {
          var first = new Date(month.getFullYear(), month.getMonth(), 1);
          var offset = (first.getDay() + 6) % 7;
          var week = '一二三四五六日'.split('').map(function (d) { return '<span>' + d + '</span>'; }).join('');
          var prev = index === 0 ? '<div class="lk-date-nav-group"><button type="button" class="lk-date-nav" data-shift="-12" aria-label="上一年">«</button><button type="button" class="lk-date-nav" data-shift="-1" aria-label="上一个月">‹</button></div>' : '<span></span>';
          var next = index === 1 ? '<div class="lk-date-nav-group right"><button type="button" class="lk-date-nav" data-shift="1" aria-label="下一个月">›</button><button type="button" class="lk-date-nav" data-shift="12" aria-label="下一年">»</button></div>' : '<span></span>';
          var html = '<section class="lk-date-calendar"><header>' + prev + '<strong>' + monthText(month) + '</strong>' + next + '</header><div class="lk-date-week">' + week + '</div><div class="lk-date-days">';
          var dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
          var slotCount = Math.ceil((offset + dayCount) / 7) * 7;
          for (var i = 0; i < slotCount; i++) {
            var day = new Date(month.getFullYear(), month.getMonth(), i - offset + 1);
            var iso = fmtDate(day), other = day.getMonth() !== month.getMonth();
            var inRange = from && to && iso > from && iso < to;
            var edge = (from && iso === from ? ' start' : '') + (to && iso === to ? ' end' : '');
            var isToday = iso === today;
            html += '<button type="button" class="lk-date-day' + (other ? ' other' : '') + (inRange ? ' in-range' : '') + (isToday ? ' today' : '') + edge + '" data-date="' + iso + '" data-side="' + (index ? 'to' : 'from') + '" aria-label="' + iso + '"' + (isToday ? ' aria-current="date"' : '') + '>' + day.getDate() + '</button>';
          }
          return html + '</div></section>';
        }).join('');
      }
      function setInputDate(date) {
        if (!selectingEnd) {
          startDate.value = date.replace(/-/g, '/'); startTime.value = dateOnly ? '' : '00:00';
          endDate.value = ''; endTime.value = '';
          selectingEnd = true;
        } else {
          var startIso = normalizeDate(startDate.value);
          if (date < startIso) {
            endDate.value = startDate.value; endTime.value = dateOnly ? '' : '23:59';
            startDate.value = date.replace(/-/g, '/'); startTime.value = dateOnly ? '' : '00:00';
          } else {
            endDate.value = date.replace(/-/g, '/'); endTime.value = dateOnly ? '' : '23:59';
          }
          selectingEnd = false;
        }
        writeDraft(); renderCalendars();
      }

      loadRange(val);
      if (startDate.value) { var vd = asDate(startDate.value); if (vd) viewMonth = new Date(vd.getFullYear(), vd.getMonth(), 1); }
      renderCalendars();
      [startDate, startTime, endDate, endTime].forEach(function (input) {
        if (!input || !input.addEventListener) return;
        input.addEventListener('input', function () {
          if (input === startDate) {
            selectingEnd = !!normalizeDate(startDate.value);
            endDate.value = ''; endTime.value = '';
            if (!dateOnly && startDate.value && !startTime.value) startTime.value = '00:00';
          } else if (input === endDate) {
            selectingEnd = false;
            if (!dateOnly && endDate.value && !endTime.value) endTime.value = '23:59';
          }
          pop.querySelectorAll('.lk-date-preset').forEach(function (b) { b.classList.remove('on'); });
          writeDraft(); renderCalendars();
        });
      });
      [startDate, endDate].forEach(function (input) {
        input.addEventListener('blur', function () {
          var normalized = normalizeDate(input.value);
          if (normalized) input.value = normalized.replace(/-/g, '/');
          writeDraft(); renderCalendars();
        });
      });
      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        var show = pop.hidden;
        closeFpops(pop);
        pop.hidden = !show;
        trigger.setAttribute('aria-expanded', String(show));
        trigger.classList.toggle('op', show);
        if (show) {
          selectingEnd = false;
          var d = asDate(startDate.value) || new Date();
          viewMonth = new Date(d.getFullYear(), d.getMonth(), 1);
          renderCalendars();
          pop.style.visibility = 'hidden';
          positionPopover();
          pop.style.visibility = '';
          window.addEventListener('resize', viewportChanged);
          window.addEventListener('scroll', viewportChanged, true);
        }
      });
      pop.addEventListener('click', function (e) {
        e.stopPropagation();
        var preset = e.target.closest('[data-preset]');
        if (preset) { presetRange(preset.dataset.preset); return; }
        var nav = e.target.closest('[data-shift]');
        if (nav) { viewMonth = shiftMonth(viewMonth, Number(nav.dataset.shift)); renderCalendars(); return; }
        var day = e.target.closest('[data-date]');
        if (day) { setInputDate(day.dataset.date); return; }
        if (e.target.closest('.lk-date-clear')) {
          startDate.value = startTime.value = endDate.value = endTime.value = '';
          selectingEnd = false;
          pop.querySelectorAll('.lk-date-preset').forEach(function (b) { b.classList.remove('on'); });
          writeDraft(); renderCalendars(); return;
        }
        if (e.target.closest('.lk-date-ok')) {
          pop.hidden = true; trigger.setAttribute('aria-expanded', 'false'); trigger.classList.remove('op');
          stopPositionTracking();
        }
      });
      return wrap;
    }

    /* 时间段（自绘双栏时/分滚动选择器，仅选时分 HH:mm） */
    function timeItem(col) {
      var k = col.k, f = col.flt, lab = f.label || col.t;
      var wrap = el('div', 'lk-fbi');
      wrap.dataset.k = k;
      wrap.appendChild(el('span', 'lk-fb-lb', esc(lab)));
      var ctl = el('div', 'lk-fb-ctl lk-date-ctl');
      var trigger = document.createElement('button');
      trigger.type = 'button'; trigger.className = 'lk-date-trigger lk-time-trigger';
      trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-label', lab + '时间范围');
      trigger.innerHTML = SVG.clock + '<span class="lk-time-summary is-ph">开始时间 — 结束时间</span>' + SVG.dn;
      ctl.appendChild(trigger);

      var pop = el('div', 'lk-fbpop lk-time-pop');
      pop.hidden = true;
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', lab + '时间范围');

      function pad(n) { return String(n).padStart(2, '0'); }
      function buildOpts(max, side, part) {
        var html = '';
        for (var i = 0; i < max; i++) {
          var v = pad(i);
          html += '<button type="button" class="lk-time-opt" data-side="' + side + '" data-part="' + part + '" data-val="' + v + '">' + v + '</button>';
        }
        return html;
      }
      pop.innerHTML =
        '<div class="lk-time-grid">' +
          '<div class="lk-time-pane" data-pane="from">' +
            '<div class="lk-time-head"><span>开始时间</span><b class="lk-time-val" data-val-for="from">--:--</b></div>' +
            '<div class="lk-time-sub"><span>时</span><span>分</span></div>' +
            '<div class="lk-time-cols">' +
              '<div class="lk-time-col" data-col="from-h">' + buildOpts(24, 'from', 'h') + '</div>' +
              '<div class="lk-time-col" data-col="from-m">' + buildOpts(60, 'from', 'm') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="lk-time-pane" data-pane="to">' +
            '<div class="lk-time-head"><span>结束时间</span><b class="lk-time-val" data-val-for="to">--:--</b></div>' +
            '<div class="lk-time-sub"><span>时</span><span>分</span></div>' +
            '<div class="lk-time-cols">' +
              '<div class="lk-time-col" data-col="to-h">' + buildOpts(24, 'to', 'h') + '</div>' +
              '<div class="lk-time-col" data-col="to-m">' + buildOpts(60, 'to', 'm') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="lk-time-foot">' +
          '<button type="button" class="lk-time-now">此刻</button>' +
          '<div class="lk-time-foot-r"><button type="button" class="lk-btn lk-time-clear">清空</button><button type="button" class="lk-btn lk-date-ok lk-time-ok">确定</button></div>' +
        '</div>';
      ctl.appendChild(pop);
      wrap.appendChild(el('div', 'lk-fb-field', '')).appendChild(ctl);

      var lastSide = 'from';
      function parseT(s) {
        var m = String(s || '').trim().match(/^(\d{2}):(\d{2})$/);
        return m ? { h: m[1], m: m[2] } : { h: '', m: '' };
      }
      function fmtT(o) { return (o.h !== '' || o.m !== '') ? ((o.h || '00') + ':' + (o.m || '00')) : ''; }
      function getState() {
        var cur = draft[k] && draft[k].value ? draft[k].value : (draft[k] || {});
        return { from: parseT(cur.from), to: parseT(cur.to) };
      }
      function writeState(st) {
        var fv = fmtT(st.from), tv = fmtT(st.to);
        if (!fv && !tv) delete draft[k];
        else draft[k] = { op: 'range', value: { from: fv, to: tv } };
        paintPop(st);
        syncBar();
      }
      function paintPop(st, shouldScroll) {
        ['from', 'to'].forEach(function (side) {
          var o = st[side];
          var txt = fmtT(o);
          var lbl = pop.querySelector('[data-val-for="' + side + '"]');
          if (lbl) { lbl.textContent = txt || '--:--'; lbl.classList.toggle('is-set', !!txt); }
          ['h', 'm'].forEach(function (part) {
            var colEl = pop.querySelector('[data-col="' + side + '-' + part + '"]');
            if (!colEl) return;
            var sel = o[part];
            var activeBtn = null;
            colEl.querySelectorAll('.lk-time-opt').forEach(function (b) {
              var on = sel !== '' && b.dataset.val === sel;
              b.classList.toggle('sel', on);
              if (on) activeBtn = b;
            });
            if (shouldScroll && activeBtn) {
              colEl.scrollTop = Math.max(0, activeBtn.offsetTop - colEl.clientHeight / 2 + activeBtn.offsetHeight / 2);
            }
          });
        });
      }
      function positionPopover() {
        if (pop.hidden) return;
        var triggerRect = trigger.getBoundingClientRect();
        var popRect = pop.getBoundingClientRect();
        var gutter = 16;
        var left = Math.max(gutter, Math.min(triggerRect.left, window.innerWidth - popRect.width - gutter));
        var top = triggerRect.bottom + 8;
        if (top + popRect.height > window.innerHeight - gutter) top = triggerRect.top - popRect.height - 8;
        top = Math.max(gutter, Math.min(top, window.innerHeight - popRect.height - gutter));
        pop.style.left = left + 'px';
        pop.style.top = top + 'px';
      }
      function stopPositionTracking() {
        window.removeEventListener('resize', positionPopover);
        window.removeEventListener('scroll', positionPopover, true);
        pop._stopPositionTracking = null;
      }
      pop._stopPositionTracking = stopPositionTracking;

      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        var show = pop.hidden;
        closeFpops(pop);
        pop.hidden = !show;
        trigger.setAttribute('aria-expanded', String(show));
        trigger.classList.toggle('op', show);
        if (show) {
          pop.style.visibility = 'hidden';
          paintPop(getState(), true);
          positionPopover();
          pop.style.visibility = '';
          window.addEventListener('resize', positionPopover);
          window.addEventListener('scroll', positionPopover, true);
        }
      });
      pop.addEventListener('click', function (e) {
        e.stopPropagation();
        var opt = e.target.closest('.lk-time-opt');
        if (opt) {
          var side = opt.dataset.side, part = opt.dataset.part, val = opt.dataset.val;
          lastSide = side;
          var st = getState();
          st[side][part] = val;
          if (part === 'h' && st[side].m === '') st[side].m = '00';
          if (part === 'm' && st[side].h === '') st[side].h = '00';
          writeState(st);
          return;
        }
        if (e.target.closest('.lk-time-now')) {
          var now = new Date();
          var stNow = getState();
          stNow[lastSide] = { h: pad(now.getHours()), m: pad(now.getMinutes()) };
          writeState(stNow);
          paintPop(stNow, true);
          return;
        }
        if (e.target.closest('.lk-time-clear')) {
          delete draft[k];
          paintPop(getState(), false);
          syncBar();
          return;
        }
        if (e.target.closest('.lk-time-ok')) {
          pop.hidden = true;
          trigger.setAttribute('aria-expanded', 'false');
          trigger.classList.remove('op');
          stopPositionTracking();
        }
      });
      return wrap;
    }

    function textItem(col) {
      var k = col.k, f = col.flt;
      var wrap = el('div', 'lk-fbi');
      wrap.dataset.k = k;
      wrap.appendChild(el('span', 'lk-fb-lb', esc(f.label || col.t)));
      var field = addOperator(wrap, col, [['contains','包含'],['eq','等于'],['not-contains','不包含']], true);
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'lk-fbtext';
      inp.placeholder = f.ph || '请输入';
      inp.setAttribute('aria-label', f.label || col.t);
      var v = filterValue(k);
      if (v) inp.value = String(v);
      inp.addEventListener('input', function () {
        var s = this.value.trim();
        if (s) draft[k] = { op: filterOp(k), value: s }; else delete draft[k];
        syncBar();
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); applyF(); }
      });
      field.appendChild(inp);
      return wrap;
    }

    function numberItem(col) {
      var k = col.k, f = col.flt;
      var wrap = el('div', 'lk-fbi');
      wrap.dataset.k = k;
      wrap.appendChild(el('span', 'lk-fb-lb', esc(f.label || col.t)));
      var field = addOperator(wrap, col, [['eq','等于'],['gt','大于'],['lt','小于']], true);

      /* 区间型（完成率、执行率这类）：一列里放「头 ～ 尾」，两端都可留空 */
      if (f.range) {
        var rbox = el('div', 'lk-fbnums');
        var inFrom = document.createElement('input');
        inFrom.type = 'number';
        inFrom.className = 'lk-fbtext lk-num-from';
        inFrom.placeholder = f.phFrom || '最小值';
        inFrom.setAttribute('aria-label', (f.label || col.t) + '最小值');
        var inTo = document.createElement('input');
        inTo.type = 'number';
        inTo.className = 'lk-fbtext lk-num-to';
        inTo.placeholder = f.phTo || '最大值';
        inTo.setAttribute('aria-label', (f.label || col.t) + '最大值');
        var pushRange = function () {
          var fv = inFrom.value.trim(), tv = inTo.value.trim();
          if (fv === '' && tv === '') delete draft[k];
          else draft[k] = { range: true, from: fv, to: tv };
          syncBar();
        };
        inFrom.addEventListener('input', pushRange);
        inTo.addEventListener('input', pushRange);
        [inFrom, inTo].forEach(function (inp) {
          inp.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') { e.preventDefault(); applyF(); }
          });
        });
        rbox.appendChild(inFrom);
        rbox.appendChild(el('span', 'lk-numsep', '~'));
        rbox.appendChild(inTo);
        field.appendChild(rbox);
        return wrap;
      }

      var inp = document.createElement('input');
      inp.type = 'number';
      inp.className = 'lk-fbtext';
      inp.placeholder = f.ph || '请输入数值';
      inp.setAttribute('aria-label', f.label || col.t);
      var v = filterValue(k);
      if (v !== '' && v != null) inp.value = String(v);
      inp.addEventListener('input', function () {
        var s = this.value;
        if (s !== '') draft[k] = { op: filterOp(k), value: s };
        else delete draft[k];
        syncBar();
      });
      field.appendChild(inp);
      return wrap;
    }

    /* 人员筛选复用统一组织人员选择器，数据值沿用列表中的人员姓名。 */
    function personItem(col) {
      var k = col.k, f = col.flt, isMulti = !!f.multi;
      var wrap = el('div', 'lk-fbi');
      wrap.dataset.k = k;
      wrap.appendChild(el('span', 'lk-fb-lb', esc(f.label || col.t)));
      var field = addOperator(wrap, col, [['eq','等于'],['ne','不等于']], false);
      var host = el('div', 'lk-fb-ctl lk-person-filter');
      field.appendChild(host);
      var selected = filterValue(k);
      var picker = OrgPicker.mount(host, {
        kind: 'person',
        multi: isMulti,
        compactSummary: true,
        value: isMulti ? (Array.isArray(selected) ? selected : (selected ? [selected] : [])) : (selected || ''),
        /* 空态跟其它筛选项一样读「全部」，不用表单里那套红字「＋请选择」 */
        placeholder: '全部',
        triggerPlaceholder: '全部',
        ariaLabel: f.label || col.t,
        onChange: function (val) {
          var allP = OrgPicker.persons({includeInactive:true});
          if (isMulti) {
            var names = (Array.isArray(val) ? val : []).map(function (id) {
              var person = allP.find(function (p) { return p.id === id; });
              return person ? person.name : '';
            }).filter(Boolean);
            setFilter(k, filterOp(k), names);
          } else {
            var person = allP.find(function (p) { return p.id === val; });
            setFilter(k, filterOp(k), person ? person.name : '');
          }
        }
      });
      host.__filterPicker = picker;
      return wrap;
    }

    /* 部门筛选复用统一组织部门树形选择器，数据值沿用列表中的部门名称。 */
    function deptItem(col) {
      var k = col.k, f = col.flt, isMulti = !!f.multi;
      var wrap = el('div', 'lk-fbi');
      wrap.dataset.k = k;
      wrap.appendChild(el('span', 'lk-fb-lb', esc(f.label || col.t)));
      var field = addOperator(wrap, col, [['eq','等于'],['ne','不等于']], false);
      var host = el('div', 'lk-fb-ctl lk-dept-filter');
      field.appendChild(host);
      var selected = filterValue(k);
      var picker = OrgPicker.mount(host, {
        kind: 'department',
        multi: isMulti,
        compactSummary: true,
        value: isMulti ? (Array.isArray(selected) ? selected : (selected ? [selected] : [])) : (selected || ''),
        placeholder: '全部',
        ariaLabel: f.label || col.t,
        onChange: function (val) {
          var allD = OrgPicker.departments({includeInactive:true});
          if (isMulti) {
            var names = (Array.isArray(val) ? val : []).map(function (id) {
              var dept = allD.find(function (d) { return d.id === id; });
              return dept ? dept.name : '';
            }).filter(Boolean);
            setFilter(k, filterOp(k), names);
          } else {
            var dept = allD.find(function (d) { return d.id === val; });
            setFilter(k, filterOp(k), dept ? dept.name : '');
          }
        }
      });
      host.__filterPicker = picker;
      return wrap;
    }

    function buildFbar() {
      var pick;
      if (Array.isArray(cfg.filters) && cfg.filters.length) {
        pick = cfg.filters.filter(function (k) { return byKey[k] && byKey[k].flt; });
      } else {
        /* 没指定就挑枚举优先、文本其次；已被搜索框覆盖的文本字段不再外露 */
        var sk = (cfg.search && cfg.search.keys) || [];
        pick = allFlt
          .filter(function (c) {
            if (c.flt.type !== 'enum' && c.flt.type !== 'person' && c.flt.type !== 'dept' && c.flt.type !== 'text') return false;
            if (c.flt.type === 'text' && sk.indexOf(c.k) >= 0) return false;
            return true;
          })
          .sort(function (a, b) {
            return ((a.flt.type === 'enum' || a.flt.type === 'person' || a.flt.type === 'dept') ? 0 : 1) - ((b.flt.type === 'enum' || b.flt.type === 'person' || b.flt.type === 'dept') ? 0 : 1);
          })
          .map(function (c) { return c.k; }).slice(0, 5);
      }
      barKeys = pick;
      pick.forEach(function (k) {
        var d = byKey[k].flt.def;
        if (d == null) return;
        defF[k] = d;
        if (st.f[k] === undefined) st.f[k] = Array.isArray(d) ? d.slice() : d;
      });
      readUrlFilters();
      st.f = normF(st.f);
      draft = JSON.parse(JSON.stringify(st.f));

      if (!barKeys.length) { fbar.style.display = 'none'; return; }
      fbar.innerHTML = '';
      /* 关键字搜索作为筛选区的第一个字段，与其它字段同一栅格 */
      if (searchBox) {
        var kwBox = el('div', 'lk-fbi lk-fbi-kw');
        kwBox.appendChild(el('span', 'lk-fb-lb', esc(cfg.search.label || '关键字')));
        var kwField = el('div', 'lk-fb-field');
        kwField.appendChild(searchBox);
        kwBox.appendChild(kwField);
        fbar.appendChild(kwBox);
      }
      barKeys.forEach(function (k) {
        var c = byKey[k], t = c.flt.type;
        if (t === 'enum') fbar.appendChild(c.flt.ctl === 'multi' ? multiItem(c) : selectItem(c));
        else if (t === 'person') fbar.appendChild(personItem(c));
        else if (t === 'dept') fbar.appendChild(deptItem(c));
        else if (t === 'date') fbar.appendChild(rangeItem(c));
        else if (t === 'time') fbar.appendChild(timeItem(c));
        else if (t === 'num') fbar.appendChild(numberItem(c));
        else fbar.appendChild(textItem(c));
      });
      /* 操作钮：筛选（主钮、无图标）执行，重置回默认值；筛选区超过 2 行时提供展开/收起筛选 */
      var go = el('button', 'lk-btn lk-fbgo');
      go.type = 'button';
      go.textContent = '筛选';
      go.addEventListener('click', applyF);
      var clr = el('button', 'lk-btn lk-fbclr');
      clr.type = 'button';
      clr.textContent = '重置';
      clr.addEventListener('click', resetF);
      var actions = el('div', 'lk-fb-actions');
      actions.appendChild(go);
      actions.appendChild(clr);
      if (cfg.filterCollapse !== false) {
        var toggleBtn = el('button', 'lk-fb-toggle');
        toggleBtn.type = 'button';
        toggleBtn.hidden = true;
        toggleBtn.addEventListener('click', function () {
          filterExpanded = !filterExpanded;
          syncFilterCollapse(false);
        });
        actions.appendChild(toggleBtn);
      }
      fbar.appendChild(actions);
      syncBar();
      syncFilterCollapse(true);
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(function () { syncFilterCollapse(true); });
      }
      if (!fbar._lkFoldResizeBound) {
        fbar._lkFoldResizeBound = true;
        if (typeof ResizeObserver === 'function') {
          var ro = new ResizeObserver(function () { syncFilterCollapse(false); });
          ro.observe(fbar);
        } else {
          window.addEventListener('resize', function () { syncFilterCollapse(false); });
        }
      }
    }

    /* 回显：触发器文案、勾选态、输入值、按钮可用态（读草稿） */
    function syncBar() {
      fbar.querySelectorAll('.lk-fbi').forEach(function (box) {
        var k = box.dataset.k, col = byKey[k], raw = draft[k], v = filterValue(k), on = false;
        if (!col) return;
        var operator = box.querySelector('.lk-fbop');
        if (operator) operator.value = filterOp(k);
        if (col.flt.type === 'enum' && col.flt.ctl === 'multi') {
          var arr = enumSel(k);
          on = arr.length > 0;
          var lab = box.querySelector('.lk-fbsel .v');
          if (lab) {
            lab.textContent = !arr.length ? '全部'
              : arr.length === 1 ? optText(col, arr[0]) : '已选 ' + arr.length + ' 项';
          }
          box.querySelectorAll('.lk-fbopt input').forEach(function (cb) {
            cb.checked = cb.value === '' ? !arr.length : arr.indexOf(String(cb.value)) >= 0;
          });
        } else if (col.flt.type === 'enum') {
          on = v != null && v !== '';
          var lab = box.querySelector('.lk-fbsel .v');
          if (lab) lab.textContent = on ? optText(col, v) : '全部';
          box.querySelectorAll('.lk-fbopt').forEach(function (b) {
            b.classList.toggle('sel', String(b.dataset.v) === String(on ? v : ''));
          });
        } else if (col.flt.type === 'person') {
          var pMulti = !!col.flt.multi;
          var pArr = pMulti ? (Array.isArray(v) ? v : (v ? [v] : [])) : [];
          on = pMulti ? pArr.length > 0 : (v != null && v !== '');
          var picker = box.querySelector('.lk-person-filter');
          if (picker && picker.__filterPicker) picker.__filterPicker.set(pMulti ? pArr : (on ? v : ''), true);
        } else if (col.flt.type === 'dept') {
          var dMulti = !!col.flt.multi;
          var dArr = dMulti ? (Array.isArray(v) ? v : (v ? [v] : [])) : [];
          on = dMulti ? dArr.length > 0 : (v != null && v !== '');
          var dpicker = box.querySelector('.lk-dept-filter');
          if (dpicker && dpicker.__filterPicker) dpicker.__filterPicker.set(dMulti ? dArr : (on ? v : ''), true);
        } else if (col.flt.type === 'date') {
          var dateOnly = !!col.flt.dateOnly;
          on = !!(v && (v.from || v.to));
          var parts = function (s) {
            var p = String(s || '').replace(' ', 'T').split('T');
            return { date: p[0] || '', time: dateOnly ? '' : (p[1] || '').slice(0, 5) };
          };
          var a = parts(v && v.from), b = parts(v && v.to);
          var fields = [
            [box.querySelector('.lk-date-start'), a.date.replace(/-/g, '/')], [box.querySelector('.lk-time-start'), a.time],
            [box.querySelector('.lk-date-end'), b.date.replace(/-/g, '/')], [box.querySelector('.lk-time-end'), b.time]
          ];
          fields.forEach(function (entry) {
            if (entry[0] && document.activeElement !== entry[0]) entry[0].value = entry[1];
          });
          var fmt = function (x) {
            var d = x.date ? (dateOnly ? x.date.replace(/-/g, '/') : x.date.slice(5).replace(/-/g, '/')) : '';
            return d + (x.time ? ' ' + x.time : '');
          };
          var summary = box.querySelector('.lk-date-summary');
          if (summary) {
            summary.textContent = (a.date && b.date) ? fmt(a) + ' ~ ' + fmt(b)
              : a.date ? fmt(a) + ' 起'
              : b.date ? '至 ' + fmt(b) : (dateOnly ? '开始日期 — 结束日期' : '开始时间 — 结束时间');
            summary.classList.toggle('is-ph', !a.date && !b.date);
          }
        } else if (col.flt.type === 'time') {
          var tFromV = v && v.from ? String(v.from).slice(0, 5) : '';
          var tToV = v && v.to ? String(v.to).slice(0, 5) : '';
          on = tFromV !== '' || tToV !== '';
          var tSum = box.querySelector('.lk-time-summary');
          if (tSum) {
            tSum.textContent = (tFromV && tToV) ? tFromV + ' ~ ' + tToV
              : tFromV ? tFromV + ' 起'
              : tToV ? '至 ' + tToV : '开始时间 — 结束时间';
            tSum.classList.toggle('is-ph', !on);
          }
        } else if (col.flt.type === 'num' && col.flt.range) {
          var rFromV = v && v.from != null ? String(v.from) : '';
          var rToV = v && v.to != null ? String(v.to) : '';
          on = rFromV !== '' || rToV !== '';
          var elFrom = box.querySelector('.lk-num-from'), elTo = box.querySelector('.lk-num-to');
          if (elFrom && document.activeElement !== elFrom) elFrom.value = rFromV;
          if (elTo && document.activeElement !== elTo) elTo.value = rToV;
        } else {
          on = v != null && v !== '';
          var ti = box.querySelector('input');
          var inputValue = v && typeof v === 'object' && v.v !== undefined ? v.v : v;
          if (ti && document.activeElement !== ti) ti.value = on ? String(inputValue) : '';
        }
        box.classList.toggle('on', on);
        /* 直接在控件上标记，避免祖先选择器被个别样式覆盖 */
        var ctl = box.querySelector('.lk-fbsel,.lk-fbtext,.lk-date-trigger');
        if (ctl) ctl.classList.toggle('on', on);
      });
      /* 查询/重置始终可点：管理后台不做「无变更即禁用」的推测 */
      var go = fbar.querySelector('.lk-fbgo');
      if (go) go.disabled = false;
      var clr = fbar.querySelector('.lk-fbclr');
      if (clr) clr.disabled = false;
      markTruncatedLabels();
    }

    /* 标签列固定 80px，超长只能省略。只有真被截断时才挂 title，
       否则每次悬停都冒一个和文字一样的提示气泡 */
    function markTruncatedLabels() {
      fbar.querySelectorAll('.lk-fb-lb').forEach(function (lb) {
        if (lb.scrollWidth > lb.clientWidth + 1) lb.title = lb.textContent;
        else lb.removeAttribute('title');
      });
    }

    /* ── 列设置面板 ─────────────────────────────────────── */
    function buildColPanel() {
      var list = st.order.filter(function (k) { return byKey[k] && !byKey[k].pin; });

      cPop.innerHTML =
        '<div class="lk-pop-h"><span class="t">列设置</span><span class="s">拖动排序</span></div>' +
        '<div class="lk-clist">' + list.map(function (k) {
          var c = byKey[k];
          return '<div class="lk-crow' + (st.hide[k] ? ' dim' : '') + '" data-k="' + k + '" draggable="true">' +
            '<span class="lk-grip" tabindex="0" role="button" aria-label="拖动排序，或用上下方向键调整">' + SVG.grip + '</span>' +
            '<input type="checkbox" ' + (st.hide[k] ? '' : 'checked') + ' aria-label="显示 ' + esc(c.t) + '">' +
            '<span class="nm" title="' + esc(c.t) + '">' + esc(c.t) + '</span>' +
            '<span class="lk-mv"><button type="button" data-mv="-1" aria-label="上移">' + SVG.up + '</button>' +
            '<button type="button" data-mv="1" aria-label="下移">' + SVG.dn + '</button></span>' +
            '</div>';
        }).join('') + '</div>' +
        (list.length ? '' : '<div class="lk-cempty">没有可配置的列</div>') +
        '<div class="lk-chint">表头分隔线可拖动调整列宽，双击恢复均分</div>' +
        '<div class="lk-pop-f"><button type="button" class="lk-btn" data-role="def">恢复默认</button>' +
        '<button type="button" class="lk-btn lk-btn-pri lk-spacer" data-role="done">完成</button></div>';

      var rowsEl = cPop.querySelectorAll('.lk-crow');

      rowsEl.forEach(function (row) {
        var k = row.dataset.k;
        row.querySelector('input[type=checkbox]').addEventListener('change', function () {
          if (this.checked) delete st.hide[k];
          else st.hide[k] = 1;
          row.classList.toggle('dim', !this.checked);
          persist();
          renderBody();
        });
        row.querySelectorAll('[data-mv]').forEach(function (b) {
          b.addEventListener('click', function () { move(k, Number(b.dataset.mv)); });
        });
        row.querySelector('.lk-grip').addEventListener('keydown', function (e) {
          if (e.key === 'ArrowUp') { e.preventDefault(); move(k, -1); }
          if (e.key === 'ArrowDown') { e.preventDefault(); move(k, 1); }
        });

        row.addEventListener('dragstart', function (e) {
          dragKey = k;
          row.classList.add('drag');
          try { e.dataTransfer.setData('text/plain', k); e.dataTransfer.effectAllowed = 'move'; } catch (x) {}
        });
        row.addEventListener('dragend', function () {
          row.classList.remove('drag');
          rowsEl.forEach(function (x) { x.classList.remove('over'); });
        });
        row.addEventListener('dragover', function (e) {
          e.preventDefault();
          if (dragKey && dragKey !== k) row.classList.add('over');
        });
        row.addEventListener('dragleave', function () { row.classList.remove('over'); });
        row.addEventListener('drop', function (e) {
          e.preventDefault();
          row.classList.remove('over');
          if (!dragKey || dragKey === k) return;
          st.order.splice(st.order.indexOf(dragKey), 1);
          st.order.splice(st.order.indexOf(k), 0, dragKey);
          dragKey = null;
          persist();
          renderBody();
          buildColPanel();
        });
      });

      cPop.querySelector('[data-role="def"]').addEventListener('click', function () {
        st.order = freeKeys.slice();
        st.hide = {};
        st.w = {};
        cols.forEach(function (c) { if (c.hide) st.hide[c.k] = 1; });
        persist();
        renderBody();
        buildColPanel();
        toast('已恢复默认列与均分列宽');
      });
      cPop.querySelector('[data-role="done"]').addEventListener('click', function () { closePops(); });
    }

    var dragKey = null;

    function move(k, dir) {
      var i = st.order.indexOf(k);
      if (i < 0) return;
      /* 排序时跳过隐藏列，否则点了上移看不出变化 */
      var target = null;
      if (st.hide[k]) {
        var j = i + dir;
        if (j >= 0 && j < st.order.length) target = st.order[j];
      } else {
        var vis = st.order.filter(function (x) { return !st.hide[x]; });
        target = vis[vis.indexOf(k) + dir] || null;
      }
      if (!target) return;
      var a = st.order.indexOf(k), b = st.order.indexOf(target);
      st.order[a] = target;
      st.order[b] = k;
      persist();
      renderBody();
      buildColPanel();
      var btn = cPop.querySelector('.lk-crow[data-k="' + k + '"] [data-mv="' + dir + '"]');
      if (btn) btn.focus();
    }

    /* ── 多选与批量操作 ─────────────────────────────────── */
    function selRows() {
      return Object.keys(sel).map(function (k) { return sel[k]; })
        .filter(function (r) { return r && r !== true; });
    }
    function syncHeadCb() {
      var h = thead.querySelector('.lk-cb');
      if (!h) return;
      var n = lastPage.filter(function (r) { return sel[String(rowKey(r))]; }).length;
      h.checked = n > 0 && n === lastPage.length;
      h.indeterminate = n > 0 && n < lastPage.length;
      h.disabled = !lastPage.length;
    }
    function renderBatch() {
      var keys = Object.keys(sel);
      if (!selMode || !keys.length) {
        batch.innerHTML = '';
        batch.classList.remove('on');
        return;
      }
      var acts = cfg.batch || [];
      batch.innerHTML =
        '<span class="lk-bn">已选 <b>' + keys.length + '</b> 项</span>' +
        '<button type="button" class="lk-bclear" data-role="clr">取消选择</button>' +
        '<div class="lk-bact">' + acts.map(function (b, i) {
          return '<button type="button" class="lk-btn' + (b.cls ? ' ' + b.cls : '') + '" data-bi="' + i + '">' +
            (b.label) + '</button>';
        }).join('') + '</div>';
      batch.classList.add('on');
      batch.querySelector('[data-role="clr"]').addEventListener('click', clearSel);
      batch.querySelectorAll('[data-bi]').forEach(function (b) {
        b.addEventListener('click', function () {
          var a = acts[Number(b.dataset.bi)];
          if (a && a.onClick) a.onClick(selRows(), api);
        });
      });
    }
    function clearSel() {
      sel = {};
      tbody.querySelectorAll('input[data-row]').forEach(function (cb) { cb.checked = false; });
      tbody.querySelectorAll('tr.on').forEach(function (tr) { tr.classList.remove('on'); });
      syncHeadCb();
      renderBatch();
    }

    /* ── 表体 ───────────────────────────────────────────── */
    var lastPage = [];

    function renderBody() {
      var list = filtered();
      var vc = visibleCols();
      var pages = Math.max(1, Math.ceil(list.length / st.size));
      if (st.page > pages) st.page = pages;
      var start = (st.page - 1) * st.size;
      var pageRows = list.slice(start, start + st.size);
      lastPage = pageRows;

      /* 列宽：均分 + 保底，用户拖过则按存下来的比例 */
      var twW = tw.clientWidth || host.clientWidth || 0;
      var base = cfg.minWidth ? Math.max(twW, cfg.minWidth) : twW;
      var W = widthsOf(vc, base);
      colgroup.innerHTML = (selMode ? '<col style="width:' + W.sel + 'px">' : '') +
        vc.map(function (c) { return '<col style="width:' + W.map[c.k] + 'px">'; }).join('');
      var totalW = W.sel;
      vc.forEach(function (c) { totalW += W.map[c.k]; });
      table.style.width = totalW + 'px';

      var lastK = vc[vc.length - 1].k;
      var hasPinL = vc.length > 0 && vc[0].pin === 'first';
      var selCls = 'lk-sel' + (hasPinL ? ' lk-pin-sel' : '');
      var selTh = selMode ? '<th class="' + selCls + '"><input type="checkbox" class="lk-cb" aria-label="选择本页全部"></th>' : '';
      thead.innerHTML = '<tr>' + selTh + vc.map(function (c, ci) {
        var rz = c.k === lastK || cfg.resize === false ? '' :
          '<span class="lk-rz" data-k="' + esc(c.k) + '" role="separator" tabindex="0" aria-label="调整「' + esc(c.t) + '」列宽，双击恢复默认" title="拖动调整列宽，双击恢复默认"></span>';
        var canSort = c.sortable !== false && c.pin !== 'last';
        var activeSort = canSort && st.sort.k === c.k;
        var ariaSort = activeSort ? (st.sort.dir === 'desc' ? 'descending' : 'ascending') : (canSort ? 'none' : '');
        var sortMark = canSort ? '<span class="lk-sort-mark' + (activeSort ? ' on' : '') + '" aria-hidden="true">' +
          (activeSort ? (st.sort.dir === 'desc' ? SVG.dn : SVG.up) : '<span>↕</span>') + '</span>' : '';
        return '<th class="' + (canSort ? 'lk-sortable ' : '') + (c.align === 'right' ? 'r ' : '') + (c.cls || '') + pinCls(c, ci === 0, ci === vc.length - 1) + '"' +
          (canSort ? ' data-sort-key="' + esc(c.k) + '" aria-sort="' + ariaSort + '" tabindex="0"' : '') + '>' +
          '<span class="lk-th-label">' + esc(c.t) + '</span>' + sortMark + rz + '</th>';
      }).join('') + '</tr>';
      bindResize();
      thead.querySelectorAll('th[data-sort-key]').forEach(function (th) {
        function toggleSort(e) {
          if (e && (e.target.closest('.lk-rz') || e.target.closest('button'))) return;
          var k = th.dataset.sortKey;
          if (st.sort.k === k) st.sort.dir = st.sort.dir === 'asc' ? 'desc' : 'asc';
          else { st.sort.k = k; st.sort.dir = 'asc'; }
          st.page = 1;
          renderBody();
        }
        th.addEventListener('click', toggleSort);
        th.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault(); toggleSort(e);
        });
      });

      tbody.innerHTML = pageRows.map(function (r) {
        var k = String(rowKey(r));
        var selTd = selMode
          ? '<td class="' + selCls + '"><input type="checkbox" class="lk-cb" data-row="' + esc(k) + '"' +
            (sel[k] ? ' checked' : '') + ' aria-label="选择该行"></td>'
          : '';
        var rcls = [];
        if (sel[k]) rcls.push('on');
        if (rowClick) rcls.push('lk-click');
        return '<tr' + (rcls.length ? ' class="' + rcls.join(' ') + '"' : '') +
          '           data-k="' + esc(k) + '">' + selTd + vc.map(function (c, ci) {
          var html = c.cell ? c.cell(r) : esc(r[c.k]);
          return '<td class="' + (c.align === 'right' ? 'r ' : '') + (c.cls || '') + pinCls(c, ci === 0, ci === vc.length - 1) + '">' + (html == null ? '' : html) + '</td>';
        }).join('') + '</tr>';
      }).join('');

      if (selMode) {
        tbody.querySelectorAll('input[data-row]').forEach(function (cb) {
          cb.addEventListener('change', function () {
            var k = cb.dataset.row;
            if (cb.checked) sel[k] = pageRows.filter(function (x) { return String(rowKey(x)) === k; })[0] || true;
            else delete sel[k];
            var tr = cb.closest('tr');
            if (tr) tr.classList.toggle('on', cb.checked);
            syncHeadCb();
            renderBatch();
          });
        });
        var h = thead.querySelector('.lk-cb');
        if (h) h.addEventListener('change', function () {
          pageRows.forEach(function (r) {
            var k = String(rowKey(r));
            if (h.checked) sel[k] = r; else delete sel[k];
          });
          renderBody();
        });
        syncHeadCb();
      }

      /* 整行可点：点行进入详情，按钮/复选框/链接照旧走自己的动作 */
      if (rowClick) {
        tbody.querySelectorAll('tr[data-k]').forEach(function (tr) {
          tr.tabIndex = 0;
          function hit(e) {
            if (e.target.closest && e.target.closest('button,a,input,label,select,textarea')) return;
            var k = tr.dataset.k;
            var row = pageRows.filter(function (x) { return String(rowKey(x)) === k; })[0];
            if (row) rowClick(row);
          }
          tr.addEventListener('click', hit);
          tr.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            if (e.target !== tr) return;
            e.preventDefault();
            hit(e);
          });
        });
      }
      renderBatch();
      syncFilterCollapse();
      syncUrl();

      table.hidden = !pageRows.length;
      empty.hidden = !!pageRows.length;
      /* 列多到放不下时才给固定列加投影，避免平时多出一条竖线 */
      setTimeout(function () {
        tw.classList.toggle('lk-scroll', tw.scrollWidth > tw.clientWidth + 1);
      }, 0);
      if (!pageRows.length) {
        var totalRaw = rows().length;
        var hasFilter = !!(st.kw || activeCount());
        var isTile = window.Tenant && Tenant.current && Tenant.current().id === 'tile';
        if (hasFilter && totalRaw > 0) {
          empty.innerHTML =
            '<div class="ic">' + SVG.empty + '</div>' +
            '<div class="t">没有符合条件的记录</div>' +
            '<div class="d">可尝试调整关键词，或清空当前筛选条件查看全部</div>' +
            '<div class="a"><button type="button" class="lk-btn" data-role="clear">清空筛选条件</button></div>';
          empty.querySelector('[data-role="clear"]').addEventListener('click', function () {
            st.kw = '';
            if (kwInput) kwInput.value = '';
            st.f = {};
            draft = {};
            st.page = 1;
            syncBar();
            renderBody();
          });
        } else if (isTile && totalRaw === 0) {
          empty.innerHTML =
            '<div class="ic">' + SVG.empty + '</div>' +
            '<div class="t">瓷砖事业部暂无' + esc(cfg.name || '业务') + '数据</div>' +
            '<div class="d">当前原型预置卫浴事业部示例数据，可切换租户查看完整业务流</div>' +
            '<div class="a"><button type="button" class="lk-btn lk-btn-pri" data-role="switch-bath">切换至东鹏卫浴SFA</button></div>';
          empty.querySelector('[data-role="switch-bath"]').addEventListener('click', function () {
            try { localStorage.setItem('sfa.tenant', 'bath'); } catch (e) {}
            location.reload();
          });
        } else {
          empty.innerHTML =
            '<div class="ic">' + SVG.empty + '</div>' +
            '<div class="t">还没有' + esc(cfg.name || '记录') + '</div>' +
            '<div class="d">' + (typeof cfg.onCreate === 'function' ? '点击下方按钮创建第一条记录' : '当前列表暂无可展示的数据') + '</div>' +
            '<div class="a">' +
              (typeof cfg.onCreate === 'function'
                ? '<button type="button" class="lk-btn lk-btn-pri" data-role="create">新建' + esc(cfg.name || '') + '</button>'
                : '<button type="button" class="lk-btn" data-role="clear">刷新</button>') +
            '</div>';
          var actBtn = empty.querySelector('[data-role="create"]') || empty.querySelector('[data-role="clear"]');
          if (actBtn) actBtn.addEventListener('click', function () {
            if (actBtn.dataset.role === 'create' && typeof cfg.onCreate === 'function') cfg.onCreate();
            else renderBody();
          });
        }
      }

      /* 底部统计 + 分页 */
      var nums = [];
      if (pages <= 7) {
        for (var i = 1; i <= pages; i++) nums.push(i);
      } else {
        nums = [1];
        if (st.page > 3) nums.push('…');
        for (var j = Math.max(2, st.page - 1); j <= Math.min(pages - 1, st.page + 1); j++) nums.push(j);
        if (st.page < pages - 2) nums.push('…');
        nums.push(pages);
      }

      foot.innerHTML =
        '<span>共 <b>' + num(list.length) + '</b> 条' +
        (list.length !== rows().length ? '（全部 ' + num(rows().length) + ' 条）' : '') + '</span>' +
        /* data-sp-compact：分页条数采用自定义紧凑下拉选择组件 */
        '<span class="lk-size"><span>每页</span><select aria-label="每页条数" data-sp-compact>' +
        [10, 20, 50, 100, 200].map(function (s) {
          return '<option value="' + s + '"' + (s === st.size ? ' selected' : '') + '>' + s + '</option>';
        }).join('') + '</select><span>条</span></span>' +
        '<div class="lk-pg">' +
        '<button type="button" data-p="prev" aria-label="上一页"' + (st.page <= 1 ? ' disabled' : '') + '>' + SVG.prev + '</button>' +
        nums.map(function (p) {
          if (p === '…') return '<span class="gap">…</span>';
          return '<button type="button" data-p="' + p + '"' + (p === st.page ? ' class="on" aria-current="page"' : '') + '>' + p + '</button>';
        }).join('') +
        '<button type="button" data-p="next" aria-label="下一页"' + (st.page >= pages ? ' disabled' : '') + '>' + SVG.next + '</button>' +
        '</div>';
      foot.hidden = list.length === 0;

      foot.querySelector('select').addEventListener('change', function () {
        st.size = Number(this.value);
        st.page = 1;
        persist();
        renderBody();
      });
      foot.querySelectorAll('[data-p]').forEach(function (b) {
        b.addEventListener('click', function () {
          var p = b.dataset.p;
          if (p === 'prev') st.page = Math.max(1, st.page - 1);
          else if (p === 'next') st.page = Math.min(pages, st.page + 1);
          else st.page = Number(p);
          renderBody();
        });
      });
    }

    /* ── 导出 ───────────────────────────────────────────── */
    function cellTextOf(c, r) {
      if (c.text) return c.text(r);
      var html = c.cell ? c.cell(r) : r[c.k];
      return strip(html);
    }

    function doExport(list, note) {
      var vc = visibleCols().filter(function (c) { return c.pin !== 'last'; });
      if (!list.length) { toast('当前没有可导出的数据'); return; }

      var lines = [vc.map(function (c) { return '"' + String(c.t).replace(/"/g, '""') + '"'; }).join(',')];
      list.forEach(function (r) {
        lines.push(vc.map(function (c) {
          var t = cellTextOf(c, r);
          return '"' + String(t == null ? '' : t).replace(/"/g, '""') + '"';
        }).join(','));
      });

      var csv = '\uFEFF' + lines.join('\r\n');
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (cfg.name || '列表') + '-' + today() + '.csv';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      toast('已导出 ' + list.length + ' 条' + (note || ''));
    }

    function exportCsv() {
      doExport(filtered(), st.kw || activeCount() ? '（含当前筛选）' : '');
    }

    /* ── 初始化 ─────────────────────────────────────────── */
    /* 容器宽度变了就重算列宽：窗口 resize 只管到 viewport，
       侧栏折叠、卡片变宽这些容器级变化要靠 ResizeObserver */
    var rsTimer = null, lastWrap = 0;
    function relayout() {
      if (!document.body.contains(tw)) return;
      var w = tw.clientWidth;
      if (!w || Math.abs(w - lastWrap) < 2) return;
      lastWrap = w;
      renderBody();
    }
    window.addEventListener('resize', function () {
      clearTimeout(rsTimer);
      rsTimer = setTimeout(relayout, 120);
    });
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        clearTimeout(rsTimer);
        rsTimer = setTimeout(relayout, 60);
      }).observe(tw);
    }
    buildFbar();
    renderBody();

    var api = {
      render: function () { syncBar(); renderBody(); },
      reset: function () {
        st.kw = '';
        if (kwInput) kwInput.value = '';
        resetF();
      },
      visibleCols: visibleCols,
      filtered: filtered,
      selected: selRows,
      clearSel: clearSel,
      export: exportCsv,
      exportSelected: function () {
        var list = selRows();
        if (!list.length) { toast('还没有选择数据'); return; }
        doExport(list, '（已选）');
      },
      toast: toast
    };
    return api;
  }

  global.ListKit = {
    mount: mount, toast: toast, dt: dt,
    auditRows: auditRows, auditCols: auditCols
  };
})(window);
