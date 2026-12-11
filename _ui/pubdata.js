/* ─────────────────────────────────────────────────────────
   任务发布数据层 · 东鹏 SFA
   列表页与详情页共用：数据模型、明细生成、状态统计、变更动作
   变更写在 sessionStorage，页面间跳转保持（刷新即恢复种子数据）
   ───────────────────────────────────────────────────────── */
(function (g) {
  'use strict';

  var KEY = 'sfa.pubdata.v7';

  /* 发布状态 */
  var ST = { wait: '待下发', run: '进行中', done: '已完成', cancel: '已取消' };
  /* 对象执行状态 */
  var OS = { done: '已通过', audit: '待审批', sales_audit: '待业务员审核', reject: '已驳回', todo: '未提交' };

  var REGION_CITY = {
    '华南': ['深圳', '广州', '东莞', '佛山', '珠海', '中山', '惠州'],
    '华东': ['上海', '杭州', '南京', '苏州', '宁波', '合肥', '无锡'],
    '华北': ['北京', '天津', '石家庄', '济南', '青岛', '太原'],
    '西南': ['成都', '重庆', '昆明', '贵阳', '绵阳'],
    '华中': ['武汉', '长沙', '郑州', '南昌'],
    '西北': ['西安', '兰州', '乌鲁木齐', '银川']
  };
  var RC = { '华南': 'HN', '华东': 'HD', '华北': 'HB', '西南': 'XN', '华中': 'HZ', '西北': 'XB' };
  var SUFFIX = ['旗舰店', '中心店', '体验店', '专卖店', '形象店', '直营店'];
  var OWNERS = ['张伟', '李娜', '王芳', '刘洋', '陈静', '赵磊', '周涛', '吴敏', '徐强', '孙丽', '马超', '朱琳', '何静', '高峰', '邱敏', '雷鸣'];
  var ROLES = ['门店责任业务员', '门店主管', '区域经理', '经销商操盘手'];
  var DEALER = ['恒美建材', '嘉业陶瓷', '万隆家居', '金鹏建材', '华美装饰', '宏发陶瓷', '正大建材', '盛世建材', '联创建材', '兴业陶瓷'];

  /* 任务项目录：详情页「更新任务项」从这里勾选 */
  var ITEM_CATALOG = ['卫浴物料上刊结果', '竞品任务', '竞品品牌', '集训任务', '到店赋能工作清单'];

  /* 种子发布：total 表示覆盖对象数，明细按此数量生成
     vis 下发 / start 开始 / end 截止 三个时点分开给，列表与详情都按「年月日时分」展示
     exec: 'assign' 指定对象派给执行人（默认）/ 'self' 只圈执行人、由他们自选对象 */
  var META = [
    {
      no: 'P20261209001', tenant: 'tile', name: '12 月瓷砖新品上样打卡 · 华南', type: '产品上样-门店', obj: '门店', total: 18,
      role: '门店责任业务员', items: '1 项', regions: ['华南', '华东'],
      itemNames: ['产品上样打卡'],
      storeDelegation: { enabled: true, mode: 'publisher', reviewBySales: true, delegateScope: 'partial' },
      start: '2026-12-09 09:00', end: '2026-12-20 23:59', vis: '2026-12-09 08:30',
      st: 'run', by: '陈志强', src: '按明细 · 发布者指定下放门店',
      mix: { done: .35, sales_audit: .35, reject: .10, todo: .20 },
      createdAt: '2026-12-08 17:20', updatedBy: '陈志强', updatedAt: '2026-12-10 11:05',
      logs: ['2026-12-10 11:05 · 发布者指定部分门店下放到门店侧执行，门店提交后须经业务员审核通过方算完成 · 陈志强']
    },
    {
      no: 'P20261210002', tenant: 'tile', name: '12 月终端门店形象巡检 · 华东', type: '门店巡检', obj: '门店', total: 14,
      role: '门店责任业务员', items: '1 项', regions: ['华东', '华南'],
      itemNames: ['到店赋能工作清单'],
      storeDelegation: { enabled: true, mode: 'sales', reviewBySales: true, delegateScope: 'sales' },
      start: '2026-12-10 09:00', end: '2026-12-25 23:59', vis: '2026-12-10 08:30',
      st: 'run', by: '陈志强', src: '按条件筛 · 授权业务员自主下放',
      mix: { done: .25, sales_audit: .35, reject: .05, todo: .35 },
      createdAt: '2026-12-09 16:40', updatedBy: '—', updatedAt: '—',
      logs: ['2026-12-10 08:30 · 任务全量下发给业务员，支持业务员自行决定是否下放到门店侧执行；门店执行后需业务员审核完成 · 陈志强']
    },
    {
      no: 'P20261112008', name: '11 月物料上样打卡 · 华东', type: '产品上样-门店', obj: '门店',
      exec: 'self', people: 24, minObj: 2, scopeText: '本人负责的门店',
      role: '—', items: '1 项', regions: ['华东', '华南'],
      itemNames: ['卫浴物料上刊结果'],
      start: '2026-11-13 09:00', end: '2026-11-22 23:59', vis: '2026-11-12 16:10',
      st: 'run', by: '林文凯', src: '执行人自选 · 本人负责的门店',
      mix: { done: .58, audit: .17, reject: .05, todo: .20 },
      createdAt: '2026-11-11 17:20', updatedBy: '—', updatedAt: '—',
      logs: []
    },
    {
      no: 'P20261107001', name: '11 月卫浴物料上刊 · 华南', type: '产品上样-门店', obj: '门店', total: 1284,
      role: '门店责任业务员', items: '1 项', regions: ['华南', '华东', '西南'],
      itemNames: ['卫浴物料上刊结果'],
      start: '2026-11-08 09:00', end: '2026-11-17 23:59', vis: '2026-11-07 17:30',
      st: 'run', by: '林文凯', src: '按条件筛 · 3 个条件', mix: { done: .62, audit: .11, reject: .03, todo: .24 },
      createdAt: '2026-11-06 15:30', updatedBy: '林文凯', updatedAt: '2026-11-09 10:12',
      logs: ['2026-11-09 10:12 · 延长截止时间 2026-11-15 23:59 → 2026-11-17 23:59 · 林文凯']
    },
    {
      no: 'P20261107002', name: '竞品信息采集 · 华东', type: '竞品信息采集', obj: '门店', total: 386,
      role: '门店责任业务员', items: '2 项', regions: ['华东', '华中'],
      itemNames: ['竞品任务', '竞品品牌'],
      start: '2026-11-10 09:00', end: '2026-11-20 23:59', vis: '2026-11-10 09:00',
      st: 'wait', by: '林文凯', src: '按明细 · 导入 Excel', mix: { done: 0, audit: 0, reject: 0, todo: 1 },
      createdAt: '2026-11-09 16:05', updatedBy: '—', updatedAt: '—',
      logs: []
    },
    {
      no: 'P20261105003', name: '11 月卫浴集训活动 · 华南', type: '集训活动', obj: '门店', total: 42,
      role: '经销商操盘手', items: '1 项', regions: ['华南', '华北', '西南'],
      itemNames: ['集训任务'],
      start: '2026-11-06 09:00', end: '2026-11-15 23:59', vis: '2026-11-05 16:20',
      st: 'done', by: '王敏', src: '按明细 · 手动添加', mix: { done: 1, audit: 0, reject: 0, todo: 0 },
      createdAt: '2026-11-04 10:20', updatedBy: '王敏', updatedAt: '2026-11-08 14:05',
      logs: ['2026-11-07 09:30 · 追加任务对象 6 个（恒美建材·深圳 等） · 王敏',
             '2026-11-08 14:05 · 变更执行人 12 个为 赵磊 · 王敏']
    },
    {
      no: 'P20261101004', name: '到店赋能工作 · 华南', type: '到店赋能', obj: '门店', total: 128,
      role: '门店主管', items: '1 项', regions: ['华南', '华东', '华北'],
      itemNames: ['到店赋能工作清单'],
      start: '2026-11-02 09:00', end: '2026-11-08 23:59', vis: '2026-11-01 15:40',
      st: 'run', by: '林文凯', src: '按抽样 · 10% · 128 个', mix: { done: .88, audit: .04, reject: .01, todo: .07 },
      createdAt: '2026-10-31 16:40', updatedBy: '—', updatedAt: '—',
      logs: []
    },
    {
      no: 'P20261028005', name: '双十一物料上刊复核 · 华北', type: '产品上样-门店', obj: '门店', total: 240,
      role: '门店责任业务员', items: '1 项', regions: ['华南', '华北'],
      itemNames: ['卫浴物料上刊结果'],
      start: '2026-10-29 09:00', end: '2026-11-05 23:59', vis: '2026-10-28 17:10',
      st: 'done', by: '陈静', src: '按条件筛 · 2 个条件', mix: { done: 1, audit: 0, reject: 0, todo: 0 },
      createdAt: '2026-10-27 15:10', updatedBy: '陈静', updatedAt: '2026-11-01 11:20',
      logs: ['2026-11-01 11:20 · 移除任务对象 4 个（东鹏瓷砖·深圳中心店 等） · 陈静']
    },
    {
      no: 'P20261024006', name: '区域竞品活动采集 · 西南', type: '竞品信息采集', obj: '门店', total: 36,
      role: '门店主管', items: '1 项', regions: ['西南', '华中'],
      itemNames: ['竞品任务'],
      start: '2026-10-25 09:00', end: '2026-10-27 23:59', vis: '2026-10-24 14:00',
      st: 'cancel', by: '赵磊', src: '按抽样 · 固定 36 个', mix: { done: .78, audit: .05, reject: .03, todo: .14 },
      createdAt: '2026-10-23 09:30', updatedBy: '赵磊', updatedAt: '2026-10-27 09:02',
      logs: ['2026-10-25 16:40 · 延长截止时间 2026-10-26 23:59 → 2026-10-27 23:59 · 赵磊',
             '2026-10-27 09:02 · 任务取消，未完成 8 个对象作废 · 赵磊']
    },
    {
      no: 'P20261022009', name: '经销商库存盘点 · 华南', type: '经销商库存盘点', obj: '经销商',
      exec: 'self', people: 12, minObj: 3, scopeText: '我指定范围 · 2 个条件',
      role: '—', items: '1 项', regions: ['华南', '华东'],
      itemNames: ['到店赋能工作清单'],
      start: '2026-10-23 09:00', end: '2026-11-01 23:59', vis: '2026-10-22 11:00',
      st: 'done', by: '陈静', src: '执行人自选 · 我指定范围',
      mix: { done: 1, audit: 0, reject: 0, todo: 0 },
      createdAt: '2026-10-21 15:40', updatedBy: '—', updatedAt: '—',
      logs: []
    },
    {
      no: 'P20261019007', name: '门店集训开展与反馈 · 华东', type: '集训活动', obj: '门店', total: 60,
      role: '门店责任业务员', items: '1 项', regions: ['华东', '华中'],
      itemNames: ['集训任务'],
      start: '2026-10-20 09:00', end: '2026-10-31 23:59', vis: '2026-10-19 11:20',
      st: 'done', by: '刘洋', src: '按条件筛 · 1 个条件', mix: { done: 1, audit: 0, reject: 0, todo: 0 },
      createdAt: '2026-10-18 14:20', updatedBy: '—', updatedAt: '—',
      logs: []
    }
  ];

  /* ── 工具 ─────────────────────────────────────────────── */
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function hash(s) {
    var h = 2166136261; s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function stamp() {
    var d = new Date(), p = function (x) { return pad(x, 2); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
      ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  /* 旧数据里的 MM-DD 记录补上年份，保证时间线排序与展示一致 */
  function normLog(s) {
    return /^\d{2}-\d{2} \d{2}:\d{2}$/.test(String(s).slice(0, 11))
      ? new Date().getFullYear() + '-' + s : s;
  }
  function addDays(iso, n) {
    var d = new Date(String(iso).replace(' ', 'T'));
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2);
  }

  /* ── 明细生成 ─────────────────────────────────────────── */
  function mkName(obj, region, city, h, i) {
    if (obj === '门店') return '东鹏瓷砖·' + city + SUFFIX[h % SUFFIX.length];
    if (obj === '经销商') return DEALER[h % DEALER.length] + '·' + city;
    return OWNERS[h % OWNERS.length] + '（' + city + '）';
  }
  function mkCode(obj, region, i) {
    var pre = obj === '门店' ? 'MD' : obj === '经销商' ? 'DL' : 'YG';
    return pre + RC[region] + pad(i + 1, 4);
  }

  /* 自选模式：发布时只圈人，对象由执行人认领出来。
     crew = 执行人（认领几个 / 已提交几个），objs = 认领出来的执行单元（每人每个对象一条）。
     统计口径走人数：分母 = 执行人，提交数 ≥ 每人最少完成才算达标。 */
  var CREW_NAMES = OWNERS.concat(['吴静', '刘敏', '张敏', '李强', '王强', '陈晨', '杨帆', '黄磊']);

  function buildSelf(m, p) {
    p.exec = 'self';
    p.minObj = m.minObj;
    p.scopeText = m.scopeText;
    var crew = [], gi = 0;
    for (var i = 0; i < m.people; i++) {
      var h = hash(p.no + '#' + i + 'c');
      var region = p.regions[i % p.regions.length];
      var claims = m.minObj + (h % 2);
      var sub;
      if (m.st === 'wait') sub = 0;
      else if (m.st === 'done') sub = claims;
      else {
        var r = (hash(p.no + '#' + i + 's') % 1000) / 1000, a = 0;
        if (r < (a += m.mix.done)) sub = claims;
        else if (r < (a += m.mix.audit)) sub = claims;
        else if (r < (a += m.mix.reject)) sub = Math.max(0, m.minObj - 1);   /* 认了也提交了，但没达到下限 */
        else sub = 0;
      }
      var c = {
        name: CREW_NAMES[i % CREW_NAMES.length],
        dept: region + '分公司',
        region: region,
        claims: claims, sub: sub,
        s: sub <= 0 ? 'todo' : (sub >= m.minObj ? 'done' : 'part')
      };
      crew.push(c);
      for (var k = 0; k < claims; k++) {
        var hh = hash(p.no + '#' + i + '#' + k + 'o');
        var cities = REGION_CITY[region];
        var city = cities[hh % cities.length];
        p.objs.push({
          code: mkCode(m.obj, region, gi),
          name: mkName(m.obj, region, city, hh, gi),
          region: region, city: city, owner: c.name,
          s: k < sub ? 'done' : 'todo',
          t: k < sub ? addDays(p.start, 1 + (hh % 9)) + ' ' + pad(9 + (hh % 9), 2) + ':' + pad(hh % 60, 2) : ''
        });
        gi++;
      }
    }
    p.crew = crew;
  }

  function build() {
    return META.map(function (m) {
      var p = {
        no: m.no, tenant: m.tenant || 'bath', name: m.name, type: m.type, obj: m.obj, role: m.role, items: m.items,
        exec: m.exec || 'assign',
        storeDelegation: m.storeDelegation ? JSON.parse(JSON.stringify(m.storeDelegation)) : null,
        itemNames: (m.itemNames || []).slice(),
        itemReqs: m.itemReqs || {},
        createdAt: m.createdAt || '', updatedBy: m.updatedBy || '', updatedAt: m.updatedAt || '',
        regions: m.regions.slice(), start: m.start, end: m.end, vis: m.vis,
        st: m.st, by: m.by, src: m.src, logs: (m.logs || []).map(normLog), objs: []
      };
      if (m.exec === 'self') { buildSelf(m, p); return p; }
      for (var i = 0; i < m.total; i++) {
        var region = p.regions[i % p.regions.length];
        var cities = REGION_CITY[region];
        var h = hash(p.no + '#' + i);
        var city = cities[h % cities.length];
        var code = mkCode(m.obj, region, i);
        var name = mkName(m.obj, region, city, h, i);
        var owner = OWNERS[hash(code + 'ow') % OWNERS.length];

        var s;
        if (m.st === 'wait') s = 'todo';
        else if (m.st === 'done') s = 'done';
        else {
          var r = (hash(code + 'st') % 1000) / 1000, a = 0;
          if (r < (a += (m.mix.done || 0))) s = 'done';
          else if (r < (a += (m.mix.sales_audit || 0))) s = 'sales_audit';
          else if (r < (a += (m.mix.audit || 0))) s = 'audit';
          else if (r < (a += (m.mix.reject || 0))) s = 'reject';
          else s = 'todo';
        }
        var delegateToStore = false;
        if (p.storeDelegation && p.storeDelegation.enabled) {
          if (s === 'sales_audit') delegateToStore = true;
          else if (p.storeDelegation.mode === 'publisher') delegateToStore = (hash(code + 'dl') % 10) < 7;
          else if (s === 'done' || s === 'reject') delegateToStore = true;
          else delegateToStore = (hash(code + 'dl') % 10) < 4;
        }
        var t = s === 'todo' ? '' : addDays(p.start, 1 + (h % 9)) + ' ' + pad(9 + (h % 9), 2) + ':' + pad(h % 60, 2);
        var objRow = { code: code, name: name, region: region, city: city, owner: owner, s: s, t: t };
        if (p.storeDelegation && p.storeDelegation.enabled) {
          objRow.delegateToStore = delegateToStore;
          objRow.execSide = delegateToStore ? 'store' : 'sales';
          if (s === 'done' && delegateToStore) {
            objRow.salesReview = { decision: 'approve', opinion: '门店执行结果核验通过', reviewer: owner, time: t };
          }
        }
        p.objs.push(objRow);
      }
      return p;
    });
  }

  /* ── 存取 ─────────────────────────────────────────────── */
  var pubs = null;

  function load() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (raw) {
        var a = JSON.parse(raw);
        if (Array.isArray(a) && a.length >= META.length && a[0].objs && a[0].objs.length) {
          a.forEach(function (p) { p.logs = (p.logs || []).map(normLog); });
          return a;
        }
      }
    } catch (e) {}
    return build();
  }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify(pubs)); } catch (e) {}
  }
  function all() { if (!pubs) pubs = load(); return pubs; }
  function get(no) {
    var hit = null;
    all().forEach(function (p) { if (p.no === no) hit = p; });
    return hit;
  }

  /* ── 统计 ─────────────────────────────────────────────── */
  /* 自选模式的分母是人数，不是对象数：提交家数达到「每人最少完成」就算这个执行人完成 */
  function statsSelf(p) {
    var crew = p.crew || [];
    var s = { total: crew.length, done: 0, part: 0, todo: 0, overdue: 0, audit: 0, reject: 0,
      claims: p.objs.length, exec: 0 };
    var now = new Date();
    var end = new Date(String(p.end).replace(' ', 'T'));
    crew.forEach(function (c) {
      if (c.s === 'done') s.done++;
      else if (c.s === 'part') s.part++;
      else {
        s.todo++;
        if ((p.st === 'run' || p.st === 'wait') && now > end) s.overdue++;
      }
    });
    s.exec = s.total - s.todo;                         /* 已提交（达标 + 未达标）的人数 */
    s.left = s.total - s.done;
    s.rate = s.total ? s.done / s.total : 0;           /* 任务完成率 = 达标人数 ÷ 人数 */
    s.execRate = s.total ? s.exec / s.total : 0;       /* 任务执行率 = 已提交人数 ÷ 人数 */
    var diff = end - now;
    s.daysLeft = diff >= 0 ? Math.ceil(diff / 86400000) : -Math.ceil(-diff / 86400000);
    return s;
  }

  function stats(p) {
    if (p.exec === 'self') return statsSelf(p);
    var s = { total: p.objs.length, done: 0, audit: 0, sales_audit: 0, reject: 0, todo: 0, overdue: 0 };
    var now = new Date();
    var end = new Date(String(p.end).replace(' ', 'T'));
    p.objs.forEach(function (o) {
      s[o.s] = (s[o.s] || 0) + 1;
      if (o.s !== 'done' && (p.st === 'run' || p.st === 'wait') && now > end) s.overdue++;
    });
    s.salesAudit = s.sales_audit || 0;
    s.audit = (s.audit || 0) + s.salesAudit;         // 业务员审核中与审批中均计入待审核
    s.left = s.total - s.done;
    s.rate = s.total ? s.done / s.total : 0;          // 任务完成率 = 审核通过 ÷ 覆盖对象
    s.exec = s.total - s.todo;                         // 已执行（提交过）= 通过 + 待审批 + 驳回
    s.execRate = s.total ? s.exec / s.total : 0;       // 任务执行率 = 已提交 ÷ 覆盖对象
    var diff = end - now;
    s.daysLeft = diff >= 0 ? Math.ceil(diff / 86400000) : -Math.ceil(-diff / 86400000);
    return s;
  }

  function byRegion(p) {
    var map = {}, order = [];
    p.objs.forEach(function (o) {
      if (!map[o.region]) { map[o.region] = { region: o.region, total: 0, done: 0 }; order.push(o.region); }
      map[o.region].total++;
      if (o.s === 'done') map[o.region].done++;
    });
    return order.map(function (r) {
      var x = map[r];
      x.rate = x.total ? x.done / x.total : 0;
      return x;
    });
  }

  /* ── 变更动作（都写日志 + 落 sessionStorage） ───────────── */
  function log(p, text) {
    p.logs.unshift(stamp() + ' · ' + text + ' · 林文凯');
  }

  function extend(list, end, why) {
    list.forEach(function (p) {
      var old = p.end;
      p.end = end;
      if (p.st === 'wait') p.st = 'wait';
      log(p, '延长截止时间 ' + old + ' → ' + end + '（' + why + '）');
    });
    save();
  }

  function cancel(list, why) {
    list.forEach(function (p) {
      var s = stats(p);
      p.st = 'cancel';
      log(p, '任务取消，未完成 ' + s.left + ' 个对象作废（' + why + '）');
    });
    save();
  }

  function addObjs(p, rows) {
    rows.forEach(function (o) {
      p.objs.push({ code: o.code, name: o.name, region: o.region, city: o.city, owner: o.owner, s: 'todo', t: '' });
    });
    log(p, '追加任务对象 ' + rows.length + ' 个（' + rows.slice(0, 2).map(function (o) { return o.name; }).join('、') + (rows.length > 2 ? ' 等' : '') + '）');
    save();
  }

  function removeObjs(p, codes) {
    var names = [];
    p.objs = p.objs.filter(function (o) {
      if (codes.indexOf(o.code) >= 0) { names.push(o.name); return false; }
      return true;
    });
    log(p, '移除任务对象 ' + codes.length + ' 个（' + names.slice(0, 2).join('、') + (names.length > 2 ? ' 等' : '') + '）');
    save();
  }

  function setOwner(p, codes, person) {
    var n = 0;
    p.objs.forEach(function (o) {
      if (codes.indexOf(o.code) >= 0 && o.owner !== person) { o.owner = person; n++; }
    });
    log(p, '变更执行人 ' + n + ' 个为 ' + person);
    save();
  }

  /* 任务项是否必做：老数据没有 itemReqs 时按必做处理 */
  function itemReq(p, name) {
    if (!p || !p.itemReqs) return true;
    return p.itemReqs[name] !== false;
  }

  /* 更新任务项：list = [{name, req}]，至少 1 项 */
  function setItems(p, list) {
    if (!p || !list || !list.length) return false;
    p.itemNames = list.map(function (x) { return x.name; });
    p.itemReqs = {};
    list.forEach(function (x) { p.itemReqs[x.name] = !!x.req; });
    p.items = list.length + ' 项';
    p.updatedBy = '林文凯';
    log(p, '更新任务项 ' + list.map(function (x) {
      return x.name + (x.req ? '·必做' : '·选做');
    }).join('、'));
    save();
    return true;
  }

  /* 候选池：从同口径对象里取不在本发布中的，供「追加对象」挑选 */
  function candidates(p, n) {
    var have = {};
    p.objs.forEach(function (o) { have[o.code] = 1; });
    var out = [], base = 4000 + (hash(p.no) % 500), i = 0;
    while (out.length < (n || 48) && i < 400) {
      var idx = base + i; i++;
      var region = p.regions[(idx) % p.regions.length];
      var cities = REGION_CITY[region];
      var h = hash(p.no + '@' + idx);
      var city = cities[h % cities.length];
      var code = mkCode(p.obj, region, idx);
      if (have[code]) continue;
      out.push({
        code: code,
        name: mkName(p.obj, region, city, h, idx),
        region: region, city: city,
        owner: OWNERS[hash(code + 'ow') % OWNERS.length]
      });
    }
    return out;
  }

  function people() {
    return OWNERS.map(function (n, i) { return { name: n, role: ROLES[i % ROLES.length] }; });
  }

  /* 对象的量词与执行方式的叫法：列表、详情都读这里，页面里不写死「门店」二字 */
  var UNIT = { '门店': '家', '经销商': '家', '网点': '个', '人员': '人' };
  function unitOf(obj) { return UNIT[obj] || '个'; }
  function execTx(p) { return p.exec === 'self' ? '执行人自选' : '指定' + p.obj; }
  function delegationText(p) {
    if (!p || !p.storeDelegation || !p.storeDelegation.enabled) return '仅业务员执行（不下放门店）';
    return p.storeDelegation.mode === 'publisher' ? '发布者指定下放门店' : '授权业务员自主决定下放';
  }
  function create(meta) {
    var list = all();
    var no = meta.no || ('P' + stamp().slice(0, 10).replace(/-/g, '') + pad(list.length + 1, 3));
    var regions = (meta.regions && meta.regions.length) ? meta.regions.slice() : ['华南', '华东'];
    var objs = Array.isArray(meta.objs) && meta.objs.length ? meta.objs.map(function (o) {
      return Object.assign({ s: 'todo', t: '' }, o);
    }) : [];
    var totalCount = Math.max(1, Number(meta.total || objs.length || 6));
    if (!objs.length) {
      var del = meta.storeDelegation;
      var genCount = Math.min(totalCount, 24);
      var delAll = del && del.enabled && del.mode === 'publisher' && (del.delegateScope === 'all' || del.delegateScope === 'sample_all');
      var delMap = (del && del.delegateCodes) || {};
      var ratioCut = del && del.delegateScope === 'sample_ratio' ? Math.round(genCount * Math.max(0, Math.min(100, Number(del.sampleRatio || 0))) / 100) : -1;
      for (var i = 0; i < genCount; i++) {
        var region = regions[i % regions.length];
        var cities = REGION_CITY[region] || REGION_CITY['华南'];
        var h = hash(no + '#' + i);
        var city = cities[h % cities.length];
        var code = mkCode(meta.obj || '门店', region, 900 + list.length * 20 + i);
        var dStore = del && del.enabled && del.mode === 'publisher'
          ? (delAll || !!delMap[code] || (ratioCut >= 0 ? i < ratioCut : (del.delegateScope !== 'partial' && i % 2 === 0)))
          : false;
        var row = {
          code: code,
          name: mkName(meta.obj || '门店', region, city, h, i),
          region: region, city: city,
          owner: OWNERS[hash(code + 'ow') % OWNERS.length],
          s: 'todo', t: ''
        };
        if (del && del.enabled) {
          row.delegateToStore = !!dStore;
          row.execSide = dStore ? 'store' : 'sales';
        }
        objs.push(row);
      }
    }
    var rec = {
      no: no,
      tenant: meta.tenant || 'bath',
      name: meta.name || '未命名任务发布',
      type: meta.type || '门店巡检',
      obj: meta.obj || '门店',
      role: meta.role || '门店责任业务员',
      items: (meta.itemNames ? meta.itemNames.length : 1) + ' 项',
      exec: meta.exec || 'assign',
      minObj: meta.minObj || 1,
      scopeText: meta.scopeText || '',
      storeDelegation: meta.storeDelegation || null,
      itemNames: (meta.itemNames || ['门店巡检']).slice(),
      itemReqs: meta.itemReqs || {},
      createdAt: stamp(),
      updatedBy: '—',
      updatedAt: '—',
      regions: regions,
      start: meta.start || stamp(),
      end: meta.end || stamp(),
      vis: meta.vis || stamp(),
      st: meta.st || 'run',
      by: meta.by || '陈志强',
      src: meta.src || '按条件筛',
      logs: [stamp() + ' · 新建发布 · ' + (meta.by || '陈志强')],
      objs: objs
    };
    if (rec.exec === 'self') {
      rec.crew = [];
      rec.total = rec.people || 4;
    }
    list.unshift(rec);
    save();
    return rec;
  }
  function toggleStoreDelegate(pubNo, code, toStore) {
    var p = get(pubNo);
    if (!p) return null;
    var hit = (p.objs || []).filter(function (o) { return o.code === code; })[0];
    if (!hit) return null;
    hit.delegateToStore = !!toStore;
    hit.execSide = hit.delegateToStore ? 'store' : 'sales';
    p.updatedBy = hit.owner || '业务员';
    log(p, (hit.delegateToStore ? '业务员决定下放门店侧执行' : '业务员收回为自主执行') + '（' + hit.name + '）');
    save();
    return hit;
  }
  function reviewStoreResult(pubNo, code, decision, opinion) {
    var p = get(pubNo);
    if (!p) return null;
    var hit = (p.objs || []).filter(function (o) { return o.code === code; })[0];
    if (!hit) return null;
    var ok = decision === 'approve';
    hit.s = ok ? 'done' : 'reject';
    hit.salesReview = {
      decision: decision,
      opinion: opinion || (ok ? '业务员核验通过，确认执行完成' : '请门店按要求重新拍摄上传'),
      reviewer: hit.owner || '业务员',
      time: stamp()
    };
    p.updatedBy = hit.owner || '业务员';
    log(p, '业务员审核' + (ok ? '通过' : '驳回') + '门店执行结果（' + hit.name + '）');
    save();
    return hit;
  }

  g.PubData = {
    ST: ST, OS: OS,
    ITEM_CATALOG: ITEM_CATALOG,
    all: all, get: get, create: create,
    stats: stats, byRegion: byRegion,
    extend: extend, cancel: cancel,
    addObjs: addObjs, removeObjs: removeObjs, setOwner: setOwner,
    toggleStoreDelegate: toggleStoreDelegate,
    reviewStoreResult: reviewStoreResult,
    delegationText: delegationText,
    itemReq: itemReq, setItems: setItems,
    candidates: candidates, people: people,
    unitOf: unitOf, execTx: execTx,
    reset: function () { try { sessionStorage.removeItem(KEY); } catch (e) {} pubs = build(); save(); return pubs; }
  };
})(window);
