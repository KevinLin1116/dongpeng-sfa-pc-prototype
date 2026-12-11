/* ─────────────────────────────────────────────────────────
   东鹏 SFA · 统一弹窗列表选择组件（ListPicker）
   API:
     ListPicker.open({
       title: '选择产品上样规则',
       subtitle: '仅展示生效中的规则 · 单选',
       mode: 'single' | 'multi',          // 默认 single
       rows: () => [...],                 // 或数组
       rowKey: r => r.id,                 // 默认 r.id
       rowLabel: r => r.name,             // 回显名称
       searchPlaceholder: '搜索规则名称、编号或上样要求',
       searchKeys: ['name', 'id', 'requirement'], // 或 searchMatch(row, kw)
       columns: [{ k, t, w, align, cell(r), text(r) }],
       value: 'SY-261018-0001' | ['SY-261018-0001'],      // 初始选中
       pageSize: 10,                      // 默认 10，支持 10 / 20 / 50
       pageSizes: [10, 20, 50],
       emptyText: '暂无可选数据',
       emptyFilterText: '没有符合条件的记录',
       confirmText: '确定',
       requireSelection: true,
       onConfirm: (selectedRowOrRows) => {}
     })
   ───────────────────────────────────────────────────────── */
(function (global) {
  'use strict';
  if (global.ListPicker) return;

  var SEARCH_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  var CLOSE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  var PREV_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
  var NEXT_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buildPageList(page, totalPages) {
    if (totalPages <= 7) {
      var arr = [];
      for (var i = 1; i <= totalPages; i++) arr.push(i);
      return arr;
    }
    var pages = [1];
    var start = Math.max(2, page - 1);
    var end = Math.min(totalPages - 1, page + 1);
    if (page <= 3) { start = 2; end = 4; }
    if (page >= totalPages - 2) { start = totalPages - 3; end = totalPages - 1; }
    if (start > 2) pages.push('...');
    for (var j = start; j <= end; j++) pages.push(j);
    if (end < totalPages - 1) pages.push('...');
    pages.push(totalPages);
    return pages;
  }

  function open(opt) {
    opt = opt || {};
    var mode = opt.mode === 'multi' ? 'multi' : 'single';
    var getKey = opt.rowKey || function (r) { return r.id; };
    var getLabel = opt.rowLabel || function (r) { return r.name || String(getKey(r)); };
    var pageSizes = Array.isArray(opt.pageSizes) && opt.pageSizes.length ? opt.pageSizes : [10, 20, 50];
    var pageSize = Number(opt.pageSize) || pageSizes[0] || 10;
    var page = 1;
    var appliedKw = '';
    var requireSel = opt.requireSelection !== false;

    var selected = new Set();
    if (mode === 'multi' && Array.isArray(opt.value)) {
      opt.value.forEach(function (v) { if (v != null && v !== '') selected.add(String(v)); });
    } else if (opt.value != null && opt.value !== '') {
      selected.add(String(opt.value));
    }

    function allRows() {
      var list = typeof opt.rows === 'function' ? opt.rows() : opt.rows;
      return Array.isArray(list) ? list : [];
    }

    function matchRow(r, kw) {
      if (!kw) return true;
      if (typeof opt.searchMatch === 'function') return !!opt.searchMatch(r, kw);
      var keys = Array.isArray(opt.searchKeys) && opt.searchKeys.length
        ? opt.searchKeys
        : (opt.columns || []).map(function (c) { return c.k; });
      var hay = keys.map(function (k) { return r[k] == null ? '' : String(r[k]); }).join(' ').toLowerCase();
      return hay.indexOf(kw.toLowerCase()) >= 0;
    }

    var mask = document.createElement('div');
    mask.className = 'lp-mask';
    mask.innerHTML =
      '<div class="lp-dlg" role="dialog" aria-modal="true" aria-label="' + esc(opt.title || '选择数据') + '">' +
        '<header class="lp-hd">' +
          '<h2 class="lp-title">' + esc(opt.title || '选择数据') + '</h2>' +
          (opt.subtitle ? '<span class="lp-sub">' + esc(opt.subtitle) + '</span>' : '') +
          '<button type="button" class="lp-x" data-lp-close aria-label="关闭">' + CLOSE_SVG + '</button>' +
        '</header>' +
        '<div class="lp-bar">' +
          '<div class="lp-search">' +
            SEARCH_SVG +
            '<input type="text" data-lp-input placeholder="' + esc(opt.searchPlaceholder || '请输入关键词搜索') + '" autocomplete="off">' +
          '</div>' +
          '<button type="button" class="lp-btn lp-btn-pri" data-lp-query>查询</button>' +
          '<button type="button" class="lp-btn lp-btn-def" data-lp-reset>重置</button>' +
        '</div>' +
        '<div class="lp-tbl-wrap">' +
          '<table class="lp-tbl">' +
            '<thead><tr data-lp-thead></tr></thead>' +
            '<tbody data-lp-tbody></tbody>' +
          '</table>' +
          '<div class="lp-empty" data-lp-empty hidden></div>' +
        '</div>' +
        '<div class="lp-pager" data-lp-pager>' +
          '<div class="lp-pager-l" data-lp-total></div>' +
          '<div class="lp-pager-r">' +
            '<select class="lp-size" data-lp-size data-sp-compact aria-label="每页条数">' +
              pageSizes.map(function (n) {
                return '<option value="' + n + '"' + (n === pageSize ? ' selected' : '') + '>' + n + ' 条/页</option>';
              }).join('') +
            '</select>' +
            '<div class="lp-pages" data-lp-pages></div>' +
          '</div>' +
        '</div>' +
        '<footer class="lp-ft">' +
          '<div class="lp-sel-info" data-lp-selinfo></div>' +
          '<div class="lp-ft-acts">' +
            '<button type="button" class="lp-btn lp-btn-def" data-lp-close>取消</button>' +
            '<button type="button" class="lp-btn lp-btn-pri" data-lp-ok>' + esc(opt.confirmText || '确定') + '</button>' +
          '</div>' +
        '</footer>' +
      '</div>';

    document.body.appendChild(mask);

    var inputEl = mask.querySelector('[data-lp-input]');
    var theadTr = mask.querySelector('[data-lp-thead]');
    var tbodyEl = mask.querySelector('[data-lp-tbody]');
    var emptyEl = mask.querySelector('[data-lp-empty]');
    var pagerEl = mask.querySelector('[data-lp-pager]');
    var totalEl = mask.querySelector('[data-lp-total]');
    var sizeEl = mask.querySelector('[data-lp-size]');
    var pagesEl = mask.querySelector('[data-lp-pages]');
    var selInfoEl = mask.querySelector('[data-lp-selinfo]');
    var okBtn = mask.querySelector('[data-lp-ok]');

    var cols = opt.columns || [];
    theadTr.innerHTML =
      '<th class="lp-tc" style="width:48px">' +
        (mode === 'multi' ? '<input type="checkbox" class="lp-chk" data-lp-all aria-label="全选本页">' : '选择') +
      '</th>' +
      cols.map(function (c) {
        var cls = c.align === 'right' ? ' class="lp-tr"' : (c.align === 'center' ? ' class="lp-tc"' : '');
        var style = c.w ? ' style="width:' + esc(c.w) + '"' : '';
        return '<th' + cls + style + '>' + esc(c.t) + '</th>';
      }).join('');

    function close() {
      document.removeEventListener('keydown', onKey);
      if (mask.parentNode) mask.parentNode.removeChild(mask);
      if (typeof opt.onClose === 'function') opt.onClose();
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('keydown', onKey);

    function confirm() {
      var src = allRows();
      var chosen = src.filter(function (r) { return selected.has(String(getKey(r))); });
      if (requireSel && !chosen.length) return;
      close();
      if (typeof opt.onConfirm === 'function') {
        opt.onConfirm(mode === 'multi' ? chosen : (chosen[0] || null));
      }
    }

    function render() {
      var src = allRows();
      var filtered = appliedKw ? src.filter(function (r) { return matchRow(r, appliedKw); }) : src;
      var total = filtered.length;
      var totalPages = Math.max(1, Math.ceil(total / pageSize));
      if (page > totalPages) page = totalPages;
      var startIdx = (page - 1) * pageSize;
      var pageRows = filtered.slice(startIdx, startIdx + pageSize);

      if (!total) {
        tbodyEl.innerHTML = '';
        emptyEl.hidden = false;
        emptyEl.innerHTML = appliedKw
          ? '<span>' + esc(opt.emptyFilterText || '没有符合条件的记录') + '</span><button type="button" class="lp-btn lp-btn-link" data-lp-clear-filter>清空筛选条件</button>'
          : '<span>' + esc(opt.emptyText || '暂无可选数据') + '</span>';
        var clearFlt = emptyEl.querySelector('[data-lp-clear-filter]');
        if (clearFlt) clearFlt.onclick = doReset;
        pagerEl.hidden = true;
      } else {
        emptyEl.hidden = true;
        pagerEl.hidden = false;
        tbodyEl.innerHTML = pageRows.map(function (r) {
          var key = String(getKey(r));
          var isSel = selected.has(key);
          var selCell = mode === 'multi'
            ? '<td class="lp-tc"><input type="checkbox" class="lp-chk" data-lp-rowchk ' + (isSel ? 'checked' : '') + ' aria-label="选择"></td>'
            : '<td class="lp-tc"><span class="lp-radio" aria-hidden="true"></span></td>';
          var dataCells = cols.map(function (c) {
            var cls = c.align === 'right' ? ' class="lp-tr"' : (c.align === 'center' ? ' class="lp-tc"' : '');
            var html = typeof c.cell === 'function' ? c.cell(r) : esc(r[c.k] == null || r[c.k] === '' ? '—' : r[c.k]);
            var tip = typeof c.text === 'function' ? c.text(r) : (r[c.k] == null ? '' : String(r[c.k]));
            return '<td' + cls + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + html + '</td>';
          }).join('');
          return '<tr class="' + (isSel ? 'is-sel' : '') + '" data-lp-key="' + esc(key) + '">' + selCell + dataCells + '</tr>';
        }).join('');

        /* 表格行点击（单选 / 多选） */
        tbodyEl.querySelectorAll('tr[data-lp-key]').forEach(function (tr) {
          var key = tr.getAttribute('data-lp-key');
          tr.onclick = function () {
            if (mode === 'single') {
              selected.clear();
              selected.add(key);
            } else {
              if (selected.has(key)) selected.delete(key);
              else selected.add(key);
            }
            render();
          };
          if (mode === 'single') {
            tr.ondblclick = function () {
              selected.clear();
              selected.add(key);
              confirm();
            };
          }
        });

        /* 全选本页（多选模式支持半选态） */
        if (mode === 'multi') {
          var allChk = theadTr.querySelector('[data-lp-all]');
          if (allChk) {
            var pageKeys = pageRows.map(function (r) { return String(getKey(r)); });
            var hitCount = pageKeys.filter(function (k) { return selected.has(k); }).length;
            allChk.checked = pageKeys.length > 0 && hitCount === pageKeys.length;
            allChk.indeterminate = hitCount > 0 && hitCount < pageKeys.length;
            allChk.onchange = function () {
              pageKeys.forEach(function (k) {
                if (allChk.checked) selected.add(k);
                else selected.delete(k);
              });
              render();
            };
          }
        }

        /* 分页渲染（遵循 v2.0 §2.8） */
        totalEl.innerHTML = appliedKw
          ? '筛选出 <b>' + total + '</b> 条（共 ' + src.length + ' 条）'
          : '共 <b>' + total + '</b> 条';
        var pgList = buildPageList(page, totalPages);
        var pgHtml = '<button type="button" class="lp-pg" data-lp-pg="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + ' aria-label="上一页">' + PREV_SVG + '</button>';
        pgList.forEach(function (p) {
          if (p === '...') pgHtml += '<span class="lp-dots">…</span>';
          else pgHtml += '<button type="button" class="lp-pg' + (p === page ? ' on' : '') + '" data-lp-pg="' + p + '">' + p + '</button>';
        });
        pgHtml += '<button type="button" class="lp-pg" data-lp-pg="' + (page + 1) + '"' + (page >= totalPages ? ' disabled' : '') + ' aria-label="下一页">' + NEXT_SVG + '</button>';
        pagesEl.innerHTML = pgHtml;
        pagesEl.querySelectorAll('[data-lp-pg]').forEach(function (btn) {
          btn.onclick = function () {
            var target = Number(btn.getAttribute('data-lp-pg'));
            if (target >= 1 && target <= totalPages && target !== page) {
              page = target;
              render();
              mask.querySelector('.lp-tbl-wrap').scrollTop = 0;
            }
          };
        });
      }

      /* 底部已选回显 */
      var chosenRows = src.filter(function (r) { return selected.has(String(getKey(r))); });
      if (mode === 'single') {
        selInfoEl.innerHTML = chosenRows.length
          ? '已选：<b>' + esc(getLabel(chosenRows[0])) + '</b>'
          : '请在列表中选择一条记录';
      } else {
        selInfoEl.innerHTML = chosenRows.length
          ? '已选 <span class="lp-sel-cnt">' + chosenRows.length + '</span> 项 <button type="button" class="lp-btn lp-btn-link" data-lp-clear-sel>清空已选</button>'
          : '已选 <span class="lp-sel-cnt">0</span> 项';
        var clrSel = selInfoEl.querySelector('[data-lp-clear-sel]');
        if (clrSel) clrSel.onclick = function () { selected.clear(); render(); };
      }
      okBtn.disabled = requireSel && chosenRows.length === 0;
    }

    function doQuery() {
      appliedKw = inputEl.value.trim();
      page = 1;
      render();
    }
    function doReset() {
      inputEl.value = '';
      appliedKw = '';
      page = 1;
      render();
    }

    mask.querySelector('[data-lp-query]').onclick = doQuery;
    mask.querySelector('[data-lp-reset]').onclick = doReset;
    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); doQuery(); }
    });
    sizeEl.onchange = function () {
      pageSize = Number(sizeEl.value) || 10;
      page = 1;
      render();
    };
    okBtn.onclick = confirm;
    mask.querySelectorAll('[data-lp-close]').forEach(function (btn) { btn.onclick = close; });
    mask.addEventListener('click', function (e) { if (e.target === mask) close(); });

    render();
    setTimeout(function () { inputEl.focus(); }, 20);
    return { close: close, refresh: render };
  }

  global.ListPicker = { open: open };
})(window);
