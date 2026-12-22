/* Shared department (tree hierarchy) / person picker backed by OrgData. */
(function (g) {
  'use strict';

  var DEPT_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01"/></svg>';
  var CHEV_ICON = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';

  var css = `
  .op-host{min-width:0}
  .op-trigger{width:100%;min-height:36px;padding:6px 10px;border:1px solid #E5E6EB;border-radius:4px;background:#fff;color:#303133;text-align:left;display:flex;align-items:center;gap:6px;cursor:pointer;font:inherit}
  .op-trigger:hover{border-color:#C0C4CC}
  .op-trigger:focus-visible{outline:2px solid #E21413;outline-offset:1px}
  .op-trigger .op-placeholder{color:#909399}
  .op-trigger .op-values{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0}
  .op-chip{display:inline-flex;align-items:center;max-width:100%;padding:2px 7px;border-radius:3px;background:#F5F7FA;color:#606266;font-size:12px}
  .op-arrow{margin-left:auto;flex:none;color:#909399;display:flex}
  .op-trigger.person{box-sizing:border-box;height:36px;min-height:36px;padding:0 10px;border-color:#E5E6EB;border-radius:4px;gap:4px}
  .op-trigger.person:hover{border-color:#C0C4CC}
  .op-trigger.person .op-placeholder,.op-trigger.person .op-add{color:#E21413}
  .op-trigger.person .op-add{font-size:14px;line-height:1}
  .op-trigger.person .op-arrow{display:none}

  .op-mask{position:fixed;inset:0;z-index:4000;background:rgba(31,35,41,.42);display:grid;place-items:center;padding:24px}
  .op-mask[hidden]{display:none!important}
  .op-dialog{position:relative;width:min(660px,calc(100vw - 32px));height:min(620px,calc(100vh - 48px));display:flex;flex-direction:column;background:#fff;border:1px solid #EBEEF5;border-radius:8px;box-shadow:0 16px 48px rgba(31,35,41,.2);overflow:hidden}
  .op-head{height:56px;flex:none;display:flex;align-items:center;padding:0 20px;border-bottom:1px solid #EBEEF5}
  .op-title{font-size:16px;font-weight:600;color:#303133}
  .op-close{margin-left:auto;width:32px;height:32px;border:0;border-radius:4px;background:transparent;color:#909399;font-size:20px;line-height:1;cursor:pointer;display:grid;place-items:center}
  .op-close:hover{background:#F5F7FA;color:#303133}

  .op-search{padding:14px 20px 0;flex:none}
  .op-search input{width:100%;height:36px;padding:0 12px;border:1px solid #E5E6EB;border-radius:4px;font:inherit;font-size:13px;color:#303133;outline:none;transition:border-color .15s,box-shadow .15s}
  .op-search input::placeholder{color:#909399}
  .op-search input:hover{border-color:#C0C4CC}
  .op-search input:focus{border-color:#E21413;box-shadow:0 0 0 2px rgba(226,20,19,.08)}

  .op-tabs{display:flex;align-items:center;gap:4px;margin:12px 20px 0;border-bottom:1px solid #EBEEF5;flex:none}
  .op-tab{height:38px;min-width:76px;padding:0 14px;border:0;border-bottom:2px solid transparent;background:transparent;color:#606266;font:inherit;font-size:13px;cursor:pointer;transition:color .14s}
  .op-tab:hover{color:#303133}
  .op-tab.on{border-bottom-color:#E21413;color:#E21413;font-weight:600}
  .op-tabs-right{margin-left:auto;display:flex;align-items:center;gap:8px;padding-bottom:4px}
  .op-mini-btn{border:0;background:transparent;color:#909399;font:inherit;font-size:12px;cursor:pointer;padding:2px 6px;border-radius:4px}
  .op-mini-btn:hover{background:#F5F7FA;color:#303133}
  .op-dialog.no-tabs .op-tabs{display:none}

  .op-body{flex:1;min-height:0;display:flex;overflow:hidden}
  .op-tree{width:220px;flex:none;border-right:1px solid #EBEEF5;padding:10px 8px;overflow:auto}
  .op-tree-item{width:100%;height:34px;padding:0 8px;display:flex;align-items:center;gap:7px;border:0;border-radius:4px;background:transparent;color:#606266;text-align:left;font:inherit;font-size:13px;cursor:pointer}
  .op-tree-item:hover,.op-tree-item.on{background:#FFF5F5;color:#E21413;font-weight:500}
  .op-tree-item .op-caret{margin-left:auto;color:#C0C4CC}
  .op-list{flex:1;min-width:0;overflow:auto;padding:10px 16px 14px}
  .op-dialog.no-tabs .op-list{padding-right:30px}

  /* 树状部门层级架构 */
  .op-dtree-root{display:flex;align-items:center;gap:6px;padding:6px 8px 8px;margin-bottom:4px;font-size:12px;color:#909399;border-bottom:1px solid #F2F4F7}
  .op-dtree-root b{color:#303133;font-weight:600;font-size:13px}
  .op-dtree-children{position:relative;margin-left:15px;padding-left:12px;border-left:1px solid #EBEEF5}
  .op-dtree-row{display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 8px;border-radius:6px;cursor:pointer;transition:background .12s;user-select:none}
  .op-dtree-row:hover{background:#F7F8FA}
  .op-dtree-row.is-sel{background:#FFF5F5}
  .op-dtree-toggle{width:20px;height:20px;flex:none;border:0;border-radius:4px;background:transparent;color:#909399;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:transform .15s,background .12s,color .12s}
  .op-dtree-toggle:hover{background:#EBEEF5;color:#303133}
  .op-dtree-toggle.open svg{transform:rotate(90deg)}
  .op-dtree-toggle.leaf{visibility:hidden;pointer-events:none}
  .op-dtree-row input[type=checkbox],.op-dtree-row input[type=radio]{width:15px;height:15px;margin:0;accent-color:#E21413;flex:none;cursor:pointer}
  .op-dtree-ic{width:24px;height:24px;border-radius:5px;background:#F5F7FA;color:#606266;display:inline-flex;align-items:center;justify-content:center;flex:none}
  .op-dtree-row.is-sel .op-dtree-ic{background:#FFEAEA;color:#E21413}
  .op-dtree-name{flex:1;min-width:0;font-size:13.5px;color:#303133;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .op-dtree-row.is-sel .op-dtree-name{color:#E21413;font-weight:500}
  .op-dtree-name mark{background:transparent;color:#E21413;font-weight:600;padding:0}
  .op-dtree-path{font-size:12px;color:#909399;margin-left:6px;font-weight:400}
  .op-dtree-meta{flex:none;font-size:12px;color:#909399;font-variant-numeric:tabular-nums;white-space:nowrap}

  /* 人员列表行 */
  .op-person-row{min-height:52px;display:flex;align-items:center;gap:10px;padding:6px 8px;border-bottom:1px solid #F2F4F7;cursor:pointer}
  .op-person-row:hover{background:#FAFBFC}
  .op-person-row.is-disabled{opacity:.58;cursor:not-allowed}
  .op-person-row.is-disabled:hover{background:transparent}
  .op-person-row input,.op-foot input{width:15px;height:15px;accent-color:#E21413;flex:none;cursor:pointer}
  .op-person-row.is-disabled input{cursor:not-allowed}
  .op-avatar{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;flex:none;background:#EEF2F7;color:#606266;font-size:13px;font-weight:500}
  .op-avatar.dept{background:#F5F7FA;color:#606266}
  .op-person-info{min-width:0;flex:1;display:flex;flex-direction:column;gap:3px}
  .op-person-name{font-size:14px;color:#303133}
  .op-person-dept{font-size:12px;color:#909399}
  .op-person-status{font-size:12px;color:#909399}
  .op-empty{padding:40px 12px;text-align:center;color:#909399;font-size:13px}
  .op-index{position:absolute;right:12px;top:164px;bottom:72px;display:flex;flex-direction:column;justify-content:center;gap:2px;color:#B4BAC5;font-size:10px}
  .op-dialog.no-tabs .op-index{top:124px}
  .op-index button{padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer}
  .op-index button:hover{color:#E21413}

  .op-foot{height:58px;flex:none;display:flex;align-items:center;gap:12px;padding:0 20px;border-top:1px solid #EBEEF5;background:#FAFAFA}
  .op-selected{font-size:13px;color:#606266}
  .op-selected b{color:#E21413;font-weight:600;font-variant-numeric:tabular-nums}
  .op-foot .op-spacer{flex:1}
  .op-foot button{height:34px;padding:0 16px;border:1px solid #E5E6EB;border-radius:4px;background:#fff;color:#606266;font:inherit;font-size:13px;font-weight:500;cursor:pointer}
  .op-foot button:hover{border-color:#C0C4CC;color:#303133}
  .op-foot .op-confirm{border:0;background:linear-gradient(148.66deg,#F96766 0%,#E21413 100%);color:#fff}
  .op-foot .op-confirm:hover{opacity:.92;color:#fff}
  .op-foot .op-confirm:disabled{opacity:.45;cursor:not-allowed}
  .op-include{display:flex;align-items:center;gap:6px;font-size:13px;color:#606266;cursor:pointer;user-select:none}
  .op-breadcrumb{padding:4px 8px 8px;color:#909399;font-size:12px;font-weight:500}
  .op-recents{padding:4px 8px 8px;color:#909399;font-size:12px}
  .op-alpha{padding:8px 4px 4px;border-bottom:1px solid #EBEEF5;color:#B4BAC5;font-size:12px}
  `;

  var style;
  function ensureCss() {
    if (style) return;
    style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function highlight(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
    return safe.replace(re, '<mark>$1</mark>');
  }

  function deptRows(opts) {
    opts = opts || {};
    var D = (g.OrgData && g.OrgData.DEPTS) || [];
    D = D.filter(function (d) { return opts.includeInactive || d.status === 'on'; });
    if (opts.regionOnly) D = D.filter(function (d) { return /大区$/.test(d.name); });
    return D;
  }

  function deptSubtree(name) {
    var out = [name], stack = [name], all = deptRows({ includeInactive: false });
    while (stack.length) {
      var cur = stack.pop();
      all.forEach(function (d) {
        if (d.parent === cur && out.indexOf(d.name) < 0) {
          out.push(d.name);
          stack.push(d.name);
        }
      });
    }
    return out;
  }

  function deptDescendantIds(deptId, list) {
    var start = list.find(function (d) { return d.id === deptId; });
    if (!start) return [];
    var out = [], stack = [start.name], seen = {};
    seen[start.name] = true;
    while (stack.length) {
      var cur = stack.pop();
      list.forEach(function (d) {
        if (d.parent === cur && out.indexOf(d.id) < 0) {
          out.push(d.id);
          if (!seen[d.name]) {
            seen[d.name] = true;
            stack.push(d.name);
          }
        }
      });
    }
    return out;
  }

  function deptPath(d, list) {
    var parts = [], cur = d, guard = 0;
    while (cur && cur.parent && cur.parent !== '—' && guard++ < 8) {
      parts.unshift(cur.parent);
      cur = list.find(function (x) { return x.name === cur.parent; });
    }
    return parts.length ? parts.join(' / ') : '东鹏控股';
  }

  function persons(opts) {
    opts = opts || {};
    var P = (g.OrgData && g.OrgData.PERSONS) || [];
    return P.filter(function (p) { return opts.includeInactive || p.status === 'on'; });
  }

  function byId(id, kind, opts) {
    var rows = kind === 'person' ? persons(opts) : deptRows(opts);
    return rows.find(function (x) { return x.id === id || x.name === id; });
  }

  function resolve(value, kind, opts) {
    if (!value) return '';
    var item = byId(value, kind, opts || { includeInactive: true });
    if (item) return item.id;
    if (kind === 'person') {
      var name = String(value).split('（')[0].split('(')[0];
      item = persons({ includeInactive: true }).find(function (p) { return p.name === name; });
      if (item) return item.id;
    }
    return value;
  }

  var SURNAME_INITIAL = { 安:'A',白:'B',陈:'C',邓:'D',方:'F',高:'G',韩:'H',何:'H',黄:'H',林:'L',刘:'L',雷:'L',李:'L',马:'M',欧:'O',潘:'P',钱:'Q',邱:'Q',沈:'S',孙:'S',苏:'S',吴:'W',王:'W',徐:'X',许:'X',郑:'Z',赵:'Z',周:'Z',朱:'Z' };
  function personInitial(name) { return SURNAME_INITIAL[String(name || '').charAt(0)] || '#'; }

  function mount(host, opts) {
    ensureCss();
    opts = opts || {};
    host = typeof host === 'string' ? document.querySelector(host) : host;
    if (!host) return null;
    if (host.__orgPicker && host.__orgPicker.destroy) host.__orgPicker.destroy();

    var kind = opts.kind === 'person' ? 'person' : 'department';
    var multi = !!opts.multi;
    var initial = Array.isArray(opts.value) ? opts.value : [opts.value];
    var selected = multi
      ? initial.filter(Boolean).map(function (v) { return resolve(v, kind, { includeInactive: false, regionOnly: !!opts.regionOnly }); })
      : (opts.value ? resolve(opts.value, kind, { includeInactive: false, regionOnly: !!opts.regionOnly }) : '');

    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'op-trigger' + (kind === 'person' ? ' person' : '');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-label', opts.ariaLabel || opts.placeholder || (kind === 'person' ? '选择人员' : '选择部门'));
    host.classList.add('op-host');
    host.innerHTML = '';
    host.appendChild(trigger);

    var searchPh = kind === 'person' ? '搜索姓名、工号或部门' : '搜索部门名称或编码';
    var pop = document.createElement('div');
    pop.className = 'op-mask';
    pop.hidden = true;
    pop.innerHTML =
      '<section class="op-dialog' + (kind === 'person' ? ' no-tabs' : '') + '" role="dialog" aria-modal="true">' +
        '<header class="op-head"><strong class="op-title"></strong><button class="op-close" type="button" aria-label="关闭">×</button></header>' +
        '<div class="op-search"><input type="search" placeholder="' + esc(searchPh) + '" aria-label="搜索"></div>' +
        '<nav class="op-tabs" role="tablist"></nav>' +
        '<div class="op-body"></div>' +
        '<footer class="op-foot"></footer>' +
      '</section>';
    document.body.appendChild(pop);

    var dialog = pop.querySelector('.op-dialog');
    var search = pop.querySelector('.op-search input');
    var tabs = pop.querySelector('.op-tabs');
    var body = pop.querySelector('.op-body');
    var foot = pop.querySelector('.op-foot');
    var title = pop.querySelector('.op-title');

    var tab = kind === 'person' ? '同事' : '部门';
    var deptFocus = '';
    var includeChildren = true;
    var draft = [];
    var collapsed = {};

    function current() { return multi ? selected.slice() : (selected ? [selected] : []); }
    function label(id) {
      if (id === '__root__') return '顶级部门';
      var item = byId(id, kind, { includeInactive: true, regionOnly: !!opts.regionOnly });
      return item ? item.name : String(id);
    }

    function paintTrigger() {
      var values = current();
      trigger.innerHTML = '';
      if (!values.length) {
        if (kind === 'person') trigger.insertAdjacentHTML('beforeend', '<span class="op-add" aria-hidden="true">+</span>');
        var ph = document.createElement('span');
        ph.className = 'op-placeholder';
        ph.textContent = kind === 'person' ? (opts.triggerPlaceholder || '请选择') : (opts.placeholder || '请选择');
        trigger.appendChild(ph);
      } else if (opts.compactSummary) {
        var names = values.map(label);
        var sum = document.createElement('span');
        sum.className = 'op-summary';
        sum.textContent = names.length === 1
          ? names[0]
          : ('已选 ' + names.length + (kind === 'person' ? ' 人' : ' 个部门'));
        sum.title = names.join('、');
        trigger.appendChild(sum);
      } else {
        var box = document.createElement('span');
        box.className = 'op-values';
        values.forEach(function (id) {
          var chip = document.createElement('span');
          chip.className = 'op-chip';
          chip.textContent = label(id);
          box.appendChild(chip);
        });
        trigger.appendChild(box);
      }
      trigger.insertAdjacentHTML('beforeend', '<span class="op-arrow"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg></span>');
    }

    /* 部门模式仅保留「部门」「最近」，彻底去掉「停用部门」 */
    function tabNames() { return kind === 'person' ? [] : ['部门', '最近']; }

    function drawTabs() {
      if (kind === 'person') { tabs.innerHTML = ''; return; }
      var allActive = deptRows({ includeInactive: false, regionOnly: !!opts.regionOnly });
      var hasBranches = allActive.some(function (d) { return allActive.some(function (c) { return c.parent === d.name; }); });
      var extra = (tab === '部门' && hasBranches && !search.value.trim())
        ? '<div class="op-tabs-right"><button type="button" class="op-mini-btn" data-op-expand-all>全部展开</button><button type="button" class="op-mini-btn" data-op-collapse-all>全部收起</button></div>'
        : '';
      tabs.innerHTML = tabNames().map(function (x) {
        return '<button class="op-tab' + (tab === x ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (tab === x) + '">' + esc(x) + '</button>';
      }).join('') + extra;
      tabs.querySelectorAll('.op-tab').forEach(function (b) {
        b.onclick = function () { tab = b.textContent; draw(); };
      });
      var expBtn = tabs.querySelector('[data-op-expand-all]');
      var colBtn = tabs.querySelector('[data-op-collapse-all]');
      if (expBtn) expBtn.onclick = function () { collapsed = {}; drawDeptList(); };
      if (colBtn) colBtn.onclick = function () {
        allActive.forEach(function (d) {
          if (allActive.some(function (c) { return c.parent === d.name; })) collapsed[d.id] = true;
        });
        drawDeptList();
      };
    }

    /* 人员选择器左侧部门树（仅启用部门） */
    function personTreeHtml(parent, depth) {
      var list = deptRows({ includeInactive: false, regionOnly: !!opts.regionOnly });
      return list.filter(function (d) { return d.parent === parent; }).map(function (d) {
        var kids = list.some(function (x) { return x.parent === d.name; });
        return '<div style="padding-left:' + Math.min(depth * 14, 42) + 'px">' +
          '<button type="button" class="op-tree-item' + (deptFocus === d.name ? ' on' : '') + '" data-dept="' + esc(d.name) + '">' +
            '<span class="op-dtree-ic" style="width:20px;height:20px">' + DEPT_ICON + '</span>' +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(d.name) + '</span>' +
            (kids ? '<span class="op-caret">›</span>' : '') +
          '</button></div>' + personTreeHtml(d.name, depth + 1);
      }).join('');
    }

    function drawPersonList() {
      var list = persons({ includeInactive: false });
      if (deptFocus) {
        var sub = deptSubtree(deptFocus);
        list = list.filter(function (p) { return sub.indexOf(p.dept) >= 0; });
      }
      if (opts.regionOnly) {
        list = list.filter(function (p) {
          return deptRows({ regionOnly: true }).some(function (d) { return p.dept === d.name || p.dept.indexOf(d.name) === 0; });
        });
      }
      var q = search.value.trim().toLowerCase();
      if (q) list = list.filter(function (p) { return (p.name + p.no + p.dept + (p.roles || []).join(' ')).toLowerCase().indexOf(q) >= 0; });
      list.sort(function (a, b) { return personInitial(a.name).localeCompare(personInitial(b.name)) || a.name.localeCompare(b.name, 'zh-CN'); });

      body.innerHTML = '';
      var tree = document.createElement('aside');
      tree.className = 'op-tree';
      tree.innerHTML = '<div class="op-breadcrumb">' + (deptFocus ? esc(deptFocus) : '全部部门') + '</div>' +
        '<button type="button" class="op-tree-item' + (deptFocus ? '' : ' on') + '" data-dept="">全部部门</button>' +
        personTreeHtml('—', 0);
      body.appendChild(tree);
      tree.querySelectorAll('[data-dept]').forEach(function (b) {
        b.onclick = function () { deptFocus = b.dataset.dept; draw(); };
      });

      var listBox = document.createElement('div');
      listBox.className = 'op-list';
      var disabledSet = {};
      (opts.disabledIds || []).forEach(function (id) { disabledSet[id] = true; });
      var disabledLabel = opts.disabledLabel || '已添加';
      var last = '';
      listBox.innerHTML = list.length ? list.map(function (p) {
        var isDis = !!disabledSet[p.id];
        var on = !isDis && draft.indexOf(p.id) >= 0;
        var alpha = personInitial(p.name);
        var divider = alpha === last ? '' : (last = alpha, '<div class="op-alpha" data-alpha="' + alpha + '">' + alpha + '</div>');
        return divider +
          '<label class="op-person-row' + (isDis ? ' is-disabled' : '') + '">' +
            '<input type="' + (multi ? 'checkbox' : 'radio') + '" name="op-person-pick" value="' + esc(p.id) + '" ' + (on ? 'checked ' : '') + (isDis ? 'disabled' : '') + '>' +
            '<span class="op-avatar">' + esc(p.name.slice(0, 1)) + '</span>' +
            '<span class="op-person-info"><span class="op-person-name">' + esc(p.name) + '</span><span class="op-person-dept">' + esc(p.dept) + ' · ' + esc(p.no) + '</span></span>' +
            (isDis ? '<span class="op-person-status">' + esc(disabledLabel) + '</span>' : '') +
          '</label>';
      }).join('') : '<div class="op-empty">没有匹配的人员</div>';
      body.appendChild(listBox);

      listBox.querySelectorAll('input').forEach(function (cb) {
        cb.onchange = function () {
          if (cb.disabled || disabledSet[cb.value]) { cb.checked = false; return; }
          var i = draft.indexOf(cb.value);
          if (cb.checked && i < 0) {
            if (!multi) draft = [];
            draft.push(cb.value);
          } else if (!cb.checked && i >= 0) {
            draft.splice(i, 1);
          }
          if (!multi && cb.checked) commit();
          else drawFoot();
        };
      });

      var prior = dialog.querySelector('.op-index');
      if (prior) prior.remove();
      var idx = document.createElement('div');
      idx.className = 'op-index';
      idx.innerHTML = '★ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('').map(function (ch) { return '<button type="button" data-letter="' + ch + '">' + ch + '</button>'; }).join('');
      dialog.appendChild(idx);
      idx.onclick = function (e) {
        if (e.target.dataset.letter) {
          var alpha = list.find(function (p) { return personInitial(p.name) === e.target.dataset.letter; });
          if (alpha) {
            var target = listBox.querySelector('[data-alpha="' + e.target.dataset.letter + '"]') || listBox.querySelector('input[value="' + alpha.id + '"]');
            if (target) target.scrollIntoView({ block: 'start' });
          }
        }
      };
    }

    /* ── 部门选择器：纯启用部门 + 树状部门层级架构 ────────────────── */
    function drawDeptList() {
      var q = search.value.trim();
      var ql = q.toLowerCase();
      var activeDepts = deptRows({ includeInactive: false, regionOnly: !!opts.regionOnly });
      var activeNameSet = {};
      activeDepts.forEach(function (d) { activeNameSet[d.name] = true; });

      /* 最近选择页签：只展示启用中的部门，并附完整上级层级路径 */
      if (tab === '最近') {
        var recent = [];
        try { recent = JSON.parse(localStorage.getItem('sfa.org.recent.department') || '[]'); } catch (e) {}
        var order = {};
        recent.forEach(function (id, i) { order[id] = i; });
        var ds = activeDepts.filter(function (d) { return order[d.id] !== undefined; }).sort(function (a, b) { return order[a.id] - order[b.id]; });
        if (ql) ds = ds.filter(function (d) { return (d.name + d.code + d.parent).toLowerCase().indexOf(ql) >= 0; });
        body.innerHTML = '<div class="op-list">' +
          '<div class="op-recents">最近选择的部门</div>' +
          (ds.length ? ds.map(function (d) {
            var on = draft.indexOf(d.id) >= 0;
            return '<label class="op-dtree-row' + (on ? ' is-sel' : '') + '">' +
              '<input type="' + (multi ? 'checkbox' : 'radio') + '" name="op-dept-pick" value="' + esc(d.id) + '" ' + (on ? 'checked' : '') + '>' +
              '<span class="op-dtree-ic">' + DEPT_ICON + '</span>' +
              '<span class="op-dtree-name">' + highlight(d.name, q) + '<span class="op-dtree-path">' + esc(deptPath(d, activeDepts)) + '</span></span>' +
              (d.persons != null ? '<span class="op-dtree-meta">' + d.persons + ' 人</span>' : '') +
            '</label>';
          }).join('') : '<div class="op-empty">暂无最近选择的部门</div>') +
        '</div>';
        bindDeptCheckboxes(activeDepts);
        return;
      }

      /* 构造父子索引：仅包含启用部门 */
      var byParent = {};
      activeDepts.forEach(function (d) {
        var pKey = (d.parent && d.parent !== '—' && activeNameSet[d.parent]) ? d.parent : '__ROOT__';
        if (!byParent[pKey]) byParent[pKey] = [];
        byParent[pKey].push(d);
      });

      /* 搜索态：保留命中节点及其完整祖先分支，自动展开以便在树中定位 */
      var visibleIds = null;
      if (ql) {
        visibleIds = {};
        activeDepts.forEach(function (d) {
          if ((d.name + ' ' + (d.code || '')).toLowerCase().indexOf(ql) >= 0) {
            visibleIds[d.id] = true;
            var cur = d, guard = 0;
            while (cur && cur.parent && cur.parent !== '—' && guard++ < 8) {
              var parentObj = activeDepts.find(function (x) { return x.name === cur.parent; });
              if (!parentObj) break;
              visibleIds[parentObj.id] = true;
              cur = parentObj;
            }
          }
        });
      }

      function renderBranch(parentKey, visited) {
        var children = (byParent[parentKey] || []).filter(function (d) {
          return (!visibleIds || !!visibleIds[d.id]) && !visited[d.name];
        });
        if (!children.length) return '';
        return children.map(function (d) {
          var subKids = (byParent[d.name] || []).filter(function (x) { return !visibleIds || !!visibleIds[x.id]; });
          var hasKids = subKids.length > 0;
          var isOpen = ql ? true : !collapsed[d.id];
          var on = draft.indexOf(d.id) >= 0;
          var metaParts = [];
          if (hasKids) metaParts.push(subKids.length + ' 个子部门');
          if (d.persons != null) metaParts.push(d.persons + ' 人');
          var nextVisited = Object.assign({}, visited);
          nextVisited[d.name] = true;
          return '<div class="op-dtree-node">' +
            '<div class="op-dtree-row' + (on ? ' is-sel' : '') + '" data-row-id="' + esc(d.id) + '">' +
              '<button type="button" class="op-dtree-toggle' + (hasKids ? (isOpen ? ' open' : '') : ' leaf') + '" data-toggle="' + esc(d.id) + '" aria-label="' + (isOpen ? '收起' : '展开') + esc(d.name) + '">' + CHEV_ICON + '</button>' +
              '<input type="' + (multi ? 'checkbox' : 'radio') + '" name="op-dept-pick" value="' + esc(d.id) + '" ' + (on ? 'checked' : '') + '>' +
              '<span class="op-dtree-ic">' + DEPT_ICON + '</span>' +
              '<span class="op-dtree-name">' + highlight(d.name, q) + '</span>' +
              (metaParts.length ? '<span class="op-dtree-meta">' + esc(metaParts.join(' · ')) + '</span>' : '') +
            '</div>' +
            (hasKids && isOpen ? '<div class="op-dtree-children">' + renderBranch(d.name, nextVisited) + '</div>' : '') +
          '</div>';
        }).join('');
      }

      var rootExtra = opts.allowRoot && !ql
        ? '<div class="op-dtree-row' + (draft.indexOf('__root__') >= 0 ? ' is-sel' : '') + '" data-row-id="__root__">' +
            '<span class="op-dtree-toggle leaf">' + CHEV_ICON + '</span>' +
            '<input type="' + (multi ? 'checkbox' : 'radio') + '" name="op-dept-pick" value="__root__" ' + (draft.indexOf('__root__') >= 0 ? 'checked' : '') + '>' +
            '<span class="op-dtree-ic">' + DEPT_ICON + '</span>' +
            '<span class="op-dtree-name">顶级部门</span>' +
          '</div>'
        : '';

      var treeMarkup = renderBranch('__ROOT__', {});
      body.innerHTML = '<div class="op-list">' +
        '<div class="op-dtree-root">' + DEPT_ICON + '<b>东鹏控股</b><span>组织架构树（共 ' + activeDepts.length + ' 个启用部门）</span></div>' +
        rootExtra +
        (treeMarkup || '<div class="op-empty">没有匹配的部门</div>') +
      '</div>';

      /* 展开/收起按钮：只折叠子树，不触发勾选 */
      body.querySelectorAll('[data-toggle]').forEach(function (btn) {
        btn.onclick = function (e) {
          e.stopPropagation();
          var id = btn.getAttribute('data-toggle');
          collapsed[id] = !collapsed[id];
          drawDeptList();
        };
      });

      /* 点击整行亦可切换勾选 */
      body.querySelectorAll('.op-dtree-row').forEach(function (row) {
        row.onclick = function (e) {
          if (e.target.closest('[data-toggle]') || e.target.tagName === 'INPUT') return;
          var cb = row.querySelector('input');
          if (!cb) return;
          cb.checked = multi ? !cb.checked : true;
          cb.dispatchEvent(new Event('change'));
        };
      });

      bindDeptCheckboxes(activeDepts);
    }

    function bindDeptCheckboxes(activeDepts) {
      /* 多选态：如仅选中部分子部门，给未选中的父部门标记半选态提示 */
      if (multi) {
        body.querySelectorAll('input[type=checkbox]').forEach(function (cb) {
          if (cb.value === '__root__' || cb.checked) return;
          var desc = deptDescendantIds(cb.value, activeDepts);
          if (desc.length && desc.some(function (id) { return draft.indexOf(id) >= 0; })) {
            cb.indeterminate = true;
          }
        });
      }
      body.querySelectorAll('input').forEach(function (cb) {
        cb.onchange = function () {
          var id = cb.value;
          if (!multi) {
            draft = cb.checked ? [id] : [];
            commit();
            return;
          }
          var idx = draft.indexOf(id);
          if (cb.checked) {
            if (idx < 0) draft.push(id);
            if (includeChildren && id !== '__root__') {
              deptDescendantIds(id, activeDepts).forEach(function (cid) {
                if (draft.indexOf(cid) < 0) draft.push(cid);
              });
            }
          } else {
            if (idx >= 0) draft.splice(idx, 1);
            if (includeChildren && id !== '__root__') {
              deptDescendantIds(id, activeDepts).forEach(function (cid) {
                var ci = draft.indexOf(cid);
                if (ci >= 0) draft.splice(ci, 1);
              });
            }
          }
          drawDeptList();
          drawFoot();
        };
      });
    }

    function drawFoot() {
      var n = draft.length;
      var confirmLabel = opts.confirmText
        ? (n > 0 ? opts.confirmText + '（' + n + '）' : opts.confirmText)
        : '确定';
      var disAttr = (opts.requireSelection && n === 0) ? ' disabled' : '';
      foot.innerHTML =
        (kind === 'department' && multi
          ? '<label class="op-include"><input type="checkbox" ' + (includeChildren ? 'checked' : '') + '>包含子部门</label>'
          : '') +
        '<span class="op-selected">已选 <b>' + n + '</b> ' + (kind === 'person' ? '人' : '个部门') + '</span>' +
        '<span class="op-spacer"></span>' +
        '<button type="button" class="op-cancel">取消</button>' +
        '<button type="button" class="op-confirm"' + disAttr + '>' + esc(confirmLabel) + '</button>';
      var inc = foot.querySelector('.op-include input');
      if (inc) inc.onchange = function () { includeChildren = this.checked; };
      foot.querySelector('.op-cancel').onclick = close;
      foot.querySelector('.op-confirm').onclick = commit;
    }

    function draw() {
      title.textContent = opts.title || (kind === 'person' ? '选择人员' : '选择部门');
      drawTabs();
      if (kind === 'person') drawPersonList();
      else drawDeptList();
      drawFoot();
    }

    function commit() {
      if (opts.requireSelection && !draft.length) return;
      selected = multi ? draft.slice() : (draft[0] || '');
      if (kind === 'person' && selected.length) {
        try {
          var recent = JSON.parse(localStorage.getItem('sfa.org.recent.person') || '[]');
          var ids = multi ? selected : [selected];
          localStorage.setItem('sfa.org.recent.person', JSON.stringify(ids.concat(recent).filter(function (id, i, a) { return a.indexOf(id) === i; }).slice(0, 12)));
        } catch (e) {}
      }
      if (kind === 'department' && selected.length) {
        try {
          var recentDept = JSON.parse(localStorage.getItem('sfa.org.recent.department') || '[]');
          var deptIds = multi ? selected : [selected];
          localStorage.setItem('sfa.org.recent.department', JSON.stringify(deptIds.concat(recentDept).filter(function (id, i, a) { return a.indexOf(id) === i; }).slice(0, 12)));
        } catch (e) {}
      }
      paintTrigger();
      close();
      if (typeof opts.onChange === 'function') opts.onChange(multi ? selected.slice() : selected);
    }

    function close() {
      pop.hidden = true;
      var ix = dialog.querySelector('.op-index');
      if (ix) ix.remove();
      if (opts._ephemeral) pop.remove();
    }

    function openDialog() {
      draft = current();
      tab = kind === 'person' ? '同事' : '部门';
      deptFocus = '';
      collapsed = {};
      search.value = '';
      pop.hidden = false;
      draw();
      search.focus();
    }

    trigger.onclick = openDialog;
    pop.querySelector('.op-close').onclick = close;
    pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    dialog.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    search.addEventListener('input', draw);

    paintTrigger();
    var api = {
      open: openDialog,
      close: close,
      get: function () { return multi ? selected.slice() : selected; },
      set: function (v, quiet) {
        var rOpts = { includeInactive: true, regionOnly: !!opts.regionOnly };
        if (multi) {
          var arr = Array.isArray(v) ? v : (v ? [v] : []);
          selected = arr.filter(Boolean).map(function (x) { return resolve(x, kind, rOpts); }).filter(Boolean);
        } else {
          selected = v ? resolve(v, kind, rOpts) : '';
        }
        paintTrigger();
        if (!quiet && typeof opts.onChange === 'function') opts.onChange(multi ? selected.slice() : selected);
      },
      clear: function () { selected = multi ? [] : ''; paintTrigger(); },
      destroy: function () { pop.remove(); if (host.__orgPicker === api) delete host.__orgPicker; }
    };
    host.__orgPicker = api;
    return api;
  }

  function open(opts) {
    opts = opts || {};
    var host = document.createElement('div');
    var merged = {};
    Object.keys(opts).forEach(function (k) { merged[k] = opts[k]; });
    merged._ephemeral = true;
    if (typeof opts.onConfirm === 'function') merged.onChange = opts.onConfirm;
    var api = mount(host, merged);
    if (api && api.open) api.open();
    return api;
  }

  g.OrgPicker = {
    mount: mount,
    open: open,
    departments: function (opts) { return deptRows(opts || {}); },
    persons: function (opts) { return persons(opts || {}); },
    resolve: resolve,
    regions: function () { return deptRows({ regionOnly: true }).map(function (d) { return d.name; }); },
    regionOptions: function (values) {
      var regions = deptRows({ regionOnly: true }).map(function (d) { return d.name; });
      var src = values || regions;
      return src.map(function (v) {
        var lbl = regions.find(function (r) { return r === v || r.replace(/大区$/, '') === v; }) || v;
        return [v, lbl];
      });
    }
  };
})(window);
