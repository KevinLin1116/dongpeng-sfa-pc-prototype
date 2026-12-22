/* ─────────────────────────────────────────────────────────
   发布变更交互 · 东鹏 SFA
   PubUI.extend(nos, cb)        任务延期
   PubUI.cancelPub(nos, cb)     任务取消
   PubUI.owner(pub, codes, cb)  变更执行人
   PubUI.items(pub, cb)         更新任务项
   PubUI.picker(opts)           对象选择器（追加对象用）
   ───────────────────────────────────────────────────────── */
(function (g) {
  'use strict';

  var P = g.PubData;
  var ICON_WARN = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9L2.6 17a2 2 0 001.7 3h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function fmt(iso) { return String(iso || '').slice(0, 16); }   // 2026-11-17 23:59
  function toLocal(iso) { return String(iso).replace(' ', 'T'); }
  function fromLocal(v) { return String(v).replace('T', ' '); }
  function num(n) { return Number(n || 0).toLocaleString('zh-CN'); }

  var tier = null;
  function toast(msg) {
    var t = document.querySelector('.pu-toast');
    if (!t) { t = document.createElement('div'); t.className = 'pu-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(tier);
    tier = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  /* ── 通用弹窗外壳 ─────────────────────────────────────── */
  function mountMask(id, html) {
    var m = document.getElementById(id);
    if (m) return m;
    m = document.createElement('div');
    m.className = 'pu-mask';
    m.id = id;
    m.hidden = true;
    m.innerHTML = html;
    document.body.appendChild(m);
    m.addEventListener('mousedown', function (e) { if (e.target === m) close(id); });
    return m;
  }
  function open(id) { var m = document.getElementById(id); if (m) m.hidden = false; }
  function close(id) { var m = document.getElementById(id); if (m) m.hidden = true; }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    Array.prototype.forEach.call(document.querySelectorAll('.pu-mask:not([hidden])'), function (m) { m.hidden = true; });
  });

  /* ── 任务延期（支持任何时期，含「已结束」） ────────────── */
  function extend(nos, cb) {
    var list = nos.map(function (n) { return P.get(n); }).filter(Boolean)
      .filter(function (p) { return p.st !== 'cancel'; });
    if (!list.length) { toast('已取消的任务不支持延期'); return; }

    var left = 0, hasEnded = false;
    list.forEach(function (p) { left += P.stats(p).left; if (p.st === 'ended') hasEnded = true; });
    var maxEnd = list.map(function (p) { return p.end; }).sort().pop();
    var nowMs = Date.now(), endMs = Date.parse(toLocal(maxEnd)) || nowMs;
    var d = new Date(Math.max(nowMs, endMs));
    d.setDate(d.getDate() + 3); d.setHours(23, 59, 0, 0);
    var pad = function (x) { return String(x).padStart(2, '0'); };
    var def = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T23:59';

    var m = mountMask('pu-ext',
      '<div class="pu-dlg" role="dialog" aria-modal="true" aria-labelledby="pu-ext-t">' +
      '<div class="pu-h"><h3 id="pu-ext-t">任务延期</h3><p id="pu-ext-sub"></p></div>' +
      '<div class="pu-b">' +
      '<div class="pu-kv" id="pu-ext-kv"></div>' +
      '<div class="pu-fld"><label for="pu-ext-time">新的截止时间<em>*</em></label>' +
      '<input class="pu-ctl" id="pu-ext-time" type="datetime-local"></div>' +
      '<div class="pu-fld"><label for="pu-ext-late">新的逾期补交截止（选填）</label>' +
      '<input class="pu-ctl" id="pu-ext-late" type="datetime-local"></div>' +
      '<div class="pu-hint" id="pu-ext-hint">对所有未结束清单生效；若原任务已结束，延期后自动重新回到「进行中」继续执行。</div>' +
      '<div class="pu-fld"><label for="pu-ext-why">延期原因<em>*</em></label>' +
      '<textarea class="pu-ctl" id="pu-ext-why" rows="2" placeholder="写清为什么延期，留痕用"></textarea>' +
      '<div class="pu-err" id="pu-ext-err"></div></div>' +
      '</div>' +
      '<div class="pu-f"><button type="button" class="pu-btn" data-role="x">取消</button>' +
      '<button type="button" class="pu-btn primary" data-role="ok">确认延期</button></div>' +
      '</div>');

    m.querySelector('#pu-ext-sub').textContent =
      list.length === 1 ? list[0].name + ' · ' + list[0].no : list.length + ' 个任务 · 共 ' + num(left) + ' 个未完成对象';
    m.querySelector('#pu-ext-kv').innerHTML =
      '<div class="r"><span>当前状态</span><span>' + esc(list.length === 1 ? (P.ST[list[0].st] || list[0].st) : (hasEnded ? '含已结束任务（延期后重开进行中）' : '在途')) + '</span></div>' +
      '<div class="r"><span>当前截止</span><span>' + fmt(maxEnd) + (list.length > 1 ? '（取最晚）' : '') + '</span></div>' +
      '<div class="r"><span>未完成对象</span><span>' + num(left) + ' 个</span></div>';
    var timeEl = m.querySelector('#pu-ext-time');
    var lateEl = m.querySelector('#pu-ext-late');
    var whyEl = m.querySelector('#pu-ext-why');
    var errEl = m.querySelector('#pu-ext-err');
    timeEl.value = def;
    lateEl.value = (list.length === 1 && list[0].lateEnd) ? toLocal(list[0].lateEnd) : '';
    whyEl.value = '';
    errEl.classList.remove('on');

    m.querySelector('[data-role="x"]').onclick = function () { close('pu-ext'); };
    m.querySelector('[data-role="ok"]').onclick = function () {
      var v = timeEl.value;
      if (!v) { errEl.textContent = '请选择新的截止时间'; errEl.classList.add('on'); return; }
      var end = fromLocal(v);
      if (end <= maxEnd) { errEl.textContent = '新的截止时间需晚于当前截止时间 ' + fmt(maxEnd); errEl.classList.add('on'); return; }
      var lateVal = lateEl.value ? fromLocal(lateEl.value) : '';
      if (lateVal && lateVal < end) { errEl.textContent = '逾期补交截止不能早于新的截止时间'; errEl.classList.add('on'); return; }
      if (!whyEl.value.trim()) { errEl.textContent = '请填写延期原因'; errEl.classList.add('on'); return; }
      errEl.classList.remove('on');
      P.extend(list, end, whyEl.value.trim(), lateVal);
      close('pu-ext');
      toast('已延期至 ' + fmt(end) + (hasEnded ? '（已回到进行中）' : ''));
      if (cb) cb();
    };
    open('pu-ext');
    setTimeout(function () { timeEl.focus(); }, 30);
  }

  /* ── 任务取消（支持任何时期，逻辑置「已取消」非物理删） ── */
  function cancelPub(nos, cb) {
    var list = nos.map(function (n) { return P.get(n); }).filter(Boolean)
      .filter(function (p) { return p.st !== 'cancel'; });
    if (!list.length) { toast('所选任务已取消'); return; }

    var left = 0, doneN = 0, validTotal = 0;
    list.forEach(function (p) { var s = P.stats(p); left += s.left; doneN += s.done; validTotal += s.validTotal; });

    var m = mountMask('pu-can',
      '<div class="pu-dlg" role="dialog" aria-modal="true" aria-labelledby="pu-can-t">' +
      '<div class="pu-h"><h3 id="pu-can-t">任务取消</h3><p id="pu-can-sub"></p></div>' +
      '<div class="pu-b">' +
      '<div class="pu-warn">' + ICON_WARN + '<span>支持任意时期取消；取消后任务发布保留「已取消」记录，已生成的关联清单状态置为「已取消」（逻辑删除非物理删）并在清单列表隐藏。</span></div>' +
      '<div class="pu-kv" id="pu-can-kv" style="margin-top:12px"></div>' +
      '<div class="pu-fld"><label for="pu-can-why">取消原因<em>*</em></label>' +
      '<textarea class="pu-ctl" id="pu-can-why" rows="2" placeholder="写清为什么取消，留痕用"></textarea>' +
      '<div class="pu-err" id="pu-can-err">请填写取消原因</div></div>' +
      '</div>' +
      '<div class="pu-f"><button type="button" class="pu-btn" data-role="x">取消</button>' +
      '<button type="button" class="pu-btn danger" data-role="ok">确认取消</button></div>' +
      '</div>');

    m.querySelector('#pu-can-sub').textContent =
      list.length === 1 ? list[0].name + ' · ' + list[0].no : list.length + ' 个任务';
    m.querySelector('#pu-can-kv').innerHTML =
      '<div class="r"><span>关联有效清单</span><span>' + num(validTotal) + ' 条（含已执行 ' + num(doneN) + ' / 未完成 ' + num(left) + '）</span></div>' +
      '<div class="r"><span>处理方式</span><span>逻辑删除：清单置为「已取消」并在清单列表隐藏</span></div>';
    var whyEl = m.querySelector('#pu-can-why');
    var errEl = m.querySelector('#pu-can-err');
    whyEl.value = '';
    errEl.classList.remove('on');

    m.querySelector('[data-role="x"]').onclick = function () { close('pu-can'); };
    m.querySelector('[data-role="ok"]').onclick = function () {
      if (!whyEl.value.trim()) { errEl.textContent = '请填写取消原因'; errEl.classList.add('on'); return; }
      errEl.classList.remove('on');
      P.cancel(list, whyEl.value.trim());
      close('pu-can');
      toast('已取消 · 关联清单已置为「已取消」并在清单列表隐藏');
      if (cb) cb();
    };
    open('pu-can');
    setTimeout(function () { whyEl.focus(); }, 30);
  }

  /* ── 单个/批量明细取消（逻辑置「已取消」，非物理删） ──── */
  function cancelObjs(pub, codes, cb) {
    if (!pub) return;
    if (!codes || !codes.length) { toast('请先勾选需要取消的明细对象'); return; }
    var activeObjs = (pub.objs || []).filter(function (o) {
      return codes.indexOf(o.code) >= 0 && (P.normalizeObjState ? P.normalizeObjState(o.s) !== 'cancel' : o.s !== 'cancel');
    });
    if (!activeObjs.length) { toast('所选明细均已是「已取消」状态'); return; }

    var m = mountMask('pu-can-obj',
      '<div class="pu-dlg" role="dialog" aria-modal="true" aria-labelledby="pu-co-t">' +
      '<div class="pu-h"><h3 id="pu-co-t">取消明细任务</h3><p id="pu-co-sub"></p></div>' +
      '<div class="pu-b">' +
      '<div class="pu-warn">' + ICON_WARN + '<span>所选明细对应的任务清单将置为「已取消」（逻辑删除，非物理删除），在任务清单列表中隐藏展示。</span></div>' +
      '<div class="pu-kv" id="pu-co-kv" style="margin-top:12px"></div>' +
      '<div class="pu-fld"><label for="pu-co-why">取消原因<em>*</em></label>' +
      '<textarea class="pu-ctl" id="pu-co-why" rows="2" placeholder="写清取消明细原因，留痕用"></textarea>' +
      '<div class="pu-err" id="pu-co-err">请填写取消原因</div></div>' +
      '</div>' +
      '<div class="pu-f"><button type="button" class="pu-btn" data-role="x">取消</button>' +
      '<button type="button" class="pu-btn danger" data-role="ok">确认取消明细</button></div>' +
      '</div>');

    var names = activeObjs.map(function (o) { return o.name; });
    m.querySelector('#pu-co-sub').textContent = pub.name + ' · 已选 ' + activeObjs.length + ' 条明细';
    m.querySelector('#pu-co-kv').innerHTML =
      '<div class="r"><span>取消对象</span><span>' + esc(names.slice(0, 3).join('、')) + (names.length > 3 ? ' 等 ' + names.length + ' 个' : '') + '</span></div>';
    var whyEl = m.querySelector('#pu-co-why');
    var errEl = m.querySelector('#pu-co-err');
    whyEl.value = '';
    errEl.classList.remove('on');

    m.querySelector('[data-role="x"]').onclick = function () { close('pu-can-obj'); };
    m.querySelector('[data-role="ok"]').onclick = function () {
      if (!whyEl.value.trim()) { errEl.textContent = '请填写取消原因'; errEl.classList.add('on'); return; }
      errEl.classList.remove('on');
      var n = P.cancelObjs(pub, activeObjs.map(function (o) { return o.code; }), whyEl.value.trim());
      close('pu-can-obj');
      toast('已取消 ' + n + ' 条明细（对应清单已隐藏）');
      if (cb) cb();
    };
    open('pu-can-obj');
    setTimeout(function () { whyEl.focus(); }, 30);
  }

  /* ── 变更执行人 ───────────────────────────────────────── */
  function owner(pub, codes, cb) {
    if (!pub) return;
    if (!codes || !codes.length) { toast('请先在明细里勾选要变更的对象'); return; }
    var m = mountMask('pu-own',
      '<div class="pu-dlg" role="dialog" aria-modal="true" aria-labelledby="pu-own-t">' +
      '<div class="pu-h"><h3 id="pu-own-t">变更执行人</h3><p id="pu-own-sub"></p></div>' +
      '<div class="pu-b">' +
      '<div class="pu-kv" id="pu-own-kv"></div>' +
      '<div class="pu-fld"><label for="pu-own-who">新的执行人<em>*</em></label>' +
      '<div id="pu-own-who"></div></div>' +
      '<div class="pu-fld"><label for="pu-own-note">备注</label>' +
      '<input class="pu-ctl" id="pu-own-note" type="text" placeholder="可选，写清为什么换人"></div>' +
      '</div>' +
      '<div class="pu-f"><button type="button" class="pu-btn" data-role="x">取消</button>' +
      '<button type="button" class="pu-btn primary" data-role="ok">确认变更</button></div>' +
      '</div>');

    var names = pub.objs.filter(function (o) { return codes.indexOf(o.code) >= 0; })
      .map(function (o) { return o.name; });
    m.querySelector('#pu-own-sub').textContent = pub.name + ' · 已选 ' + codes.length + ' 个对象';
    m.querySelector('#pu-own-kv').innerHTML =
      '<div class="r"><span>对象</span><span>' + esc(names.slice(0, 3).join('、')) + (names.length > 3 ? ' 等 ' + names.length + ' 个' : '') + '</span></div>';

    var sel = m.querySelector('#pu-own-who');
    var selectedName = '';
    if (window.OrgPicker) {
      var staff = OrgPicker.persons();
      var personPicker = OrgPicker.mount(sel, {kind:'person', value:staff.length?staff[0].id:'', placeholder:'请选择执行人', blockInactive:true, onChange:function(id){var p=OrgPicker.persons({includeInactive:true}).find(function(x){return x.id===id;});selectedName=p?p.name:'';}});
      var chosen = staff.find(function(x){return x.id===personPicker.get();}); selectedName=chosen?chosen.name:'';
    } else {
      var staff = P.people();
      sel.innerHTML = '<select class="pu-ctl">' + staff.map(function (x) { return '<option value="' + esc(x.name) + '">' + esc(x.name) + ' · ' + esc(x.role) + '</option>'; }).join('') + '</select>';
      var fallbackSelect=sel.querySelector('select'); selectedName=fallbackSelect.value; fallbackSelect.onchange=function(){selectedName=this.value;};
    }

    m.querySelector('[data-role="x"]').onclick = function () { close('pu-own'); };
    m.querySelector('[data-role="ok"]').onclick = function () {
      P.setOwner(pub, codes, selectedName);
      close('pu-own');
      toast('已将 ' + codes.length + ' 个对象的执行人变更为 ' + selectedName);
      if (cb) cb();
    };
    open('pu-own');
  }

  /* ── 更新任务项 ───────────────────────────────────────── */
  function items(pub, cb) {
    if (!pub) return;
    var catalog = (P.ITEM_CATALOG || []).slice();
    /* 数据里有、目录里没有的，也带出来，避免更新后丢项 */
    (pub.itemNames || []).forEach(function (n) { if (catalog.indexOf(n) < 0) catalog.push(n); });

    var checked = {}, req = {};
    (pub.itemNames || []).forEach(function (n) { checked[n] = true; req[n] = P.itemReq(pub, n); });
    /* 新勾进来的默认必做，用户再按需切成选做 */
    catalog.forEach(function (n) { if (!(n in req)) req[n] = true; });

    var m = mountMask('pu-items',
      '<div class="pu-dlg" role="dialog" aria-modal="true" aria-labelledby="pu-items-t">' +
      '<div class="pu-h"><h3 id="pu-items-t">更新任务项</h3><p id="pu-items-sub"></p></div>' +
      '<div class="pu-b">' +
      '<div class="pu-kv" id="pu-items-kv"></div>' +
      '<div class="pu-fld"><label>任务项<em>*</em></label>' +
      '<div class="pu-items" id="pu-items-list"></div>' +
      '<div class="pu-err" id="pu-items-err">请至少保留 1 个任务项</div></div>' +
      '</div>' +
      '<div class="pu-f"><button type="button" class="pu-btn" data-role="x">取消</button>' +
      '<button type="button" class="pu-btn primary" data-role="ok">保存</button></div>' +
      '</div>');

    m.querySelector('#pu-items-sub').textContent = pub.name + ' · 当前 ' + (pub.itemNames || []).length + ' 项';
    m.querySelector('#pu-items-kv').innerHTML =
      '<div class="r"><span>发布单号</span><span>' + esc(pub.no) + '</span></div>' +
      '<div class="r"><span>执行角色</span><span>' + esc(pub.role) + '</span></div>';

    var listEl = m.querySelector('#pu-items-list');
    var errEl = m.querySelector('#pu-items-err');

    function paint() {
      listEl.innerHTML = catalog.map(function (n) {
        var on = !!checked[n];
        return '<div class="pu-item' + (on ? '' : ' off') + '" data-name="' + esc(n) + '">' +
          '<label class="pu-item-l"><input type="checkbox"' + (on ? ' checked' : '') + '>' +
          '<span>' + esc(n) + '</span></label>' +
          '<button type="button" class="pu-seg' + (req[n] ? ' on' : '') + '"' + (on ? '' : ' disabled') + '>' +
          (req[n] ? '必做' : '选做') + '</button>' +
          '</div>';
      }).join('');

      listEl.querySelectorAll('.pu-item').forEach(function (row) {
        var name = row.getAttribute('data-name');
        var cbx = row.querySelector('input');
        cbx.addEventListener('change', function () {
          checked[name] = cbx.checked;
          if (cbx.checked) errEl.classList.remove('on');
          paint();
        });
        var seg = row.querySelector('.pu-seg');
        if (seg) seg.addEventListener('click', function () {
          req[name] = !req[name];
          paint();
        });
      });
    }
    paint();

    m.querySelector('[data-role="x"]').onclick = function () { close('pu-items'); };
    m.querySelector('[data-role="ok"]').onclick = function () {
      var list = catalog.filter(function (n) { return checked[n]; })
        .map(function (n) { return { name: n, req: !!req[n] }; });
      if (!list.length) { errEl.textContent = '请至少保留 1 个任务项'; errEl.classList.add('on'); return; }
      var res = P.setItems(pub, list);
      close('pu-items');
      toast(res && res.reopened > 0
        ? '任务项已更新 · ' + res.reopened + ' 条已完成清单已重新打开为「执行中」并提醒业务员继续执行'
        : '任务项已更新 · ' + list.length + ' 项');
      if (cb) cb();
    };
    open('pu-items');
  }

  /* ── 通用确认框 ───────────────────────────────────────── */
  function confirmDlg(opts) {
    var m = mountMask('pu-cfm',
      '<div class="pu-dlg" role="dialog" aria-modal="true" aria-labelledby="pu-cfm-t">' +
      '<div class="pu-h"><h3 id="pu-cfm-t"></h3><p id="pu-cfm-sub"></p></div>' +
      '<div class="pu-b" id="pu-cfm-b"></div>' +
      '<div class="pu-f"><button type="button" class="pu-btn" data-role="x">取消</button>' +
      '<button type="button" class="pu-btn ' + (opts.danger ? 'danger' : 'primary') + '" data-role="ok"></button></div>' +
      '</div>');
    m.querySelector('#pu-cfm-t').textContent = opts.title || '确认';
    var sub = m.querySelector('#pu-cfm-sub');
    sub.textContent = opts.sub || '';
    sub.hidden = !opts.sub;
    m.querySelector('#pu-cfm-b').innerHTML = opts.body || '';
    m.querySelector('[data-role="ok"]').textContent = opts.okText || '确定';
    m.querySelector('[data-role="x"]').onclick = function () { close('pu-cfm'); };
    m.querySelector('[data-role="ok"]').onclick = function () {
      close('pu-cfm');
      if (opts.onOk) opts.onOk();
    };
    open('pu-cfm');
  }

  /* ── 对象选择器 ───────────────────────────────────────── */
  function picker(opts) {
    var isSelfPub = !!(opts.pub && opts.pub.exec === 'self');
    if (isSelfPub && window.OrgPicker && typeof OrgPicker.open === 'function') {
      var existingCodes = {}, existingNames = {};
      (opts.pub.objs || []).forEach(function (o) {
        if (o.code) existingCodes[o.code] = true;
        if (o.owner) existingNames[o.owner] = true;
        if (o.name) existingNames[o.name] = true;
      });
      var staff = OrgPicker.persons({ includeInactive: false });
      var disabledIds = staff.filter(function (p) {
        return !!(existingCodes[p.no] || existingNames[p.name]);
      }).map(function (p) { return p.id; });
      var candMap = {};
      if (window.PubData && PubData.candidates) {
        PubData.candidates(opts.pub).forEach(function (r) { candMap[r.code] = r; });
      }
      var regionsList = OrgPicker.regions ? OrgPicker.regions() : [];
      var inferRegion = function (dept) {
        var hit = regionsList.find(function (rg) { return dept && dept.indexOf(rg.replace(/大区$/, '')) === 0; });
        return hit ? hit.replace(/大区$/, '') : '华南';
      };
      OrgPicker.open({
        kind: 'person',
        multi: true,
        title: opts.title || '追加执行人',
        confirmText: opts.okText || '确定追加',
        requireSelection: true,
        disabledIds: disabledIds,
        disabledLabel: '已添加',
        onConfirm: function (ids) {
          var idSet = {};
          (ids || []).forEach(function (id) { idSet[id] = true; });
          var out = staff.filter(function (p) { return idSet[p.id]; }).map(function (p) {
            if (candMap[p.no]) return candMap[p.no];
            return {
              code: p.no,
              name: p.name,
              region: inferRegion(p.dept),
              city: p.dept,
              dept: p.dept,
              owner: p.name
            };
          });
          if (!out.length) return;
          if (opts.onOk) { opts.onOk(out); return; }
          if (opts.pub && window.PubData && PubData.addObjs) {
            PubData.addObjs(opts.pub, out);
            toast('已追加 ' + out.length + ' 名执行人');
            if (opts.onDone) opts.onDone(out);
          }
        }
      });
      return;
    }
    var rows = opts.rows || (opts.pub && window.PubData ? PubData.candidates(opts.pub) : []);
    var picked = {};
    var st = { kw: '', region: '', page: 1, size: 10 };

    var m = mountMask('pu-pick',
      '<div class="pu-dlg wide" role="dialog" aria-modal="true" aria-labelledby="pu-pick-t">' +
      '<div class="pu-h"><h3 id="pu-pick-t"></h3><p id="pu-pick-sub"></p></div>' +
      '<div class="pu-b">' +
      '<div class="pu-tools">' +
      '<div class="pu-sw"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="text" id="pu-pick-kw" placeholder="搜索编码或名称"></div>' +
      '<select class="pu-ctl" id="pu-pick-rg"><option value="">全部大区</option></select>' +
      '</div>' +
      '<div class="pu-ptw"><table class="pu-ptbl"><thead><tr>' +
      '<th class="c"><input type="checkbox" id="pu-pick-all" aria-label="选择本页全部"></th>' +
      '<th style="width:132px">' + (isSelfPub ? '工号' : '对象编码') + '</th><th>' + (isSelfPub ? '执行人' : '对象名称') + '</th><th style="width:88px">大区</th>' +
      '<th style="width:116px">' + (isSelfPub ? '所属部门' : '城市') + '</th><th style="width:96px">执行人</th>' +
      '</tr></thead><tbody id="pu-pick-tb"></tbody></table></div>' +
      '<div class="pu-pf"><span>已选 <b id="pu-pick-n">0</b> 个</span>' +
      '<span class="sp"></span><div class="pu-pg">' +
      '<button type="button" data-p="prev">上一页</button>' +
      '<span id="pu-pick-pg" style="padding:0 4px"></span>' +
      '<button type="button" data-p="next">下一页</button></div></div>' +
      '</div>' +
      '<div class="pu-f"><button type="button" class="pu-btn" data-role="x">取消</button>' +
      '<button type="button" class="pu-btn primary" data-role="ok" disabled>' + (opts.okText || '确定添加') + '</button></div>' +
      '</div>');

    m.querySelector('#pu-pick-t').textContent = opts.title || (isSelfPub ? '追加执行对象（人员）' : '选择对象');
    m.querySelector('#pu-pick-sub').textContent = opts.sub || ('共 ' + rows.length + ' 个可选对象');

    var regions = [];
    rows.forEach(function (r) { if (regions.indexOf(r.region) < 0) regions.push(r.region); });
    var rgSel = m.querySelector('#pu-pick-rg');
    rgSel.innerHTML = '<option value="">全部大区</option>' +
      (window.OrgPicker ? OrgPicker.regionOptions(regions) : regions.map(function(r){return [r,r];})).map(function (r) { return '<option value="' + esc(r[0]) + '">' + esc(r[1]) + '</option>'; }).join('');

    var kwEl = m.querySelector('#pu-pick-kw');
    var tbEl = m.querySelector('#pu-pick-tb');
    var allEl = m.querySelector('#pu-pick-all');
    var nEl = m.querySelector('#pu-pick-n');
    var pgEl = m.querySelector('#pu-pick-pg');
    var okBtn = m.querySelector('[data-role="ok"]');

    function list() {
      return rows.filter(function (r) {
        if (st.region && r.region !== st.region) return false;
        if (st.kw) {
          var hay = (r.code + r.name + r.city).toLowerCase();
          if (hay.indexOf(st.kw.toLowerCase()) < 0) return false;
        }
        return true;
      });
    }

    function render() {
      var l = list();
      var pages = Math.max(1, Math.ceil(l.length / st.size));
      if (st.page > pages) st.page = pages;
      var page = l.slice((st.page - 1) * st.size, st.page * st.size);

      tbEl.innerHTML = page.length ? page.map(function (r) {
        var on = !!picked[r.code];
        return '<tr' + (on ? ' class="on"' : '') + ' data-c="' + esc(r.code) + '">' +
          '<td class="c"><input type="checkbox" data-cb="' + esc(r.code) + '"' + (on ? ' checked' : '') + ' aria-label="选择 ' + esc(r.name) + '"></td>' +
          '<td class="mono">' + esc(r.code) + '</td>' +
          '<td>' + esc(r.name) + '</td>' +
          '<td class="sub">' + esc(r.region) + '</td>' +
          '<td class="sub">' + esc(r.city) + '</td>' +
          '<td class="sub">' + esc(r.owner) + '</td>' +
          '</tr>';
      }).join('') : '<tr><td colspan="6"><div class="pu-empty">没有匹配的对象</div></td></tr>';

      pgEl.textContent = st.page + ' / ' + pages;
      m.querySelector('[data-p="prev"]').disabled = st.page <= 1;
      m.querySelector('[data-p="next"]').disabled = st.page >= pages;

      var pn = page.filter(function (r) { return picked[r.code]; }).length;
      allEl.checked = pn > 0 && pn === page.length;
      allEl.indeterminate = pn > 0 && pn < page.length;
      allEl.disabled = !page.length;

      tbEl.querySelectorAll('input[data-cb]').forEach(function (cb) {
        cb.addEventListener('change', function () {
          var r = rows.filter(function (x) { return x.code === cb.dataset.cb; })[0];
          if (cb.checked) picked[cb.dataset.cb] = r; else delete picked[cb.dataset.cb];
          cb.closest('tr').classList.toggle('on', cb.checked);
          syncCount();
        });
      });

      syncCount();
    }

    function syncCount() {
      var n = Object.keys(picked).length;
      nEl.textContent = n;
      okBtn.disabled = !n;
      okBtn.textContent = (opts.okText || '确定添加') + (n ? '（' + n + '）' : '');
    }

    allEl.addEventListener('change', function () {
      var l = list();
      var page = l.slice((st.page - 1) * st.size, st.page * st.size);
      page.forEach(function (r) {
        if (allEl.checked) picked[r.code] = r; else delete picked[r.code];
      });
      render();
    });
    kwEl.addEventListener('input', function () { st.kw = this.value.trim(); st.page = 1; render(); });
    rgSel.addEventListener('change', function () { st.region = this.value; st.page = 1; render(); });
    m.querySelectorAll('[data-p]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.page += b.dataset.p === 'next' ? 1 : -1;
        render();
      });
    });
    m.querySelector('[data-role="x"]').onclick = function () { close('pu-pick'); };
    okBtn.onclick = function () {
      var out = Object.keys(picked).map(function (k) { return picked[k]; });
      close('pu-pick');
      if (opts.onOk) { opts.onOk(out); return; }
      if (opts.pub && window.PubData && PubData.addObjs) {
        PubData.addObjs(opts.pub, out);
        toast('已追加 ' + out.length + ' 个对象');
        if (opts.onDone) opts.onDone(out);
      }
    };

    render();
    open('pu-pick');
    setTimeout(function () { kwEl.focus(); }, 30);
  }

  g.PubUI = {
    toast: toast,
    extend: extend,
    cancelPub: cancelPub,
    cancelObjs: cancelObjs,
    owner: owner,
    items: items,
    confirm: confirmDlg,
    picker: picker
  };
})(window);
