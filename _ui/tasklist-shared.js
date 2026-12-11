/* ─────────────────────────────────────────────────────────
   任务清单数据 + 列表列定义（唯一真源）
   任务清单列表页、任务发布详情「任务清单」页签都从这里取，
   两处必须长得一样，所以不再各写一份。
   编号口径：一个发布下每个覆盖对象一条清单，编号跨发布全局连续，
   与任务项执行结果的编号（_ui/tasklist-results.js）保持同一套算法。
   ───────────────────────────────────────────────────────── */
(function (g) {
  'use strict';

  var STATUS_NAME = { todo: '未开始', audit: '待审批', sales_audit: '待业务员审核', reject: '待补充', done: '已完成' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function tagClass(s) {
    return s === '已完成' ? 'done' : (s === '待补充' || s === '待业务员审核') ? 'return' : (s === '进行中' || s === '待审批') ? 'run' : 'wait';
  }

  /* pubNo 传了就只出这个发布下的清单，不传就是全量 */
  function rows(pubNo) {
    var pubs = (g.Tenant && Tenant.scoped) ? Tenant.scoped(PubData.all()) : PubData.all();
    var out = [], seq = 0;
    pubs.forEach(function (p) {
      if (p.st === 'wait' || p.st === 'cancel') return;
      (p.objs || []).forEach(function (o) {
        seq++;
        var id = 'TL-' + String(p.no || 'P20261101000').slice(5, 9) + '-' + String(seq).padStart(3, '0');
        var execSide = '业务员执行';
        if (p.storeDelegation && p.storeDelegation.enabled) {
          execSide = o.delegateToStore ? '门店侧执行' : (p.storeDelegation.mode === 'sales' ? '业务员执行（可下放）' : '业务员执行');
        }
        out.push({
          id: id, pub: p, object: o,
          status: STATUS_NAME[o.s] || '未开始',
          execSide: execSide,
          name: p.name, pubNo: p.no, type: p.type,
          businessObject: p.obj, objectName: o.name, objectCode: o.code,
          owner: o.owner, start: p.start, end: p.end
        });
      });
    });
    return pubNo ? out.filter(function (r) { return r.pubNo === pubNo; }) : out;
  }

  function find(id) {
    return rows().filter(function (r) { return r.id === id; })[0] || null;
  }

  /* 某个发布下 对象编码 → 清单编号 */
  function idOfObject(pubNo, code) {
    var hit = rows(pubNo).filter(function (r) { return r.objectCode === code; })[0];
    return hit ? hit.id : '';
  }

  function uniq(list) {
    return list.filter(function (v, i, a) { return a.indexOf(v) === i; });
  }

  function columns() {
    var all = rows();
    var DT = function (s) { return ListKit.dt(s); };
    var TASK_STATUSES = uniq(all.map(function (t) { return t.status; })).map(function (v) { return [v, v]; });
    var TASK_TYPES = uniq(all.map(function (t) { return t.type; }).filter(Boolean)).map(function (v) { return [v, v]; });
    var TASK_OWNERS = (g.OrgPicker ? OrgPicker.persons() : []).map(function (p) { return [p.name, p.name]; });

    return [
      { k: 'id', t: '清单编号', w: '136px', min: 126, pin: 'first',
        cell: function (t) { return '<span class="lk-mono">' + esc(t.id) + '</span>'; },
        text: function (t) { return t.id; }, flt: { type: 'text', label: '清单编号' } },
      { k: 'name', t: '任务名称', w: 'auto', min: 196,
        cell: function (t) { return '<span class="lk-celltx" title="' + esc(t.name) + '">' + esc(t.name) + '</span>'; },
        text: function (t) { return t.name; }, flt: { type: 'text', label: '任务名称' } },
      { k: 'businessObject', t: '业务对象', w: '96px',
        cell: function (t) { return '<span class="lk-celltx" title="' + esc(t.businessObject) + '">' + esc(t.businessObject) + '</span>'; },
        text: function (t) { return t.businessObject; }, flt: { type: 'text', label: '业务对象' } },
      { k: 'objectName', t: '对象名称', w: '204px', min: 186,
        cell: function (t) { return '<span class="lk-celltx" title="' + esc(t.objectName) + '">' + esc(t.objectName) + '</span>'; },
        text: function (t) { return t.objectName; }, flt: { type: 'text', label: '对象名称' } },
      { k: 'objectCode', t: '对象编号', w: '116px', hide: true,
        cell: function (t) { return '<span class="lk-mono">' + esc(t.objectCode) + '</span>'; },
        text: function (t) { return t.objectCode; } },
      { k: 'owner', t: '执行人', w: '100px',
        cell: function (t) { return esc(t.owner); }, text: function (t) { return t.owner; },
        flt: { type: 'person', label: '执行人' } },
      { k: 'execSide', t: '执行归属', w: '148px',
        cell: function (t) {
          var isStore = t.execSide === '门店侧执行';
          return '<span class="lk-st ' + (isStore ? 'run' : 'wait') + '">' + esc(t.execSide) + '</span>';
        },
        text: function (t) { return t.execSide; },
        flt: { type: 'enum', ctl: 'select', label: '执行归属', opts: [['门店侧执行', '门店侧执行'], ['业务员执行（可下放）', '业务员执行（可下放）'], ['业务员执行', '业务员执行']] } },
      { k: 'type', t: '任务类型', w: '128px',
        cell: function (t) { return esc(t.type); }, text: function (t) { return t.type; },
        flt: { type: 'enum', ctl: 'select', label: '任务类型', opts: TASK_TYPES } },
      { k: 'start', t: '开始时间', w: '132px',
        cell: function (t) { return DT(t.start); }, text: function (t) { return t.start; },
        flt: { type: 'date', label: '开始时间' } },
      { k: 'end', t: '截止时间', w: '132px',
        cell: function (t) { return DT(t.end); }, text: function (t) { return t.end; },
        flt: { type: 'date', label: '截止时间' } },
      { k: 'status', t: '执行状态', w: '100px',
        cell: function (t) {
          var cls = tagClass(t.status);
          return '<span class="lk-st ' + (cls === 'done' ? 'done' : cls === 'run' ? 'run' : cls === 'return' ? 'back' : 'wait') + '"><i></i>' + esc(t.status) + '</span>';
        },
        text: function (t) { return t.status; },
        flt: { type: 'enum', ctl: 'select', label: '执行状态', opts: TASK_STATUSES } },
      { k: 'pubNo', t: '任务发布编号', w: '132px', hide: true,
        cell: function (t) { return '<span class="lk-mono">' + esc(t.pubNo) + '</span>'; },
        text: function (t) { return t.pubNo; } },
      /* 审计字段：默认隐藏，可在「列设置」里放开 */
      ...ListKit.auditCols()
    ];
  }

  g.TaskListShared = {
    rows: rows,
    find: find,
    idOfObject: idOfObject,
    columns: columns,
    tagClass: tagClass,
    STATUS_NAME: STATUS_NAME,
    esc: esc
  };
})(window);
