/* Shared custom single-select control. Keeps the native select as form state. */
(function () {
  'use strict';
  if (window.__dpSelectPickerLoaded) return;
  window.__dpSelectPickerLoaded = true;
  var css = `
  .sp-select{position:relative;display:block;width:100%;min-width:0}
  .sp-select.sp-compact{display:inline-block;width:auto;min-width:64px;flex:none;vertical-align:middle}
  .sp-native{position:absolute!important;width:1px!important;height:1px!important;left:0!important;bottom:0!important;opacity:0!important;pointer-events:none!important;clip-path:inset(50%)!important}
  .sp-trigger{box-sizing:border-box;display:flex;align-items:center;width:100%;min-width:0;height:36px;padding:0 10px;border:1px solid #E5E6EB;border-radius:4px;background:#fff;color:#303133;text-align:left;font:inherit;font-size:13px;cursor:pointer;transition:border-color .15s}
  .sp-select.sp-compact .sp-trigger{height:30px;padding:0 8px 0 10px;gap:6px;font-size:13px;border-radius:4px;font-variant-numeric:tabular-nums}
  .sp-trigger:hover{border-color:#C0C4CC}.sp-trigger[aria-expanded=true],.sp-trigger:focus-visible{outline:0;border-color:#E21413}
  .sp-trigger .sp-value{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
  .sp-trigger .sp-value.placeholder{color:#909399}
  .sp-trigger .sp-caret{display:flex;align-items:center;justify-content:center;width:16px;height:16px;margin-left:auto;flex:none;color:#AEB5C0;transition:transform .14s}
  .sp-trigger[aria-expanded=true] .sp-caret{transform:rotate(180deg)}
  .sp-pop{position:fixed;z-index:3400;max-height:min(280px,calc(100vh - 16px));overflow:auto;padding:6px 0;border:1px solid #EBEEF5;border-radius:8px;background:#fff;box-shadow:0 8px 22px rgba(48,49,51,.14),0 2px 5px rgba(48,49,51,.05);color:#303133;font:13px/1.4 "HarmonyOS Sans SC","Microsoft YaHei","PingFang SC",sans-serif}
  .sp-pop.sp-pop-compact{padding:4px;min-width:76px}
  .sp-pop[hidden]{display:none!important}
  .sp-placeholder{display:flex;align-items:center;min-height:30px;padding:0 10px;color:#E21413;white-space:nowrap}
  button.sp-placeholder{width:100%;border:0;background:transparent;text-align:left;font:inherit;cursor:pointer}
  .sp-placeholder:hover{background:#FAFAFA}
  .sp-option{display:flex;align-items:center;width:100%;min-height:30px;padding:0 10px;border:0;background:#fff;color:#303133;text-align:left;font:inherit;cursor:pointer;white-space:nowrap}
  .sp-pop.sp-pop-compact .sp-option{min-height:30px;padding:0 10px;border-radius:4px;justify-content:space-between;gap:8px;font-variant-numeric:tabular-nums}
  .sp-option:hover{background:#F7F8FA}.sp-option.selected{color:#E21413}.sp-pop.sp-pop-compact .sp-option.selected{background:#FFF5F5;color:#E21413;font-weight:500}.sp-option:disabled{color:#C0C4CC;cursor:not-allowed}
  .sp-option .sp-ck{display:inline-flex;align-items:center;color:#E21413;flex:none}
  .sp-trigger.sp-multi-trigger{height:auto;min-height:36px;padding:4px 8px;gap:6px;align-items:center}
  .sp-trigger.sp-multi-trigger.disabled{background:#F5F7FA;color:#909399;cursor:not-allowed}
  .sp-tags{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:5px}
  .sp-tag{display:inline-flex;align-items:center;gap:4px;max-width:100%;height:24px;padding:0 5px 0 8px;border-radius:4px;background:#F2F3F5;border:1px solid #E5E6EB;color:#303133;font-size:12.5px;line-height:1}
  .sp-tag span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .sp-tag-x{display:inline-grid;place-items:center;width:15px;height:15px;padding:0;border:0;border-radius:3px;background:transparent;color:#909399;font-size:13px;line-height:1;cursor:pointer;flex:none}
  .sp-tag-x:hover{background:#E5E6EB;color:#303133}
  .sp-clear{display:inline-grid;place-items:center;width:16px;height:16px;padding:0;border:0;border-radius:50%;background:#E5E6EB;color:#606266;font-size:12px;line-height:1;cursor:pointer;flex:none}
  .sp-clear:hover{background:#DCDFE6;color:#303133}
  .sp-clear[hidden]{display:none}
  .sp-pop.sp-pop-multi{padding:0;overflow:hidden;display:flex;flex-direction:column}
  .sp-msearch{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid #EBEEF5}
  .sp-msearch svg{width:14px;height:14px;color:#909399;flex:none}
  .sp-msearch input{flex:1;min-width:0;height:24px;padding:0;border:0;outline:0;background:transparent;font:inherit;font-size:13px;color:#303133}
  .sp-msearch input::placeholder{color:#C0C4CC}
  .sp-mlist{max-height:236px;overflow-y:auto;padding:4px}
  .sp-mopt{display:flex;align-items:center;gap:8px;width:100%;min-height:34px;padding:0 10px;border:0;border-radius:4px;background:transparent;color:#303133;text-align:left;font:inherit;font-size:13px;cursor:pointer}
  .sp-mopt:hover{background:#F7F8FA}
  .sp-mopt.selected{background:#FFF5F5;color:#E21413;font-weight:500}
  .sp-mopt:disabled{color:#C0C4CC;cursor:not-allowed}
  .sp-mchk{display:inline-grid;place-items:center;width:15px;height:15px;flex:none;border:1.5px solid #C0C4CC;border-radius:3px;background:#fff;color:#fff;transition:all .14s}
  .sp-mchk svg{width:10px;height:10px;opacity:0;transition:opacity .12s}
  .sp-mopt.selected .sp-mchk{border-color:#E21413;background:#E21413}
  .sp-mopt.selected .sp-mchk svg{opacity:1}
  .sp-mlbl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .sp-mempty{padding:16px 10px;text-align:center;font-size:12.5px;color:#909399}
  .sp-mfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-top:1px solid #EBEEF5;background:#FAFAFA;font-size:12px;color:#909399}
  .sp-mfoot b{color:#303133;font-weight:500}
  .sp-mfoot-acts{display:inline-flex;align-items:center;gap:10px}
  .sp-mfoot-btn{padding:0;border:0;background:transparent;font:inherit;font-size:12px;color:#606266;cursor:pointer;text-decoration:none}
  .sp-mfoot-btn:hover{color:#E21413;text-decoration:none}
  `;
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
  var active = null, sequence = 0;
  function sync(state) {
    var select = state.select, trigger = state.trigger, option = select.options[select.selectedIndex];
    var value = trigger.querySelector('.sp-value');
    value.textContent = option ? option.textContent.trim() : (select.dataset.placeholder || '请选择');
    value.classList.toggle('placeholder', !option || option.value === '');
    trigger.setAttribute('aria-label', (select.getAttribute('aria-label') || value.textContent || '请选择') + '，下拉选择');
    trigger.disabled = select.disabled;
    state.renderOptions();
  }
  function enhanceMulti(select) {
    select.dataset.spEnhanced = 'true';
    var wrapper = document.createElement('div'); wrapper.className = 'sp-select sp-multi';
    select.parentNode.insertBefore(wrapper, select); wrapper.appendChild(select);
    select.classList.add('sp-native'); select.setAttribute('aria-hidden', 'true'); select.tabIndex = -1;
    var trigger = document.createElement('div');
    trigger.className = 'sp-trigger sp-multi-trigger';
    trigger.tabIndex = 0;
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = '<span class="sp-tags"></span><button type="button" class="sp-clear" aria-label="清空已选" title="清空已选" hidden>×</button><span class="sp-caret" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span>';
    wrapper.appendChild(trigger);

    var pop = document.createElement('div');
    pop.className = 'sp-pop sp-pop-multi';
    pop.hidden = true;
    pop.setAttribute('role', 'listbox');
    pop.setAttribute('aria-multiselectable', 'true');
    pop.id = 'sp-list-' + (++sequence);
    trigger.setAttribute('aria-controls', pop.id);
    document.body.appendChild(pop);

    var searchBox = null, searchInput = null;
    if (select.options.length >= 6) {
      searchBox = document.createElement('div');
      searchBox.className = 'sp-msearch';
      searchBox.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg><input type="text" placeholder="搜索选项">';
      searchInput = searchBox.querySelector('input');
      pop.appendChild(searchBox);
    }

    var listBox = document.createElement('div');
    listBox.className = 'sp-mlist';
    pop.appendChild(listBox);

    var foot = document.createElement('div');
    foot.className = 'sp-mfoot';
    foot.innerHTML = '<span class="sp-mcount">已选 <b>0</b> 项</span><span class="sp-mfoot-acts"><button type="button" class="sp-mfoot-btn" data-mact="all">全选</button><button type="button" class="sp-mfoot-btn" data-mact="clear">清空</button></span>';
    pop.appendChild(foot);

    var CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
    var tagsBox = trigger.querySelector('.sp-tags');
    var clearBtn = trigger.querySelector('.sp-clear');
    var countEl = foot.querySelector('.sp-mcount b');
    var toggleAllBtn = foot.querySelector('[data-mact="all"]');
    var phText = select.dataset.placeholder || '请选择';

    var state = { select: select, wrapper: wrapper, trigger: trigger, pop: pop };
    state.close = function () { pop.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (active === state) active = null; };
    function place() {
      var rect = trigger.getBoundingClientRect();
      var w = Math.max(rect.width, 220);
      pop.style.minWidth = '';
      pop.style.width = w + 'px';
      var h = pop.offsetHeight || 160;
      var left = Math.max(8, Math.min(rect.left, window.innerWidth - w - 8));
      var top = rect.bottom + 4;
      if (top + h > window.innerHeight - 8 && rect.top > h + 6) top = rect.top - h - 6;
      pop.style.left = left + 'px';
      pop.style.top = Math.max(8, top) + 'px';
    }
    state.place = place;

    function fireChange() {
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function renderList() {
      var kw = searchInput ? searchInput.value.trim().toLowerCase() : '';
      while (listBox.firstChild) listBox.removeChild(listBox.firstChild);
      var shown = 0, enabledTotal = 0, enabledSelected = 0;
      Array.prototype.forEach.call(select.options, function (opt, index) {
        if (!opt.disabled) {
          enabledTotal++;
          if (opt.selected) enabledSelected++;
        }
        var label = opt.textContent.trim();
        if (kw && label.toLowerCase().indexOf(kw) < 0) return;
        shown++;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sp-mopt' + (opt.selected ? ' selected' : '');
        btn.dataset.index = String(index);
        btn.disabled = opt.disabled;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(opt.selected));
        var chk = document.createElement('span');
        chk.className = 'sp-mchk';
        chk.setAttribute('aria-hidden', 'true');
        chk.innerHTML = CHECK_SVG;
        var lbl = document.createElement('span');
        lbl.className = 'sp-mlbl';
        lbl.textContent = label;
        btn.appendChild(chk);
        btn.appendChild(lbl);
        listBox.appendChild(btn);
      });
      if (!shown) {
        var empty = document.createElement('div');
        empty.className = 'sp-mempty';
        empty.textContent = select.options.length ? '无匹配选项' : '暂无可选项';
        listBox.appendChild(empty);
      }
      if (toggleAllBtn) toggleAllBtn.textContent = (enabledTotal > 0 && enabledSelected === enabledTotal) ? '取消全选' : '全选';
    }

    function syncMulti() {
      if (searchBox) searchBox.hidden = select.options.length < 6;
      var selectedOpts = Array.prototype.filter.call(select.options, function (o) { return o.selected; });
      while (tagsBox.firstChild) tagsBox.removeChild(tagsBox.firstChild);
      if (!selectedOpts.length) {
        var ph = document.createElement('span');
        ph.className = 'sp-value placeholder';
        ph.textContent = phText;
        tagsBox.appendChild(ph);
      } else {
        selectedOpts.forEach(function (opt) {
          var label = opt.textContent.trim();
          var tag = document.createElement('span');
          tag.className = 'sp-tag';
          var txt = document.createElement('span');
          txt.textContent = label;
          tag.appendChild(txt);
          if (!select.disabled) {
            var rm = document.createElement('button');
            rm.type = 'button';
            rm.className = 'sp-tag-x';
            rm.dataset.optIdx = String(opt.index);
            rm.setAttribute('aria-label', '移除 ' + label);
            rm.textContent = '×';
            tag.appendChild(rm);
          }
          tagsBox.appendChild(tag);
        });
      }
      clearBtn.hidden = select.disabled || selectedOpts.length === 0;
      trigger.classList.toggle('disabled', select.disabled);
      trigger.setAttribute('aria-disabled', String(select.disabled));
      trigger.setAttribute('aria-label', (select.getAttribute('aria-label') || phText) + (selectedOpts.length ? '，已选 ' + selectedOpts.length + ' 项' : '，多选下拉'));
      if (countEl) countEl.textContent = String(selectedOpts.length);
      renderList();
      if (!pop.hidden) place();
    }

    function open() {
      if (select.disabled) return;
      if (active && active !== state) active.close();
      if (searchInput) searchInput.value = '';
      syncMulti();
      pop.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      active = state;
      place();
      if (searchInput && !searchBox.hidden) searchInput.focus();
    }

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      var rm = e.target.closest('.sp-tag-x');
      if (rm) {
        var opt = select.options[Number(rm.dataset.optIdx)];
        if (opt) { opt.selected = false; fireChange(); syncMulti(); }
        return;
      }
      if (e.target.closest('.sp-clear')) {
        Array.prototype.forEach.call(select.options, function (o) { o.selected = false; });
        fireChange();
        syncMulti();
        return;
      }
      if (pop.hidden) open(); else state.close();
    });
    trigger.addEventListener('keydown', function (e) {
      if (e.target !== trigger) return;
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (pop.hidden) open(); }
      if (e.key === 'Escape') state.close();
    });
    if (searchInput) searchInput.addEventListener('input', renderList);
    listBox.addEventListener('click', function (e) {
      var item = e.target.closest('.sp-mopt');
      if (!item || item.disabled) return;
      var opt = select.options[Number(item.dataset.index)];
      if (!opt) return;
      opt.selected = !opt.selected;
      fireChange();
      syncMulti();
    });
    foot.addEventListener('click', function (e) {
      var actBtn = e.target.closest('[data-mact]');
      if (!actBtn) return;
      var act = actBtn.dataset.mact;
      if (act === 'clear') {
        Array.prototype.forEach.call(select.options, function (o) { o.selected = false; });
      } else if (act === 'all') {
        var enabled = Array.prototype.filter.call(select.options, function (o) { return !o.disabled; });
        var allOn = enabled.length > 0 && enabled.every(function (o) { return o.selected; });
        enabled.forEach(function (o) { o.selected = !allOn; });
      }
      fireChange();
      syncMulti();
    });
    select.addEventListener('change', syncMulti);
    select.addEventListener('input', syncMulti);
    state.observer = new MutationObserver(syncMulti);
    state.observer.observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'selected', 'label', 'value'] });
    state.sync = syncMulti;
    select.__selectPicker = state;
    syncMulti();
  }
  function enhance(select) {
    if (!select || select.dataset.spEnhanced || select.size > 1) return;
    /* 页面明确要求保持原生下拉的控件：不加壳 */
    if (select.hasAttribute('data-sp-skip')) return;
    if (select.multiple) return enhanceMulti(select);
    var isCompact = select.hasAttribute('data-sp-compact');
    select.dataset.spEnhanced = 'true';
    var wrapper = document.createElement('div'); wrapper.className = 'sp-select' + (isCompact ? ' sp-compact' : '');
    select.parentNode.insertBefore(wrapper, select); wrapper.appendChild(select);
    select.classList.add('sp-native'); select.setAttribute('aria-hidden', 'true'); select.tabIndex = -1;
    var trigger = document.createElement('button'); trigger.type = 'button'; trigger.className = 'sp-trigger';
    trigger.setAttribute('role', 'combobox'); trigger.setAttribute('aria-haspopup', 'listbox'); trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = '<span class="sp-value"></span><span class="sp-caret" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span>';
    wrapper.appendChild(trigger);
    var pop = document.createElement('div'); pop.className = 'sp-pop' + (isCompact ? ' sp-pop-compact' : ''); pop.hidden = true; pop.setAttribute('role', 'listbox');
    pop.id = 'sp-list-' + (++sequence); trigger.setAttribute('aria-controls', pop.id); document.body.appendChild(pop);
    var state = {select:select,wrapper:wrapper,trigger:trigger,pop:pop,compact:isCompact};
    function placeholderIndex() {
      for (var i = 0; i < select.options.length; i++) {
        var option = select.options[i];
        if (option.value === '' && /^(请选择|请选择.+|选择.+)$/.test(option.textContent.trim())) return i;
      }
      return -1;
    }
    var CHECK_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
    state.renderOptions = function () {
      var phIndex = placeholderIndex();
      while (pop.firstChild) pop.removeChild(pop.firstChild);
      /* 只有确实存在「请选择」这一项时才放一行占位（点了能清空）；
         没有空值项的下拉（分页条数、状态筛选等）不插这行，免得浮层顶部
         多出一条红色「请选择」，窄下拉里还会折成两行 */
      if (phIndex >= 0) {
        var placeholderButton = document.createElement('button');
        placeholderButton.type = 'button'; placeholderButton.className = 'sp-placeholder';
        placeholderButton.dataset.index = String(phIndex); placeholderButton.setAttribute('role', 'option');
        placeholderButton.setAttribute('aria-selected', String(select.selectedIndex === phIndex));
        placeholderButton.textContent = '请选择'; pop.appendChild(placeholderButton);
      }
      Array.prototype.forEach.call(select.options, function (option, index) {
        if (index === phIndex) return;
        var button = document.createElement('button');
        var isSel = select.selectedIndex === index;
        button.type = 'button'; button.className = 'sp-option' + (isSel ? ' selected' : '');
        button.dataset.index = String(index); button.setAttribute('role', 'option');
        button.setAttribute('aria-selected', String(isSel));
        button.disabled = option.disabled;
        if (isCompact) {
          var lb = document.createElement('span'); lb.textContent = option.textContent.trim(); button.appendChild(lb);
          if (isSel) {
            var ck = document.createElement('span'); ck.className = 'sp-ck'; ck.setAttribute('aria-hidden', 'true'); ck.innerHTML = CHECK_SVG; button.appendChild(ck);
          }
        } else {
          button.textContent = option.textContent.trim();
        }
        pop.appendChild(button);
      });
    };
    state.close = function () { pop.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (active === state) active = null; };
    function place() {
      var rect = trigger.getBoundingClientRect();
      if (isCompact) {
        pop.style.width = 'auto';
        pop.style.minWidth = Math.max(rect.width, 76) + 'px';
      } else {
        pop.style.minWidth = '';
        pop.style.width = rect.width + 'px';
      }
      var width = isCompact ? Math.max(rect.width, pop.offsetWidth || 76) : rect.width;
      var height = pop.offsetHeight || 100;
      var left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      var top = rect.bottom + 3;
      if (top + height > window.innerHeight - 8 && rect.top > height + 6) top = rect.top - height - 6;
      pop.style.left = left + 'px'; pop.style.top = Math.max(8, top) + 'px';
    }
    state.place = place;
    function open() {
      if (active && active !== state) active.close();
      sync(state); pop.hidden = false; trigger.setAttribute('aria-expanded', 'true'); active = state; place();
    }
    trigger.addEventListener('click', function (event) { event.stopPropagation(); if (pop.hidden) open(); else state.close(); });
    trigger.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (pop.hidden) open(); }
      if (event.key === 'Escape') state.close();
    });
    pop.addEventListener('click', function (event) {
      var option = event.target.closest('[data-index]'); if (!option || option.disabled) return;
      select.selectedIndex = Number(option.dataset.index);
      select.dispatchEvent(new Event('input', {bubbles:true}));
      select.dispatchEvent(new Event('change', {bubbles:true}));
      sync(state); state.close(); trigger.focus();
    });
    select.addEventListener('change', function () { sync(state); });
    select.addEventListener('input', function () { sync(state); });
    state.observer = new MutationObserver(function () { sync(state); });
    state.observer.observe(select, {childList:true,subtree:true,attributes:true,attributeFilter:['disabled','selected','label','value']});
    state.sync = function () { sync(state); };
    select.__selectPicker = state; sync(state);
  }
  function scan(root) {
    if (!root) return;
    if (root.matches && root.matches('select')) enhance(root);
    if (root.querySelectorAll) root.querySelectorAll('select').forEach(enhance);
  }
  function cleanupRemoved(node) {
    if (!node || node.nodeType !== 1) return;
    var list = [];
    if (node.matches && node.matches('select.sp-native')) list.push(node);
    if (node.querySelectorAll) node.querySelectorAll('select.sp-native').forEach(function (s) { list.push(s); });
    list.forEach(function (sel) {
      if (sel.isConnected || !sel.__selectPicker) return;
      var st = sel.__selectPicker;
      if (active === st) active = null;
      if (st.observer) st.observer.disconnect();
      if (st.pop && st.pop.parentNode) st.pop.parentNode.removeChild(st.pop);
    });
  }
  function start() {
    scan(document);
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.target && record.target.matches && record.target.matches('select.sp-native') && record.target.__selectPicker) record.target.__selectPicker.sync();
        record.removedNodes.forEach(cleanupRemoved);
        record.addedNodes.forEach(function (node) { if (node.nodeType === 1) scan(node); });
      });
    });
    observer.observe(document.documentElement, {childList:true,subtree:true});
    document.addEventListener('pointerdown', function (event) { if (active && !active.wrapper.contains(event.target) && !active.pop.contains(event.target)) active.close(); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && active) active.close(); });
    window.addEventListener('resize', function () { if (active) active.place(); });
    /* 页面滚动时浮层跟随触发器移动（浮层内部滚动选项不算页面滚动） */
    window.addEventListener('scroll', function (event) {
      if (!active) return;
      var t = event.target;
      if (t && t.nodeType === 1 && (active.pop === t || active.pop.contains(t))) return;
      active.place();
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true}); else start();
})();
