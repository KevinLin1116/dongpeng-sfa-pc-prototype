/* 日期多选：一格一天，点选/取消，Shift 连选，选中项以可删标签回填到字段里。
   与 _ui/date-picker.js 同源（同一套日历排布与配色），区别是值是一个数组。 */
(function () {
  'use strict';

  var css = `
  .dm{position:relative;width:100%;min-width:0}
  .dm-host{flex:1 1 auto;width:100%;min-width:0}
  .dm-box{display:flex;flex-wrap:wrap;align-items:center;gap:4px;min-height:36px;padding:4px 34px 4px 4px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;cursor:pointer}
  .dm-box:hover{border-color:#C0C4CC}
  .dm-box:focus-visible{outline:0;border-color:#E21413;box-shadow:0 0 0 2px rgba(226,20,19,.08)}
  .dm.on .dm-box{border-color:#E21413;box-shadow:0 0 0 2px rgba(226,20,19,.08)}
  .dm-ph{padding-left:6px;color:#C0C4CC;font-size:13px}
  .dm-chip{display:inline-flex;align-items:center;height:26px;padding:0 2px 0 8px;border:1px solid #EBEEF5;border-radius:3px;background:#F5F7FA;color:#303133;font-size:12px;font-variant-numeric:tabular-nums}
  .dm-x{display:grid;place-items:center;width:18px;height:18px;margin-left:3px;padding:0;border:0;border-radius:2px;background:transparent;color:#909399;font:12px/1 inherit;cursor:pointer}
  .dm-x:hover{background:#FFF1F1;color:#E21413}
  .dm-ico{position:absolute;right:10px;top:50%;width:14px;height:14px;transform:translateY(-50%);display:flex;align-items:center;color:#909399;pointer-events:none}

  .dm-pop{position:fixed;z-index:3200;width:300px;padding:12px;border:1px solid #EBEEF5;border-radius:8px;background:#fff;box-shadow:0 12px 32px rgba(48,49,51,.12),0 2px 6px rgba(48,49,51,.05);color:#606266;font:14px/1.4 "HarmonyOS Sans SC","Microsoft YaHei","PingFang SC",sans-serif}
  .dm-pop[hidden]{display:none!important}
  .dm-head{display:grid;grid-template-columns:56px minmax(0,1fr) 56px;align-items:center;height:26px;margin-bottom:6px}
  .dm-head strong{text-align:center;font-size:13px;font-weight:500;color:#606266;white-space:nowrap}
  .dm-nav-group{display:flex;align-items:center}
  .dm-nav-group.right{justify-content:flex-end}
  .dm-nav{width:24px;height:26px;padding:0;border:0;background:transparent;color:#909399;font-family:inherit;font-size:17px;line-height:1;cursor:pointer}
  .dm-nav:hover{background:#F5F7FA;color:#303133}
  .dm-win{margin:0 0 6px;color:#909399;font-size:12px;font-variant-numeric:tabular-nums}
  .dm-week,.dm-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));text-align:center}
  .dm-week{padding-bottom:4px;border-bottom:1px solid #EBEEF5;color:#909399;font-size:12px;line-height:24px}
  .dm-days{padding-top:5px;row-gap:2px}
  .dm-day{justify-self:center;width:32px;height:32px;padding:0;border:0;border-radius:4px;background:transparent;color:#606266;font-family:inherit;font-size:12px;cursor:pointer;font-variant-numeric:tabular-nums}
  .dm-day:hover{background:#F5F7FA;color:#303133}
  .dm-day.other{color:#C0C4CC}
  .dm-day.today{color:#E21413;font-weight:600}
  .dm-day.on{background:#FFF1F1;color:#E21413;font-weight:600}
  .dm-day:disabled{background:transparent;color:#DCDFE6;cursor:not-allowed}
  .dm-foot{display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid #EBEEF5}
  .dm-sum{color:#909399;font-size:12px;font-variant-numeric:tabular-nums}
  .dm-grow{flex:1}
  .dm-btn{height:28px;padding:0 12px;border:1px solid #EBEEF5;border-radius:4px;background:#fff;color:#606266;font-family:inherit;font-size:13px;cursor:pointer}
  .dm-btn:hover{background:#FAFAFA}
  .dm-btn.primary{border:0;background:linear-gradient(148.66deg,#F96766 0%,#E21413 100%);color:#fff}

  /* 常开形态：不挂浮层，日历直接排在容器里（预览页用） */
  .dm-inline .dm-pop{position:static;width:100%;box-shadow:none;border-color:#EBEEF5}
  `;
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var WEEK = ['一', '二', '三', '四', '五', '六', '日'];
  var active = null;

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(v) {
    var m = String(v || '').trim().match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function md(v) { return v.slice(5); }
  function icon() {
    return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>';
  }
  function fire(input) {
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function mount(host, opts) {
    if (!host || host.dataset.dmMounted) return null;
    host.dataset.dmMounted = 'true';
    opts = opts || {};
    var min = opts.min || '';
    var max = opts.max || '';
    var allowedDates = Array.isArray(opts.allowedDates) ? opts.allowedDates.slice() : null;
    var disabledReasons = (opts.disabledReasons && typeof opts.disabledReasons === 'object') ? opts.disabledReasons : {};
    var sameMonth = !allowedDates && !!(min && max && min.slice(0, 7) === max.slice(0, 7));
    var inline = !!opts.inline;
    var value = (opts.value || []).slice().map(String).filter(Boolean).sort();

    var wrap = document.createElement('div');
    wrap.className = 'dm' + (inline ? ' dm-inline' : '');
    wrap.innerHTML = inline ? '' :
      '<div class="dm-box" tabindex="0" role="button" aria-haspopup="dialog" aria-expanded="false">' +
        '<span class="dm-ph">' + (opts.placeholder || '请选择日期') + '</span>' +
      '</div>' +
      '<span class="dm-ico">' + icon() + '</span>';
    var input = document.createElement('input');
    input.type = 'hidden';
    input.name = opts.name || '';
    wrap.appendChild(input);
    host.appendChild(wrap);

    var box = wrap.querySelector('.dm-box');
    var pop = document.createElement('div');
    pop.className = 'dm-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', '选择日期');
    pop.hidden = true;
    if (inline) wrap.appendChild(pop); else document.body.appendChild(pop);

    var view = new Date();
    view.setDate(1); view.setHours(0, 0, 0, 0);
    if (value[0]) { var dv = parse(value[0]); if (dv) view = new Date(dv.getFullYear(), dv.getMonth(), 1); }
    else if (allowedDates && allowedDates.length) { var da = parse(allowedDates[0]); if (da) view = new Date(da.getFullYear(), da.getMonth(), 1); }
    else if (min) { var d0 = parse(min); if (d0) view = new Date(d0.getFullYear(), d0.getMonth(), 1); }
    var anchor = '';

    function selected() { return value.slice().sort(); }
    function has(v) { return value.indexOf(v) >= 0; }
    function allowed(v) {
      if (allowedDates) return allowedDates.indexOf(v) >= 0;
      if (min && v < min) return false;
      if (max && v > max) return false;
      return true;
    }

    function paint() {
      input.value = selected().join(',');
      if (box) {
        var chips = selected().map(function (v) {
          return '<span class="dm-chip" title="' + v + '">' + md(v) +
            '<button type="button" class="dm-x" data-drop="' + v + '" aria-label="移除 ' + v + '">×</button></span>';
        }).join('');
        var ph = '<span class="dm-ph">' + (opts.placeholder || '请选择日期') + '</span>';
        var boxHtml = chips + (selected().length ? '' : ph);
        box.innerHTML = boxHtml;
      }
      var sum = pop.querySelector('.dm-sum');
      if (sum) sum.textContent = selected().length ? '已选 ' + selected().length + ' 天' : '未选择日期';
      fire(input);
    }

    function calHtml() {
      var year = view.getFullYear(), month = view.getMonth();
      var first = new Date(year, month, 1), offset = (first.getDay() + 6) % 7;
      var today = iso(new Date());
      var head = '<header class="dm-head">' +
        '<div class="dm-nav-group"><button type="button" class="dm-nav" data-shift="-12"' + (sameMonth ? ' disabled' : '') + ' aria-label="上一年">«</button>' +
        '<button type="button" class="dm-nav" data-shift="-1"' + (sameMonth ? ' disabled' : '') + ' aria-label="上一个月">‹</button></div>' +
        '<strong>' + year + ' 年 ' + (month + 1) + ' 月</strong>' +
        '<div class="dm-nav-group right"><button type="button" class="dm-nav" data-shift="1"' + (sameMonth ? ' disabled' : '') + ' aria-label="下一个月">›</button>' +
        '<button type="button" class="dm-nav" data-shift="12"' + (sameMonth ? ' disabled' : '') + ' aria-label="下一年">»</button></div>' +
        '</header>';
      var win = allowedDates
        ? '<p class="dm-win">仅可选择已批准的未来休假日期（共 ' + allowedDates.length + ' 天可销）</p>'
        : (sameMonth
          ? '<p class="dm-win">仅限本月可选（' + md(min) + ' ~ ' + md(max) + '）</p>'
          : ((min || max) ? '<p class="dm-win">' + (min ? md(min) : '不限') + ' ~ ' + (max ? md(max) : '不限') + ' 可选范围</p>' : ''));
      var week = '<div class="dm-week">' + WEEK.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>';
      var days = '<div class="dm-days">';
      for (var i = 0; i < 42; i++) {
        var day = new Date(year, month, i - offset + 1), v = iso(day);
        var other = day.getMonth() !== month;
        var ok = allowed(v);
        var disTitle = (!ok && disabledReasons[v]) ? ' title="' + String(disabledReasons[v]).replace(/"/g, '&quot;') + '"' : '';
        days += '<button type="button" class="dm-day' +
          (other ? ' other' : '') +
          (v === today ? ' today' : '') +
          (has(v) ? ' on' : '') + '"' +
          ' data-date="' + v + '" aria-label="' + v + '"' + disTitle +
          (has(v) ? ' aria-pressed="true"' : '') +
          (ok ? '' : ' disabled') + '>' + day.getDate() + '</button>';
      }
      days += '</div>';
      var foot = '<div class="dm-foot"><span class="dm-sum"></span><span class="dm-grow"></span>' +
        '<button type="button" class="dm-btn" data-act="clear">清除</button>' +
        (inline ? '' : '<button type="button" class="dm-btn primary" data-act="ok">确定</button>') + '</div>';
      return head + win + week + days + foot;
    }

    function render() {
      pop.innerHTML = calHtml();
      var sum = pop.querySelector('.dm-sum');
      if (sum) sum.textContent = selected().length ? '已选 ' + selected().length + ' 天' : '未选择日期';
    }

    function place() {
      if (inline) return;
      var rect = box.getBoundingClientRect(), w = pop.offsetWidth || 300, h = pop.offsetHeight || 380;
      var left = Math.max(8, Math.min(rect.left, window.innerWidth - w - 8));
      var top = rect.bottom + 6;
      if (top + h > window.innerHeight - 8 && rect.top > h + 6) top = rect.top - h - 6;
      pop.style.left = left + 'px';
      pop.style.top = Math.max(8, top) + 'px';
    }

    function open() {
      if (active && active !== api) active.close();
      if (sameMonth) {
        var lock = parse(min);
        if (lock) view = new Date(lock.getFullYear(), lock.getMonth(), 1);
      } else {
        var first = value[0] ? parse(value[0]) : null;
        if (first) view = new Date(first.getFullYear(), first.getMonth(), 1);
      }
      render(); pop.hidden = false;
      if (box) { box.setAttribute('aria-expanded', 'true'); wrap.classList.add('on'); }
      active = api; place();
    }
    function close() {
      pop.hidden = true;
      if (box) { box.setAttribute('aria-expanded', 'false'); wrap.classList.remove('on'); }
      if (active === api) active = null;
    }

    function toggle(v) {
      var i = value.indexOf(v);
      if (i >= 0) value.splice(i, 1); else value.push(v);
      anchor = v;
    }
    function fillRange(from, to) {
      var a = parse(from), b = parse(to);
      if (!a || !b) return;
      var step = a <= b ? 1 : -1, cur = new Date(a.getTime());
      while (iso(cur) !== iso(b)) {
        var v = iso(cur);
        if (allowed(v) && !has(v)) value.push(v);
        cur.setDate(cur.getDate() + step);
      }
      if (allowed(iso(b)) && !has(iso(b))) value.push(iso(b));
      anchor = to;
    }

    pop.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-shift]');
      if (nav) {
        if (sameMonth || nav.disabled) return;
        view = new Date(view.getFullYear(), view.getMonth() + Number(nav.dataset.shift), 1);
        render(); place();
        return;
      }
      var act = e.target.getAttribute('data-act');
      if (act === 'clear') { value.length = 0; anchor = ''; render(); paint(); return; }
      if (act === 'ok') { close(); return; }
      var day = e.target.closest('[data-date]');
      if (day && !day.disabled) {
        var v = day.dataset.date;
        if (e.shiftKey && anchor) fillRange(anchor, v); else toggle(v);
        render(); paint();
      }
    });

    if (box) {
      box.addEventListener('click', function (e) {
        var x = e.target.closest('[data-drop]');
        if (x) {
          e.stopPropagation();
          var i = value.indexOf(x.getAttribute('data-drop'));
          if (i >= 0) value.splice(i, 1);
          paint();
          if (!pop.hidden) render();
          return;
        }
        if (pop.hidden) open(); else close();
      });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' && pop.hidden) { e.preventDefault(); open(); }
        if (e.key === 'Escape') close();
      });
    }

    var api = {
      el: wrap,
      pop: pop,
      place: place,
      get: function () { return selected(); },
      set: function (list) { value = (list || []).slice().map(String).filter(Boolean).sort(); paint(); if (!pop.hidden || inline) render(); },
      open: open,
      close: close
    };

    render(); paint();
    if (inline) pop.hidden = false;
    return api;
  }

  document.addEventListener('pointerdown', function (e) {
    if (!active || !active.el) return;
    if (active.el.contains(e.target) || active.pop.contains(e.target)) return;
    active.close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && active) active.close(); });
  window.addEventListener('resize', function () { if (active) active.place(); });

  window.DateMulti = { mount: mount };
})();
