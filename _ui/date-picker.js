/* Shared custom date, month and date-time picker for form fields. */
(function () {
  'use strict';

  var css = `
  .dp-picker{position:relative;width:100%;min-width:0;display:flex;align-items:center}
  .dp-picker>input.dp-input{box-sizing:border-box;width:100%;min-width:0;padding-right:36px;cursor:pointer}
  .dp-picker>.dp-icon{position:absolute;right:10px;top:50%;width:14px;height:14px;transform:translateY(-50%);display:flex;align-items:center;color:#909399;pointer-events:none}
  .dp-popup{position:fixed;z-index:3200;width:320px;padding:12px;border:1px solid #EBEEF5;border-radius:8px;background:#fff;box-shadow:0 12px 32px rgba(48,49,51,.12),0 2px 6px rgba(48,49,51,.05);color:#606266;font:14px/1.4 "HarmonyOS Sans SC","Microsoft YaHei","PingFang SC",sans-serif}
  .dp-popup[hidden]{display:none!important}
  .dp-calendar-head{display:grid;grid-template-columns:64px minmax(0,1fr) 64px;align-items:center;height:28px;margin-bottom:8px}
  .dp-calendar-head strong{text-align:center;font-size:13px;font-weight:500;color:#606266;white-space:nowrap}
  .dp-nav-group{display:flex;align-items:center;gap:0}.dp-nav-group.right{justify-content:flex-end}
  .dp-nav{width:24px;height:26px;padding:0;border:0;border-radius:0;background:transparent;color:#909399;font-family:inherit;font-size:18px;line-height:1;cursor:pointer}
  .dp-nav:hover{color:#303133;background:#F5F7FA}
  .dp-week,.dp-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));text-align:center}
  .dp-week{padding-bottom:5px;border-bottom:1px solid #EBEEF5;color:#909399;font-size:12px;line-height:24px}
  .dp-days{padding-top:5px;row-gap:4px}
  .dp-day{justify-self:center;width:30px;height:30px;padding:0;border:0;border-radius:0;background:transparent;color:#606266;font-family:inherit;font-size:12px;cursor:pointer}
  .dp-day:hover{background:#F5F7FA;color:#303133}.dp-day.other{color:#C0C4CC}.dp-day.today,.dp-day.selected{color:#E21413;font-weight:600}
  .dp-time{display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid #EBEEF5;color:#909399;font-size:12px}
  .dp-now{height:28px;padding:0 10px;border:0;border-radius:4px;background:transparent;color:#E21413;font:inherit;font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap}
  .dp-now:hover{background:#FFF5F5}
  .dp-time-lb{margin-left:auto;color:#909399;font-size:12px}
  .dp-time input{width:112px;height:30px;padding:0 8px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#303133;font:inherit}
  .dp-time input:focus{outline:0;border-color:#E21413}
  .dp-months{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 4px;padding:8px 0 2px}
  .dp-month{height:34px;border:0;border-radius:0;background:transparent;color:#606266;font-family:inherit;font-size:13px;cursor:pointer}
  .dp-month:hover{background:#F5F7FA}.dp-month.selected,.dp-month.today{color:#E21413;font-weight:600}
  .dp-popup.dp-time-mode{width:216px;padding:0;overflow:hidden}
  .dp-tp-head{display:grid;grid-template-columns:1fr 1fr;height:28px;line-height:28px;text-align:center;font-size:12px;color:#909399;background:#FAFAFC;border-bottom:1px solid #F0F2F5}
  .dp-tp-cols{display:grid;grid-template-columns:1fr 1fr;height:208px}
  .dp-tp-col{overflow-y:auto;padding:4px;display:flex;flex-direction:column;gap:2px;scrollbar-width:thin;scrollbar-color:#DCDFE6 transparent}
  .dp-tp-col:first-child{border-right:1px solid #F0F2F5}
  .dp-tp-col::-webkit-scrollbar{width:5px}
  .dp-tp-col::-webkit-scrollbar-thumb{background:#DCDFE6;border-radius:3px}
  .dp-tp-col::-webkit-scrollbar-track{background:transparent}
  .dp-tp-opt{display:flex;align-items:center;justify-content:center;flex:none;height:28px;border:0;border-radius:4px;background:transparent;color:#303133;font:inherit;font-size:13px;font-variant-numeric:tabular-nums;cursor:pointer;transition:background .12s,color .12s}
  .dp-tp-opt:hover{background:#F5F7FA}
  .dp-tp-opt.sel{background:#FFF5F5;color:#E21413;font-weight:600}
  .dp-tp-foot{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-top:1px solid #EBEEF5;background:#fff}
  .dp-tp-btns{display:flex;align-items:center;gap:6px}
  .dp-tp-clear,.dp-tp-ok{height:26px;padding:0 10px;border-radius:4px;font:inherit;font-size:12px;cursor:pointer}
  .dp-tp-clear{border:1px solid #DCDFE6;background:#fff;color:#606266}
  .dp-tp-clear:hover{border-color:#C0C4CC;color:#303133}
  .dp-tp-ok{border:0;background:linear-gradient(148.66deg,#F96766 0%,#E21413 100%);color:#fff;font-weight:500}
  .dp-tp-ok:hover{opacity:.92}
  `;
  var active = null;
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function pad(n) { return String(n).padStart(2, '0'); }
  function dateIso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  /* 日期与时间之间统一用空格分隔，兼容历史数据里的 T */
  function splitDT(value) {
    var parts = String(value || '').trim().split(/[T\s]+/);
    return [parts[0] || '', parts[1] || ''];
  }
  function joinDT(date, time) { return date + ' ' + (time || '00:00'); }
  function parseDate(value) {
    var m = String(value || '').trim().match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
  }
  function emit(input) {
    input.dispatchEvent(new Event('input', {bubbles:true}));
    input.dispatchEvent(new Event('change', {bubbles:true}));
  }
  function icon(isTime) {
    if (isTime) return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
    return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>';
  }
  function parseTimeStr(value) {
    var s = String(value || '').trim();
    var m = s.match(/^(\d{1,2})[:：](\d{1,2})$/) || s.match(/^(\d{2})(\d{2})$/);
    if (!m) return null;
    var h = +m[1], min = +m[2];
    return (h >= 0 && h <= 23 && min >= 0 && min <= 59) ? { h: pad(h), m: pad(min) } : null;
  }
  function enhance(input) {
    if (!input || input.dataset.dpEnhanced) return;
    if (input.closest && input.closest('.dp-popup')) return;
    var type = input.type;
    if (['date', 'month', 'datetime-local', 'time'].indexOf(type) < 0) return;
    input.dataset.dpEnhanced = 'true';
    input.dataset.dpType = type;
    input.type = 'text';
    input.classList.add('dp-input');
    input.autocomplete = 'off';
    if (type === 'datetime-local' && input.value) input.value = joinDT(splitDT(input.value)[0], splitDT(input.value)[1]);
    if (!input.placeholder) input.placeholder = type === 'month' ? 'yyyy/mm' : type === 'date' ? 'yyyy/mm/dd' : type === 'time' ? 'HH:mm' : 'yyyy/mm/dd --:--';

    var wrapper = document.createElement('div');
    wrapper.className = 'dp-picker';
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);
    var mark = document.createElement('span');
    mark.className = 'dp-icon';
    mark.innerHTML = icon(type === 'time');
    wrapper.appendChild(mark);

    var popup = document.createElement('div');
    popup.className = 'dp-popup' + (type === 'time' ? ' dp-time-mode' : '');
    popup.hidden = true;
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-label', type === 'month' ? '选择月份' : type === 'time' ? '选择时间' : '选择日期');
    document.body.appendChild(popup);

    var view = new Date();
    view.setDate(1); view.setHours(0, 0, 0, 0);
    function currentDate() {
      if (type === 'month') {
        var month = String(input.value || '').match(/^(\d{4})[-/](\d{1,2})$/);
        return month ? new Date(+month[1], +month[2] - 1, 1) : null;
      }
      if (type === 'datetime-local') return parseDate(splitDT(input.value)[0]);
      return parseDate(input.value);
    }
    function place() {
      var rect = input.getBoundingClientRect(), width = popup.offsetWidth || 320, height = popup.offsetHeight || 350;
      var left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      var top = rect.bottom + 6;
      if (top + height > window.innerHeight - 8 && rect.top > height + 6) top = rect.top - height - 6;
      popup.style.left = left + 'px'; popup.style.top = Math.max(8, top) + 'px';
    }
    function setValue(value) { input.value = value; emit(input); close(); }
    function close() { popup.hidden = true; input.setAttribute('aria-expanded', 'false'); if (active === api) active = null; }
    function navButton(shift, label, text) { return '<button type="button" class="dp-nav" data-shift="' + shift + '" aria-label="' + label + '">' + text + '</button>'; }
    function render(shouldScroll) {
      if (type === 'time') {
        var curT = parseTimeStr(input.value) || { h: '', m: '' };
        var buildCols = function (max, part, sel) {
          var s = '';
          for (var i = 0; i < max; i++) {
            var v = pad(i);
            s += '<button type="button" class="dp-tp-opt' + (sel === v ? ' sel' : '') + '" data-tp-part="' + part + '" data-tp-val="' + v + '">' + v + '</button>';
          }
          return s;
        };
        popup.innerHTML =
          '<div class="dp-tp-head"><span>时</span><span>分</span></div>' +
          '<div class="dp-tp-cols">' +
            '<div class="dp-tp-col" data-tp-col="h">' + buildCols(24, 'h', curT.h) + '</div>' +
            '<div class="dp-tp-col" data-tp-col="m">' + buildCols(60, 'm', curT.m) + '</div>' +
          '</div>' +
          '<div class="dp-tp-foot">' +
            '<button type="button" class="dp-now" data-tp-now="1">此刻</button>' +
            '<div class="dp-tp-btns"><button type="button" class="dp-tp-clear" data-tp-clear="1">清空</button><button type="button" class="dp-tp-ok" data-tp-ok="1">确定</button></div>' +
          '</div>';
        if (shouldScroll) {
          popup.querySelectorAll('.dp-tp-col').forEach(function (colEl) {
            var selBtn = colEl.querySelector('.dp-tp-opt.sel');
            if (selBtn) colEl.scrollTop = Math.max(0, selBtn.offsetTop - colEl.clientHeight / 2 + selBtn.offsetHeight / 2);
          });
        }
        return;
      }
      var selected = currentDate(), today = dateIso(new Date()), year = view.getFullYear();
      if (type === 'month') {
        popup.innerHTML = '<header class="dp-calendar-head"><div class="dp-nav-group">' + navButton(-1, '上一年', '«') + '</div><strong>' + year + ' 年</strong><div class="dp-nav-group right">' + navButton(1, '下一年', '»') + '</div></header><div class="dp-months">' + Array.from({length:12}, function (_, i) {
          var chosen = selected && selected.getFullYear() === year && selected.getMonth() === i;
          var thisMonth = new Date().getFullYear() === year && new Date().getMonth() === i;
          return '<button type="button" class="dp-month' + (chosen ? ' selected' : '') + (thisMonth ? ' today' : '') + '" data-month="' + (i + 1) + '"' + (chosen ? ' aria-pressed="true"' : '') + '>' + (i + 1) + '月</button>';
        }).join('') + '</div>';
        return;
      }
      var first = new Date(year, view.getMonth(), 1), offset = (first.getDay() + 6) % 7;
      var header = '<header class="dp-calendar-head"><div class="dp-nav-group">' + navButton(-12, '上一年', '«') + navButton(-1, '上一个月', '‹') + '</div><strong>' + year + ' 年 ' + (view.getMonth() + 1) + ' 月</strong><div class="dp-nav-group right">' + navButton(1, '下一个月', '›') + navButton(12, '下一年', '»') + '</div></header>';
      var weeks = '<div class="dp-week">' + '一二三四五六日'.split('').map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="dp-days">';
      var days = '';
      for (var i = 0; i < 42; i++) {
        var day = new Date(year, view.getMonth(), i - offset + 1), iso = dateIso(day);
        var isSelected = selected && iso === dateIso(selected), isToday = iso === today, other = day.getMonth() !== view.getMonth();
        days += '<button type="button" class="dp-day' + (other ? ' other' : '') + (isToday ? ' today' : '') + (isSelected ? ' selected' : '') + '" data-date="' + iso + '" aria-label="' + iso + '"' + (isToday ? ' aria-current="date"' : '') + '>' + day.getDate() + '</button>';
      }
      popup.innerHTML = header + weeks + days + '</div>' + (type === 'datetime-local' ? '<div class="dp-time"><button type="button" class="dp-now" data-dp-now="1">此刻</button><span class="dp-time-lb">时间</span><input type="time" value="' + ((splitDT(input.value)[1] || '00:00').slice(0,5)) + '"></div>' : '');
    }
    function open() {
      if (active && active !== api) active.close();
      if (type !== 'time') {
        var selected = currentDate();
        view = selected ? new Date(selected.getFullYear(), selected.getMonth(), 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      }
      popup.hidden = false; input.setAttribute('aria-expanded', 'true'); active = api;
      render(true); place();
      if (type === 'time') {
        popup.querySelectorAll('.dp-tp-col').forEach(function (colEl) {
          var selBtn = colEl.querySelector('.dp-tp-opt.sel');
          if (selBtn) colEl.scrollTop = Math.max(0, selBtn.offsetTop - colEl.clientHeight / 2 + selBtn.offsetHeight / 2);
        });
      }
    }
    var api = {close:close, input:input, popup:popup, place:place};
    input.setAttribute('aria-haspopup', 'dialog'); input.setAttribute('aria-expanded', 'false');
    input.addEventListener('click', function (event) { event.stopPropagation(); if (popup.hidden) open(); else place(); });
    input.addEventListener('keydown', function (event) { if (event.key === 'ArrowDown' && popup.hidden) { event.preventDefault(); open(); } if (event.key === 'Escape') close(); });
    input.addEventListener('input', function () {
      if (type === 'time') { if (!popup.hidden) render(true); return; }
      var d = currentDate(); if (d) { view = new Date(d.getFullYear(), d.getMonth(), 1); if (!popup.hidden) { render(); place(); } }
    });
    popup.addEventListener('click', function (event) {
      if (type === 'time') {
        var tpOpt = event.target.closest('[data-tp-part]');
        if (tpOpt) {
          var cur = parseTimeStr(input.value) || { h: '00', m: '00' };
          cur[tpOpt.dataset.tpPart] = tpOpt.dataset.tpVal;
          input.value = cur.h + ':' + cur.m;
          emit(input);
          render(false);
          return;
        }
        if (event.target.closest('[data-tp-now]')) {
          var n = new Date();
          setValue(pad(n.getHours()) + ':' + pad(n.getMinutes()));
          return;
        }
        if (event.target.closest('[data-tp-clear]')) {
          setValue('');
          return;
        }
        if (event.target.closest('[data-tp-ok]')) {
          close();
          return;
        }
        return;
      }
      var nowBtn = event.target.closest('[data-dp-now]');
      if (nowBtn) {
        var now = new Date();
        setValue(joinDT(dateIso(now), pad(now.getHours()) + ':' + pad(now.getMinutes())));
        return;
      }
      var nav = event.target.closest('[data-shift]');
      if (nav) { view = new Date(view.getFullYear() + Number(nav.dataset.shift), view.getMonth(), 1); render(); place(); return; }
      var monthButton = event.target.closest('[data-month]');
      if (monthButton) { setValue(view.getFullYear() + '-' + pad(+monthButton.dataset.month)); return; }
      var dayButton = event.target.closest('[data-date]');
      if (dayButton) {
        var value = dayButton.dataset.date;
        if (type === 'datetime-local') { var time = popup.querySelector('.dp-time input').value || '00:00'; setValue(joinDT(value, time)); }
        else setValue(value);
      }
    });
    popup.addEventListener('change', function (event) {
      if (!event.target.matches('.dp-time input')) return;
      var selected = currentDate(); if (selected) { input.value = joinDT(dateIso(selected), event.target.value); emit(input); }
    });
    input.addEventListener('focus', open);
    input.addEventListener('blur', function () {
      if (type === 'month') {
        var m = String(input.value || '').trim().match(/^(\d{4})[-/.](\d{1,2})$/);
        if (m && +m[2] >= 1 && +m[2] <= 12) input.value = m[1] + '-' + pad(+m[2]);
      } else if (type === 'date') {
        var d = parseDate(input.value); if (d) input.value = dateIso(d);
      } else if (type === 'time') {
        var t = parseTimeStr(input.value); if (t) input.value = t.h + ':' + t.m;
      } else if (type === 'datetime-local') {
        var parts = splitDT(input.value), dd = parseDate(parts[0]);
        if (dd) input.value = joinDT(dateIso(dd), (parts[1] || '00:00').slice(0, 5));
      }
    });
  }

  function scan(root) {
    if (!root) return;
    if (root.matches && root.matches('input[type="date"],input[type="month"],input[type="datetime-local"],input[type="time"]')) enhance(root);
    if (root.querySelectorAll) root.querySelectorAll('input[type="date"],input[type="month"],input[type="datetime-local"],input[type="time"]').forEach(enhance);
  }
  function start() {
    scan(document);
    var observer = new MutationObserver(function (records) { records.forEach(function (record) { record.addedNodes.forEach(function (node) { if (node.nodeType === 1) scan(node); }); }); });
    observer.observe(document.documentElement, {childList:true,subtree:true});
    document.addEventListener('pointerdown', function (event) { if (active && !active.input.contains(event.target) && !active.popup.contains(event.target)) active.close(); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && active) active.close(); });
    window.addEventListener('resize', function () { if (active) active.place(); });
    /* 页面滚动时浮层跟随输入框移动（浮层内部滚动不算页面滚动） */
    window.addEventListener('scroll', function (event) {
      if (!active) return;
      var t = event.target;
      if (t && t.nodeType === 1 && (active.popup === t || active.popup.contains(t))) return;
      active.place();
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true}); else start();
})();
