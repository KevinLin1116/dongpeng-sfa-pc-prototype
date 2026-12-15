/* ─────────────────────────────────────────────────────────
   任务类型扩展信息 · 东鹏 SFA
   ---------------------------------------------------------
   新增文件，不改动任何既有原型与共享脚本。

   设计要点：
   1. 执行形式是任务类型的一个定义字段，二选一：
        · 下发型任务   —— 运营发布后派给对象，按清单逐条执行
        · 自主填报型任务 —— 移动端开放入口，业务员自己填报
      不需要单独一套「日常填报」配置对象，也没有频次这类要求。
   2. 入口图标 / 入口排序 / 适用范围（角色、部门、人员）同样是任务类型的基础信息，
      不只服务自主填报型任务。
      其中「角色」维度仍由 _ui/task-type-roles.js 存（发布页要读它），这里只存部门与人员，
      一份数据只有一个写入方，避免两处角色打架。
   3. 自主填报不产生任务清单，提交一次直接落一条任务执行结果（RR-…），
      字段完全按关联任务项的配置来，不在这里另配一份。
   4. 配置表以任务类型 id 为主键，一条任务类型最多一份。
   ───────────────────────────────────────────────────────── */
(function (g) {
  'use strict';

  /* ── 执行形式 ─────────────────────────────────────────── */
  var MODE = {
    assign: { name: '下发型任务',     short: '下发',    desc: '发布后派给对象，按任务清单逐条执行' },
    self:   { name: '自主填报型任务', short: '自主填报', desc: '移动端开放入口，业务员自己填报' }
  };

  /* ── 适用范围：角色 / 部门 / 人员 三个维度 ──────────────── */
  var SCOPE_ROLES = ['业务员', '经销商业务员', '零售经理', '流通经理', '家装经理', '市场经理', '产品经理'];
  var SCOPE_DEPTS = ['浙北子公司', '湖南区域', '华南大区', '广东区域', '华北大区'];

  /* ── 任务类型扩展信息（后台配置对象） ────────────────────
     id 就是任务类型 id，与任务类型列表一一对应。 */
  var TYPES = [
    {
      id: 'store-display', typeId: 'store-display',
      typeName: '产品上样-门店', cat: 'store',
      mode: 'self', icon: 'camera', order: 1,
      scopeDepts: ['浙北子公司', '湖南区域'],
      scopeUsers: [],
      items: ['卫浴物料上刊结果'],
      ver: 'v2', creator: '王敏', createdAt: '2026-09-02 10:14',
      editor: '林文凯', updatedAt: '2026-11-20 15:32'
    },
    {
      id: 'store-comp', typeId: 'store-comp',
      typeName: '竞品信息采集', cat: 'store',
      mode: 'self', icon: 'chart', order: 2,
      scopeDepts: [],
      scopeUsers: [],
      items: ['竞品任务', '竞品品牌'],
      ver: 'v1', creator: '刘畅', createdAt: '2026-10-11 09:40',
      editor: '刘畅', updatedAt: '2026-10-11 09:40'
    },
    {
      id: 'store-empowerment', typeId: 'store-empowerment',
      typeName: '到店赋能', cat: 'store',
      mode: 'self', icon: 'box', order: 3,
      scopeDepts: ['华南大区', '广东区域'],
      scopeUsers: [],
      items: ['到店赋能工作清单'],
      ver: 'v3', creator: '陈静', createdAt: '2026-08-18 16:05',
      editor: '陈静', updatedAt: '2026-11-18 11:20'
    },
    {
      id: 'store-inspect', typeId: 'store-inspect',
      typeName: '门店巡检', cat: 'store',
      mode: 'assign', icon: 'check', order: 4,
      scopeDepts: [],
      scopeUsers: [],
      items: ['卫浴物料上刊结果'],
      ver: 'v1', creator: '王敏', createdAt: '2026-09-12 11:20',
      editor: '王敏', updatedAt: '2026-11-09 14:52'
    }
  ];

  var CAT_NAME = { store: '门店', dealer: '经销商', staff: '人员' };
  var UNIT = { store: '家', dealer: '家', staff: '人' };

  /* ── 工具 ─────────────────────────────────────────────── */
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function hash(s) {
    var h = 2166136261; s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  var STORE_SUFFIX = ['体验店', '旗舰店', '中心店', '专卖店', '形象店'];
  var CITIES = ['长沙', '株洲', '湘潭', '岳阳', '杭州', '宁波', '金华', '温州', '佛山', '东莞'];
  var DEALERS = ['恒美建材', '嘉业陶瓷', '万隆家居', '金鹏建材', '华美装饰'];
  var CREW = ['林文凯', '周小雨', '潘炬', '陈文锋', '吴敏', '李小娟'];

  function objName(cat, h, i) {
    var city = CITIES[h % CITIES.length];
    if (cat === 'dealer') return DEALERS[h % DEALERS.length] + '·' + city;
    if (cat === 'staff') return CREW[h % CREW.length] + '（' + city + '）';
    return '东鹏' + (h % 2 ? '卫浴' : '瓷砖') + '·' + city + STORE_SUFFIX[h % STORE_SUFFIX.length];
  }
  function objCode(cat, h, i) {
    var pre = cat === 'dealer' ? 'DL' : cat === 'staff' ? 'YG' : 'MD';
    return pre + 'HN' + pad(1000 + (h % 8000), 4) + '';
  }

  /* ── 种子填报记录 ────────────────────────────────────
     dayOffset 从今天倒推，铺出真实的填报密度 */
  var SEEDS = [
    { type: 'store-display', d: 0,  t: '09:42', st: 'done',  owner: '林文凯', k: 1 },
    { type: 'store-display', d: 0,  t: '16:18', st: 'audit', owner: '周小雨', k: 2 },
    { type: 'store-display', d: 1,  t: '10:05', st: 'done',  owner: '林文凯', k: 3 },
    { type: 'store-display', d: 1,  t: '15:36', st: 'reject',owner: '潘炬',   k: 4 },
    { type: 'store-display', d: 2,  t: '11:20', st: 'done',  owner: '陈文锋', k: 5 },
    { type: 'store-display', d: 3,  t: '17:02', st: 'done',  owner: '林文凯', k: 6 },
    { type: 'store-display', d: 5,  t: '09:15', st: 'done',  owner: '吴敏',   k: 7 },
    { type: 'store-display', d: 6,  t: '14:40', st: 'done',  owner: '林文凯', k: 8 },
    { type: 'store-display', d: 8,  t: '10:30', st: 'done',  owner: '李小娟', k: 9 },
    { type: 'store-display', d: 11, t: '16:45', st: 'done',  owner: '林文凯', k: 10 },
    { type: 'store-comp',    d: 0,  t: '11:08', st: 'done',  owner: '林文凯', k: 11 },
    { type: 'store-comp',    d: 0,  t: '18:22', st: 'done',  owner: '潘炬',   k: 12 },
    { type: 'store-comp',    d: 2,  t: '10:44', st: 'done',  owner: '林文凯', k: 13 },
    { type: 'store-comp',    d: 4,  t: '13:09', st: 'done',  owner: '陈文锋', k: 14 },
    { type: 'store-comp',    d: 7,  t: '09:31', st: 'done',  owner: '周小雨', k: 15 },
    { type: 'store-comp',    d: 9,  t: '15:12', st: 'done',  owner: '林文凯', k: 16 },
    { type: 'store-empowerment', d: 2,  t: '16:30', st: 'done',   owner: '陈静',  k: 20 },
    { type: 'store-empowerment', d: 6,  t: '10:12', st: 'done',   owner: '赵磊',  k: 21 },
    { type: 'store-empowerment', d: 12, t: '14:55', st: 'reject', owner: '陈静',  k: 22 }
  ];

  function today() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function dayStr(off) {
    var d = today(); d.setDate(d.getDate() - off);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2);
  }

  function build() {
    /* 编号全局连号（按提交时间正序发号），与任务执行结果的 TR 口径一致：
       同一笔填报在不同类型下也不会撞号 */
    var rows = SEEDS.map(function (s) {
      var it = TYPES.filter(function (x) { return x.typeId === s.type; })[0];
      var h = hash(it.typeId + '#' + s.k);
      var date = dayStr(s.d);
      return {
        short: date.slice(5, 7) + date.slice(8, 10),
        date: date,
        __it: it, __h: h, __s: s
      };
    }).sort(function (a, b) {
      var ka = a.date + ' ' + a.__s.t, kb = b.date + ' ' + b.__s.t;
      return ka < kb ? -1 : ka > kb ? 1 : 0;
    });
    return rows.map(function (row, i) {
      var it = row.__it, h = row.__h, s = row.__s;
      var date = row.date;
      return {
        id: 'RC-' + row.short + '-' + pad(i + 1, 3),
        typeId: it.typeId, typeName: it.typeName, cat: it.cat,
        itemNames: it.items.slice(),
        objectName: objName(it.cat, h, s.k),
        objectCode: objCode(it.cat, h, s.k),
        owner: s.owner,
        status: s.st === 'done' ? '已完成' : s.st === 'audit' ? '审核中' : '待更正',
        submittedAt: date + ' ' + s.t,
        rev: it.ver
      };
    }).sort(function (a, b) { return a.submittedAt < b.submittedAt ? 1 : -1; });
  }

  var KEY = 'sfa.resident.v3';
  var recs = null;
  function load() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (raw) { var a = JSON.parse(raw); if (Array.isArray(a) && a.length) return a; }
    } catch (e) {}
    return build();
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(recs)); } catch (e) {} }
  function all() { if (!recs) recs = load(); return recs; }

  /* ── 任务类型扩展信息读写 ─────────────────────────────── */
  function items() { return TYPES.slice(); }
  /* 移动端只给「自主填报型任务」开入口 */
  function selfTypes() {
    return TYPES.filter(function (x) { return x.mode === 'self'; })
      .sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
  }
  function item(id) { return TYPES.filter(function (x) { return x.typeId === id; })[0] || null; }
  function cfg(typeId) { return item(typeId); }
  function nowStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2) +
      ' ' + pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2);
  }
  /* 任务类型编辑页保存时调用：有则合并，无则补一条 */
  function setCfg(typeId, patch) {
    var o = cfg(typeId);
    if (o) {
      Object.keys(patch).forEach(function (k) { if (patch[k] !== undefined) o[k] = patch[k]; });
      o.editor = '林文凯'; o.updatedAt = nowStr();
      return o;
    }
    o = {
      id: typeId, typeId: typeId, typeName: '', cat: 'store',
      mode: 'assign', icon: 'edit', order: 99, scopeDepts: [], scopeUsers: [],
      items: [], ver: 'v1',
      creator: '林文凯', createdAt: nowStr(), editor: '林文凯', updatedAt: nowStr()
    };
    Object.keys(patch).forEach(function (k) { if (patch[k] !== undefined) o[k] = patch[k]; });
    TYPES.push(o);
    return o;
  }

  /* ── 台账口径：不复用「完成率」。
     自主填报没有分母，只统计累计条数、覆盖对象、今日条数、最近一次。 ── */
  function stats(typeId) {
    var list = all().filter(function (r) { return r.typeId === typeId; });
    var objs = {};
    list.forEach(function (r) { objs[r.objectCode] = 1; });
    var d0 = dayStr(0);
    return {
      total: list.length,
      objects: Object.keys(objs).length,
      today: list.filter(function (r) { return r.submittedAt.slice(0, 10) === d0; }).length,
      done: list.filter(function (r) { return r.status === '已完成'; }).length,
      last: list.length ? list[0].submittedAt : ''
    };
  }

  function records(id) {
    var list = all();
    return id ? list.filter(function (r) { return r.typeId === id; }) : list;
  }

  function add(o) {
    var it = item(o.typeId);
    if (!it) return null;
    var d = new Date();
    var short = pad(d.getMonth() + 1, 2) + pad(d.getDate(), 2);
    var n = all().filter(function (r) { return r.id.slice(3, 7) === short; }).length + 1;
    var rec = {
      id: 'RC-' + short + '-' + pad(n, 3),
      typeId: it.typeId, typeName: it.typeName, cat: it.cat,
      itemNames: it.items.slice(),
      objectName: o.objectName, objectCode: o.objectCode,
      owner: o.owner || '林文凯',
      status: '已完成',
      submittedAt: d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2) +
        ' ' + pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2),
      rev: it.ver,
      /* 移动端提交时填的字段值（按任务项名分组）；没填就跑样例值 */
      values: o.values || null
    };
    all().unshift(rec);
    save();
    return rec;
  }

  function approvalOf(st, itemName) {
    if (st === '已完成') return (itemName === '竞品任务' || itemName === '竞品品牌' || itemName === '到店赋能工作清单') ? '无需审批' : '已通过';
    if (st === '审核中') return '审核中';
    if (st === '待更正') return '已驳回';
    return '无需审批';
  }

  /* ── 产出「任务执行结果」 ─────────────────────────────
     自主填报不经任务发布、也不经任务清单：
     业务员在移动端提交一次，就直接落一条任务执行结果，
     字段完全按任务项配置来（不在这里另配一份字段）。
     一条填报若含多个任务项，则按任务项各出一条结果，与派发口径一致。 */
  function resultRows() {
    var out = [];
    all().forEach(function (r) {
      r.itemNames.forEach(function (name, i) {
        var st = r.status === '已完成' ? '已完成' : (r.status === '审核中' || r.status === '待审批') ? '审核中' : '待更正';
        var f = TaskItemResultSamples.fields(name);
        var v = TaskItemResultSamples.values(name, st);
        var o = {};
        f.forEach(function (x, j) { o[x.key] = v[j] || '—'; });
        var real = (r.values && r.values[name]) || null;
        if (real) Object.keys(real).forEach(function (k) {
          if (real[k] !== '' && real[k] != null) o[k] = real[k];
        });
        out.push({
          resultId: 'RR-' + r.id.slice(3) + '-' + pad(i + 1, 2),
          /* 没有任务清单：这一列在列表里就是空 */
          taskListId: '',
          taskItemId: TaskItemResultSamples.idForName(name) || ('custom-' + i),
          taskItemName: name,
          taskName: r.typeName,
          releaseId: '',
          businessObjectType: CAT_NAME[r.cat] || '门店',
          businessObjectId: r.objectCode,
          businessObjectName: r.objectName,
          region: '湖南',
          assignee: r.owner,
          startAt: '', dueAt: '',
          executionStatus: st,
          approvalStatus: approvalOf(st, name),
          submittedAt: r.submittedAt,
          fields: f, values: o,
          schemaVersion: r.rev || 'V1',
          isExample: true,
          src: 'resident', srcName: '自主填报',
          typeId: r.typeId, recId: r.id
        });
      });
    });
    return out;
  }

  /* 执行结果：一条填报下按任务项展开，与派发任务的 TR 编号区分开用 RR 前缀 */
  function results(recId) {
    var rec = all().filter(function (r) { return r.id === recId; })[0];
    if (!rec) return [];
    return rec.itemNames.map(function (name, i) {
      var st = rec.status === '已完成' ? '已完成' : (rec.status === '审核中' || rec.status === '待审批') ? '审核中' : '待更正';
      var f = TaskItemResultSamples.fields(name);
      var v = TaskItemResultSamples.values(name, st);
      var o = {}; f.forEach(function (x, j) { o[x.key] = v[j] || '—'; });
      return {
        resultId: 'RR-' + rec.id.slice(3) + '-' + pad(i + 1, 2),
        taskListId: rec.id,
        taskItemId: TaskItemResultSamples.idForName(name) || ('custom-' + i),
        taskItemName: name,
        taskName: rec.typeName,
        releaseId: '',
        businessObjectType: CAT_NAME[rec.cat] || '门店',
        businessObjectId: rec.objectCode,
        businessObjectName: rec.objectName,
        region: '湖南',
        assignee: rec.owner,
        startAt: '', dueAt: '',
        executionStatus: st,
        approvalStatus: approvalOf(st, name),
        submittedAt: rec.submittedAt,
        fields: f,
        values: o,
        schemaVersion: rec.rev || 'V1',
        isExample: true
      };
    });
  }

  function reset() {
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    recs = build(); save(); return recs;
  }

  g.ResidentData = {
    MODE: MODE, CAT_NAME: CAT_NAME, UNIT: UNIT,
    SCOPE_ROLES: SCOPE_ROLES, SCOPE_DEPTS: SCOPE_DEPTS, CREW: CREW,
    items: items, selfTypes: selfTypes, item: item, cfg: cfg, setCfg: setCfg,
    records: records, stats: stats, add: add,
    resultRows: resultRows, results: results, reset: reset
  };
})(window);
