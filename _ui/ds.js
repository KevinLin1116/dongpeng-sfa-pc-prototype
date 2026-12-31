/* ─────────────────────────────────────────────────────────
   DS · 东鹏 SFA 统一应用外壳（Header / Sidebar / Tabs）
   ---------------------------------------------------------
   全平台只有这一份菜单、这一份外壳结构。页面只需要：

     <body data-page="任务发布">
       <div class="shell">
         <div class="app-body">
           <div class="app-main">
             <div class="ws"><div class="page"> ...页面内容... </div></div>
           </div>
         </div>
       </div>
       <script src="_ui/ds.js"></script>

   旧页面（.hd / .sb / .tabs 自带外壳）也兼容：脚本会移除旧外壳并注入统一外壳。
   ───────────────────────────────────────────────────────── */
window.DS = (function () {
  'use strict';

  /* ── 图标 ─────────────────────────────────────────────── */
  function ico(path, extra) {
    /* extra 是额外属性串（如 ' data-size="12"'），必须挂在 <svg> 标签上；
       拼到 path 后面会变成 svg 内部的文本节点，污染 textContent */
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + path + '</svg>';
  }
  var I = {
    home: ico('<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>'),
    todo: ico('<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.6 1.6L7.5 5"/><path d="m3.5 12 1.6 1.6L7.5 11"/><path d="m3.5 18 1.6 1.6L7.5 17"/>'),
    audit: ico('<path d="m9 11 3 3 6-6"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'),
    type: ico('<path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3z"/><path d="m3.5 12 8.5 4.5L20.5 12"/><path d="m3.5 16.5 8.5 4.5 8.5-4.5"/>'),
    item: ico('<rect x="4" y="3.5" width="16" height="17" rx="2.2"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>'),
    send: ico('<path d="M21 3 10.5 13.5"/><path d="M21 3l-6.6 17-3.5-6.6L4 9.9 21 3z"/>'),
    manifest: ico('<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>'),
    result: ico('<path d="M4 20V4"/><path d="M4 20h16"/><path d="m8 16 3.5-4 3 3L20 8"/>'),
    product: ico('<path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3z"/><path d="M4 7.2l8 4.2 8-4.2M12 21v-9.6"/>'),
    rule: ico('<path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3z"/><path d="M4 7.2 12 11.5l8-4.3"/><path d="M12 21v-9.5"/>'),
    customer: ico('<path d="M4 10.5h16"/><path d="M6 10.5V7l6-3 6 3v3.5"/><path d="M6 10.5V20h12v-9.5"/><path d="M10 14.5h4"/>'),
    clock: ico('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>'),
    dept: ico('<path d="M3.5 20.5h17"/><path d="M5.5 20.5V7l6.5-3.5L18.5 7v13.5"/><path d="M10 10h.01M14 10h.01M10 14h.01M14 14h.01"/>'),
    people: ico('<path d="M16 20v-1.6a3.6 3.6 0 0 0-3.6-3.6H6.6A3.6 3.6 0 0 0 3 18.4V20"/><circle cx="9.5" cy="7.5" r="3.5"/><path d="M21 20v-1.6a3.6 3.6 0 0 0-2.7-3.5"/><path d="M15.5 4.2a3.5 3.5 0 0 1 0 6.6"/>'),
    role: ico('<path d="M12 21s7.5-3.6 7.5-9.4V5.6L12 3 4.5 5.6v6c0 5.8 7.5 9.4 7.5 9.4z"/><path d="m9 11.8 2 2 4-4"/>'),
    setting: ico('<circle cx="12" cy="12" r="3.1"/><path d="M12 2.6v2.3M12 19.1v2.3M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.6 12h2.3M19.1 12h2.3M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6"/>'),
    search: ico('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>'),
    bell: ico('<path d="M18 8.5a6 6 0 0 0-12 0c0 6.5-2.5 8.5-2.5 8.5h17S18 15 18 8.5"/><path d="M13.7 20.5a2 2 0 0 1-3.4 0"/>'),
    chev: ico('<path d="m9 6 6 6-6 6"/>', ' data-size="12"'),
    down: ico('<path d="m6 9 6 6 6-6"/>', ' data-size="12"'),
    help: ico('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2-2.4 3.5"/><path d="M12 17h.01"/>'),
    close: ico('<path d="M6 6l12 12M18 6 6 18"/>', ' data-size="12"'),
    /* 页签右键菜单 */
    tabRefresh: ico('<path d="M20 11.5a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>'),
    tabOthers: ico('<path d="M4 7h9M4 12h9M4 17h9"/><path d="m16 10 4 4M20 10l-4 4"/>'),
    tabAll: ico('<rect x="4" y="4" width="16" height="16" rx="2.2"/><path d="m9 9 6 6M15 9l-6 6"/>'),
    /* 一级分组图标 */
    grpTask: ico('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V4"/><path d="m9 12.5 2 2 4-4"/>', ' stroke-width="1.9"'),
    grpAtt: ico('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', ' stroke-width="1.9"'),
    grpAsset: ico('<path d="M3 20.5h18"/><path d="M5 20.5V7.5L12 4l7 3.5v13"/><path d="M9 10.5h2M13 10.5h2M9 14.5h2M13 14.5h2"/>', ' stroke-width="1.9"'),
    /* 考勤中心二级 */
    attCfg: ico('<path d="M4 7h9M17 7h3M4 17h4M12 17h8"/><circle cx="15" cy="7" r="2"/><circle cx="9.5" cy="17" r="2"/>'),
    attMonth: ico('<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 10h17M8 3.5v3M16 3.5v3"/><path d="M8 14.5h8"/>'),
    attPerson: ico('<circle cx="10" cy="8" r="3.2"/><path d="M4 19.5v-1.2a4.2 4.2 0 0 1 4.2-4.2h3.6a4.2 4.2 0 0 1 4.2 4.2v1.2"/><path d="m17.5 11.5 1.3 1.3 2.7-2.7"/>'),
    attDate: ico('<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 10h17M8 3.5v3M16 3.5v3"/>'),
    attDaily: ico('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/><path d="m15.5 16.5 1.6 1.6 3-3"/>'),
    attField: ico('<path d="M19 10.2c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0z"/><circle cx="12" cy="10" r="2.6"/>'),
    attLeave: ico('<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 10h17M8 3.5v3M16 3.5v3"/><path d="m9.2 14.8 2 2 3.8-3.8"/>'),
    attReport: ico('<path d="M4 19.5V4.5"/><path d="M4 19.5h16"/><rect x="7.5" y="11" width="3" height="6"/><rect x="13.5" y="7.5" width="3" height="9.5"/>'),
    /* 客户资产二级 */
    assetRetail: ico('<path d="M4 10.5h16"/><path d="M6 10.5V7l6-3 6 3v3.5"/><path d="M6 10.5V20h12v-9.5"/><path d="M10 14.5h4"/>'),
    assetHome: ico('<path d="m3.5 10.5 8.5-7 8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>'),
    assetNetwork: ico('<circle cx="6.5" cy="7" r="2.4"/><circle cx="17.5" cy="7" r="2.4"/><circle cx="12" cy="17.5" r="2.4"/><path d="M8.6 8.3 11 15.3M15.4 8.3 13 15.3M8.9 7h6.2"/>'),
    assetIntent: ico('<circle cx="10" cy="8" r="3.2"/><path d="M4 19.5v-1.2a4.2 4.2 0 0 1 4.2-4.2h3.6a4.2 4.2 0 0 1 4.2 4.2v1.2"/><path d="M18.5 8v5M16 10.5h5"/>'),
    assetTileStore: ico('<path d="M3.5 9.5 5 4.5h14l1.5 5a2.3 2.3 0 0 1-2.3 2.5 2.2 2.2 0 0 1-2.1-1.5 2.2 2.2 0 0 1-4.2 0 2.2 2.2 0 0 1-4.2 0A2.2 2.2 0 0 1 5.8 12a2.3 2.3 0 0 1-2.3-2.5Z"/><path d="M5.5 12v8h13v-8"/><path d="M9.5 20v-4.5h5V20"/>'),
    assetDistrict: ico('<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 1 1 13 0c0 5.2-6.5 11-6.5 11Z"/><rect x="9.5" y="7.5" width="5" height="5" rx="1"/>'),
    assetMarketCfg: ico('<path d="M12 3 4 7.5 12 12l8-4.5L12 3Z"/><path d="m4 12 8 4.5 8-4.5"/><path d="m4 16.5 8 4.5 8-4.5"/>')
  };

  /* ── 菜单（唯一来源） ─────────────────────────────────
     按当前租户区分客户资产对象（卫浴 / 瓷砖）；移除「系统管理 / 审批设置」。 */
  var currentTenantId = (window.Tenant && typeof window.Tenant.current === 'function') ? window.Tenant.current().id : 'bath';
  var ASSET_MENU_ITEMS = currentTenantId === 'tile'
    ? [
        { t: '门店档案', i: I.assetTileStore, href: '客户资产.html?type=tile_store' },
        { t: '商圈档案', i: I.assetDistrict, href: '客户资产.html?type=business_district' },
        { t: '市场等级配置', i: I.assetMarketCfg, href: '客户资产.html?type=market_level_config' }
      ]
    : [
        { t: '零售门店', i: I.assetRetail, href: '客户资产.html?type=retail' },
        { t: '家装门店', i: I.assetHome, href: '客户资产.html?type=home' },
        { t: '流通网点', i: I.assetNetwork, href: '客户资产.html?type=network' },
        { t: '意向客户', i: I.assetIntent, href: '客户资产.html?type=intent' }
      ];

  var MENU = [
    { t: '首页', i: I.home, href: '原型首页.html' },
    { t: '待办中心', i: I.todo, href: '待办中心.html' },
    { g: '任务中心', i: I.grpTask, items: [
      { t: '任务类型', i: I.type, href: '任务类型列表.html' },
      { t: '任务项', i: I.item, href: '任务项列表.html' },
      { t: '产品上样规则', i: I.rule, href: '产品上样规则.html' },
      { t: '任务发布', i: I.send, href: '任务发布列表.html' },
      { t: '任务清单', i: I.manifest, href: '任务清单.html' },
      { t: '任务执行结果', i: I.result, href: '任务项执行结果.html' }
    ] },
    { g: '考勤中心', i: I.grpAtt, items: [
      { t: '月度考勤配置', i: I.attMonth, href: '考勤中心.html?view=config&kind=month' },
      { t: '人员考勤配置', i: I.attPerson, href: '考勤中心.html?view=config&kind=person' },
      { t: '日常考勤', i: I.attDaily, href: '考勤中心.html?view=daily' },
      { t: '外勤工作', i: I.attField, href: '考勤中心.html?view=field' },
      { t: '休假/报备', i: I.attLeave, href: '考勤中心.html?view=leave&kind=leave' },
      { t: '考勤报表', i: I.attReport, href: '考勤中心.html?view=reports' }
    ] },
    { g: '客户资产', i: I.grpAsset, items: ASSET_MENU_ITEMS }
  ];

  /* 同一页面下的别名：编辑页 / 详情页高亮所属菜单 */
  var ALIAS = {
    '任务类型编辑.html': '任务类型列表.html',
    '任务项设计器.html': '任务项列表.html',
    '任务发布详情.html': '任务发布列表.html',
    '新建发布.html': '任务发布列表.html',
    '原型首页.html': '原型首页.html'
  };

  function file() {
    var p = location.pathname.split('/').pop() || '原型首页.html';
    return decodeURIComponent(p);
  }
  function labelOf(href) {
    var found = '';
    MENU.forEach(function (m) {
      var items = m.items || (m.href ? [m] : []);
      items.forEach(function (x) { if (x.href === href) found = x.t; });
    });
    return found;
  }

  /* 当前页面命中的菜单项。
     菜单里带 query 的入口（考勤中心各视图、客户资产各类别）按「文件 + 菜单声明的参数」匹配：
     先精确匹配，再按 view 兜底（如 kind=person 时仍高亮「考勤配置」），
     最后退回该文件在菜单里的第一个入口。 */
  function matchMenu() {
    var f = file();
    var sp = new URLSearchParams(location.search);
    var exact = null, loose = null, first = null;
    MENU.forEach(function (m) {
      (m.items || (m.href ? [m] : [])).forEach(function (it) {
        var href = it.href || '';
        var q = href.indexOf('?');
        var path = q >= 0 ? href.slice(0, q) : href;
        if (path !== f) return;
        if (!first) first = it;
        if (q < 0) { if (!exact) exact = it; return; }
        var want = new URLSearchParams(href.slice(q + 1));
        var ok = true;
        want.forEach(function (v, k) { if (sp.get(k) !== v) ok = false; });
        if (ok) exact = it;
        else if (!loose && want.get('view') && want.get('view') === sp.get('view')) loose = it;
      });
    });
    return exact || loose || first;
  }

  /* ── 工作标签页（会话内保持） ─────────────────────────── */
  var TKEY = 'sfa.worktabs.v5';
  function readTabs() {
    try {
      var raw = sessionStorage.getItem(TKEY);
      if (!raw) return null;
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : null;
    } catch (e) { return null; }
  }
  function writeTabs(arr) {
    try { sessionStorage.setItem(TKEY, JSON.stringify(arr.slice(-8))); } catch (e) {}
  }
  function currentTab() {
    var f = file();
    var hit = matchMenu();
    if (hit && hit.href) return { href: hit.href, label: hit.t, file: f };
    var target = ALIAS[f] || f;
    return { href: target, label: labelOf(target) || (document.title.split('·')[0] || '').trim() || '当前页面', file: f };
  }

  function buildTabs(host) {
    var cur = currentTab();
    var list = readTabs() || [];
    list = list.filter(function (x) { return x && x.href; });
    if (!list.some(function (x) { return x.href === '原型首页.html'; })) {
      list.unshift({ href: '原型首页.html', label: '首页' });
    }
    var exist = list.some(function (x) { return x.href === cur.href; });
    if (!exist) list.push({ href: cur.href, label: cur.label });
    writeTabs(list);

    host.innerHTML = '';
    list.forEach(function (t) {
      var a = document.createElement('a');
      a.className = 'app-tab' + (t.href === cur.href ? ' on' : '');
      a.href = t.href;
      var lb = document.createElement('span');
      lb.className = 'app-tab-lb';
      lb.textContent = t.label;
      a.appendChild(lb);
      if (t.href !== '原型首页.html') {
        var x = document.createElement('button');
        x.type = 'button';
        x.className = 'app-tab-x';
        x.setAttribute('aria-label', '关闭 ' + t.label);
        x.innerHTML = I.close;
        x.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          applyTabClose(list.filter(function (y) { return y.href !== t.href; }), host);
        });
        a.appendChild(x);
      }
      host.appendChild(a);
    });
  }

  /* 关闭页签的统一出口：写入会话 → 当前页被关掉则跳到落点页 → 否则重绘页签栏 */
  function withHome(keep) {
    if (!keep.some(function (x) { return x.href === '原型首页.html'; })) {
      keep.unshift({ href: '原型首页.html', label: '首页' });
    }
    return keep;
  }
  function applyTabClose(keep, host, preferHref) {
    keep = withHome(keep.slice());
    writeTabs(keep);
    var cur = currentTab();
    if (keep.some(function (x) { return x.href === cur.href; })) {
      buildTabs(host);
      return;
    }
    var back = preferHref ? keep.filter(function (x) { return x.href === preferHref; })[0] : null;
    if (!back) back = keep.filter(function (x) { return x.href !== '原型首页.html'; }).pop();
    location.href = (back || { href: '原型首页.html' }).href;
  }

  /* ── 页签右键菜单：刷新 / 关闭 / 关闭其他 / 关闭所有 ──── */
  var TAB_ACTS = [
    { a: 'refresh', t: '刷新', i: I.tabRefresh },
    { a: 'close', t: '关闭', i: I.close },
    { sep: true },
    { a: 'others', t: '关闭其他', i: I.tabOthers },
    { a: 'all', t: '关闭所有', i: I.tabAll }
  ];
  function tabMenuEl() {
    var m = document.querySelector('.app-tab-menu');
    if (!m) {
      m = h('<div class="app-tab-menu" role="menu" aria-label="页签操作" hidden></div>');
      document.body.appendChild(m);
    }
    return m;
  }
  function hideTabMenu() {
    var m = document.querySelector('.app-tab-menu');
    if (m) m.hidden = true;
    var a = document.querySelector('.app-tab.ctx');
    if (a) a.classList.remove('ctx');
  }
  function showTabMenu(host, a, x, y) {
    var m = tabMenuEl();
    /* 换一个页签右键时，清掉上一个页签的选中高亮 */
    var prev = document.querySelector('.app-tab.ctx');
    if (prev && prev !== a) prev.classList.remove('ctx');
    var href = a.getAttribute('href') || '';
    var lb = a.querySelector('.app-tab-lb');
    var list = (readTabs() || []).filter(function (t) { return t && t.href; });
    var closable = list.filter(function (t) { return t.href !== '原型首页.html'; });
    var dis = {
      close: href === '原型首页.html',
      others: closable.filter(function (t) { return t.href !== href; }).length === 0,
      all: closable.length === 0
    };
    m.innerHTML = TAB_ACTS.map(function (it) {
      if (it.sep) return '<div class="app-tab-menu-sep" role="separator"></div>';
      return '<button type="button" role="menuitem" class="app-tab-menu-i" data-act="' + it.a + '"' +
        (dis[it.a] ? ' disabled' : '') + '>' + it.i + '<span>' + it.t + '</span></button>';
    }).join('');
    m.__tab = { href: href, label: lb ? lb.textContent : '' };
    m.__host = host;
    m.hidden = false;
    var w = m.offsetWidth, hh = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + 'px';
    m.style.top = Math.max(8, Math.min(y, window.innerHeight - hh - 8)) + 'px';
    a.classList.add('ctx');
  }
  function tabMenuAction(act) {
    var m = document.querySelector('.app-tab-menu');
    if (!m || !m.__tab) return;
    var tab = m.__tab, host = m.__host;
    hideTabMenu();
    var cur = currentTab();
    var list = (readTabs() || []).filter(function (t) { return t && t.href; });
    /* 刷新：当前页直接重载；非当前页则切过去重新打开 */
    if (act === 'refresh') {
      if (tab.href === cur.href) location.reload();
      else location.href = tab.href;
      return;
    }
    var keep;
    if (act === 'close') keep = list.filter(function (t) { return t.href !== tab.href; });
    else if (act === 'others') keep = list.filter(function (t) { return t.href === '原型首页.html' || t.href === tab.href; });
    else if (act === 'all') keep = list.filter(function (t) { return t.href === '原型首页.html'; });
    else return;
    /* 关闭其他：保留并激活被右键的页签（与浏览器标签一致） */
    if (act === 'others') {
      writeTabs(withHome(keep.slice()));
      if (cur.href !== tab.href) location.href = tab.href;
      else if (host) buildTabs(host);
      return;
    }
    applyTabClose(keep, host);
  }
  function initTabMenu(host) {
    if (host.__tabMenuReady) return;
    host.__tabMenuReady = true;
    tabMenuEl(); /* 外壳初始化时就把菜单节点备好，首次右键只负责定位与填充 */
    host.addEventListener('contextmenu', function (e) {
      var a = e.target.closest ? e.target.closest('.app-tab') : null;
      if (!a || !host.contains(a)) return;
      e.preventDefault();
      showTabMenu(host, a, e.clientX, e.clientY);
    });
    if (document.__tabMenuBound) return;
    document.__tabMenuBound = true;
    document.addEventListener('click', function (e) {
      var m = document.querySelector('.app-tab-menu');
      if (!m || m.hidden) return;
      var it = e.target.closest ? e.target.closest('.app-tab-menu-i') : null;
      if (it && !it.disabled) { tabMenuAction(it.getAttribute('data-act')); return; }
      if (m.contains(e.target)) return;
      hideTabMenu();
    });
    document.addEventListener('contextmenu', function (e) {
      var m = document.querySelector('.app-tab-menu');
      if (!m || m.hidden || m.contains(e.target)) return;
      if (e.target.closest && e.target.closest('.app-tab')) return;
      hideTabMenu();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideTabMenu(); });
    window.addEventListener('resize', hideTabMenu);
    window.addEventListener('blur', hideTabMenu);
    window.addEventListener('scroll', hideTabMenu, true);
  }

  /* ── 外壳渲染 ────────────────────────────────────────── */
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 读取当前待办未处理数（支持待办中心审批处理后跨页实时同步） */
  var TODO_KEY = 'sfa.todo.pendingCount';
  function isTileTenant() {
    return window.Tenant && Tenant.current && Tenant.current().id === 'tile';
  }
  function getTodoCount() {
    if (isTileTenant()) return 0;
    try {
      var v = sessionStorage.getItem(TODO_KEY);
      if (v != null && v !== '') return Math.max(0, parseInt(v, 10) || 0);
    } catch (e) {}
    return 18;
  }
  function setTodoCount(n) {
    var val = Math.max(0, parseInt(n, 10) || 0);
    try { sessionStorage.setItem(TODO_KEY, String(val)); } catch (e) {}
    syncTodoBadge(val);
  }
  function syncTodoBadge(n) {
    var cnt = typeof n === 'number' ? n : getTodoCount();
    var link = document.querySelector('.app-sb .nav-i[href="待办中心.html"]');
    if (link) {
      var b = link.querySelector('.nav-badge');
      if (cnt > 0) {
        if (!b) { b = document.createElement('span'); b.className = 'nav-badge'; link.appendChild(b); }
        b.textContent = cnt > 99 ? '99+' : String(cnt);
        b.setAttribute('aria-label', cnt + ' 项待办');
      } else if (b) {
        b.remove();
      }
    }
    var bell = document.querySelector('.app-notify-btn');
    if (bell) bell.classList.toggle('has-dot', cnt > 0);
  }

  function currentAcc() {
    if (window.Tenant && typeof window.Tenant.currentAccount === 'function') {
      return window.Tenant.currentAccount();
    }
    var tn = (window.Tenant && typeof window.Tenant.current === 'function') ? window.Tenant.current() : { id: 'bath', name: '卫浴事业部' };
    return tn.id === 'tile'
      ? { id: 'chen', name: '陈志强', avatar: '陈', role: '瓷砖大区运营', no: 'DP02066', tenant: 'tile', dept: '瓷砖事业部' }
      : { id: 'lin', name: '林文凯', avatar: '林', role: '卫浴总部运营', no: 'DP01028', tenant: 'bath', dept: '卫浴事业部' };
  }

  function headerHTML() {
    var isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
    var kbd = isMac ? '⌘K' : 'Ctrl K';
    var cnt = getTodoCount();
    var acc = currentAcc();
    return '' +
      '<header class="app-hd">' +
        '<a class="app-brand" href="原型首页.html" aria-label="东鹏 SFA 工作台">' +
          '<img class="app-logo" src="_ui/dongpeng-logo.svg" alt="东鹏">' +
        '</a>' +
        '<div class="app-hd-main"></div>' +
        '<div class="app-hd-actions">' +
          '<label class="app-search">' + I.search +
            '<input type="search" placeholder="搜索菜单、功能" aria-label="搜索菜单" autocomplete="off">' +
            '<kbd aria-hidden="true">' + kbd + '</kbd>' +
          '</label>' +
          '<div class="app-pop-wrap app-notify-wrap">' +
            '<button class="icon-btn app-notify-btn' + (cnt > 0 ? ' has-dot' : '') + '" type="button" aria-label="待办与提醒" aria-haspopup="true" aria-expanded="false">' +
              I.bell +
            '</button>' +
            '<div class="app-notify-pop" role="dialog" aria-label="待办与提醒" hidden></div>' +
          '</div>' +
          '<span class="app-hd-sep"></span>' +
          '<div class="app-pop-wrap app-user-wrap">' +
            '<button class="app-user" type="button" aria-haspopup="true" aria-expanded="false">' +
              '<span class="app-avatar">' + esc(acc.avatar) + '</span>' +
              '<span class="app-user-name">' + esc(acc.name) + '</span>' +
              '<span class="app-user-cv">' + I.down + '</span>' +
            '</button>' +
            '<div class="app-user-pop" role="menu" aria-label="个人账户菜单" hidden></div>' +
          '</div>' +
        '</div>' +
      '</header>';
  }

  /* 分组折叠状态：默认展开；当前页所在分组始终展开 */
  var FKEY = 'sfa.nav.fold';
  function readFold() {
    try {
      var v = JSON.parse(localStorage.getItem(FKEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function writeFold(arr) {
    try { localStorage.setItem(FKEY, JSON.stringify(arr)); } catch (e) {}
  }

  function navHTML() {
    var hit = matchMenu();
    var cur = (hit && hit.href) || ALIAS[file()] || file();
    var fold = readFold();
    var out = '<nav class="sb-nav">';
    /* 分区间隔统一交给 CSS：组与组、组与平铺区之间都是同一个 margin-top 节奏；
       相邻的平铺入口（首页/待办中心）之间不留空，属于同一个常用区 */
    MENU.forEach(function (m) {
      if (m.g) {
        var hasCur = m.items.some(function (it) { return it.href === cur; });
        var collapsed = fold.indexOf(m.g) >= 0 && !hasCur;
        out +=
          '<div class="nav-group' + (collapsed ? ' collapsed' : '') + (hasCur ? ' has-on' : '') + '" data-g="' + esc(m.g) + '">' +
            '<button class="nav-group-hd" type="button" aria-expanded="' + String(!collapsed) + '">' +
              '<span class="nav-group-ic">' + (m.i || '') + '</span>' +
              '<span class="nav-group-lb">' + esc(m.g) + '</span>' +
              '<span class="nav-group-arrow">' + I.down + '</span>' +
            '</button>' +
            '<div class="nav-group-bd">' +
              m.items.map(function (it) { return navItem(it, cur); }).join('') +
            '</div>' +
          '</div>';
      } else {
        out += navItem(m, cur);
      }
    });
    out += '</nav>';
    return out;
  }
  function navItem(it, cur) {
    var on = it.href === cur;
    var badge = '';
    if (it.href === '待办中心.html') {
      var cnt = getTodoCount();
      if (cnt > 0) badge = '<span class="nav-badge" aria-label="' + cnt + ' 项待办">' + (cnt > 99 ? '99+' : cnt) + '</span>';
    }
    return '<a class="nav-i' + (on ? ' on' : '') + '" href="' + it.href + '" data-tip="' + esc(it.t) + '"' +
      (on ? ' aria-current="page"' : '') + '>' + (it.i || '') + '<span class="nav-tx">' + esc(it.t) + '</span>' + badge + '</a>';
  }

  /* 是否被以 iframe 方式嵌入（抽屉/弹窗里打开页面）：
     嵌入时不再注入 Header / 侧栏 / 标签栏，只保留页面内容本身。 */
  var EMBED = (function () {
    try { if (window.self !== window.top) return true; } catch (e) { return true; }
    return /(^|[?&])embed=1/.test(location.search);
  })();

  function injectShell() {
    var shell = document.querySelector('.shell');
    if (!shell) {
      shell = h('<div class="shell"></div>');
      document.body.insertBefore(shell, document.body.firstChild);
    }
    /* 移除旧外壳 */
    Array.prototype.slice.call(shell.querySelectorAll(':scope > .hd, :scope > header.hd')).forEach(function (n) { n.remove(); });
    var oldSb = shell.querySelector('.sb');
    if (oldSb) oldSb.remove();

    /* 结构容器 */
    var body = shell.querySelector('.app-body') || shell.querySelector('.bd');
    if (!body) {
      body = h('<div class="app-body"></div>');
      Array.prototype.slice.call(shell.childNodes).forEach(function (n) { body.appendChild(n); });
      shell.appendChild(body);
    }
    body.classList.add('app-body');
    var main = body.querySelector('.app-main') || body.querySelector('.main');
    if (!main) {
      main = h('<div class="app-main"></div>');
      Array.prototype.slice.call(body.childNodes).forEach(function (n) {
        if (!n.classList || !n.classList.contains('app-sb')) main.appendChild(n);
      });
      body.appendChild(main);
    }
    main.classList.add('app-main');
    /* 旧页面的静态标签条由统一标签栏替代 */
    Array.prototype.slice.call(main.querySelectorAll(':scope > .tabs')).forEach(function (n) { n.remove(); });
    var ws = main.querySelector('.ws');
    if (!ws) {
      ws = h('<div class="ws"></div>');
      Array.prototype.slice.call(main.childNodes).forEach(function (n) {
        if (!n.classList || !n.classList.contains('app-tabs')) ws.appendChild(n);
      });
      main.appendChild(ws);
    }

    /* 嵌入模式：只留页面内容，不套应用外壳 */
    if (EMBED) {
      document.documentElement.classList.add('ds-embed');
      Array.prototype.slice.call(document.querySelectorAll('.app-hd, .app-sb, .app-tabs')).forEach(function (n) { n.remove(); });
      var slot = document.getElementById('tenant-slot');
      if (slot) slot.remove();
      return;
    }

    /* Header */
    if (!shell.querySelector('.app-hd')) shell.insertBefore(h(headerHTML()), shell.firstChild);

    /* Sidebar */
    if (!body.querySelector('.app-sb')) {
      var sb = h('<aside class="app-sb" aria-label="主导航"></aside>');
      sb.innerHTML = navHTML() +
        '<div class="sb-foot">' +
          '<button class="sb-tg" id="sb-tg" type="button" aria-label="收起菜单" aria-expanded="true">' +
            '<span class="sb-tg-ic">' + I.chev + '</span><span class="sb-tg-tx">收起菜单</span>' +
          '</button>' +
        '</div>';
      body.insertBefore(sb, body.firstChild);
    }

    /* Tabs */
    var tabBar = main.querySelector('.app-tabs');
    if (!tabBar) {
      tabBar = h('<div class="app-tabs" role="tablist" aria-label="已打开页面"></div>');
      main.insertBefore(tabBar, main.firstChild);
      buildTabs(tabBar);
    }
    initTabMenu(tabBar);
    initSidebar();
    initSearch();
    initHeaderMenus();
  }

  function initSidebar() {
    var sb = document.querySelector('.app-sb');
    var tg = document.getElementById('sb-tg');
    if (!sb || !tg) return;
    var KEY = 'sfa.sb.min';
    var tip = document.querySelector('.sb-tip');
    if (!tip) { tip = h('<div class="sb-tip" role="tooltip"></div>'); document.body.appendChild(tip); }
    function apply(min, save) {
      sb.classList.toggle('min', min);
      document.documentElement.classList.toggle('sb-min', min);
      tg.setAttribute('aria-expanded', String(!min));
      tg.setAttribute('aria-label', min ? '展开菜单' : '收起菜单');
      var tx = tg.querySelector('.sb-tg-tx');
      if (tx) tx.textContent = min ? '展开菜单' : '收起菜单';
      if (save !== false) { try { localStorage.setItem(KEY, min ? '1' : '0'); } catch (e) {} }
      if (!min) tip.classList.remove('on');
    }
    var v = '0';
    if (location.search.indexOf('sb=min') >= 0) v = '1';
    else { try { v = localStorage.getItem(KEY) || '0'; } catch (e) {} }
    apply(v === '1', false);
    tg.addEventListener('click', function () { apply(!sb.classList.contains('min')); });

    sb.querySelectorAll('.nav-i').forEach(function (a) {
      var t = a.getAttribute('data-tip');
      if (!t) return;
      a.addEventListener('mouseenter', function () {
        if (!sb.classList.contains('min')) return;
        var r = a.getBoundingClientRect();
        tip.textContent = t;
        tip.style.top = (r.top + r.height / 2) + 'px';
        tip.style.left = (r.right + 10) + 'px';
        tip.classList.add('on');
      });
      a.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
      a.addEventListener('click', function () { tip.classList.remove('on'); });
    });

    /* 一级分组收起 / 展开 */
    sb.querySelectorAll('.nav-group').forEach(function (grp) {
      var hd = grp.querySelector('.nav-group-hd');
      if (!hd) return;
      hd.addEventListener('click', function () {
        var folded = grp.classList.toggle('collapsed');
        hd.setAttribute('aria-expanded', String(!folded));
        var name = grp.getAttribute('data-g');
        var arr = readFold().filter(function (x) { return x !== name; });
        if (folded) arr.push(name);
        writeFold(arr);
      });
    });

    /* 当前项自动滚入视野（菜单项较多时，避免高亮项落在可视区外） */
    var navEl = sb.querySelector('.sb-nav');
    var onEl = sb.querySelector('.nav-i.on');
    if (navEl && onEl && navEl.scrollHeight > navEl.clientHeight + 2) {
      var nRect = navEl.getBoundingClientRect();
      var aRect = onEl.getBoundingClientRect();
      if (aRect.top < nRect.top || aRect.bottom > nRect.bottom) {
        var grpEl = onEl.closest ? onEl.closest('.nav-group') : null;
        var anchor = (grpEl && grpEl.querySelector('.nav-group-hd')) || onEl;
        anchor.scrollIntoView({ block: 'start', inline: 'nearest' });
      }
    }
    /* 可滚动时上下渐隐，避免菜单项被硬边缘切成半截 */
    if (navEl) {
      var syncFade = function () {
        navEl.classList.toggle('more-top', navEl.scrollTop > 2);
        navEl.classList.toggle('more-bot', navEl.scrollTop + navEl.clientHeight < navEl.scrollHeight - 2);
      };
      navEl.addEventListener('scroll', syncFade, { passive: true });
      window.addEventListener('resize', syncFade);
      syncFade();
    }
  }

  /* 顶部搜索：检索左侧菜单入口，命中后直接跳转对应页面。
     输入即出结果，↑/↓ 选择、Enter 进入、Esc 关闭；点击外部收起。 */
  function menuEntries() {
    var out = [];
    MENU.forEach(function (m) {
      if (m.g) {
        m.items.forEach(function (it) { out.push({ t: it.t, href: it.href, i: it.i || '', g: m.g }); });
      } else if (m.href) {
        out.push({ t: m.t, href: m.href, i: m.i || '', g: '' });
      }
    });
    return out;
  }
  function initSearch() {
    var input = document.querySelector('.app-search input');
    if (!input) return;
    var wrap = input.closest('.app-search');
    var pop = document.createElement('div');
    pop.className = 'app-search-pop';
    pop.hidden = true;
    if (wrap) wrap.appendChild(pop);
    var all = menuEntries();
    var results = [];
    var active = -1;

    function paintActive() {
      Array.prototype.forEach.call(pop.querySelectorAll('.asp-i'), function (el, i) {
        el.classList.toggle('on', i === active);
      });
    }
    function render() {
      var q = (input.value || '').trim().toLowerCase();
      if (!q) {
        var recent = (readTabs() || []).filter(function (t) { return t && t.href && t.href !== '原型首页.html'; }).slice(-5).reverse();
        var picks = recent.length
          ? recent.map(function (t) { return all.filter(function (e) { return e.href === t.href; })[0]; }).filter(Boolean)
          : all.slice(0, 6);
        results = picks;
        active = -1;
        pop.innerHTML = '<div class="app-user-sec">' + (recent.length ? '最近访问' : '常用入口') + '</div>' +
          results.map(function (e) {
            return '<a class="asp-i" href="' + esc(e.href) + '">' +
              '<span class="asp-ic">' + (e.i || '') + '</span>' +
              '<span class="asp-tx">' + esc(e.t) + '</span>' +
              (e.g ? '<span class="asp-g">' + esc(e.g) + '</span>' : '') +
            '</a>';
          }).join('');
        pop.hidden = false;
        return;
      }
      results = all.filter(function (e) {
        return (e.t + ' ' + e.g).toLowerCase().indexOf(q) >= 0;
      }).slice(0, 8);
      active = -1;
      if (!results.length) {
        pop.innerHTML = '<div class="asp-empty">未找到相关菜单</div>';
        pop.hidden = false;
        return;
      }
      pop.innerHTML = results.map(function (e) {
        return '<a class="asp-i" href="' + esc(e.href) + '">' +
          '<span class="asp-ic">' + (e.i || '') + '</span>' +
          '<span class="asp-tx">' + esc(e.t) + '</span>' +
          (e.g ? '<span class="asp-g">' + esc(e.g) + '</span>' : '') +
        '</a>';
      }).join('');
      pop.hidden = false;
    }
    function go(idx) {
      if (idx >= 0 && results[idx]) location.href = results[idx].href;
    }

    input.addEventListener('input', render);
    input.addEventListener('focus', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { pop.hidden = true; input.blur(); return; }
      if (pop.hidden || !results.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % results.length; paintActive(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + results.length) % results.length; paintActive(); }
      else if (e.key === 'Enter') { e.preventDefault(); go(active >= 0 ? active : 0); }
    });
    document.addEventListener('click', function (e) {
      if (wrap && !wrap.contains(e.target)) pop.hidden = true;
    });
    /* ⌘K / Ctrl+K 聚焦搜索 */
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
        input.select();
        render();
      }
    });
  }

  /* ── 顶栏用户下拉菜单 & 通知中心浮层 ────────────────────── */
  function initHeaderMenus() {
    var userBtn = document.querySelector('.app-user');
    var userPop = document.querySelector('.app-user-pop');
    var notifyBtn = document.querySelector('.app-notify-btn');
    var notifyPop = document.querySelector('.app-notify-pop');
    if (!userBtn || !userPop) return;

    function closeAll() {
      if (userPop) userPop.hidden = true;
      if (userBtn) { userBtn.classList.remove('op'); userBtn.setAttribute('aria-expanded', 'false'); }
      if (notifyPop) notifyPop.hidden = true;
      if (notifyBtn) notifyBtn.setAttribute('aria-expanded', 'false');
    }

    function renderUserPop() {
      var acc = currentAcc();
      var accounts = (window.Tenant && Tenant.ACCOUNTS) || [
        { id: 'lin', name: '林文凯', avatar: '林', role: '卫浴总部运营', no: 'DP01028', tenant: 'bath', dept: '卫浴事业部' },
        { id: 'chen', name: '陈志强', avatar: '陈', role: '瓷砖大区运营', no: 'DP02066', tenant: 'tile', dept: '瓷砖事业部' }
      ];
      userPop.innerHTML =
        '<div class="app-user-card">' +
          '<div class="app-user-card-nm">' + esc(acc.name) + ' <span class="tag tag-neutral">' + esc(acc.role) + '</span></div>' +
          '<div class="app-user-card-meta">工号 ' + esc(acc.no) + ' · ' + esc(acc.dept) + '权限</div>' +
        '</div>' +
        '<div class="app-user-sec">切换账号</div>' +
        accounts.map(function (a) {
          var on = a.id === acc.id;
          return '<button type="button" role="menuitem" class="app-pop-item app-acc-item' + (on ? ' on' : '') + '" data-account="' + esc(a.id) + '">' +
            '<span class="app-acc-av">' + esc(a.avatar) + '</span>' +
            '<span class="app-acc-info"><span class="app-acc-nm">' + esc(a.name) + '</span><span class="app-acc-sub">' + esc(a.dept) + ' · ' + esc(a.role) + '</span></span>' +
            (on ? '<span class="ck">✓</span>' : '') +
          '</button>';
        }).join('') +
        '<div class="app-pop-sep"></div>' +
        '<button type="button" role="menuitem" class="app-pop-item" data-uact="reset">重置原型演示数据</button>' +
        '<button type="button" role="menuitem" class="app-pop-item danger" data-uact="logout">退出登录</button>';

      userPop.querySelectorAll('[data-account]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (window.Tenant && typeof window.Tenant.switchAccount === 'function') {
            window.Tenant.switchAccount(b.dataset.account);
          } else {
            try { localStorage.setItem('sfa.account', b.dataset.account); } catch (e) {}
            location.reload();
          }
        });
      });
      var resetBtn = userPop.querySelector('[data-uact="reset"]');
      if (resetBtn) resetBtn.addEventListener('click', function () {
        closeAll();
        try {
          sessionStorage.clear();
          Object.keys(localStorage).forEach(function (k) {
            if (/^sfa\.(lk|todo|pubdata|nav|sb)\./.test(k)) localStorage.removeItem(k);
          });
        } catch (e) {}
        toast('已重置演示数据，正在刷新…');
        setTimeout(function () { location.reload(); }, 500);
      });
      var logoutBtn = userPop.querySelector('[data-uact="logout"]');
      if (logoutBtn) logoutBtn.addEventListener('click', function () {
        closeAll();
        toast('当前为本地原型演示环境，已保持登录态');
      });
    }

    function renderNotifyPop() {
      if (!notifyPop) return;
      var cnt = getTodoCount();
      var items = isTileTenant() ? [] : [
        { t: '门店材料审批 · 东鹏瓷砖惠州旗舰店', s: '审批待办 · 今日到期', tag: 'tag-warning', lb: '待审批', href: '待办中心.html?tab=approval' },
        { t: '新品上样核查 · 东鹏卫浴南京旗舰店', s: '任务执行 · 缺少全景照片需补充', tag: 'tag-error', lb: '待补充', href: '待办中心.html?tab=execution&lk_status=%E5%BE%85%E8%A1%A5%E5%85%85' },
        { t: '11 月卫浴物料上刊 · 华南', s: '任务发布 · 进行中，覆盖 1,284 家门店', tag: 'tag-processing', lb: '进行中', href: '任务发布列表.html?lk_st=run' }
      ];
      notifyPop.innerHTML =
        '<div class="app-notify-hd"><b>待办与提醒</b><span class="cnt">' + (cnt ? cnt + ' 项待处理' : '已全部处理') + '</span>' +
        '<a href="待办中心.html">进入待办中心</a></div>' +
        '<div class="app-notify-list">' +
          (items.length ? items.map(function (it) {
            return '<a class="app-notify-i" href="' + it.href + '">' +
              '<div class="app-notify-i-bd"><div class="app-notify-i-t">' + esc(it.t) + '</div><div class="app-notify-i-s">' + esc(it.s) + '</div></div>' +
              '<span class="tag ' + it.tag + '">' + esc(it.lb) + '</span>' +
            '</a>';
          }).join('') : '<div class="app-notify-empty">当前租户暂无待处理提醒</div>') +
        '</div>';
    }

    userBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var show = userPop.hidden;
      closeAll();
      if (show) {
        renderUserPop();
        userPop.hidden = false;
        userBtn.classList.add('op');
        userBtn.setAttribute('aria-expanded', 'true');
      }
    });
    if (notifyBtn && notifyPop) {
      notifyBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var show = notifyPop.hidden;
        closeAll();
        if (show) {
          renderNotifyPop();
          notifyPop.hidden = false;
          notifyBtn.setAttribute('aria-expanded', 'true');
        }
      });
    }
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.app-pop-wrap')) return;
      closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
  }

  /* ── 轻提示 ───────────────────────────────────────────── */
  var toastTimer = null;
  function toast(msg) {
    var t = document.querySelector('.ds-toast');
    if (!t) { t = h('<div class="ds-toast" role="status" aria-live="polite"></div>'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  /* ── 空状态 ───────────────────────────────────────────── */
  function empty(opts) {
    opts = opts || {};
    return '<div class="empty"><div class="empty-title">' + esc(opts.title || '暂无数据') + '</div>' +
      (opts.desc ? '<div class="empty-desc">' + esc(opts.desc) + '</div>' : '') +
      (opts.action ? '<div class="empty-act">' + opts.action + '</div>' : '') + '</div>';
  }

  /* 操作区统一：主按钮第一位，其余按「导入 → 导出 → 列设置」排序 */
  function actionRank(el) {
    if (el.classList.contains('btn-primary')) return 0;
    if (el.id === 'cols-slot' || el.querySelector && el.querySelector('.lk-btn')) return 3;
    var t = (el.textContent || '').trim();
    if (/导入/.test(t)) return 1;
    if (/导出/.test(t)) return 2;
    return 3;
  }
  function normalizeActions() {
    ['.page-actions', '.head-act', '.pg-head .actions'].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (box) {
        var kids = Array.prototype.slice.call(box.children);
        if (kids.length < 2) return;
        kids.map(function (el, i) { return { el: el, r: actionRank(el), i: i }; })
          .sort(function (a, b) { return a.r - b.r || a.i - b.i; })
          .forEach(function (o) { box.appendChild(o.el); });
      });
    });
  }

  /* ── 详情页关联表统一规范：列宽独立拖拽调整 + 表头点击排序 ── */
  var rtMutating = false;
  function rtCellText(tr, idx) {
    var td = tr && tr.children && tr.children[idx];
    return td ? String(td.textContent || '').replace(/\s+/g, ' ').trim() : '';
  }
  function rtEmptyVal(v) {
    return !v || v === '—' || v === '-' || v === '--';
  }
  function rtCompare(a, b, dir) {
    var ae = rtEmptyVal(a), be = rtEmptyVal(b);
    if (ae && be) return 0;
    if (ae) return 1;
    if (be) return -1;
    var numRe = /^-?\d+(?:\.\d+)?$/;
    if (numRe.test(a) && numRe.test(b)) return (parseFloat(a) - parseFloat(b)) * dir;
    return a.localeCompare(b, 'zh-CN', { numeric: true }) * dir;
  }
  function enhanceRelatedTable(tbl) {
    if (!tbl || tbl.dataset.dsRtEnhanced === '1') return;
    var thead = tbl.tHead;
    var headerRow = thead && thead.rows && thead.rows[0];
    if (!headerRow || !headerRow.cells || !headerRow.cells.length) return;
    tbl.dataset.dsRtEnhanced = '1';
    rtMutating = true;
    try {
      if (!tbl.parentNode || !tbl.parentNode.classList || !tbl.parentNode.classList.contains('ds-rt-wrap')) {
        var wrap = document.createElement('div');
        wrap.className = 'ds-rt-wrap';
        tbl.parentNode.insertBefore(wrap, tbl);
        wrap.appendChild(tbl);
      }

      var ths = Array.prototype.slice.call(headerRow.cells);
      var colgroup = tbl.querySelector('colgroup');
      if (!colgroup) {
        colgroup = document.createElement('colgroup');
        ths.forEach(function (th) {
          var c = document.createElement('col');
          var w = Math.round(th.getBoundingClientRect().width);
          if (w > 0) c.style.width = w + 'px';
          colgroup.appendChild(c);
        });
        tbl.insertBefore(colgroup, tbl.firstChild);
      }
      var cols = Array.prototype.slice.call(colgroup.children);
      while (cols.length < ths.length) {
        var extraCol = document.createElement('col');
        colgroup.appendChild(extraCol);
        cols.push(extraCol);
      }
      var defWidths = ths.map(function (th, i) {
        var cw = cols[i] && cols[i].style.width && cols[i].style.width.endsWith('px')
          ? parseFloat(cols[i].style.width) : Math.round(th.getBoundingClientRect().width);
        return Math.max(72, Math.round(cw || 110));
      });

      var tbody = tbl.tBodies && tbl.tBodies[0];
      if (tbody) {
        Array.prototype.forEach.call(tbody.rows, function (tr, i) {
          if (tr.dataset.dsOrig === undefined) tr.dataset.dsOrig = String(i);
        });
      }

      var sortState = { idx: -1, dir: '' };
      ths.forEach(function (th, idx) {
        var titleTxt = String(th.textContent || '').trim();
        var isOp = /^(操作|动作)$/.test(titleTxt) || th.classList.contains('ops');

        if (!isOp && !th.querySelector('.ds-rt-sort')) {
          th.classList.add('ds-rt-sortable');
          th.setAttribute('aria-sort', 'none');
          if (!th.hasAttribute('tabindex')) th.tabIndex = 0;
          var lbl = document.createElement('span');
          lbl.className = 'ds-rt-th-label';
          while (th.firstChild) lbl.appendChild(th.firstChild);
          th.appendChild(lbl);
          var mark = document.createElement('span');
          mark.className = 'ds-rt-sort';
          mark.setAttribute('aria-hidden', 'true');
          mark.textContent = '↕';
          th.appendChild(mark);

          var toggleSort = function (e) {
            if (e && e.target && e.target.closest('.ds-rt-rz, .rz, .lk-rz, button, a, input, select')) return;
            var tb = tbl.tBodies && tbl.tBodies[0];
            if (!tb || !tb.rows.length) return;
            if (sortState.idx === idx) {
              sortState.dir = sortState.dir === 'asc' ? 'desc' : (sortState.dir === 'desc' ? '' : 'asc');
            } else {
              sortState.idx = idx;
              sortState.dir = 'asc';
            }
            if (!sortState.dir) sortState.idx = -1;

            ths.forEach(function (h, hi) {
              var m = h.querySelector('.ds-rt-sort');
              var active = hi === sortState.idx && !!sortState.dir;
              if (h.classList.contains('ds-rt-sortable')) {
                h.setAttribute('aria-sort', active ? (sortState.dir === 'desc' ? 'descending' : 'ascending') : 'none');
              }
              if (m) {
                m.classList.toggle('on', active);
                m.textContent = active ? (sortState.dir === 'desc' ? '↓' : '↑') : '↕';
              }
            });

            var rows = Array.prototype.slice.call(tb.rows);
            rows.sort(function (ra, rb) {
              if (!sortState.dir) return (+ra.dataset.dsOrig || 0) - (+rb.dataset.dsOrig || 0);
              var dirNum = sortState.dir === 'desc' ? -1 : 1;
              var cmp = rtCompare(rtCellText(ra, idx), rtCellText(rb, idx), dirNum);
              return cmp !== 0 ? cmp : ((+ra.dataset.dsOrig || 0) - (+rb.dataset.dsOrig || 0));
            });
            rows.forEach(function (r) { tb.appendChild(r); });
          };
          th.addEventListener('click', toggleSort);
          th.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSort(e); }
          });
        }

        if (idx < ths.length - 1 && !th.querySelector('.ds-rt-rz, .rz, .lk-rz')) {
          var rz = document.createElement('span');
          rz.className = 'ds-rt-rz';
          rz.title = '拖动调整列宽，双击恢复默认';
          rz.setAttribute('role', 'separator');
          th.appendChild(rz);

          rz.addEventListener('click', function (e) { e.stopPropagation(); });
          rz.addEventListener('mousedown', function (e) {
            e.preventDefault();
            e.stopPropagation();
            var startX = e.clientX;
            var curWidths = ths.map(function (h, hi) {
              return Math.max(72, Math.round(h.getBoundingClientRect().width || defWidths[hi] || 110));
            });
            cols.forEach(function (c, ci) { if (ci < curWidths.length) c.style.width = curWidths[ci] + 'px'; });
            var startW = curWidths[idx];
            var baseOthers = curWidths.reduce(function (sum, w, wi) { return wi === idx ? sum : sum + w; }, 0);
            tbl.style.tableLayout = 'fixed';
            tbl.style.width = (baseOthers + startW) + 'px';
            tbl.style.minWidth = (baseOthers + startW) + 'px';
            document.body.classList.add('ds-rt-resizing');
            rz.classList.add('on');

            var onMove = function (me) {
              var nw = Math.max(72, Math.min(800, Math.round(startW + (me.clientX - startX))));
              cols[idx].style.width = nw + 'px';
              var tot = baseOthers + nw;
              tbl.style.width = tot + 'px';
              tbl.style.minWidth = tot + 'px';
            };
            var onUp = function () {
              document.removeEventListener('mousemove', onMove);
              document.removeEventListener('mouseup', onUp);
              document.body.classList.remove('ds-rt-resizing');
              rz.classList.remove('on');
            };
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
          });
          rz.addEventListener('dblclick', function (e) {
            e.preventDefault();
            e.stopPropagation();
            var dw = defWidths[idx] || 110;
            cols[idx].style.width = dw + 'px';
            var total = cols.slice(0, ths.length).reduce(function (sum, c, ci) {
              var v = parseFloat(c.style.width) || defWidths[ci] || 110;
              return sum + v;
            }, 0);
            tbl.style.width = Math.round(total) + 'px';
            tbl.style.minWidth = Math.round(total) + 'px';
          });
        }
      });
    } finally {
      rtMutating = false;
    }
  }
  function enhanceRelatedTables(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('table.related-table').forEach(enhanceRelatedTable);
  }

  function boot() {
    injectShell();
    normalizeActions();
    enhanceRelatedTables(document);
    if (window.MutationObserver && document.body) {
      var rtTimer = null;
      var rtObs = new MutationObserver(function () {
        if (rtMutating) return;
        clearTimeout(rtTimer);
        rtTimer = setTimeout(function () { enhanceRelatedTables(document); }, 20);
      });
      rtObs.observe(document.body, { childList: true, subtree: true });
    }
    /* ListKit 会在渲染后插入列设置按钮，再对齐两次 */
    setTimeout(normalizeActions, 0);
    setTimeout(normalizeActions, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { MENU: MENU, I: I, toast: toast, empty: empty, inject: injectShell, labelOf: labelOf, getTodoCount: getTodoCount, setTodoCount: setTodoCount, enhanceRelatedTables: enhanceRelatedTables };
})();

/* ── Online build freshness check (auto-injected for _pc-site) ── */
(function () {
  var BUILD_VER = '20261231142358';
  try {
    if (location.protocol === 'file:' || window.self !== window.top) return;
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (info) {
        if (!info || !info.v || info.v === BUILD_VER) return;
        if (sessionStorage.getItem('sfa.site.reloaded') === info.v) return;
        sessionStorage.setItem('sfa.site.reloaded', info.v);
        var url = new URL(location.href);
        url.searchParams.set('_v', info.v);
        location.replace(url.toString());
      })
      .catch(function () {});
  } catch (e) {}
})();
