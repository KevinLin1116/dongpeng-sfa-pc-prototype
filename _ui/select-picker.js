/* Shared custom single-select control. Keeps the native select as form state. */
(function () {
  'use strict';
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
  function enhance(select) {
    if (!select || select.dataset.spEnhanced || select.multiple || select.size > 1) return;
    /* 页面明确要求保持原生下拉的控件：不加壳 */
    if (select.hasAttribute('data-sp-skip')) return;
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
