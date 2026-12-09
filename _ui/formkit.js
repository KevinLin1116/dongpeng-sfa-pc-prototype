/* ─────────────────────────────────────────────────────────
   FormKit · 自绘表单控件（东鹏 SFA）
   替换弹窗与表单里的原生 <select>，视觉与 ListKit 筛选下拉一致。

   用法一（静态页面直接挂载）：
     var sel = FK.select('#dp-parent', {
       options: [['v','label'], ...],
       value: 'v',
       placeholder: '请选择',
       onChange: function(v){ ... }
     });
     sel.get();  sel.set('x');  sel.setOptions([[..]]);  sel.enable(); sel.disable();

   用法二（动态渲染的面板，占位 + 批量绑定）：
     <div data-fk="single" data-opts='[["v","l"]]' data-val="v"
          data-ph="请选择" data-fn="setNode" data-args='["n1","who"]'></div>
     <div data-fk="multi" data-opts='[...]' data-val='["a"]'
          data-fn="setPerson" data-args='["p1","roles"]'></div>
     渲染后调用 FK.boot(scopeElement) 统一初始化。
     回调：window[data-fn].apply(null, data-args.concat([value]))
   ───────────────────────────────────────────────────────── */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var SVG = {
    dn: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>'
  };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function openPops() {
    return Array.prototype.slice.call(document.querySelectorAll('.fk-pop')).filter(function (p) { return !p.hidden; });
  }
  function closeAll() {
    openPops().forEach(function (p) {
      p.hidden = true;
      var t = p.parentNode.querySelector('.fk-trg');
      if (t) { t.classList.remove('op'); t.setAttribute('aria-expanded', 'false'); }
    });
  }

  var docBound = false;
  function bindDoc() {
    if (docBound) return;
    docBound = true;
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('.fk')) closeAll();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  }

  /* 核心挂载：host 为容器元素（会被清空并填充触发器 + 浮层） */
  function mount(host, opts) {
    opts = opts || {};
    host = typeof host === 'string' ? document.querySelector(host) : host;
    if (!host) return null;
    bindDoc();

    host.classList.add('fk');
    host.style.position = 'relative';
    host.innerHTML = '';

    var multi = !!opts.multi;
    var options = (opts.options || []).slice();
    var placeholder = opts.placeholder || (multi ? '请选择' : '请选择');
    var disabled = !!opts.disabled;
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : null;

    /* 值：单选字符串（'' 表示未选），多选数组 */
    var value = multi
      ? (Array.isArray(opts.value) ? opts.value.slice() : [])
      : (opts.value == null ? '' : String(opts.value));

    var trg = el('button', 'fk-trg');
    trg.type = 'button';
    trg.setAttribute('aria-haspopup', 'true');
    trg.setAttribute('aria-expanded', 'false');
    trg.innerHTML = '<span class="v"></span><span class="cv">' + SVG.dn + '</span>';

    var pop = el('div', 'fk-pop' + (multi ? '' : ' single'));
    pop.hidden = true;
    var optsBox = el('div', 'fk-opts');
    pop.appendChild(optsBox);

    host.appendChild(trg);
    host.appendChild(pop);

    function labelOf(v) {
      for (var i = 0; i < options.length; i++) if (String(options[i][0]) === String(v)) return options[i][1];
      return String(v);
    }
    function renderTrg() {
      var lab = trg.querySelector('.v');
      var has;
      if (multi) {
        has = value.length > 0;
        lab.textContent = !has ? placeholder
          : value.length === 1 ? labelOf(value[0]) : '已选 ' + value.length + ' 项';
        lab.classList.toggle('ph', !has);
      } else {
        has = value !== '';
        lab.textContent = has ? labelOf(value) : placeholder;
        lab.classList.toggle('ph', !has);
      }
      trg.classList.toggle('on', has);
      trg.classList.toggle('disabled', disabled);
    }

    function renderOpts() {
      optsBox.innerHTML = '';
      if (multi) {
        var all = document.createElement('label');
        all.className = 'fk-opt all';
        var allCb = document.createElement('input');
        allCb.type = 'checkbox';
        allCb.checked = value.length === 0;
        all.appendChild(allCb);
        all.appendChild(el('span', 't', '全部'));
        optsBox.appendChild(all);
        allCb.addEventListener('change', function () {
          if (this.checked) { value = []; emit(); }
        });
        options.forEach(function (o) {
          var lb = document.createElement('label');
          lb.className = 'fk-opt';
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.value = o[0];
          cb.checked = value.indexOf(String(o[0])) >= 0;
          lb.appendChild(cb);
          lb.appendChild(el('span', 't', esc(o[1])));
          optsBox.appendChild(lb);
          cb.addEventListener('change', function () {
            var v = String(o[0]);
            var i = value.indexOf(v);
            if (this.checked && i < 0) value.push(v);
            if (!this.checked && i >= 0) value.splice(i, 1);
            emit();
          });
        });
      } else {
        optsBox.appendChild(el('div', 'fk-placeholder', '请选择'));
        options.forEach(function (o) {
          var b = el('button', 'fk-opt');
          b.type = 'button';
          b.innerHTML = '<span class="t">' + esc(o[1]) + '</span>';
          b.addEventListener('click', function () {
            value = String(o[0]);
            emit();
            pop.hidden = true;
            trg.classList.remove('op');
            trg.setAttribute('aria-expanded', 'false');
          });
          optsBox.appendChild(b);
        });
      }
      if (!options.length) {
        optsBox.appendChild(el('div', 'fk-opt empty', '暂无选项'));
      }
      syncOptSel();
    }

    function syncOptSel() {
      if (multi) return;
      optsBox.querySelectorAll('button.fk-opt').forEach(function (b) {
        b.classList.remove('sel');
      });
      var idx = -1;
      for (var i = 0; i < options.length; i++) if (String(options[i][0]) === String(value)) idx = i;
      if (idx >= 0) optsBox.querySelectorAll('button.fk-opt')[idx].classList.add('sel');
    }

    function emit() {
      renderTrg();
      syncOptSel();
      if (onChange) onChange(multi ? value.slice() : value);
    }

    /* 浮层定位：默认向下展开；下方放不下而上方更宽敞时翻上去，
       并把选项区高度压进剩余空间——避免在页面底部的字段要滚动才看得到选择器 */
    function placePop() {
      pop.classList.remove('up');
      optsBox.style.maxHeight = '';
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      var r = trg.getBoundingClientRect();
      if (r.bottom > vh || r.top < 0) {
        trg.scrollIntoView({ block: 'nearest' });
        r = trg.getBoundingClientRect();
      }
      var gap = 6, pad = 14;
      var below = vh - r.bottom - gap - pad;
      var above = r.top - gap - pad;
      var natH = pop.offsetHeight;
      if (natH > below && above > below) {
        pop.classList.add('up');
        if (natH > above) optsBox.style.maxHeight = Math.max(96, above - 12) + 'px';
      } else if (natH > below) {
        optsBox.style.maxHeight = Math.max(96, below - 12) + 'px';
      }
    }

    trg.addEventListener('click', function (e) {
      e.stopPropagation();
      if (disabled) return;
      var show = pop.hidden;
      closeAll();
      if (show) {
        pop.hidden = false;
        trg.classList.add('op');
        trg.setAttribute('aria-expanded', 'true');
        placePop();
      }
    });
    pop.addEventListener('click', function (e) { e.stopPropagation(); });

    renderOpts();
    renderTrg();

    var api = {
      el: host,
      get: function () { return multi ? value.slice() : value; },
      set: function (v) {
        if (multi) value = (Array.isArray(v) ? v.slice() : []);
        else value = v == null ? '' : String(v);
        renderTrg();
        syncOptSel();
      },
      setOptions: function (arr) {
        options = (arr || []).slice();
        if (!multi) {
          var exists = options.some(function (o) { return String(o[0]) === String(value); });
          if (!exists) value = '';
        }
        renderOpts();
        renderTrg();
      },
      enable: function () { disabled = false; renderTrg(); },
      disable: function () { disabled = true; closeAll(); renderTrg(); }
    };
    return api;
  }

  function select(host, opts) { return mount(host, Object.assign({}, opts, { multi: false })); }
  function multi(host, opts) { return mount(host, Object.assign({}, opts, { multi: true })); }

  /* 批量绑定：扫描 scope 内 [data-fk] 占位，根据 data-fn/data-args 回调 */
  function boot(scope) {
    scope = scope || document;
    (scope.querySelectorAll ? Array.prototype.slice.call(scope.querySelectorAll('[data-fk]')) : [])
      .forEach(function (holder) {
        if (holder.dataset.fkBooted) return;
        holder.dataset.fkBooted = '1';
        var isMulti = holder.dataset.fk === 'multi';
        var optsArr = [];
        try { optsArr = JSON.parse(holder.dataset.opts || '[]'); } catch (e) {}
        var val = holder.dataset.val == null ? '' : holder.dataset.val;
        if (isMulti) { try { val = JSON.parse(val); } catch (e) { val = []; } }
        var fnName = holder.dataset.fn;
        var args = [];
        try { args = JSON.parse(holder.dataset.args || '[]'); } catch (e) {}
        var onChange = null;
        if (fnName && typeof global[fnName] === 'function') {
          onChange = function (v) { global[fnName].apply(null, args.concat([v])); };
        }
        var inst = mount(holder, {
          multi: isMulti, options: optsArr, value: val,
          placeholder: holder.dataset.ph || (isMulti ? '请选择' : '请选择'),
          onChange: onChange
        });
        holder._fk = inst;
      });
  }

  global.FK = { mount: mount, select: select, multi: multi, boot: boot };
})(window);
