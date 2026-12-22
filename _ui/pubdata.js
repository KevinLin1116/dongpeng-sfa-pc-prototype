/* ─────────────────────────────────────────────────────────
   任务发布数据层 · 东鹏 SFA
   列表页与详情页共用：数据模型、明细生成、状态统计、逾期计算、变更动作
   变更写在 sessionStorage，页面间跳转保持（刷新即恢复种子数据）
   ───────────────────────────────────────────────────────── */
(function (g) {
  'use strict';

  var KEY = 'sfa.pubdata.v10';

  /* 一、任务发布状态（5 态） */
  var ST = { wait: '待下发', ready: '待开始', run: '进行中', ended: '已结束', cancel: '已取消' };
  /* 二、任务清单执行状态（7 态，兼顾对象维度与清单维度） */
  var OS = {
    ready: '待开始',
    todo: '待执行',
    doing: '执行中',
    audit: '审核中',
    correct: '待更正',
    done: '已完成',
    cancel: '已取消'
  };
  /* 三、任务清单逾期状态（3 态） */
  var OVERDUE = { none: '未逾期', grace: '逾期中', over: '已逾期' };
  /* 四、审批状态（5 态） */
  var AP = { exempt: '无需审批', audit: '审核中', pass: '已通过', reject: '已驳回', recall: '已撤回' };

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
  function relStamp(daysOffset, hm) {
    var d = new Date();
    d.setDate(d.getDate() + (daysOffset || 0));
    var p = function (x) { return pad(x, 2); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + (hm || '09:00');
  }
  function parseTime(s) {
    if (!s) return 0;
    var t = Date.parse(String(s).replace(' ', 'T'));
    return isNaN(t) ? 0 : t;
  }
  function normLog(s) {
    return /^\d{2}-\d{2} \d{2}:\d{2}$/.test(String(s).slice(0, 11))
      ? new Date().getFullYear() + '-' + s : s;
  }
  function addDays(iso, n) {
    var d = new Date(String(iso).replace(' ', 'T'));
    if (isNaN(d.getTime())) d = new Date();
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2);
  }
  function normalizeObjState(s) {
    if (s === 'sales_audit') return 'audit';
    if (s === 'reject') return 'correct';
    if (OS[s]) return s;
    return 'todo';
  }
  function normalizePubState(s) {
    if (s === 'done') return 'ended';
    return ST[s] ? s : 'run';
  }

  /* 统一逾期判定（3 态）：未逾期 / 逾期中 / 已逾期
     规则：
     - 未逾期：当前时间 <= 截止时间，或已进入「审核中 / 已完成」或处于「待开始 / 已取消」
     - 逾期中：截止时间 < 当前时间 <= 逾期补交截止，且执行状态为 待执行 / 执行中 / 待更正
     - 已逾期：已过截止时间且未设补交截止或已过补交截止，且执行状态为 待执行 / 执行中 / 待更正 */
  function overdueStatus(o, p, nowMs) {
    if (!o || !p) return OVERDUE.none;
    var s = normalizeObjState(o.s);
    if (s !== 'todo' && s !== 'doing' && s !== 'correct') return OVERDUE.none;
    var pst = normalizePubState(p.st);
    if (pst === 'wait' || pst === 'ready' || pst === 'cancel') return OVERDUE.none;
    var now = nowMs || Date.now();
    var endMs = parseTime(p.end);
    if (!endMs || now <= endMs) return OVERDUE.none;
    var lateMs = p.lateEnd ? parseTime(p.lateEnd) : 0;
    if (lateMs && lateMs > endMs && now <= lateMs) return OVERDUE.grace;
    return OVERDUE.over;
  }

  /* 种子发布：涵盖 5 态发布状态、7 态清单执行状态、3 态逾期状态、5 态审批状态 */
  var META = [
    {
      no: 'TP-261209-0001', tenant: 'tile', name: '12 月瓷砖新品上样打卡 · 华南', type: '产品上样-门店', obj: '门店', total: 18,
      role: '门店责任业务员', items: '1 项', regions: ['华南', '华东'],
      itemNames: ['产品上样打卡'],
      storeDelegation: { enabled: true, mode: 'publisher', reviewBySales: true, delegateScope: 'partial' },
      vis: relStamp(-6, '08:30'), start: relStamp(-5, '09:00'), end: relStamp(5, '23:59'), lateEnd: relStamp(8, '23:59'),
      st: 'run', by: '陈志强', src: '按明细 · 发布者指定下放门店',
      mix: { done: .30, audit: .35, doing: .15, correct: .10, todo: .10 },
      createdAt: relStamp(-7, '17:20'), updatedBy: '陈志强', updatedAt: relStamp(-4, '11:05'),
      logs: [relStamp(-4, '11:05') + ' · 发布者指定部分门店下放到门店侧执行，门店提交后须经业务员审核通过方算完成 · 陈志强']
    },
    {
      no: 'TP-261210-0001', tenant: 'tile', name: '12 月终端门店形象巡检 · 华东', type: '门店巡检', obj: '门店', total: 14,
      role: '门店责任业务员', items: '1 项', regions: ['华东', '华南'],
      itemNames: ['到店赋能工作清单'],
      storeDelegation: { enabled: true, mode: 'sales', reviewBySales: true, delegateScope: 'sales' },
      vis: relStamp(-5, '08:30'), start: relStamp(-4, '09:00'), end: relStamp(8, '23:59'), lateEnd: '',
      st: 'run', by: '陈志强', src: '按条件筛 · 授权业务员自主下放',
      mix: { done: .25, audit: .30, doing: .20, correct: .05, todo: .20 },
      createdAt: relStamp(-6, '16:40'), updatedBy: '—', updatedAt: '—',
      logs: [relStamp(-5, '08:30') + ' · 任务全量下发给业务员，支持业务员自行决定是否下放到门店侧执行；门店执行后需业务员审核完成 · 陈志强']
    },
    {
      no: 'TP-261112-0001', name: '11 月物料上样打卡 · 华东', type: '产品上样-门店', obj: '门店',
      exec: 'self', people: 24, minObj: 2, scopeText: '本人负责的门店',
      role: '—', items: '1 项', regions: ['华东', '华南'],
      itemNames: ['卫浴物料上刊结果'],
      vis: relStamp(-10, '16:10'), start: relStamp(-9, '09:00'), end: relStamp(-1, '23:59'), lateEnd: relStamp(3, '23:59'),
      st: 'run', by: '林文凯', src: '执行人自选 · 本人负责的门店',
      mix: { done: .50, audit: .16, doing: .12, correct: .08, todo: .14 },
      createdAt: relStamp(-11, '17:20'), updatedBy: '—', updatedAt: '—',
      logs: []
    },
    {
      no: 'TP-261107-0001', name: '11 月卫浴物料上刊 · 华南', type: '产品上样-门店', obj: '门店', total: 1284,
      role: '门店责任业务员', items: '1 项', regions: ['华南', '华东', '西南'],
      itemNames: ['卫浴物料上刊结果'],
      vis: relStamp(-12, '17:30'), start: relStamp(-11, '09:00'), end: relStamp(-2, '23:59'), lateEnd: relStamp(2, '23:59'),
      st: 'run', by: '林文凯', src: '按条件筛 · 3 个条件',
      mix: { done: .55, audit: .12, doing: .11, correct: .06, todo: .16 },
      createdAt: relStamp(-13, '15:30'), updatedBy: '林文凯', updatedAt: relStamp(-3, '10:12'),
      logs: [relStamp(-3, '10:12') + ' · 开启逾期补交窗口，补交截止 ' + relStamp(2, '23:59') + ' · 林文凯']
    },
    {
      no: 'TP-261101-0001', name: '到店赋能工作 · 华南', type: '到店赋能', obj: '门店', total: 128,
      role: '门店主管', items: '1 项', regions: ['华南', '华东', '华北'],
      itemNames: ['到店赋能工作清单'],
      vis: relStamp(-18, '15:40'), start: relStamp(-17, '09:00'), end: relStamp(-5, '23:59'), lateEnd: relStamp(-2, '23:59'),
      st: 'run', by: '林文凯', src: '按抽样 · 10% · 128 个',
      mix: { done: .68, audit: .06, doing: .08, correct: .06, todo: .09, cancel: .03 },
      createdAt: relStamp(-19, '16:40'), updatedBy: '林文凯', updatedAt: relStamp(-3, '09:15'),
      logs: [relStamp(-3, '09:15') + ' · 门店闭店整改，单个明细取消 4 个（逻辑作废，清单列表隐藏） · 林文凯']
    },
    {
      no: 'TP-261216-0001', name: '12 月新品陈列巡检 · 华南', type: '门店巡检', obj: '门店', total: 64,
      role: '门店责任业务员', items: '1 项', regions: ['华南', '华东'],
      itemNames: ['卫浴物料上刊结果'],
      vis: relStamp(-1, '10:00'), start: relStamp(2, '09:00'), end: relStamp(12, '23:59'), lateEnd: relStamp(15, '23:59'),
      st: 'ready', by: '林文凯', src: '按条件筛 · 2 个条件',
      mix: { ready: 1 },
      createdAt: relStamp(-2, '14:15'), updatedBy: '—', updatedAt: '—',
      logs: [relStamp(-1, '10:00') + ' · 已到达下发时间，系统已生成 64 条「待开始」任务清单 · 系统']
    },
    {
      no: 'TP-261107-0002', name: '竞品信息采集 · 华东', type: '竞品信息采集', obj: '门店', total: 386,
      role: '门店责任业务员', items: '2 项', regions: ['华东', '华中'],
      itemNames: ['竞品任务', '竞品品牌'],
      vis: relStamp(2, '09:00'), start: relStamp(3, '09:00'), end: relStamp(13, '23:59'), lateEnd: '',
      st: 'wait', by: '林文凯', src: '按明细 · 导入 Excel',
      mix: { todo: 1 },
      createdAt: relStamp(-1, '16:05'), updatedBy: '—', updatedAt: '—',
      logs: []
    },
    {
      no: 'TP-261105-0001', name: '11 月卫浴集训活动 · 华南', type: '集训活动', obj: '门店', total: 42,
      role: '经销商操盘手', items: '1 项', regions: ['华南', '华北', '西南'],
      itemNames: ['集训任务'],
      vis: relStamp(-20, '16:20'), start: relStamp(-19, '09:00'), end: relStamp(-4, '23:59'), lateEnd: '',
      st: 'ended', by: '王敏', src: '按明细 · 手动添加', mix: { done: 1 },
      createdAt: relStamp(-21, '10:20'), updatedBy: '王敏', updatedAt: relStamp(-5, '14:05'),
      logs: [relStamp(-16, '09:30') + ' · 追加任务对象 6 个（恒美建材·深圳 等） · 王敏',
             relStamp(-14, '14:05') + ' · 变更执行人 12 个为 赵磊 · 王敏']
    },
    {
      no: 'TP-261028-0001', name: '双十一物料上刊复核 · 华北', type: '产品上样-门店', obj: '门店', total: 240,
      role: '门店责任业务员', items: '1 项', regions: ['华南', '华北'],
      itemNames: ['卫浴物料上刊结果'],
      vis: relStamp(-25, '17:10'), start: relStamp(-24, '09:00'), end: relStamp(-8, '23:59'), lateEnd: '',
      st: 'ended', by: '陈静', src: '按条件筛 · 2 个条件', mix: { done: 1 },
      createdAt: relStamp(-26, '15:10'), updatedBy: '陈静', updatedAt: relStamp(-10, '11:20'),
      logs: [relStamp(-10, '11:20') + ' · 单个明细取消 4 个（东鹏瓷砖·深圳中心店 等） · 陈静']
    },
    {
      no: 'TP-261024-0001', name: '区域竞品活动采集 · 西南', type: '竞品信息采集', obj: '门店', total: 36,
      role: '门店主管', items: '1 项', regions: ['西南', '华中'],
      itemNames: ['竞品任务'],
      vis: relStamp(-22, '14:00'), start: relStamp(-21, '09:00'), end: relStamp(-10, '23:59'), lateEnd: '',
      st: 'cancel', by: '赵磊', src: '按抽样 · 固定 36 个', mix: { cancel: 1 },
      createdAt: relStamp(-23, '09:30'), updatedBy: '赵磊', updatedAt: relStamp(-11, '09:02'),
      logs: [relStamp(-13, '16:40') + ' · 延长截止时间 · 赵磊',
             relStamp(-11, '09:02') + ' · 整单任务取消，关联任务清单状态置为「已取消」（列表隐藏保留记录） · 赵磊']
    },
    {
      no: 'TP-261022-0001', name: '经销商库存盘点 · 华南', type: '经销商库存盘点', obj: '经销商',
      exec: 'self', people: 12, minObj: 3, scopeText: '我指定范围 · 2 个条件',
      role: '—', items: '1 项', regions: ['华南', '华东'],
      itemNames: ['到店赋能工作清单'],
      vis: relStamp(-26, '11:00'), start: relStamp(-25, '09:00'), end: relStamp(-12, '23:59'), lateEnd: '',
      st: 'ended', by: '陈静', src: '执行人自选 · 我指定范围',
      mix: { done: 1 },
      createdAt: relStamp(-27, '15:40'), updatedBy: '—', updatedAt: '—',
      logs: []
    },
    {
      no: 'TP-261019-0001', name: '门店集训开展与反馈 · 华东', type: '集训活动', obj: '门店', total: 60,
      role: '门店责任业务员', items: '1 项', regions: ['华东', '华中'],
      itemNames: ['集训任务'],
      vis: relStamp(-28, '11:20'), start: relStamp(-27, '09:00'), end: relStamp(-14, '23:59'), lateEnd: '',
      st: 'ended', by: '刘洋', src: '按条件筛 · 1 个条件', mix: { done: 1 },
      createdAt: relStamp(-29, '14:20'), updatedBy: '—', updatedAt: '—',
      logs: []
    }
  ];

  /* ── 明细生成 ─────────────────────────────────────────── */
  function mkName(obj, region, city, h) {
    if (obj === '门店') return '东鹏瓷砖·' + city + SUFFIX[h % SUFFIX.length];
    if (obj === '经销商') return DEALER[h % DEALER.length] + '·' + city;
    return OWNERS[h % OWNERS.length] + '（' + city + '）';
  }
  function mkCode(obj, region, i) {
    var pre = obj === '门店' ? 'MD' : obj === '经销商' ? 'DL' : 'YG';
    return pre + RC[region] + pad(i + 1, 4);
  }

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
      if (m.st === 'wait' || m.st === 'ready') sub = 0;
      else if (m.st === 'ended') sub = claims;
      else {
        var r = (hash(p.no + '#' + i + 's') % 1000) / 1000, a = 0;
        if (r < (a += (m.mix.done || 0))) sub = claims;
        else if (r < (a += (m.mix.audit || 0))) sub = claims;
        else if (r < (a += (m.mix.doing || 0) + (m.mix.correct || 0))) sub = Math.max(1, m.minObj - 1);
        else sub = 0;
      }
      var crewName = CREW_NAMES[i % CREW_NAMES.length];
      var personHit = (g.OrgData && Array.isArray(g.OrgData.PERSONS))
        ? g.OrgData.PERSONS.find(function (x) { return x.name === crewName; }) : null;
      var crewDept = (personHit && personHit.dept) ? personHit.dept : (/大区$/.test(region) ? region : region + '大区');
      var c = {
        name: crewName,
        dept: crewDept,
        region: region,
        claims: claims, sub: sub,
        s: m.st === 'cancel' ? 'cancel' : sub <= 0 ? 'todo' : (sub >= m.minObj ? 'done' : 'part')
      };
      crew.push(c);
      for (var k = 0; k < claims; k++) {
        var hh = hash(p.no + '#' + i + '#' + k + 'o');
        var cities = REGION_CITY[region];
        var city = cities[hh % cities.length];
        var objState;
        if (m.st === 'cancel') objState = 'cancel';
        else if (m.st === 'ready') objState = 'ready';
        else if (m.st === 'wait') objState = 'todo';
        else if (m.st === 'ended') objState = 'done';
        else if (k < sub) {
          var sr = hh % 10;
          objState = sr < 7 ? 'done' : (sr < 9 ? 'audit' : 'correct');
        } else {
          objState = (hh % 3 === 0) ? 'doing' : 'todo';
        }
        p.objs.push({
          code: mkCode(m.obj, region, gi),
          name: mkName(m.obj, region, city, hh),
          region: region, city: city, owner: c.name,
          s: objState,
          recalled: objState === 'correct' && (hh % 3 === 0),
          t: (objState === 'done' || objState === 'audit' || objState === 'correct')
            ? addDays(p.start, 1 + (hh % 5)) + ' ' + pad(9 + (hh % 9), 2) + ':' + pad(hh % 60, 2) : ''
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
        regions: m.regions.slice(), start: m.start, end: m.end, lateEnd: m.lateEnd || '', vis: m.vis,
        st: normalizePubState(m.st), by: m.by, src: m.src, logs: (m.logs || []).map(normLog), objs: []
      };
      if (m.exec === 'self') { buildSelf(m, p); return p; }
      for (var i = 0; i < m.total; i++) {
        var region = p.regions[i % p.regions.length];
        var cities = REGION_CITY[region];
        var h = hash(p.no + '#' + i);
        var city = cities[h % cities.length];
        var code = mkCode(m.obj, region, i);
        var name = mkName(m.obj, region, city, h);
        var owner = OWNERS[hash(code + 'ow') % OWNERS.length];

        var s;
        if (p.st === 'wait') s = 'todo';
        else if (p.st === 'ready') s = 'ready';
        else if (p.st === 'ended') s = 'done';
        else if (p.st === 'cancel') s = 'cancel';
        else {
          var r = (hash(code + 'st') % 1000) / 1000, a = 0;
          if (r < (a += (m.mix.done || 0))) s = 'done';
          else if (r < (a += (m.mix.audit || 0))) s = 'audit';
          else if (r < (a += (m.mix.doing || 0))) s = 'doing';
          else if (r < (a += (m.mix.correct || 0))) s = 'correct';
          else if (r < (a += (m.mix.cancel || 0))) s = 'cancel';
          else s = 'todo';
        }
        var delegateToStore = false;
        if (p.storeDelegation && p.storeDelegation.enabled) {
          if (p.storeDelegation.mode === 'publisher') delegateToStore = (hash(code + 'dl') % 10) < 7;
          else if (s === 'done' || s === 'correct' || s === 'audit') delegateToStore = (hash(code + 'dl') % 10) < 6;
          else delegateToStore = (hash(code + 'dl') % 10) < 4;
        }
        var hasSubmitted = s === 'done' || s === 'audit' || s === 'correct';
        var t = hasSubmitted ? addDays(p.start, 1 + (h % 5)) + ' ' + pad(9 + (h % 9), 2) + ':' + pad(h % 60, 2) : '';
        var objRow = { code: code, name: name, region: region, city: city, owner: owner, s: s, t: t };
        if (s === 'correct' && (h % 3 === 0)) objRow.recalled = true;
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
          a.forEach(function (p) {
            p.st = normalizePubState(p.st);
            p.logs = (p.logs || []).map(normLog);
            (p.objs || []).forEach(function (o) { o.s = normalizeObjState(o.s); });
          });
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

  /* 判断是否满足自动收口为「已结束」 */
  function syncReleaseState(p) {
    if (!p || p.st === 'cancel' || p.st === 'wait' || p.st === 'ready') return;
    if (p.exec === 'self') return;
    var valid = (p.objs || []).filter(function (o) { return normalizeObjState(o.s) !== 'cancel'; });
    if (!valid.length) return;
    var allDone = valid.every(function (o) { return normalizeObjState(o.s) === 'done'; });
    if (allDone && p.st === 'run') p.st = 'ended';
    else if (!allDone && p.st === 'ended') p.st = 'run';
  }

  /* ── 统计 ─────────────────────────────────────────────── */
  function statsSelf(p) {
    var crew = p.crew || [];
    var s = { total: crew.length, validTotal: crew.length, ready: 0, todo: 0, doing: 0, audit: 0, correct: 0, done: 0, cancel: 0, part: 0, overdue: 0, grace: 0, claims: p.objs.length, exec: 0 };
    var now = Date.now();
    crew.forEach(function (c) {
      if (c.s === 'cancel') s.cancel++;
      else if (c.s === 'done') s.done++;
      else if (c.s === 'part') s.part++;
      else s.todo++;
    });
    (p.objs || []).forEach(function (o) {
      var st = overdueStatus(o, p, now);
      if (st === OVERDUE.grace) s.grace++;
      if (st === OVERDUE.over) s.overdue++;
    });
    s.validTotal = Math.max(0, s.total - s.cancel);
    s.exec = Math.max(0, s.validTotal - s.todo);
    s.left = Math.max(0, s.validTotal - s.done);
    s.rate = s.validTotal ? s.done / s.validTotal : 0;
    s.execRate = s.validTotal ? s.exec / s.validTotal : 0;
    var diff = parseTime(p.end) - now;
    s.daysLeft = diff >= 0 ? Math.ceil(diff / 86400000) : -Math.ceil(-diff / 86400000);
    return s;
  }

  function stats(p) {
    if (p.exec === 'self') return statsSelf(p);
    var s = { total: p.objs.length, validTotal: 0, ready: 0, todo: 0, doing: 0, audit: 0, correct: 0, done: 0, cancel: 0, overdue: 0, grace: 0 };
    var now = Date.now();
    p.objs.forEach(function (o) {
      var k = normalizeObjState(o.s);
      s[k] = (s[k] || 0) + 1;
      var ov = overdueStatus(o, p, now);
      if (ov === OVERDUE.grace) s.grace++;
      if (ov === OVERDUE.over) s.overdue++;
    });
    s.validTotal = Math.max(0, s.total - (s.cancel || 0));
    s.left = Math.max(0, s.validTotal - (s.done || 0));
    s.rate = s.validTotal ? (s.done || 0) / s.validTotal : 0;
    s.exec = (s.doing || 0) + (s.audit || 0) + (s.correct || 0) + (s.done || 0);
    s.execRate = s.validTotal ? s.exec / s.validTotal : 0;
    var diff = parseTime(p.end) - now;
    s.daysLeft = diff >= 0 ? Math.ceil(diff / 86400000) : -Math.ceil(-diff / 86400000);
    return s;
  }

  function byRegion(p) {
    var map = {}, order = [];
    p.objs.forEach(function (o) {
      if (normalizeObjState(o.s) === 'cancel') return;
      if (!map[o.region]) { map[o.region] = { region: o.region, total: 0, done: 0 }; order.push(o.region); }
      map[o.region].total++;
      if (normalizeObjState(o.s) === 'done') map[o.region].done++;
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

  /* 任务延期：支持任何时期延期（含「已结束」），已结束任务延期后重新回到进行中继续执行 */
  function extend(list, end, why, lateEnd) {
    list.forEach(function (p) {
      var oldEnd = p.end;
      var prevSt = normalizePubState(p.st);
      p.end = end;
      if (typeof lateEnd === 'string') p.lateEnd = lateEnd;
      else if (p.lateEnd && p.lateEnd < end) p.lateEnd = end;
      p.updatedBy = '林文凯';
      p.updatedAt = stamp();
      if (prevSt === 'ended') {
        p.st = 'run';
        log(p, '延长截止时间 ' + oldEnd + ' → ' + end + '，任务由「已结束」重新回到「进行中」继续执行（' + why + '）');
      } else {
        log(p, '延长截止时间 ' + oldEnd + ' → ' + end + '（' + why + '）');
      }
    });
    save();
  }

  /* 整单任务取消：支持任何时期取消；针对已生成清单通过状态置「已取消」逻辑删除（非物理删） */
  function cancel(list, why) {
    list.forEach(function (p) {
      var prevSt = normalizePubState(p.st);
      var affected = 0;
      p.st = 'cancel';
      p.updatedBy = '林文凯';
      p.updatedAt = stamp();
      if (prevSt !== 'wait') {
        (p.objs || []).forEach(function (o) {
          if (normalizeObjState(o.s) !== 'cancel') {
            o.s = 'cancel';
            affected++;
          }
        });
        (p.crew || []).forEach(function (c) { c.s = 'cancel'; });
        log(p, '任务取消，已将 ' + affected + ' 条任务清单状态置为「已取消」（清单列表隐藏，保留记录 · ' + why + '）');
      } else {
        log(p, '任务取消（尚处待下发阶段，未生成任务清单 · ' + why + '）');
      }
    });
    save();
  }

  /* 单个/批量明细取消：逻辑删除（置「已取消」），不物理删 */
  function cancelObjs(p, codes, why) {
    if (!p || !codes || !codes.length) return 0;
    var names = [], count = 0;
    (p.objs || []).forEach(function (o) {
      if (codes.indexOf(o.code) >= 0 && normalizeObjState(o.s) !== 'cancel') {
        o.s = 'cancel';
        names.push(o.name);
        count++;
      }
    });
    if (count) {
      p.updatedBy = '林文凯';
      p.updatedAt = stamp();
      syncReleaseState(p);
      log(p, '取消单个明细 ' + count + ' 条（' + names.slice(0, 2).join('、') + (names.length > 2 ? ' 等' : '') + '），清单置为「已取消」并在清单列表隐藏' + (why ? '（' + why + '）' : ''));
      save();
    }
    return count;
  }

  function addObjs(p, rows) {
    var initS = normalizePubState(p.st) === 'ready' ? 'ready' : 'todo';
    rows.forEach(function (o) {
      p.objs.push({ code: o.code, name: o.name, region: o.region, city: o.city, owner: o.owner, s: initS, t: '' });
    });
    if (normalizePubState(p.st) === 'ended' && rows.length) p.st = 'run';
    p.updatedBy = '林文凯';
    p.updatedAt = stamp();
    log(p, '追加任务对象 ' + rows.length + ' 个（' + rows.slice(0, 2).map(function (o) { return o.name; }).join('、') + (rows.length > 2 ? ' 等' : '') + '）');
    save();
  }

  function removeObjs(p, codes) {
    if (normalizePubState(p.st) !== 'wait') {
      return cancelObjs(p, codes, '从覆盖对象列表取消明细');
    }
    var names = [];
    p.objs = p.objs.filter(function (o) {
      if (codes.indexOf(o.code) >= 0) { names.push(o.name); return false; }
      return true;
    });
    log(p, '移除未下发对象 ' + codes.length + ' 个（' + names.slice(0, 2).join('、') + (names.length > 2 ? ' 等' : '') + '）');
    save();
    return codes.length;
  }

  function setOwner(p, codes, person) {
    var n = 0;
    p.objs.forEach(function (o) {
      if (codes.indexOf(o.code) >= 0 && normalizeObjState(o.s) !== 'cancel' && o.owner !== person) { o.owner = person; n++; }
    });
    p.updatedBy = '林文凯';
    p.updatedAt = stamp();
    log(p, '变更执行人 ' + n + ' 个为 ' + person);
    save();
  }

  function itemReq(p, name) {
    if (!p || !p.itemReqs) return true;
    return p.itemReqs[name] !== false;
  }

  /* 更新任务项：若更新后存在未执行的新增/必做项，针对「已完成」的清单自动重新打开回到「执行中」（发布同步回「进行中」）并提醒业务员继续执行 */
  function setItems(p, list) {
    if (!p || !list || !list.length) return { ok: false, reopened: 0 };
    var oldNames = (p.itemNames || []).slice();
    var oldReqs = p.itemReqs || {};
    var hasNewOrReq = list.some(function (x) {
      var isNew = oldNames.indexOf(x.name) < 0;
      var becameReq = oldNames.indexOf(x.name) >= 0 && oldReqs[x.name] === false && !!x.req;
      return isNew || becameReq;
    });

    p.itemNames = list.map(function (x) { return x.name; });
    p.itemReqs = {};
    list.forEach(function (x) { p.itemReqs[x.name] = !!x.req; });
    p.items = list.length + ' 项';
    p.updatedBy = '林文凯';
    p.updatedAt = stamp();

    var reopened = 0;
    if (hasNewOrReq && normalizePubState(p.st) !== 'cancel' && normalizePubState(p.st) !== 'wait' && normalizePubState(p.st) !== 'ready') {
      (p.objs || []).forEach(function (o) {
        if (normalizeObjState(o.s) === 'done') {
          o.s = 'doing';
          reopened++;
        }
      });
      if (p.exec === 'self' && Array.isArray(p.crew)) {
        p.crew.forEach(function (c) {
          if (c.s === 'done') c.s = 'part';
        });
      }
      if (reopened > 0 || normalizePubState(p.st) === 'ended') {
        p.st = 'run';
      }
    }

    var itemDesc = list.map(function (x) { return x.name + (x.req ? '·必做' : '·选做'); }).join('、');
    if (reopened > 0) {
      log(p, '更新任务项（' + itemDesc + '），新增/必做项待执行，已将 ' + reopened + ' 条「已完成」清单自动重开回到「执行中」，发布同步回到「进行中」并提醒业务员继续执行');
    } else {
      log(p, '更新任务项 ' + itemDesc);
    }
    save();
    return { ok: true, reopened: reopened };
  }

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
        name: mkName(p.obj, region, city, h),
        region: region, city: city,
        owner: OWNERS[hash(code + 'ow') % OWNERS.length]
      });
    }
    return out;
  }

  function people() {
    return OWNERS.map(function (n, i) { return { name: n, role: ROLES[i % ROLES.length] }; });
  }

  var UNIT = { '门店': '家', '经销商': '家', '网点': '个', '人员': '人' };
  function unitOf(obj) { return UNIT[obj] || '个'; }
  function execTx(p) { return p.exec === 'self' ? '执行人自选' : '指定' + p.obj; }
  function delegationText(p) {
    if (!p || !p.storeDelegation || !p.storeDelegation.enabled) return '仅业务员执行（不下放门店）';
    return p.storeDelegation.mode === 'publisher' ? '发布者指定下放门店' : '授权业务员自主决定下放';
  }
  /* 提取 6 位日期码 YYMMDD：优先从标准单号 TP-YYMMDD-0001 提取，其次取下发/开始时间 */
  function dateCode(pub) {
    if (pub && pub.no) {
      var m = String(pub.no).match(/^[A-Z]{2}-(\d{6})-/);
      if (m) return m[1];
    }
    var src = pub && (pub.vis || pub.start || pub.createdAt) || '';
    if (src && src.length >= 10) return src.slice(2, 10).replace(/-/g, '');
    return '261101';
  }

  function create(meta) {
    var list = all();
    var yymmdd = stamp().slice(2, 10).replace(/-/g, '');
    var prefix = 'TP-' + yymmdd + '-';
    var daySeq = list.filter(function (x) { return String(x.no || '').indexOf(prefix) === 0; }).length + 1;
    var no = meta.no || (prefix + pad(daySeq, 4));
    var regions = (meta.regions && meta.regions.length) ? meta.regions.slice() : ['华南', '华东'];
    var pubSt = normalizePubState(meta.st || 'run');
    var initObjS = pubSt === 'ready' ? 'ready' : 'todo';
    var objs = Array.isArray(meta.objs) && meta.objs.length ? meta.objs.map(function (o) {
      return Object.assign({ s: initObjS, t: '' }, o);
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
          name: mkName(meta.obj || '门店', region, city, h),
          region: region, city: city,
          owner: OWNERS[hash(code + 'ow') % OWNERS.length],
          s: initObjS, t: ''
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
      lateEnd: meta.lateEnd || '',
      vis: meta.vis || stamp(),
      st: pubSt,
      by: meta.by || '陈志强',
      src: meta.src || '按条件筛',
      logs: [stamp() + ' · 新建发布（状态：' + ST[pubSt] + '） · ' + (meta.by || '陈志强')],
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
    p.updatedAt = stamp();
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
    hit.s = ok ? 'done' : 'correct';
    hit.recalled = false;
    hit.salesReview = {
      decision: decision,
      opinion: opinion || (ok ? '业务员核验通过，确认执行完成' : '请门店按要求更正后重新上传'),
      reviewer: hit.owner || '业务员',
      time: stamp()
    };
    p.updatedBy = hit.owner || '业务员';
    p.updatedAt = stamp();
    syncReleaseState(p);
    log(p, '业务员审核' + (ok ? '通过' : '驳回') + '门店执行结果（' + hit.name + '）');
    save();
    return hit;
  }

  g.PubData = {
    ST: ST, OS: OS, OVERDUE: OVERDUE, AP: AP,
    ITEM_CATALOG: ITEM_CATALOG,
    all: all, get: get, create: create, dateCode: dateCode,
    stats: stats, byRegion: byRegion,
    overdueStatus: overdueStatus,
    normalizeObjState: normalizeObjState,
    normalizePubState: normalizePubState,
    extend: extend, cancel: cancel, cancelObjs: cancelObjs,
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
