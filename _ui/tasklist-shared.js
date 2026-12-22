/* ─────────────────────────────────────────────────────────
   任务清单数据 + 列表列定义（唯一真源）
   任务清单列表页、任务发布详情「任务清单」页签都从这里取，
   两处必须长得一样，所以不再各写一份。
   编号口径：一个发布下每个覆盖对象一条清单，编号跨发布全局连续，
   与任务项执行结果的编号（_ui/tasklist-results.js）保持同一套算法。
   ───────────────────────────────────────────────────────── */
(function (g) {
  'use strict';

  /* 任务清单执行状态（7 态） */
  var STATUS_NAME = {
    ready: '待开始',
    todo: '待执行',
    doing: '执行中',
    audit: '审核中',
    sales_audit: '审核中',
    correct: '待更正',
    reject: '待更正',
    done: '已完成',
    cancel: '已取消'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 执行状态克制配色 */
  function tagClass(s) {
    if (s === '已完成') return 'done';
    if (s === '执行中') return 'run';
    if (s === '审核中') return 'wait';
    if (s === '待更正') return 'err';
    return 'off';
  }

  /* 逾期状态渲染：未逾期使用中性胶囊标签，与其他状态徽标保持一致 */
  function overdueHtml(ov) {
    if (ov === '逾期中') return '<span class="lk-st wait">' + esc(ov) + '</span>';
    if (ov === '已逾期') return '<span class="lk-st err">' + esc(ov) + '</span>';
    return '<span class="lk-st off">' + esc(ov || '未逾期') + '</span>';
  }

  function deptOf(owner, region) {
    var persons = (g.OrgData && Array.isArray(g.OrgData.PERSONS)) ? g.OrgData.PERSONS : [];
    var hit = persons.find(function (x) { return x.name === owner; });
    if (hit && hit.dept) return hit.dept;
    if (!region) return '—';
    return /大区$/.test(region) ? region : (region + '大区');
  }

  /* pubNo 传了就只出这个发布下的清单，不传就是全量；
     「待下发」尚未生成清单，「已取消」（整单或单个明细）在清单列表隐藏（逻辑删除，非物理删） */
  function rows(pubNo) {
    var pubs = (g.Tenant && Tenant.scoped) ? Tenant.scoped(PubData.all()) : PubData.all();
    var out = [], daySeq = {}, nowMs = Date.now();
    pubs.forEach(function (p) {
      var pst = PubData.normalizePubState ? PubData.normalizePubState(p.st) : p.st;
      if (pst === 'wait' || pst === 'cancel') return;
      var yymmdd = PubData.dateCode ? PubData.dateCode(p) : '261101';
      (p.objs || []).forEach(function (o) {
        daySeq[yymmdd] = (daySeq[yymmdd] || 0) + 1;
        var ost = PubData.normalizeObjState ? PubData.normalizeObjState(o.s) : o.s;
        if (ost === 'cancel') return;
        var id = 'TL-' + yymmdd + '-' + String(daySeq[yymmdd]).padStart(5, '0');
        var execSide = '业务员执行';
        if (p.storeDelegation && p.storeDelegation.enabled) {
          execSide = o.delegateToStore ? '门店侧执行' : (p.storeDelegation.mode === 'sales' ? '业务员执行（可下放）' : '业务员执行');
        }
        var status = pst === 'ready' ? '待开始' : (STATUS_NAME[ost] || '待执行');
        var ov = PubData.overdueStatus ? PubData.overdueStatus(o, p, nowMs) : '未逾期';
        out.push({
          id: id, pub: p, object: o,
          status: status,
          overdueStatus: ov,
          execSide: execSide,
          name: p.name, pubNo: p.no, type: p.type,
          itemNames: (p.itemNames || []).slice(),
          items: (p.itemNames || []).join('、') || '—',
          businessObject: p.obj, objectName: o.name, objectCode: o.code,
          owner: o.owner, execDept: deptOf(o.owner, o.region),
          start: p.start, end: p.end, lateEnd: p.lateEnd || ''
        });
      });
    });
    return pubNo ? out.filter(function (r) { return r.pubNo === pubNo; }) : out;
  }

  function find(id) {
    return rows().filter(function (r) { return r.id === id; })[0] || null;
  }

  function idOfObject(pubNo, code) {
    var hit = rows(pubNo).filter(function (r) { return r.objectCode === code; })[0];
    return hit ? hit.id : '';
  }

  function uniq(list) {
    return list.filter(function (v, i, a) { return a.indexOf(v) === i; });
  }

  function columns(opts) {
    opts = opts || {};
    var all = rows();
    var DT = function (s) { return ListKit.dt(s); };
    var TASK_STATUSES = ['待开始', '待执行', '执行中', '审核中', '待更正', '已完成'].map(function (v) { return [v, v]; });
    var OVERDUE_OPTS = [['未逾期', '未逾期'], ['逾期中', '逾期中'], ['已逾期', '已逾期']];
    var TASK_TYPES = uniq(all.map(function (t) { return t.type; }).filter(Boolean)).map(function (v) { return [v, v]; });
    var TASK_ITEMS = uniq([].concat.apply([], all.map(function (t) { return t.itemNames || []; }))).map(function (v) { return [v, v]; });

    var cols = [
      { k: 'id', t: '清单编号', w: '154px', min: 146, pin: 'first',
        cell: function (t) { return '<span class="lk-mono">' + esc(t.id) + '</span>'; },
        text: function (t) { return t.id; }, flt: { type: 'text', label: '清单编号' } },
      { k: 'name', t: '任务名称', w: 'auto', min: 186,
        cell: function (t) { return '<span class="lk-celltx" title="' + esc(t.name) + '">' + esc(t.name) + '</span>'; },
        text: function (t) { return t.name; }, flt: { type: 'text', label: '任务名称' } },
      { k: 'businessObject', t: '业务对象', w: '92px',
        cell: function (t) { return '<span class="lk-celltx" title="' + esc(t.businessObject) + '">' + esc(t.businessObject) + '</span>'; },
        text: function (t) { return t.businessObject; }, flt: { type: 'text', label: '业务对象' } },
      { k: 'objectName', t: '对象名称', w: '196px', min: 176,
        cell: function (t) {
          if (t.pub && t.pub.exec === 'self') return '<span style="color:var(--c-text-3)">—</span>';
          return '<span class="lk-celltx" title="' + esc(t.objectName) + '">' + esc(t.objectName) + '</span>';
        },
        text: function (t) { return (t.pub && t.pub.exec === 'self') ? '' : t.objectName; },
        flt: { type: 'text', label: '对象名称' } },
      { k: 'objectCode', t: '对象编号', w: '116px', min: 108,
        cell: function (t) { return '<span class="lk-mono">' + esc(t.objectCode) + '</span>'; },
        text: function (t) { return t.objectCode; },
        flt: { type: 'text', label: '对象编码', ph: '请输入对象编码' } },
      { k: 'owner', t: '执行人', w: '96px',
        cell: function (t) { return esc(t.owner); }, text: function (t) { return t.owner; },
        flt: { type: 'person', multi: true, label: '执行人' } },
      { k: 'execDept', t: '执行人部门', w: '116px', min: 100, hide: true,
        cell: function (t) { return esc(t.execDept || '—'); }, text: function (t) { return t.execDept || ''; },
        flt: { type: 'dept', multi: true, label: '执行人部门' } },
      { k: 'type', t: '任务类型', w: '124px',
        cell: function (t) { return esc(t.type); }, text: function (t) { return t.type; },
        flt: { type: 'enum', ctl: 'select', label: '任务类型', opts: TASK_TYPES } },
      { k: 'items', t: '任务项', w: '160px', min: 136,
        cell: function (t) { return '<span class="lk-celltx" title="' + esc(t.items) + '">' + esc(t.items) + '</span>'; },
        text: function (t) { return t.items; },
        flt: { type: 'enum', ctl: 'multi', label: '任务项', opts: TASK_ITEMS,
          match: function (t, arr) { return (t.itemNames || []).some(function (n) { return arr.map(String).indexOf(n) >= 0; }); } } },
      { k: 'start', t: '开始时间', w: '146px', min: 140,
        cell: function (t) { return DT(t.start); }, text: function (t) { return t.start; },
        flt: { type: 'date', label: '开始时间' } },
      { k: 'end', t: '截止时间', w: '146px', min: 140,
        cell: function (t) { return DT(t.end); }, text: function (t) { return t.end; },
        flt: { type: 'date', label: '截止时间' } },
      { k: 'status', t: '执行状态', w: '96px',
        cell: function (t) {
          return '<span class="lk-st ' + tagClass(t.status) + '">' + esc(t.status) + '</span>';
        },
        text: function (t) { return t.status; },
        flt: { type: 'enum', ctl: 'select', label: '执行状态', opts: TASK_STATUSES } },
      { k: 'overdueStatus', t: '逾期状态', w: '92px',
        cell: function (t) { return overdueHtml(t.overdueStatus); },
        text: function (t) { return t.overdueStatus; },
        flt: { type: 'enum', ctl: 'select', label: '逾期状态', opts: OVERDUE_OPTS } },
      { k: 'execSide', t: '执行归属', w: '144px', hide: true,
        cell: function (t) {
          var isStore = t.execSide === '门店侧执行';
          return '<span class="lk-st ' + (isStore ? 'run' : 'off') + '">' + esc(t.execSide) + '</span>';
        },
        text: function (t) { return t.execSide; },
        flt: { type: 'enum', ctl: 'select', label: '执行归属', opts: [['门店侧执行', '门店侧执行'], ['业务员执行（可下放）', '业务员执行（可下放）'], ['业务员执行', '业务员执行']] } },
      { k: 'pubNo', t: '任务发布编号', w: '146px', min: 138, hide: true,
        cell: function (t) { return '<span class="lk-mono">' + esc(t.pubNo) + '</span>'; },
        text: function (t) { return t.pubNo; } },
      ...ListKit.auditCols()
    ];
    return opts.hideObjectName ? cols.filter(function (c) { return c.k !== 'objectName'; }) : cols;
  }

  g.TaskListShared = {
    rows: rows,
    find: find,
    idOfObject: idOfObject,
    columns: columns,
    tagClass: tagClass,
    overdueHtml: overdueHtml,
    STATUS_NAME: STATUS_NAME,
    esc: esc
  };
})(window);
