/* Shared enterprise sidebar controls, header menu toggle and closable page tabs. */
(function () {
  var isEmbeddedWorkspacePage = window.self !== window.top;
  if (isEmbeddedWorkspacePage) {
    document.documentElement.classList.add('sfa-embedded-page');
    var embeddedShellStyle = document.createElement('style');
    embeddedShellStyle.textContent = `
      html.sfa-embedded-page,html.sfa-embedded-page body{width:100%;height:100%;min-width:0!important;overflow:auto}
      /* 抽屉本身就是白色卡片：嵌入态页面不要自带灰色画布，
         否则内容比抽屉短时下半截会露出一片灰 */
      html.sfa-embedded-page body{background:#fff!important}
      html.sfa-embedded-page .hd,html.sfa-embedded-page .sb,html.sfa-embedded-page .tabs{display:none!important}
      html.sfa-embedded-page .shell{height:100%;min-height:0;background:#fff!important}
      html.sfa-embedded-page .bd{height:100%;min-height:0}
      html.sfa-embedded-page .main{width:100%;height:100%;min-width:0;min-height:0}
      /* 嵌入态下 .ws 只是列表的容器：详情/表单是它的兄弟节点，
         .ws 若继续撑满高度就会把抽屉内容整体压下去一大截，
         所以这里让它按内容自适应、能被压扁到 0，由内部内容自己撑开高度 */
      html.sfa-embedded-page .ws{height:auto!important;min-height:0!important;flex:0 0 auto!important;overflow:visible!important;padding:0!important}
      html.sfa-embedded-page .detail-mask{position:fixed!important;inset:0!important}
    `;
    document.head.appendChild(embeddedShellStyle);
    try { window.parent.postMessage({ type: 'dp-sfa-embedded-route', href: location.href }, '*'); } catch (e) {}
  }
  window.__sharedPickerLoaders = window.__sharedPickerLoaders || {};
  ['date-picker.js', 'select-picker.js'].forEach(function (file) {
    if (window.__sharedPickerLoaders[file]) return;
    window.__sharedPickerLoaders[file] = true;
    var pickerScript = document.createElement('script');
    pickerScript.src = new URL('_ui/' + file, document.baseURI).href;
    pickerScript.async = true;
    document.head.appendChild(pickerScript);
  });
  function initWorkspaceModals() {
    /* #m-item（任务项设计器抽屉）不做工作区弹层：它是大工作面板，
       用页面自带的整屏遮罩 + 居中抽屉，层级更明确 */
    var selectors = ['#m-person', '#m-role', '#m-perm', '#m-dept', '#modal'];
    /* 抽屉里（iframe 嵌入）：这些弹层已经是「就地渲染在抽屉里的表单」，
       不要再升级成整块工作面板——抽屉本身就是那层面板，再套一层会把表单顶到抽屉外面。
       #modal（考勤中心新建/编辑）同理：它已在页面 CSS 里摊平成抽屉内容，
       加了 .workspace-modal 会变成 position:fixed!important + 按 .ws 矩形定位，
       而那时 .ws 已被压扁成 0，表单只剩 2px 高。 */
    if (isEmbeddedWorkspacePage) selectors = [];
    var style = document.createElement('style');
    style.textContent = `
      .workspace-modal{position:fixed!important;display:flex!important;align-items:stretch!important;justify-content:stretch!important;padding:0!important;background:transparent!important;z-index:2000!important;overflow:hidden!important}
      .workspace-modal[hidden]{display:none!important}
      .workspace-modal-panel{display:flex!important;flex-direction:column!important;width:100%!important;max-width:none!important;height:100%!important;max-height:none!important;margin:0!important;border:1px solid #EBEEF5!important;border-radius:8px!important;background:#fff!important;box-shadow:none!important;overflow:hidden!important}
      .workspace-modal-panel .dlg-body,.workspace-modal-panel .modal-body{flex:1;min-height:0;overflow:auto}
      .workspace-modal-panel .dlg-foot,.workspace-modal-panel .modal-foot{margin-top:auto;flex:none}
      .workspace-modal-panel form{display:flex;flex:1;min-height:0;flex-direction:column}
      .workspace-modal-panel iframe{width:100%;height:100%;border:0;display:block}
    `;
    document.head.appendChild(style);
    var masks = [];
    selectors.forEach(function (selector) {
      var mask = document.querySelector(selector);
      if (!mask) return;
      var panel = mask.firstElementChild;
      if (!panel) return;
      mask.classList.add('workspace-modal');
      panel.classList.add('workspace-modal-panel');
      masks.push(mask);
    });
    if (!masks.length) return;
    function place(mask) {
      var workspace = document.querySelector('.main .ws') || document.querySelector('.ws');
      if (!workspace) return;
      var panel = workspace.querySelector(':scope > .pc') || workspace.querySelector('.pc');
      var rect = (panel || workspace).getBoundingClientRect();
      mask.style.left = rect.left + 'px';
      mask.style.top = rect.top + 'px';
      mask.style.width = Math.max(0, rect.width) + 'px';
      mask.style.height = Math.max(0, rect.height) + 'px';
    }
    masks.forEach(function (mask) {
      var observer = new MutationObserver(function (changes) {
        changes.forEach(function (change) {
          if (change.attributeName === 'hidden' && !mask.hidden) requestAnimationFrame(function () { place(mask); });
        });
      });
      observer.observe(mask, {attributes:true, attributeFilter:['hidden']});
      mask.__workspaceModalObserver = observer;
    });
    var workspace = document.querySelector('.main .ws') || document.querySelector('.ws');
    if (workspace && typeof ResizeObserver !== 'undefined') {
      var resizeObserver = new ResizeObserver(function () { masks.forEach(function (mask) { if (!mask.hidden) place(mask); }); });
      resizeObserver.observe(workspace);
    }
    window.addEventListener('resize', function () { masks.forEach(function (mask) { if (!mask.hidden) place(mask); }); });
  }
  initWorkspaceModals();
  var sidebar = document.getElementById('sb');
  if (sidebar) {
    var navHost = sidebar.querySelector('.sb-nav');
    if (navHost) {
      var todoCenterLink = navHost.querySelector('[data-todo-center-link]');
      if (!todoCenterLink) {
        todoCenterLink = document.createElement('a');
        todoCenterLink.className = 'nav-i';
        todoCenterLink.href = '待办中心.html';
        todoCenterLink.setAttribute('data-todo-center-link', 'true');
        todoCenterLink.setAttribute('data-tip', '待办中心');
        todoCenterLink.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5M8 17h3"/><path d="m15 16 1.5 1.5L20 14"/></svg>待办中心';
        var firstNavItem = navHost.querySelector('.nav-i');
        if (firstNavItem) {
          navHost.insertBefore(todoCenterLink, firstNavItem);
          var todoGap = document.createElement('div');
          todoGap.className = 'nav-gap';
          navHost.insertBefore(todoGap, firstNavItem);
        } else navHost.appendChild(todoCenterLink);
      }
      var homeLink = navHost.querySelector('[data-home-link]');
      if (!homeLink) {
        homeLink = document.createElement('a');
        homeLink.className = 'nav-i';
        homeLink.href = '原型首页.html';
        homeLink.setAttribute('data-home-link', 'true');
        homeLink.setAttribute('data-tip', '首页');
        homeLink.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/></svg>首页';
        navHost.insertBefore(homeLink, todoCenterLink);
      }
      var currentPath = '';
      try { currentPath = decodeURIComponent(location.pathname); } catch (e) { currentPath = location.pathname; }
      if (/原型首页\.html$/.test(currentPath)) homeLink.classList.add('on');
      if (/待办中心\.html$/.test(currentPath)) todoCenterLink.classList.add('on');

      var attendanceNav = navHost.querySelector('[data-attendance-nav]');
      if (!attendanceNav) {
        attendanceNav = document.createElement('div');
        attendanceNav.setAttribute('data-attendance-nav', 'true');
        attendanceNav.innerHTML =
          '<a class="nav-i" href="#" data-tip="考勤中心" aria-expanded="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>考勤中心</a>' +
          '<div class="nav-sub">' +
            '<a class="nav-i" href="考勤中心.html?view=config&amp;kind=month" data-attendance-link="config-month" data-tip="月度考勤配置">月度考勤配置</a>' +
            '<a class="nav-i" href="考勤中心.html?view=config&amp;kind=person" data-attendance-link="config-person" data-tip="人员考勤配置">人员考勤配置</a>' +
            '<a class="nav-i" href="考勤中心.html?view=daily" data-attendance-link="daily" data-tip="日常考勤">日常考勤</a>' +
            '<a class="nav-i" href="考勤中心.html?view=field" data-attendance-link="field" data-tip="外勤工作">外勤工作</a>' +
            '<a class="nav-i" href="考勤中心.html?view=leave&amp;kind=leave" data-attendance-link="leave" data-tip="休假/报备">休假/报备</a>' +
            '<a class="nav-i" href="考勤中心.html?view=reports" data-attendance-link="reports" data-tip="考勤报表">考勤报表</a>' +
          '</div>';
        var approvalLink = navHost.querySelector('.nav-i[href="审批列表.html"]');
        if (approvalLink) {
          navHost.insertBefore(attendanceNav, approvalLink);
          var divider = document.createElement('div'); divider.className = 'nav-gap';
          navHost.insertBefore(divider, approvalLink);
        } else navHost.appendChild(attendanceNav);
      } else {
        var calLink = attendanceNav.querySelector('[data-attendance-link="calendar"]');
        if (calLink) calLink.remove();
      }

      /* 将「产品上样规则」融入「任务中心」下，位于「任务项」下方 */
      var taskItemLink = navHost.querySelector('.nav-sub .nav-i[href="任务项列表.html"]');
      if (taskItemLink && !navHost.querySelector('.nav-sub .nav-i[href="产品上样规则.html"]')) {
        var samplingLink = document.createElement('a');
        samplingLink.className = 'nav-i' + (/产品上样规则\.html$/.test(currentPath) ? ' on' : '');
        samplingLink.href = '产品上样规则.html';
        samplingLink.setAttribute('data-tip', '产品上样规则');
        samplingLink.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21"/></svg>产品上样规则';
        taskItemLink.insertAdjacentElement('afterend', samplingLink);
      }

      /* 移除「系统管理 / 系统设置 / 审批设置 / 审批中心」「组织与权限」「产品中心」旧入口 */
      var approvalLink = navHost.querySelector('.nav-i[href="审批列表.html"]');
      if (approvalLink) {
        var prevGap = approvalLink.previousElementSibling;
        if (prevGap && prevGap.classList && prevGap.classList.contains('nav-gap')) prevGap.remove();
        approvalLink.remove();
      }
      var sysNavOld = navHost.querySelector('[data-system-settings-nav]');
      if (sysNavOld) sysNavOld.remove();

      Array.prototype.slice.call(navHost.querySelectorAll('.nav-i')).forEach(function (link) {
        var txt = link.textContent.trim();
        if (txt === '组织与权限' || txt === '系统管理' || txt === '系统设置') {
          var sub = link.nextElementSibling;
          if (sub && sub.classList.contains('nav-sub')) sub.remove();
          link.remove();
        }
      });
      var oldProductNav = navHost.querySelector('[data-product-center-nav]');
      if (oldProductNav) oldProductNav.remove();
      var legacyProductLink = navHost.querySelector('[data-product-archive-link]');
      if (legacyProductLink) legacyProductLink.remove();

      var tenantId = (window.Tenant && typeof window.Tenant.current === 'function') ? window.Tenant.current().id : 'bath';
      var assetSubHtml = tenantId === 'tile'
        ? '<a class="nav-i" href="客户资产.html?type=tile_store" data-kind="tile_store" data-customer-asset-link="tile_store" data-tip="门店档案">门店档案</a>' +
          '<a class="nav-i" href="客户资产.html?type=business_district" data-kind="business_district" data-customer-asset-link="business_district" data-tip="商圈档案">商圈档案</a>' +
          '<a class="nav-i" href="客户资产.html?type=market_level_config" data-kind="market_level_config" data-customer-asset-link="market_level_config" data-tip="市场等级配置">市场等级配置</a>'
        : '<a class="nav-i" href="客户资产.html?type=retail" data-kind="retail" data-customer-asset-link="retail" data-tip="零售门店">零售门店</a>' +
          '<a class="nav-i" href="客户资产.html?type=home" data-kind="home" data-customer-asset-link="home" data-tip="家装门店">家装门店</a>' +
          '<a class="nav-i" href="客户资产.html?type=network" data-kind="network" data-customer-asset-link="network" data-tip="流通网点">流通网点</a>' +
          '<a class="nav-i" href="客户资产.html?type=intent" data-kind="intent" data-customer-asset-link="intent" data-tip="意向客户">意向客户</a>';

      if (!navHost.querySelector('[data-customer-assets-nav]')) {
        var customerAssetsNav = document.createElement('div');
        customerAssetsNav.setAttribute('data-customer-assets-nav', 'true');
        customerAssetsNav.innerHTML =
          '<a class="nav-i" href="#" data-tip="客户资产" aria-expanded="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18M5 10V6l7-3 7 3v4M5 10v10h14V10M9 14h6M9 17h6"/></svg>客户资产</a>' +
          '<div class="nav-sub" id="asset-nav">' + assetSubHtml + '</div>';
        navHost.appendChild(customerAssetsNav);
      }
      var routeParams = new URLSearchParams(location.search);
      var routeView = routeParams.get('view') || '';
      var routeKind = routeParams.get('kind') || 'month';
      var routeKey = routeView === 'config' ? ('config-' + (routeKind === 'person' ? 'person' : 'month')) : routeView;
      var currentAttendanceLink = attendanceNav.querySelector('[data-attendance-link="' + routeKey + '"]');
      if (currentAttendanceLink) currentAttendanceLink.classList.add('on');
      var defaultAssetType = tenantId === 'tile' ? 'tile_store' : 'retail';
      var assetType = new URLSearchParams(location.search).get('type') || defaultAssetType;
      if (/客户资产\.html$/.test(location.pathname)) {
        var currentAssetLink = navHost.querySelector('[data-customer-asset-link="' + assetType + '"]') || navHost.querySelector('[data-customer-asset-link="' + defaultAssetType + '"]');
        if (currentAssetLink) currentAssetLink.classList.add('on');
      }
    }
    var widthKey = 'dp-sfa-sidebar-width';
    var groupKey = 'dp-sfa-sidebar-collapsed-groups';
    var minWidth = 216;
    var maxWidth = 380;
    var savedWidth = 264;
    var collapsedGroups = [];
    try {
      savedWidth = parseInt(localStorage.getItem(widthKey), 10) || savedWidth;
      collapsedGroups = JSON.parse(localStorage.getItem(groupKey) || '[]');
      if (!Array.isArray(collapsedGroups)) collapsedGroups = [];
    } catch (e) {}
    savedWidth = Math.max(minWidth, Math.min(maxWidth, savedWidth));

    function groupName(link) { return link.textContent.trim(); }
    function groupIsActive(submenu) {
      return !!submenu.querySelector('.nav-i.on');
    }
    function setGroupExpanded(link, expanded, persist) {
      var submenu = link.nextElementSibling;
      if (!submenu || !submenu.classList.contains('nav-sub')) return;
      link.setAttribute('aria-expanded', String(expanded));
      submenu.hidden = !expanded;
      if (persist) {
        var name = groupName(link);
        collapsedGroups = collapsedGroups.filter(function (item) { return item !== name; });
        if (!expanded) collapsedGroups.push(name);
        try { localStorage.setItem(groupKey, JSON.stringify(collapsedGroups)); } catch (e) {}
      }
    }

    Array.prototype.slice.call(sidebar.querySelectorAll('.nav-i')).forEach(function (link) {
      var submenu = link.nextElementSibling;
      if (!submenu || !submenu.classList.contains('nav-sub')) return;
      var name = groupName(link);
      var expanded = collapsedGroups.indexOf(name) < 0 || groupIsActive(submenu);
      // Keep the todo workspace focused: unrelated task navigation should not
      // remain expanded behind the selected Todo Center entry.
      if (/待办中心\.html$/.test(location.pathname) && name === '任务中心' && !groupIsActive(submenu)) expanded = false;
      if (!submenu.id) submenu.id = 'sidebar-group-' + name.replace(/[^\w\u4e00-\u9fa5-]/g, '-');
      link.classList.add('nav-parent');
      link.setAttribute('role', 'button');
      link.setAttribute('aria-controls', submenu.id);
      setGroupExpanded(link, expanded, false);
      link.addEventListener('click', function (event) {
        event.preventDefault();
        setGroupExpanded(link, link.getAttribute('aria-expanded') !== 'true', true);
      });
      link.addEventListener('keydown', function (event) {
        if (event.key !== ' ') return;
        event.preventDefault();
        link.click();
      });
    });

    var resize = document.createElement('div');
    resize.className = 'sb-resize';
    resize.setAttribute('role', 'separator');
    resize.setAttribute('aria-orientation', 'vertical');
    resize.setAttribute('aria-label', '拖动调整菜单宽度');
    resize.setAttribute('tabindex', '0');
    resize.setAttribute('aria-valuemin', String(minWidth));
    resize.setAttribute('aria-valuemax', String(maxWidth));
    resize.setAttribute('aria-valuenow', String(savedWidth));
    sidebar.appendChild(resize);

    function syncSidebarWidth() {
      sidebar.style.width = sidebar.classList.contains('min') ? '56px' : savedWidth + 'px';
    }
    syncSidebarWidth();
    var sidebarObserver = new MutationObserver(syncSidebarWidth);
    sidebarObserver.observe(sidebar, { attributes: true, attributeFilter: ['class'] });

    var startX = 0;
    var startWidth = 0;
    resize.addEventListener('pointerdown', function (event) {
      if (sidebar.classList.contains('min') || event.button !== 0) return;
      startX = event.clientX;
      startWidth = sidebar.getBoundingClientRect().width;
      resize.classList.add('dragging');
      document.body.classList.add('sb-resizing');
      resize.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    resize.addEventListener('pointermove', function (event) {
      if (!resize.classList.contains('dragging')) return;
      savedWidth = Math.max(minWidth, Math.min(maxWidth, startWidth + event.clientX - startX));
      sidebar.style.width = savedWidth + 'px';
      resize.setAttribute('aria-valuenow', String(Math.round(savedWidth)));
    });
    function stopResize() {
      if (!resize.classList.contains('dragging')) return;
      resize.classList.remove('dragging');
      document.body.classList.remove('sb-resizing');
      try { localStorage.setItem(widthKey, String(Math.round(savedWidth))); } catch (e) {}
    }
    resize.addEventListener('pointerup', stopResize);
    resize.addEventListener('pointercancel', stopResize);
    resize.addEventListener('keydown', function (event) {
      if (sidebar.classList.contains('min') || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      savedWidth = Math.max(minWidth, Math.min(maxWidth, savedWidth + (event.key === 'ArrowRight' ? 16 : -16)));
      syncSidebarWidth();
      resize.setAttribute('aria-valuenow', String(savedWidth));
      try { localStorage.setItem(widthKey, String(savedWidth)); } catch (e) {}
    });
  }

  var header = document.querySelector('.hd');
  if (header && !header.querySelector('.hd-menu-wrap')) {
    var menuWrap = document.createElement('div');
    menuWrap.className = 'hd-menu-wrap';
    menuWrap.innerHTML =
      '<button class="hd-menu" type="button" aria-label="折叠菜单" title="折叠菜单">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>' +
      '</button>';
    var actions = header.querySelector('.hd-right');
    if (actions) header.insertBefore(menuWrap, actions);
    menuWrap.querySelector('.hd-menu').addEventListener('click', function () {
      var toggle = document.getElementById('sb-tg');
      if (toggle) toggle.click();
    });
  }

  var bar = document.querySelector('.tabs');
  if (!bar) return;
  var key = 'dp-sfa-closed-tabs';
  var closed = [];
  try { closed = JSON.parse(sessionStorage.getItem(key) || '[]'); } catch (e) {}
  function route(tab) {
    var href = tab.getAttribute('href');
    if (href) return href;
    var action = tab.getAttribute('onclick') || '';
    var match = action.match(/(?:location\.href\s*=\s*|location\.assign\(['"])([^'";)]+)/);
    return match ? match[1] : tab.textContent.trim();
  }
  function save() { try { sessionStorage.setItem(key, JSON.stringify(closed)); } catch (e) {} }
  Array.prototype.slice.call(bar.querySelectorAll('.tab')).forEach(function (tab) {
    var label = tab.textContent.replace(/[×✕✖]/g, '').trim();
    var href = tab.getAttribute('href') || '';
    if (label === '首页' || href.indexOf('原型首页.html') >= 0) { tab.remove(); return; }
    var tabRoute = route(tab);
    if (tab.classList.contains('on')) {
      closed = closed.filter(function (item) { return item !== tabRoute; });
      save();
    } else if (closed.indexOf(tabRoute) >= 0) {
      tab.remove(); return;
    }
    var old = tab.querySelector('.tab-closer');
    if (old) return;
    var legacy = tab.querySelector('i');
    if (legacy && /[×✕✖]/.test(legacy.textContent)) legacy.remove();
    tab.classList.add('closable-tab');
    var close = document.createElement('button');
    close.type = 'button'; close.className = 'tab-closer';
    close.setAttribute('aria-label', '关闭' + label + '页签');
    close.title = '关闭页签';
    close.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg>';
    close.addEventListener('click', function (event) {
      event.preventDefault(); event.stopPropagation();
      var tabs = Array.prototype.slice.call(bar.querySelectorAll('.tab'));
      var remaining = tabs.filter(function (item) { return item !== tab; });
      closed = closed.filter(function (item) { return item !== tabRoute; });
      closed.push(tabRoute); save();
      var wasActive = tab.classList.contains('on');
      tab.remove();
      if (wasActive) {
        if (remaining.length) remaining[remaining.length - 1].click();
        else window.location.href = '原型首页.html';
      }
    });
    tab.addEventListener('click', function (event) {
      if (event.target.closest('.tab-closer')) return;
      if (closed.indexOf(tabRoute) >= 0) { closed = closed.filter(function (item) { return item !== tabRoute; }); save(); }
    });
    tab.appendChild(close);
  });
})();
