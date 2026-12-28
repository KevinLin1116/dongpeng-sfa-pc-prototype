/* 自研 SFA 外勤工作产品方案 V1.0 — 配置字典、渠道客户联动、动态表单与详情渲染 */
(function () {
  'use strict';

  var CHANNELS = ['经销', '家装', '乡镇或流通'];
  var BRANDS = ['箭牌', '九牧', '恒洁', '惠达', '法恩莎', '安华', '其他'];
  var VISIT_PROGRESS = ['初次拜访', '二次拜访', '多次拜访'];
  var MEETING_FORMS = ['线上', '线下'];
  var STATUS_LIST = ['草稿', '进行中', '待补充', '待核实', '已完成', '已作废'];
  var BIZ_TYPES = ['促销活动', '渠道拓展', '客户拜访', '会议'];

  var BIZ_CONTENT_PLACEHOLDER = {
    '促销活动': '请填写活动结果（10～200 字）',
    '渠道拓展': '请填写开发进展或调研过程（10～200 字）',
    '客户拜访': '请填写拜访结论（10～200 字）',
    '会议': '请填写会议决定（10～200 字）'
  };

  /* 4 大业务类型 × 21 种工作类型规则字典 */
  var WORK_TYPES = {
    '促销活动': [
      { name: '集训', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '集训现场大合照＋培训授课 / 互动环节特写照', photoDetail: '建议包含能体现参训人员与品牌主题的现场全景，以及授课讲解或互动交流的特写画面。' },
      { name: '订货会', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '订货会现场全景照＋客户订货沟通 / 签约场景照', photoDetail: '建议清晰展示活动主题物料、到场规模及客户沟通或签约动作。' },
      { name: '新店开业', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_stores_only', hasActivityCount: true,
        photoTip: '门店开业现场全景照＋活动现场人流 / 签单场景照', photoDetail: '仅支持选择对应渠道门店或网点（不含经销商）。建议拍摄门头开业布置与现场客流。' },
      { name: '三工活动', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '活动现场施工 / 服务场景照＋活动现场品牌物料 / 宣传布置照', photoDetail: '建议体现现场服务动作与品牌宣传物料布置情况。' },
      { name: '设计师活动', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '设计师活动现场全景照＋设计师交流 / 方案讲解场景照', photoDetail: '建议体现活动环境全景及方案讲解、互动交流场景。' },
      { name: '其他动销活动', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '活动现场全景照＋活动执行 / 客户互动场景照', photoDetail: '建议展示活动现场布置与实际客户互动执行情况。' }
    ],
    '渠道拓展': [
      { name: '零售招商', channelMode: 'fixed', fixedChannel: ['经销'], targetMode: 'none',
        photoTip: '意向门店门头全景照/与意向客户沟通洽谈场景照', photoDetail: '固定归属「经销」渠道，无需选择外勤对象。' },
      { name: '流通网点开发', channelMode: 'fixed', fixedChannel: ['乡镇或流通'], targetMode: 'none',
        photoTip: '流通网点门店全景照/网点合作洽谈场景照', photoDetail: '固定归属「乡镇或流通」渠道，无需选择外勤对象。' },
      { name: '头部装企开发', channelMode: 'fixed', fixedChannel: ['家装'], targetMode: 'none',
        photoTip: '装企公司门头 / 办公环境照/与装企负责人沟通洽谈场景照', photoDetail: '固定归属「家装」渠道，无需选择外勤对象。' },
      { name: '工程跟进', channelMode: 'hidden', targetMode: 'none',
        photoTip: '工程项目现场全景照＋工程对接 / 验收场景照', photoDetail: '无需填写业务渠道与外勤对象，重点记录工程现场进展。' },
      { name: '客户接待陪同', channelMode: 'hidden', targetMode: 'none', hasAccompany: true,
        photoTip: '客户接待现场照＋客户参观展厅 / 门店场景照', photoDetail: '无需填写业务渠道与外勤对象，须填写接待/陪同对象（2～100 字）。' },
      { name: '市场调研', channelMode: 'hidden', targetMode: 'none', hasResearch: true,
        photoTip: '调研门店 / 市场全景照＋调研现场竞品陈列 / 市场环境特写照', photoDetail: '「内容」记录调研过程，「调研结论」记录发现与建议，两项均必填。' }
    ],
    '客户拜访': [
      { name: '代理商拜访', channelMode: 'multi', targetMode: 'required', targetScope: 'dealer_common',
        photoTip: '代理商门头/办公环境照/与代理商负责人沟通洽谈场景照', photoDetail: '候选对象为经销商（通用，含卫浴代理商）。' },
      { name: '经销商拜访', channelMode: 'multi', targetMode: 'required', targetScope: 'dealer_bath',
        photoTip: '经销商门店门头全景照＋与经销商沟通洽谈场景照', photoDetail: '候选对象为经销商（卫浴）。' },
      { name: '门店拜访', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_stores_only',
        photoTip: '门店门头全景照＋与门店负责人沟通 / 店内陈列检查场景照', photoDetail: '候选对象按所选渠道对应门店或网点合并。' },
      { name: '头部装企拜访', channelMode: 'fixed', fixedChannel: ['家装'], targetMode: 'required', targetScope: 'home_store_bath',
        photoTip: '装企公司门头 / 办公环境照＋与装企负责人沟通洽谈场景照', photoDetail: '固定「家装」渠道，候选对象为家装门店（卫浴）。' },
      { name: '意向客户拜访', channelMode: 'multi', targetMode: 'intent', targetScope: 'intent_bath', hasIntent: true,
        photoTip: '客户办公 / 经营场所门头照＋与意向客户沟通洽谈场景照', photoDetail: '可选已有意向客户或标记「尚未建档」，并完善品牌、联系人、联系电话与拜访进度。' }
    ],
    '会议': [
      { name: '客户会议', channelMode: 'multi', targetMode: 'none', hasMeeting: true,
        photoTip: '会议现场全景照（体现会议主题、参会人员）＋客户参会 / 交流场景照', photoDetail: '线上会议仍需 2～9 张图片，可上传会议主题/参会画面/授课交流截图，注意避开不必要个人信息。' },
      { name: '培训会议', channelMode: 'hidden', targetMode: 'none', hasMeeting: true,
        photoTip: '培训现场全景照（体现培训主题、参训人员）＋培训授课 / 学员互动场景照', photoDetail: '线上培训可上传会议主题/参会画面/授课截图，并提醒避开不必要个人信息。' },
      { name: '公司内部会议', channelMode: 'hidden', targetMode: 'none', hasMeeting: true,
        photoTip: '会议现场全景照（体现会议主题、参会人员）＋会议发言 / 讨论环节特写照', photoDetail: '线上会议可上传会议主题与参会截图，注意避开不必要个人信息。' },
      { name: '其他会议', channelMode: 'hidden', targetMode: 'none', hasMeeting: true,
        photoTip: '会议现场全景照＋会议核心环节 / 参会人员场景照', photoDetail: '线上会议仍需 2～9 张图片，并避免展示无关个人信息。' }
    ]
  };

  /* 候选客户库（故意包含同名不同地区客户以验证辨认字段） */
  var CUSTOMERS = [
    { id: 'C-R-001', name: '东鹏卫浴·惠州旗舰店', type: '零售门店（卫浴）', region: '广东省 / 惠州市 / 惠城区', channel: '经销' },
    { id: 'C-R-002', name: '东鹏卫浴·禅城中心店', type: '零售门店（卫浴）', region: '广东省 / 佛山市 / 禅城区', channel: '经销' },
    { id: 'C-R-003', name: '兴华建材店', type: '零售门店（卫浴）', region: '广东省 / 广州市 / 番禺区', channel: '经销' },
    { id: 'C-R-004', name: '兴华建材店', type: '零售门店（卫浴）', region: '湖南省 / 长沙市 / 岳麓区', channel: '经销' },
    { id: 'C-H-001', name: '星艺整装·佛山总部', type: '家装门店（卫浴）', region: '广东省 / 佛山市 / 南海区', channel: '家装' },
    { id: 'C-H-002', name: '华浔品味装饰·东莞中心', type: '家装门店（卫浴）', region: '广东省 / 东莞市 / 南城街道', channel: '家装' },
    { id: 'C-N-001', name: '南庄宏达五金水暖网点', type: '流通网点（卫浴）', region: '广东省 / 佛山市 / 禅城区', channel: '乡镇或流通' },
    { id: 'C-N-002', name: '博罗祥顺建材分销点', type: '流通网点（卫浴）', region: '广东省 / 惠州市 / 博罗县', channel: '乡镇或流通' },
    { id: 'C-D-001', name: '佛山盛源卫浴经销有限公司', type: '经销商（卫浴）', region: '广东省 / 佛山市 / 顺德区', channel: '' },
    { id: 'C-D-002', name: '长沙宏景家居商贸有限公司', type: '经销商（卫浴）', region: '湖南省 / 长沙市 / 雨花区', channel: '' },
    { id: 'C-A-001', name: '华南东鹏代理商（广州宏图）', type: '经销商（通用，含卫浴代理商）', region: '广东省 / 广州市 / 天河区', channel: '' },
    { id: 'C-A-002', name: '赣州鹏达建材代理商', type: '经销商（通用，含卫浴代理商）', region: '江西省 / 赣州市 / 章贡区', channel: '' },
    { id: 'C-I-001', name: '顺德美居卫浴体验馆（意向）', type: '意向客户（卫浴）', region: '广东省 / 佛山市 / 顺德区', channel: '经销',
      brand: '箭牌', brandOther: '', contact: '陈志强', phone: '13800138201', visitProgress: '二次拜访' },
    { id: 'C-I-002', name: '天河优家整装设计中心（意向）', type: '意向客户（卫浴）', region: '广东省 / 广州市 / 天河区', channel: '家装',
      brand: '九牧', brandOther: '', contact: '林佳慧', phone: '13922114455', visitProgress: '初次拜访' },
    { id: 'C-I-003', name: '南海乐居建材商行（意向）', type: '意向客户（卫浴）', region: '广东省 / 佛山市 / 南海区', channel: '乡镇或流通',
      brand: '其他', brandOther: '地方区域品牌（鑫洁）', contact: '黄文斌', phone: '13633229900', visitProgress: '多次拜访' }
  ];

  /* ── 通用辅助函数 ──────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function getRule(bizType, workType) {
    var list = WORK_TYPES[bizType] || [];
    return list.find(function (x) { return x.name === workType; }) || null;
  }
  function inferBizType(workType) {
    for (var i = 0; i < BIZ_TYPES.length; i++) {
      var bt = BIZ_TYPES[i];
      if (getRule(bt, workType)) return bt;
    }
    return '';
  }
  function findCustomer(id) {
    return CUSTOMERS.find(function (c) { return c.id === id; }) || null;
  }
  function channelToStoreType(ch) {
    if (ch === '经销') return '零售门店（卫浴）';
    if (ch === '家装') return '家装门店（卫浴）';
    if (ch === '乡镇或流通') return '流通网点（卫浴）';
    return '';
  }
  function getCandidateCustomers(rule, selectedChannels) {
    if (!rule || rule.targetMode === 'none') return [];
    var chs = rule.channelMode === 'fixed' ? (rule.fixedChannel || []) : (selectedChannels || []);
    if (rule.channelMode === 'multi' && !chs.length) return [];
    var storeTypes = chs.map(channelToStoreType).filter(Boolean);
    var map = {};
    CUSTOMERS.forEach(function (c) {
      var ok = false;
      switch (rule.targetScope) {
        case 'channel_stores_only':
          ok = storeTypes.indexOf(c.type) >= 0; break;
        case 'channel_plus_dealers':
          ok = storeTypes.indexOf(c.type) >= 0 || c.type === '经销商（卫浴）' || c.type === '经销商（通用，含卫浴代理商）'; break;
        case 'dealer_common':
          ok = c.type === '经销商（通用，含卫浴代理商）'; break;
        case 'dealer_bath':
          ok = c.type === '经销商（卫浴）'; break;
        case 'home_store_bath':
          ok = c.type === '家装门店（卫浴）'; break;
        case 'intent_bath':
          ok = c.type === '意向客户（卫浴）' && (!chs.length || !c.channel || chs.indexOf(c.channel) >= 0); break;
        default:
          ok = false;
      }
      if (ok) map[c.id] = c;
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }
  function makePhotoSvg(title, sub, color) {
    var bg = color || '#DCE8F5';
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">' +
      '<rect width="640" height="420" fill="' + bg + '"/>' +
      '<rect x="44" y="44" width="552" height="248" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>' +
      '<rect x="68" y="68" width="504" height="54" rx="6" fill="#E21413"/>' +
      '<text x="320" y="103" text-anchor="middle" font-family="PingFang SC,Microsoft YaHei,sans-serif" font-size="22" font-weight="600" fill="#FFFFFF">' + esc(title || '外勤工作现场') + '</text>' +
      '<rect x="88" y="148" width="144" height="114" rx="6" fill="#F1F5F9" stroke="#E2E8F0"/>' +
      '<rect x="248" y="148" width="144" height="114" rx="6" fill="#E2E8F0" stroke="#CBD5E1"/>' +
      '<rect x="408" y="148" width="144" height="114" rx="6" fill="#F1F5F9" stroke="#E2E8F0"/>' +
      '<rect x="0" y="316" width="640" height="104" fill="rgba(17,24,39,.72)"/>' +
      '<text x="28" y="358" font-family="PingFang SC,Microsoft YaHei,sans-serif" font-size="20" font-weight="600" fill="#FFFFFF">' + esc(title || '现场照片') + '</text>' +
      '<text x="28" y="390" font-family="PingFang SC,Microsoft YaHei,sans-serif" font-size="14" fill="rgba(255,255,255,.88)">' + esc(sub || '2026-11 现场记录') + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function statusBadge(st) {
    var s = st || '已完成';
    var cls = s === '已完成' ? 'done'
      : (s === '进行中' ? 'info'
      : (s === '待补充' || s === '待核实') ? 'wait'
      : (s === '已作废' ? 'err' : 'off'));
    return '<span class="lk-st ' + cls + '">' + esc(s) + '</span>';
  }
  function statusTone(st) {
    return st === '已完成' ? 'ok' : (st === '进行中' ? 'info' : (st === '待补充' || st === '待核实') ? 'warn' : st === '已作废' ? 'err' : 'mute');
  }
  function normalizeChannels(ch) {
    if (Array.isArray(ch)) return ch.filter(function (x) { return CHANNELS.indexOf(x) >= 0; });
    var s = String(ch || '');
    if (!s || s === '—') return [];
    return s.split(/[、,，/]/).map(function (x) { return x.trim(); }).filter(function (x) { return CHANNELS.indexOf(x) >= 0; });
  }
  function formatChannels(ch) {
    var arr = normalizeChannels(ch);
    return arr.length ? arr.join('、') : '—';
  }
  function formatTargetSummary(r) {
    if (r.targetUnfiled) return '尚未建档';
    if (r.targetName && r.targetName !== '—') return r.targetName;
    if (r.targetId) {
      var c = findCustomer(r.targetId);
      if (c) return c.name;
    }
    return '—';
  }
  function buildDailyPreviewLines(r) {
    var bt = r.bizType || inferBizType(r.workType) || '外勤工作';
    var lines = [];
    if (bt === '会议') {
      lines.push('【' + (r.meetingForm || '线下') + '会议】' + (r.subject || '未填写主题') + '（' + (r.workType || '') + '）');
      if (r.content) lines.push('会议决定：' + r.content);
    } else if (bt === '促销活动') {
      lines.push('【促销活动 · ' + (r.workType || '') + '】' + (formatTargetSummary(r) !== '—' ? formatTargetSummary(r) + '，' : '') + '活动人数 ' + (r.activityCount !== '' && r.activityCount != null ? r.activityCount : '待填') + ' 人');
      if (r.content) lines.push('活动结果：' + r.content);
    } else if (bt === '渠道拓展') {
      lines.push('【渠道拓展 · ' + (r.workType || '') + '】' + (r.accompanyTarget ? '接待/陪同：' + r.accompanyTarget : formatChannels(r.channels || r.channel)));
      if (r.content) lines.push('进展过程：' + r.content);
      if (r.researchConclusion) lines.push('调研结论：' + r.researchConclusion);
    } else {
      lines.push('【客户拜访 · ' + (r.workType || '') + '】' + formatTargetSummary(r));
      if (r.visitProgress) lines.push('进度：' + r.visitProgress + (r.brand ? '｜竞品：' + (r.brand === '其他' && r.brandOther ? r.brandOther : r.brand) : ''));
      if (r.content) lines.push('拜访结论：' + r.content);
    }
    return lines;
  }

  /* ── 10 条典型样例数据（覆盖 4 大业务类型与 6 态） ─────────────── */
  var SAMPLE_RECORDS = [
    {
      id: 'FW-20261112-001', code: '2026111200001', date: '2026-11-12', reportDate: '2026-11-12',
      employee: '杜鹏', owner: '杜鹏', department: '华南大区',
      bizType: '促销活动', workType: '订货会', channels: ['经销'], channel: '经销',
      targetId: 'C-D-001', targetName: '佛山盛源卫浴经销有限公司', targetType: '经销商（卫浴）', targetRegion: '广东省 / 佛山市 / 顺德区', targetUnfiled: false,
      activityCount: 68,
      photos: [
        { name: '订货会全景.jpg', size: 2450000, url: makePhotoSvg('订货会现场全景', '2026-11-12 10:15 · 顺德区', '#D6E6F5') },
        { name: '签约现场.jpg', size: 1980000, url: makePhotoSvg('客户订货签约场景', '2026-11-12 11:02 · 顺德区', '#E3EAE1') }
      ],
      content: '共到场 68 位核心客户，现场达成智能坐便器套系订货 142 万元，超额完成目标 18%。',
      supplement: '已同步整理意向加单名单交给区域内勤跟进。',
      seniorField: '否', signInTime: '2026-11-12 09:20', signInAddr: '广东省佛山市顺德区大良国际会展中心',
      signOutTime: '2026-11-12 16:40', signOutAddr: '广东省佛山市顺德区东鹏卫浴运营中心',
      status: '已完成', counted: '是', countReason: '资料齐全且在有效考勤时段签到签退', dayStandard: '达标',
      relatedDailyReport: 'RB-20261112-杜鹏', updatedBy: '杜鹏', updated: '2026-11-12 16:48', location: '广东省佛山市顺德区大良国际会展中心'
    },
    {
      id: 'FW-20261112-002', code: '2026111200002', date: '2026-11-12', reportDate: '2026-11-12',
      employee: '徐磊', owner: '徐磊', department: '广东省区',
      bizType: '促销活动', workType: '新店开业', channels: ['经销'], channel: '经销',
      targetId: 'C-R-001', targetName: '东鹏卫浴·惠州旗舰店', targetType: '零售门店（卫浴）', targetRegion: '广东省 / 惠州市 / 惠城区', targetUnfiled: false,
      activityCount: 45,
      photos: [
        { name: '开业门头.jpg', size: 3120000, url: makePhotoSvg('新店开业门头全景', '2026-11-12 09:40 · 惠城区', '#FDE8E8') },
        { name: '现场人流.jpg', size: 2210000, url: makePhotoSvg('开业人流与签单区', '2026-11-12 10:50 · 惠城区', '#E8F0FE') }
      ],
      content: '惠州旗舰店盛大开业，上午进店客户 45 组，成交 11 单，现场氛围良好。',
      supplement: '—',
      seniorField: '否', signInTime: '2026-11-12 09:10', signInAddr: '广东省惠州市惠城区江北东鹏旗舰店',
      signOutTime: '', signOutAddr: '',
      status: '进行中', counted: '否', countReason: '尚未完成签退，签退后自动重新核算', dayStandard: '待定',
      relatedDailyReport: 'RB-20261112-徐磊', updatedBy: '徐磊', updated: '2026-11-12 11:10', location: '广东省惠州市惠城区江北东鹏旗舰店'
    },
    {
      id: 'FW-20261111-003', code: '2026111100003', date: '2026-11-11', reportDate: '2026-11-11',
      employee: '韩雪', owner: '韩雪', department: '华南大区',
      bizType: '渠道拓展', workType: '市场调研', channels: [], channel: '—',
      researchConclusion: '建议在天河区建材商圈增加轻智能套系出样，并针对设计师渠道推出 3 款主推性价比套餐。',
      photos: [
        { name: '市场全景.jpg', size: 2650000, url: makePhotoSvg('建材市场调研全景', '2026-11-11 14:15 · 天河区', '#E5EEF8') },
        { name: '竞品陈列.jpg', size: 2040000, url: makePhotoSvg('竞品陈列特写调研', '2026-11-11 14:55 · 天河区', '#F3EFE6') }
      ],
      content: '走访天河区 3 家主流建材卖场，记录箭牌、九牧及恒洁主推型号价格带与促销话术。',
      supplement: '—',
      seniorField: '是', signInTime: '2026-11-11 13:55', signInAddr: '广东省广州市天河区黄埔大道马会家居',
      signOutTime: '2026-11-11 17:10', signOutAddr: '广东省广州市天河区黄埔大道马会家居',
      status: '已完成', counted: '是', countReason: '高级外勤记录有效，已纳入月度统计', dayStandard: '达标',
      relatedDailyReport: 'RB-20261111-韩雪', updatedBy: '韩雪', updated: '2026-11-11 17:20', location: '广东省广州市天河区黄埔大道马会家居'
    },
    {
      id: 'FW-20261111-004', code: '2026111100004', date: '2026-11-11', reportDate: '2026-11-11',
      employee: '郑凯', owner: '郑凯', department: '华南大区',
      bizType: '渠道拓展', workType: '客户接待陪同', channels: [], channel: '—',
      accompanyTarget: '广西桂林居然之家招商部 李总一行 4 人',
      photos: [
        { name: '展厅接待.jpg', size: 1850000, url: makePhotoSvg('客户展厅接待现场', '2026-11-11 10:05 · 禅城区', '#E8F2E8') },
        { name: '洽谈室合影.jpg', size: 1620000, url: makePhotoSvg('门店参观与洽谈', '2026-11-11 11:20 · 禅城区', '#EAF1F8') }
      ],
      content: '陪同客户参观总部智能卫浴展厅并介绍招商支持政策，客户对整装渠道政策兴趣浓厚。',
      supplement: '—',
      seniorField: '否', signInTime: '2026-11-11 09:45', signInAddr: '广东省佛山市禅城区东鹏总部展厅',
      signOutTime: '2026-11-11 12:10', signOutAddr: '广东省佛山市禅城区东鹏总部展厅',
      status: '待补充', counted: '否', countReason: '接待纪要待主管复核补充跟进计划', dayStandard: '未达标',
      relatedDailyReport: 'RB-20261111-郑凯', updatedBy: '郑凯', updated: '2026-11-11 12:15', location: '广东省佛山市禅城区东鹏总部展厅'
    },
    {
      id: 'FW-20261110-005', code: '2026111000005', date: '2026-11-10', reportDate: '2026-11-10',
      employee: '林文凯', owner: '林文凯', department: '华南大区',
      bizType: '渠道拓展', workType: '零售招商', channels: ['经销'], channel: '经销',
      photos: [
        { name: '意向门头.jpg', size: 1750000, url: makePhotoSvg('意向门店门头全景', '2026-11-10 15:20 · 南海区', '#EFEAF8') },
        { name: '招商沟通.jpg', size: 1490000, url: makePhotoSvg('招商政策洽谈现场', '2026-11-10 15:48 · 南海区', '#E5EEF8') }
      ],
      content: '初步对接桂城片区意向经销商门店选址与装修面积要求，预计下周回访确认。',
      supplement: '草稿暂存，待补充租金评估。',
      seniorField: '否', signInTime: '', signInAddr: '广东省佛山市南海区桂城万科广场周边',
      signOutTime: '', signOutAddr: '',
      status: '草稿', counted: '否', countReason: '草稿状态，尚未提交计入考勤', dayStandard: '待定',
      relatedDailyReport: '—', updatedBy: '林文凯', updated: '2026-11-10 16:00', location: '广东省佛山市南海区桂城万科广场周边'
    },
    {
      id: 'FW-20261109-006', code: '2026110900006', date: '2026-11-09', reportDate: '2026-11-09',
      employee: '徐磊', owner: '徐磊', department: '广东省区',
      bizType: '客户拜访', workType: '门店拜访', channels: ['经销', '乡镇或流通'], channel: '经销、乡镇或流通',
      targetId: 'C-R-002', targetName: '东鹏卫浴·禅城中心店', targetType: '零售门店（卫浴）', targetRegion: '广东省 / 佛山市 / 禅城区', targetUnfiled: false,
      photos: [
        { name: '门店门头.jpg', size: 2150000, url: makePhotoSvg('门店门头全景照', '2026-11-09 10:12 · 禅城区', '#DCE8F5') },
        { name: '陈列检查.jpg', size: 1840000, url: makePhotoSvg('店内陈列检查现场', '2026-11-09 10:36 · 禅城区', '#E8F2E8') }
      ],
      content: '完成店内新品上样陈列巡检，核对价格签与促销物料，已沟通下月双十二蓄客方案。',
      supplement: '已约定周五复访验收展台更换进度。',
      seniorField: '否', signInTime: '2026-11-09 09:58', signInAddr: '广东省佛山市禅城区季华五路东鹏中心店',
      signOutTime: '2026-11-09 11:45', signOutAddr: '广东省佛山市禅城区季华四路停车场',
      status: '已完成', counted: '是', countReason: '正常签到签退，签退地址独立记录', dayStandard: '达标',
      relatedDailyReport: 'RB-20261109-徐磊', updatedBy: '徐磊', updated: '2026-11-09 11:50', location: '广东省佛山市禅城区季华五路东鹏中心店'
    },
    {
      id: 'FW-20261108-007', code: '2026110800007', date: '2026-11-08', reportDate: '2026-11-08',
      employee: '杜鹏', owner: '杜鹏', department: '华南大区',
      bizType: '客户拜访', workType: '意向客户拜访', channels: ['经销'], channel: '经销',
      targetId: 'C-I-001', targetName: '顺德美居卫浴体验馆（意向）', targetType: '意向客户（卫浴）', targetRegion: '广东省 / 佛山市 / 顺德区', targetUnfiled: false,
      brand: '箭牌', brandOther: '', contact: '陈志强', phone: '13800138201', visitProgress: '二次拜访',
      photos: [
        { name: '体验馆门头.jpg', size: 1930000, url: makePhotoSvg('意向客户门店门头', '2026-11-08 14:10 · 顺德区', '#F3EFE6') },
        { name: '沟通洽谈.jpg', size: 1710000, url: makePhotoSvg('客户沟通洽谈现场', '2026-11-08 14:42 · 顺德区', '#E5EEF8') }
      ],
      content: '二次拜访沟通门店换装补贴方案与首批提货清单，老板预计本月底给出明确签约意向。',
      supplement: '—',
      seniorField: '否', signInTime: '2026-11-08 14:00', signInAddr: '广东省佛山市顺德区乐从家居城 B 座',
      signOutTime: '2026-11-08 15:30', signOutAddr: '广东省佛山市顺德区乐从家居城 B 座',
      status: '已完成', counted: '是', countReason: '意向拜访字段完整，已计入当日有效外勤', dayStandard: '达标',
      relatedDailyReport: 'RB-20261108-杜鹏', updatedBy: '杜鹏', updated: '2026-11-08 15:36', location: '广东省佛山市顺德区乐从家居城 B 座'
    },
    {
      id: 'FW-20261108-008', code: '2026110800008', date: '2026-11-08', reportDate: '2026-11-08',
      employee: '韩雪', owner: '韩雪', department: '华南大区',
      bizType: '客户拜访', workType: '意向客户拜访', channels: ['家装'], channel: '家装',
      targetId: '', targetName: '', targetType: '', targetRegion: '', targetUnfiled: true,
      brand: '其他', brandOther: '地方高端定制卫浴（美雅）', contact: '周总', phone: '13755668899', visitProgress: '初次拜访',
      photos: [
        { name: '客户门头.jpg', size: 1820000, url: makePhotoSvg('未建档客户门头', '2026-11-08 10:30 · 海珠区', '#FCEEF0') },
        { name: '初次洽谈.jpg', size: 1580000, url: makePhotoSvg('初次拜访洽谈现场', '2026-11-08 11:05 · 海珠区', '#E6EFF8') }
      ],
      content: '陌生拜访海珠区新开业整装设计馆，对方暂无主推卫浴品牌，已留存画册并约下周详谈。',
      supplement: '待补充客户营业执照名称后完成建档。',
      seniorField: '否', signInTime: '2026-11-08 10:20', signInAddr: '广东省广州市海珠区琶洲保利世贸中心',
      signOutTime: '2026-11-08 11:30', signOutAddr: '广东省广州市海珠区琶洲保利世贸中心',
      status: '待核实', counted: '否', countReason: '对象尚未建档，需完成意向客户建档后核实', dayStandard: '待定',
      relatedDailyReport: 'RB-20261108-韩雪', updatedBy: '韩雪', updated: '2026-11-08 11:35', location: '广东省广州市海珠区琶洲保利世贸中心'
    },
    {
      id: 'FW-20261107-009', code: '2026110700009', date: '2026-11-07', reportDate: '2026-11-07',
      employee: '杜鹏', owner: '杜鹏', department: '华南大区',
      bizType: '会议', workType: '客户会议', channels: ['经销', '家装'], channel: '经销、家装',
      meetingForm: '线上', subject: '11 月重点客户冲量线上部署会',
      photos: [
        { name: '会议主题截屏.png', size: 920000, url: makePhotoSvg('线上会议主题画面', '2026-11-07 19:30 · 线上', '#E8F0FE') },
        { name: '参会交流截图.png', size: 860000, url: makePhotoSvg('客户交流画面截图', '2026-11-07 20:05 · 线上', '#EEF2FF') }
      ],
      content: '确认 11 月末前各核心经销商及装企冲量阶梯返利政策，各区域周三前提报活动排期。',
      supplement: '截图已遮挡参会人员个人联系方式。',
      seniorField: '否', signInTime: '2026-11-07 19:25', signInAddr: '线上会议（无线下定位）',
      signOutTime: '2026-11-07 20:40', signOutAddr: '线上会议（无线下定位）',
      status: '已完成', counted: '是', countReason: '线上客户会议截图与纪要齐全', dayStandard: '达标',
      relatedDailyReport: 'RB-20261107-杜鹏', updatedBy: '杜鹏', updated: '2026-11-07 20:45', location: '线上会议'
    },
    {
      id: 'FW-20261106-010', code: '2026110600010', date: '2026-11-06', reportDate: '2026-11-06',
      employee: '王敏', owner: '王敏', department: '华东大区',
      bizType: '会议', workType: '公司内部会议', channels: [], channel: '—',
      meetingForm: '线下', subject: '卫浴事业部经营分析会（重复提报作废）',
      photos: [
        { name: '会议全景.jpg', size: 1940000, url: makePhotoSvg('内部经营分析会全景', '2026-11-06 09:30 · 禅城区', '#EEF2F6') },
        { name: '会议讨论.jpg', size: 1650000, url: makePhotoSvg('会议讨论环节特写', '2026-11-06 10:15 · 禅城区', '#E5E7EB') }
      ],
      content: '复盘 10 月各销区出货及回款达成率，明确 11 月重点改善区域与帮扶计划。',
      supplement: '—',
      seniorField: '否', signInTime: '2026-11-06 09:15', signInAddr: '广东省佛山市禅城区东鹏总部 3 楼会议室',
      signOutTime: '2026-11-06 11:30', signOutAddr: '广东省佛山市禅城区东鹏总部 3 楼会议室',
      status: '已作废', counted: '否', countReason: '与 FW-20261106-002 重复提报，已人工核销作废', dayStandard: '未达标',
      relatedDailyReport: '—', updatedBy: '林文凯', updated: '2026-11-06 14:20', location: '广东省佛山市禅城区东鹏总部 3 楼会议室'
    }
  ];

  /* ── 注入样式 ──────────────────────────────────────────────── */
  var STYLE_ID = 'fw-style';
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      '.fw-form{display:flex;flex-direction:column;gap:0}' +
      '.fw-sec{margin:0 0 18px;padding-bottom:18px;border-bottom:1px solid #F2F4F7}' +
      '.fw-sec:last-child{margin-bottom:0;padding-bottom:0;border-bottom:0}' +
      '.fw-sec-h{display:flex;align-items:center;justify-content:space-between;margin:0 0 12px;font-size:15px;font-weight:600;color:#303133}' +
      '.fw-sec-sub{font-size:12px;font-weight:400;color:#909399}' +
      '.fw-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 20px;align-items:start}' +
      '.fw-field{display:flex;flex-direction:column;gap:6px;min-width:0}' +
      '.fw-field.fw-full{grid-column:1/-1}' +
      '.fw-label{display:flex;align-items:center;gap:4px;font-size:13px;line-height:20px;color:#606266}' +
      '.fw-req{color:#E21413;font-weight:600;margin-right:2px}' +
      '.fw-inp,.fw-sel,.fw-ta{box-sizing:border-box;width:100%;height:36px;padding:0 10px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#303133;font:inherit;font-size:13.5px;outline:0}' +
      '.fw-inp:hover,.fw-sel:hover,.fw-ta:hover{border-color:#C0C4CC}' +
      '.fw-inp:focus,.fw-sel:focus,.fw-ta:focus{border-color:#E21413;box-shadow:0 0 0 2px rgba(226,20,19,.08)}' +
      '.fw-inp[readonly],.fw-ro{box-sizing:border-box;width:100%;min-height:36px;padding:7px 10px;border:1px solid #EBEEF5;border-radius:4px;background:#F5F7FA;color:#606266;font-size:13.5px;line-height:20px}' +
      '.fw-ta{height:82px;padding:8px 10px;line-height:1.5;resize:vertical}' +
      '.fw-count{align-self:flex-end;font-size:11.5px;color:#909399;line-height:1}' +
      '.fw-count.err{color:#E21413}' +
      '.fw-field.has-err .fw-inp,.fw-field.has-err .fw-sel,.fw-field.has-err .fw-ta,.fw-field.has-err .fw-target-btn,.fw-field.has-err .fw-photo-box{border-color:#E21413!important}' +
      '.fw-err-msg{font-size:12px;color:#E21413;line-height:1.4}' +
      '.fw-err-summary{margin:0 0 14px;padding:10px 12px;border:1px solid #FECACA;border-radius:6px;background:#FFF5F5;color:#B91C1C;font-size:12.5px;line-height:1.6}' +
      '.fw-err-summary b{display:block;margin-bottom:2px;font-weight:600}' +
      '.fw-err-summary ul{margin:0;padding-left:18px}' +
      '.fw-ch-group{display:flex;flex-wrap:wrap;gap:8px;min-height:36px;align-items:center}' +
      '.fw-ch-pill{display:inline-flex;align-items:center;gap:5px;height:32px;padding:0 12px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#303133;font:inherit;font-size:13px;cursor:pointer;user-select:none}' +
      '.fw-ch-pill:hover{border-color:#C0C4CC}' +
      '.fw-ch-pill.on{border-color:#E21413;background:#FFF5F5;color:#E21413;font-weight:500}' +
      '.fw-ch-fixed{display:inline-flex;align-items:center;height:32px;padding:0 12px;border:1px solid #EBEEF5;border-radius:4px;background:#F5F7FA;color:#606266;font-size:13px}' +
      '.fw-target-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;box-sizing:border-box;width:100%;min-height:36px;padding:6px 10px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#303133;font:inherit;font-size:13px;text-align:left;cursor:pointer}' +
      '.fw-target-btn:hover:not(:disabled){border-color:#C0C4CC}' +
      '.fw-target-btn:disabled{background:#F5F7FA;color:#909399;cursor:not-allowed}' +
      '.fw-target-btn .fw-t-ph{color:#909399}' +
      '.fw-target-meta{font-size:12px;color:#909399;margin-top:2px}' +
      '.fw-photo-tip{padding:8px 12px;border:1px solid #E5E7EB;border-radius:6px;background:#F8FAFC;font-size:12.5px;color:#475569;line-height:1.5;cursor:pointer}' +
      '.fw-photo-tip-h{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
      '.fw-photo-tip-more{color:#2878E5;font-size:12px;white-space:nowrap}' +
      '.fw-photo-tip-detail{margin-top:6px;padding-top:6px;border-top:1px dashed #E2E8F0;color:#64748B;font-size:12px}' +
      '.fw-photo-tip.online{background:#EFF6FF;border-color:#BFDBFE;color:#1E40AF}' +
      '.fw-photo-box{border:1px solid #E5E6EB;border-radius:6px;padding:12px;background:#fff;display:flex;flex-direction:column;gap:10px}' +
      '.fw-photo-grid{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start}' +
      '.fw-photo-card{position:relative;width:110px;height:82px;border:1px solid #E5E6EB;border-radius:6px;overflow:hidden;background:#F5F7FA}' +
      '.fw-photo-card img{display:block;width:100%;height:100%;object-fit:cover;cursor:pointer}' +
      '.fw-photo-ops{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;padding:2px 4px;background:rgba(16,24,40,.58)}' +
      '.fw-photo-ops button{border:0;background:transparent;color:#fff;font-size:11px;cursor:pointer;padding:1px 3px}' +
      '.fw-photo-ops button:hover{color:#FCA5A5}' +
      '.fw-photo-add{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:110px;height:82px;border:1px dashed #CBD5E1;border-radius:6px;background:#FAFAFC;color:#606266;font:inherit;font-size:12px;cursor:pointer}' +
      '.fw-photo-add:hover{border-color:#E21413;color:#E21413;background:#FFF8F8}' +
      '.fw-photo-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:#909399}' +
      '.fw-photo-quick{border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#303133;font:inherit;font-size:12px;height:26px;padding:0 9px;cursor:pointer}' +
      '.fw-photo-quick:hover{border-color:#E21413;color:#E21413}' +
      '.fw-fold-btn{display:inline-flex;align-items:center;gap:6px;border:0;background:transparent;padding:0;font:inherit;font-size:13.5px;font-weight:600;color:#303133;cursor:pointer}' +
      '.fw-fold-btn span.tag{font-size:11.5px;font-weight:500;padding:1px 6px;border-radius:3px;background:#FFF4E5;color:#B45309}' +
      '.fw-daily-body{margin-top:8px;padding:10px 12px;border:1px solid #EBEEF5;border-radius:6px;background:#FAFAFC;font-size:13px;line-height:1.7;color:#303133}' +
      '.fw-daily-body ul{margin:4px 0 0;padding-left:18px}' +
      '.fw-daily-done{margin-top:8px;padding-top:8px;border-top:1px dashed #E5E7EB;color:#606266;font-size:12.5px}' +
      '.fw-detail-photos{display:flex;flex-wrap:wrap;gap:10px}' +
      '.fw-detail-photo{width:128px;height:88px;padding:0;border:1px solid #E5E6EB;border-radius:6px;overflow:hidden;background:#F5F7FA;cursor:pointer}' +
      '.fw-detail-photo img{display:block;width:100%;height:100%;object-fit:cover}' +
      '.fw-detail-photo:hover{border-color:#E21413}' +
      /* 弹窗通用 */
      '.fw-mask{position:fixed;inset:0;z-index:2800;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(16,24,40,.46);backdrop-filter:blur(1px)}' +
      '.fw-dialog{display:flex;flex-direction:column;width:min(560px,calc(100vw - 32px));max-height:84vh;border:1px solid #EBEEF5;border-radius:8px;background:#fff;box-shadow:0 16px 40px rgba(16,24,40,.22);overflow:hidden}' +
      '.fw-dialog.wide{width:min(680px,calc(100vw - 32px))}' +
      '.fw-d-head{display:flex;align-items:center;justify-content:space-between;min-height:50px;padding:0 18px;border-bottom:1px solid #EBEEF5;flex:none}' +
      '.fw-d-head h3{margin:0;font-size:15.5px;font-weight:600;color:#303133}' +
      '.fw-d-close{width:28px;height:28px;border:0;border-radius:4px;background:transparent;color:#909399;font-size:20px;cursor:pointer;display:grid;place-items:center}' +
      '.fw-d-close:hover{background:#F5F7FA;color:#303133}' +
      '.fw-d-body{padding:14px 18px;overflow:auto;flex:1;min-height:0;font-size:13px;line-height:1.6;color:#303133}' +
      '.fw-d-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid #EBEEF5;flex:none}' +
      '.fw-cust-list{display:flex;flex-direction:column;gap:8px;margin-top:10px}' +
      '.fw-cust-item{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border:1px solid #E5E6EB;border-radius:6px;background:#fff;text-align:left;cursor:pointer;font:inherit}' +
      '.fw-cust-item:hover{border-color:#E21413;background:#FFF8F8}' +
      '.fw-cust-item.sel{border-color:#E21413;background:#FFF5F5}' +
      '.fw-cust-name{font-size:13.5px;font-weight:600;color:#303133}' +
      '.fw-cust-sub{font-size:12px;color:#606266;display:flex;flex-wrap:wrap;gap:6px 14px}' +
      '.fw-diff-tbl{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:8px}' +
      '.fw-diff-tbl th,.fw-diff-tbl td{padding:7px 10px;border:1px solid #EBEEF5;text-align:left}' +
      '.fw-diff-tbl th{background:#FAFAFC;color:#606266;font-weight:500}' +
      '.fw-diff-new{color:#E21413;font-weight:500}' +
      '.fw-lightbox-img{display:block;width:100%;max-height:68vh;object-fit:contain;border-radius:6px;border:1px solid #EBEEF5;background:#F5F7FA}' +
      '.fw-btn{display:inline-flex;align-items:center;justify-content:center;height:34px;padding:0 14px;border-radius:4px;font:inherit;font-size:13px;cursor:pointer;border:1px solid #DCDFE6;background:#fff;color:#303133}' +
      '.fw-btn:hover{border-color:#C0C4CC}' +
      '.fw-btn.pri{border:0;background:linear-gradient(148.66deg,#F96766 0%,#E21413 100%);color:#fff;font-weight:500}' +
      '.fw-btn.pri:hover{opacity:.92}' +
      '@media(max-width:720px){.fw-grid{grid-template-columns:1fr}}';
    document.head.appendChild(st);
  }

  /* ── 通用弹窗工具 ──────────────────────────────────────────── */
  function openModalBox(opts) {
    injectStyle();
    var mask = document.createElement('div');
    mask.className = 'fw-mask';
    mask.innerHTML =
      '<div class="fw-dialog' + (opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true">' +
        '<header class="fw-d-head"><h3>' + esc(opts.title || '提示') + '</h3><button class="fw-d-close" type="button" aria-label="关闭">×</button></header>' +
        '<div class="fw-d-body">' + (opts.html || '') + '</div>' +
        '<footer class="fw-d-foot"></footer>' +
      '</div>';
    var foot = mask.querySelector('.fw-d-foot');
    function close() {
      document.removeEventListener('keydown', onKey);
      mask.remove();
      if (opts.onClose) opts.onClose();
    }
    function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    (opts.buttons || [{ label: '关闭' }]).forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fw-btn' + (b.primary ? ' pri' : '');
      btn.textContent = b.label;
      btn.onclick = function () {
        if (b.onClick) {
          var keep = b.onClick(mask, close);
          if (keep === false) return;
        }
        close();
      };
      foot.appendChild(btn);
    });
    mask.querySelector('.fw-d-close').onclick = function () { if (opts.onCancel) opts.onCancel(); close(); };
    mask.addEventListener('click', function (e) { if (e.target === mask) { if (opts.onCancel) opts.onCancel(); close(); } });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(mask);
    if (opts.onMount) opts.onMount(mask, close);
    return { mask: mask, close: close };
  }

  function openConfirm(title, messageHtml, onOk, onCancel, okText) {
    openModalBox({
      title: title,
      html: messageHtml,
      onCancel: onCancel,
      buttons: [
        { label: '取消', onClick: function () { if (onCancel) onCancel(); } },
        { label: okText || '确定', primary: true, onClick: function () { if (onOk) onOk(); } }
      ]
    });
  }

  function openLightbox(photo) {
    openModalBox({
      title: photo.name || '照片预览',
      wide: true,
      html: '<img class="fw-lightbox-img" src="' + esc(photo.url) + '" alt="' + esc(photo.name || '现场照片') + '">' +
        (photo.size ? '<div style="margin-top:8px;font-size:12px;color:#909399">文件大小：' + (photo.size / 1024 / 1024).toFixed(2) + ' MB</div>' : ''),
      buttons: [{ label: '关闭' }]
    });
  }

  /* ── 外勤对象选择器弹窗 ────────────────────────────────────── */
  function openCustomerPicker(rule, selectedChannels, currentState, onPick) {
    var list = getCandidateCustomers(rule, selectedChannels);
    var allowUnfiled = rule && rule.targetMode === 'intent';
    var kw = '';
    var chosen = currentState.targetUnfiled ? '__UNFILED__' : (currentState.targetId || '');

    openModalBox({
      title: '选择外勤对象',
      wide: true,
      html:
        '<input class="fw-inp" data-fw-csearch placeholder="按客户名称、业务类型或所属地区搜索">' +
        '<div class="fw-cust-list" data-fw-clist></div>',
      buttons: [
        { label: '取消' },
        { label: '确定', primary: true, onClick: function () {
          if (chosen === '__UNFILED__') onPick({ unfiled: true, customer: null });
          else if (chosen) onPick({ unfiled: false, customer: findCustomer(chosen) });
          else return false;
        }}
      ],
      onMount: function (mask) {
        var inp = mask.querySelector('[data-fw-csearch]');
        var host = mask.querySelector('[data-fw-clist]');
        function draw() {
          var q = kw.trim().toLowerCase();
          var rows = list.filter(function (c) {
            if (!q) return true;
            return (c.name + ' ' + c.type + ' ' + c.region).toLowerCase().indexOf(q) >= 0;
          });
          var html = '';
          if (allowUnfiled) {
            html += '<button type="button" class="fw-cust-item' + (chosen === '__UNFILED__' ? ' sel' : '') + '" data-pick="__UNFILED__">' +
              '<span class="fw-cust-name">尚未建档（新意向客户）</span>' +
              '<span class="fw-cust-sub"><span>提交后可快速新建意向客户档案</span></span>' +
            '</button>';
          }
          if (!rows.length && !allowUnfiled) {
            html = '<div style="padding:28px;text-align:center;color:#909399">当前渠道下暂无匹配的外勤对象</div>';
          } else {
            html += rows.map(function (c) {
              return '<button type="button" class="fw-cust-item' + (chosen === c.id ? ' sel' : '') + '" data-pick="' + esc(c.id) + '">' +
                '<span class="fw-cust-name">' + esc(c.name) + '</span>' +
                '<span class="fw-cust-sub"><span>' + esc(c.type) + '</span><span>' + esc(c.region) + '</span></span>' +
              '</button>';
            }).join('');
          }
          host.innerHTML = html;
          host.querySelectorAll('[data-pick]').forEach(function (b) {
            b.onclick = function () {
              chosen = b.getAttribute('data-pick');
              draw();
            };
          });
        }
        inp.oninput = function () { kw = inp.value; draw(); };
        draw();
      }
    });
  }

  /* ── 表单控制器 ────────────────────────────────────────────── */
  function mountForm(host, opts) {
    injectStyle();
    opts = opts || {};
    var isEdit = !!opts.isEdit;
    var rec = opts.record || null;
    var currentUser = opts.currentUser || { name: '林文凯', dept: '华南大区' };
    var persons = (typeof opts.persons === 'function' ? opts.persons() : opts.persons) || [{ name: currentUser.name, dept: currentUser.dept }];

    var initBiz = rec ? (rec.bizType || inferBizType(rec.workType) || '客户拜访') : '客户拜访';
    var initWork = rec ? (rec.workType || '') : '';
    var initRule = getRule(initBiz, initWork);
    var initChannels = rec ? normalizeChannels(rec.channels || rec.channel) : [];
    if (initRule && initRule.channelMode === 'fixed') initChannels = initRule.fixedChannel.slice();

    var initPhotos = [];
    if (rec && Array.isArray(rec.photos)) initPhotos = rec.photos.slice();
    else if (rec && rec.photo && rec.photo !== '—') {
      initPhotos = [{ name: rec.photo, size: 1620000, url: makePhotoSvg(rec.subject || rec.workType || '外勤照片', (rec.date || '2026-11-12') + ' · 现场记录') }];
    }

    var state = {
      bizType: initBiz,
      workType: initWork,
      channels: initChannels,
      targetId: rec ? (rec.targetId || '') : '',
      targetName: rec ? (rec.targetName || '') : '',
      targetType: rec ? (rec.targetType || '') : '',
      targetRegion: rec ? (rec.targetRegion || '') : '',
      targetUnfiled: !!(rec && rec.targetUnfiled),
      activityCount: rec && rec.activityCount !== undefined && rec.activityCount !== null ? String(rec.activityCount) : '',
      accompanyTarget: rec ? (rec.accompanyTarget || '') : '',
      researchConclusion: rec ? (rec.researchConclusion || '') : '',
      brand: rec ? (rec.brand || '') : '',
      brandOther: rec ? (rec.brandOther || '') : '',
      contact: rec ? (rec.contact || '') : '',
      phone: rec ? (rec.phone || '') : '',
      visitProgress: rec ? (rec.visitProgress || '') : '',
      meetingForm: rec ? (rec.meetingForm || '') : '',
      subject: rec ? (rec.subject || '') : '',
      photos: initPhotos,
      content: rec ? (rec.content || '') : '',
      supplement: rec && rec.supplement !== '—' ? (rec.supplement || '') : '',
      employee: rec ? (rec.employee || currentUser.name) : currentUser.name,
      department: rec ? (rec.department || currentUser.dept) : currentUser.dept,
      date: rec ? (rec.date || '2026-11-12') : '2026-11-12',
      status: rec ? (rec.status || '已完成') : '草稿',
      location: rec ? (rec.location || '') : '',
      signInTime: rec ? (rec.signInTime || '') : '',
      signInAddr: rec ? (rec.signInAddr || '') : '',
      signOutTime: rec ? (rec.signOutTime || '') : '',
      signOutAddr: rec ? (rec.signOutAddr || '') : ''
    };
    var origIntentSnapshot = (state.targetId && !state.targetUnfiled && initRule && initRule.hasIntent) ? {
      brand: state.brand, brandOther: state.brandOther, contact: state.contact, phone: state.phone, visitProgress: state.visitProgress
    } : null;

    var photoTipOpen = false;
    var dailyOpen = false;
    var errors = {};
    var errorList = [];

    function intentModified() {
      if (!origIntentSnapshot || !state.targetId || state.targetUnfiled) return false;
      return ['brand', 'brandOther', 'contact', 'phone', 'visitProgress'].some(function (k) {
        return String(state[k] || '') !== String(origIntentSnapshot[k] || '');
      });
    }
    function exclusiveFilledLabels() {
      var list = [];
      if (state.activityCount !== '') list.push('活动人数');
      if (state.accompanyTarget) list.push('接待/陪同对象');
      if (state.researchConclusion) list.push('调研结论');
      if (state.brand) list.push('品牌');
      if (state.brandOther) list.push('其他品牌说明');
      if (state.contact) list.push('联系人');
      if (state.phone) list.push('联系电话');
      if (state.visitProgress) list.push('拜访进度');
      if (state.meetingForm) list.push('会议形式');
      if (state.subject) list.push('主题');
      if (state.targetId || state.targetUnfiled) list.push('外勤对象');
      return list;
    }
    function clearExclusiveFields() {
      state.targetId = state.targetName = state.targetType = state.targetRegion = '';
      state.targetUnfiled = false;
      state.activityCount = '';
      state.accompanyTarget = '';
      state.researchConclusion = '';
      state.brand = state.brandOther = state.contact = state.phone = state.visitProgress = '';
      state.meetingForm = state.subject = '';
      origIntentSnapshot = null;
    }
    function applyIntentCustomer(c) {
      if (!c) {
        state.brand = state.brandOther = state.contact = state.phone = state.visitProgress = '';
        origIntentSnapshot = null;
        return;
      }
      state.brand = c.brand || '';
      state.brandOther = c.brand === '其他' ? (c.brandOther || '') : '';
      state.contact = c.contact || '';
      state.phone = c.phone || '';
      state.visitProgress = c.visitProgress || '';
      origIntentSnapshot = {
        brand: state.brand, brandOther: state.brandOther, contact: state.contact, phone: state.phone, visitProgress: state.visitProgress
      };
    }

    function render() {
      var rule = getRule(state.bizType, state.workType);
      var wtList = WORK_TYPES[state.bizType] || [];
      var errSummary = errorList.length
        ? '<div class="fw-err-summary" data-fw-errsum><b>请先完善以下必填或合规项（共 ' + errorList.length + ' 项）：</b><ul>' + errorList.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>'
        : '';

      /* 渠道控件 */
      var chHtml = '';
      if (rule && rule.channelMode === 'hidden') {
        chHtml = '';
      } else if (rule && rule.channelMode === 'fixed') {
        chHtml = '<div class="fw-field" data-f="channels"><label class="fw-label">业务渠道</label>' +
          '<div class="fw-ch-group"><span class="fw-ch-fixed">' + esc(rule.fixedChannel.join('、')) + '（只读固定）</span></div></div>';
      } else {
        chHtml = '<div class="fw-field' + (errors.channels ? ' has-err' : '') + '" data-f="channels">' +
          '<label class="fw-label"><span class="fw-req">*</span>业务渠道</label>' +
          '<div class="fw-ch-group">' + CHANNELS.map(function (ch) {
            var on = state.channels.indexOf(ch) >= 0;
            return '<button type="button" class="fw-ch-pill' + (on ? ' on' : '') + '" data-ch="' + esc(ch) + '">' + esc(ch) + '</button>';
          }).join('') + '</div>' +
          (errors.channels ? '<div class="fw-err-msg">' + esc(errors.channels) + '</div>' : '') +
        '</div>';
      }

      /* 外勤对象控件 */
      var targetHtml = '';
      if (rule && rule.targetMode !== 'none') {
        var needCh = rule.channelMode === 'multi' && !state.channels.length;
        var disabled = !state.workType || needCh;
        var tLabel = state.targetUnfiled ? '尚未建档（新意向客户）' : (state.targetName || '');
        targetHtml = '<div class="fw-field' + (errors.target ? ' has-err' : '') + '" data-f="target">' +
          '<label class="fw-label"><span class="fw-req">*</span>外勤对象</label>' +
          '<button type="button" class="fw-target-btn" data-fw-pick-target' + (disabled ? ' disabled' : '') + '>' +
            (disabled ? '<span class="fw-t-ph">请先选择工作类型或渠道</span>'
              : tLabel ? '<span>' + esc(tLabel) + '</span>'
              : '<span class="fw-t-ph">' + (rule.targetMode === 'intent' ? '请选择已有意向客户或「尚未建档」' : '搜索并选择外勤对象') + '</span>') +
            '<span style="color:#909399;font-size:12px">' + (disabled ? '' : '选择') + '</span>' +
          '</button>' +
          (!disabled && state.targetName && !state.targetUnfiled ? '<div class="fw-target-meta">' + esc(state.targetType) + ' · ' + esc(state.targetRegion) + '</div>' : '') +
          (errors.target ? '<div class="fw-err-msg">' + esc(errors.target) + '</div>' : '') +
        '</div>';
      } else if (!state.workType) {
        targetHtml = '<div class="fw-field" data-f="target"><label class="fw-label">外勤对象</label>' +
          '<button type="button" class="fw-target-btn" disabled><span class="fw-t-ph">请先选择工作类型或渠道</span></button></div>';
      }

      /* 专属条件字段 */
      var excHtml = '';
      if (rule && rule.hasActivityCount) {
        excHtml += '<div class="fw-field' + (errors.activityCount ? ' has-err' : '') + '" data-f="activityCount">' +
          '<label class="fw-label"><span class="fw-req">*</span>活动人数</label>' +
          '<input class="fw-inp" data-bind="activityCount" type="text" inputmode="numeric" maxlength="3" placeholder="请输入 0～999 的整数" value="' + esc(state.activityCount) + '">' +
          (errors.activityCount ? '<div class="fw-err-msg">' + esc(errors.activityCount) + '</div>' : '') +
        '</div>';
      }
      if (rule && rule.hasAccompany) {
        excHtml += '<div class="fw-field fw-full' + (errors.accompanyTarget ? ' has-err' : '') + '" data-f="accompanyTarget">' +
          '<label class="fw-label"><span class="fw-req">*</span>接待/陪同对象</label>' +
          '<input class="fw-inp" data-bind="accompanyTarget" maxlength="100" placeholder="2～100 字，允许填未建档单位或人员" value="' + esc(state.accompanyTarget) + '">' +
          (errors.accompanyTarget ? '<div class="fw-err-msg">' + esc(errors.accompanyTarget) + '</div>' : '') +
        '</div>';
      }
      if (rule && rule.hasResearch) {
        excHtml += '<div class="fw-field fw-full' + (errors.researchConclusion ? ' has-err' : '') + '" data-f="researchConclusion">' +
          '<label class="fw-label"><span class="fw-req">*</span>调研结论</label>' +
          '<textarea class="fw-ta" data-bind="researchConclusion" maxlength="200" placeholder="请填写调研发现与建议（10～200 字）">' + esc(state.researchConclusion) + '</textarea>' +
          '<span class="fw-count' + (state.researchConclusion.trim().length > 200 ? ' err' : '') + '" data-cnt="researchConclusion">' + state.researchConclusion.trim().length + ' / 200</span>' +
          (errors.researchConclusion ? '<div class="fw-err-msg">' + esc(errors.researchConclusion) + '</div>' : '') +
        '</div>';
      }
      if (rule && rule.hasIntent) {
        excHtml +=
          '<div class="fw-field' + (errors.brand ? ' has-err' : '') + '" data-f="brand">' +
            '<label class="fw-label"><span class="fw-req">*</span>品牌</label>' +
            '<select class="fw-sel" data-bind="brand"><option value="">请选择品牌</option>' +
              BRANDS.map(function (b) { return '<option value="' + esc(b) + '"' + (state.brand === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') +
            '</select>' +
            (errors.brand ? '<div class="fw-err-msg">' + esc(errors.brand) + '</div>' : '') +
          '</div>' +
          (state.brand === '其他'
            ? '<div class="fw-field' + (errors.brandOther ? ' has-err' : '') + '" data-f="brandOther">' +
                '<label class="fw-label"><span class="fw-req">*</span>其他品牌说明</label>' +
                '<input class="fw-inp" data-bind="brandOther" maxlength="100" placeholder="请说明其他品牌名称" value="' + esc(state.brandOther) + '">' +
                (errors.brandOther ? '<div class="fw-err-msg">' + esc(errors.brandOther) + '</div>' : '') +
              '</div>'
            : '') +
          '<div class="fw-field' + (errors.contact ? ' has-err' : '') + '" data-f="contact">' +
            '<label class="fw-label"><span class="fw-req">*</span>联系人</label>' +
            '<input class="fw-inp" data-bind="contact" maxlength="50" placeholder="2～50 字" value="' + esc(state.contact) + '">' +
            (errors.contact ? '<div class="fw-err-msg">' + esc(errors.contact) + '</div>' : '') +
          '</div>' +
          '<div class="fw-field' + (errors.phone ? ' has-err' : '') + '" data-f="phone">' +
            '<label class="fw-label"><span class="fw-req">*</span>联系电话</label>' +
            '<input class="fw-inp" data-bind="phone" maxlength="100" placeholder="支持数字、+、-、;、," value="' + esc(state.phone) + '">' +
            (errors.phone ? '<div class="fw-err-msg">' + esc(errors.phone) + '</div>' : '') +
          '</div>' +
          '<div class="fw-field' + (errors.visitProgress ? ' has-err' : '') + '" data-f="visitProgress">' +
            '<label class="fw-label"><span class="fw-req">*</span>拜访进度</label>' +
            '<select class="fw-sel" data-bind="visitProgress"><option value="">请选择拜访进度</option>' +
              VISIT_PROGRESS.map(function (vp) { return '<option value="' + esc(vp) + '"' + (state.visitProgress === vp ? ' selected' : '') + '>' + esc(vp) + '</option>'; }).join('') +
            '</select>' +
            (errors.visitProgress ? '<div class="fw-err-msg">' + esc(errors.visitProgress) + '</div>' : '') +
          '</div>';
      }
      if (rule && rule.hasMeeting) {
        excHtml +=
          '<div class="fw-field' + (errors.meetingForm ? ' has-err' : '') + '" data-f="meetingForm">' +
            '<label class="fw-label"><span class="fw-req">*</span>会议形式</label>' +
            '<select class="fw-sel" data-bind="meetingForm"><option value="">请选择会议形式</option>' +
              MEETING_FORMS.map(function (mf) { return '<option value="' + esc(mf) + '"' + (state.meetingForm === mf ? ' selected' : '') + '>' + esc(mf) + '</option>'; }).join('') +
            '</select>' +
            (errors.meetingForm ? '<div class="fw-err-msg">' + esc(errors.meetingForm) + '</div>' : '') +
          '</div>' +
          '<div class="fw-field' + (errors.subject ? ' has-err' : '') + '" data-f="subject">' +
            '<label class="fw-label"><span class="fw-req">*</span>主题</label>' +
            '<input class="fw-inp" data-bind="subject" maxlength="255" placeholder="2～255 字，用作日报会议标题" value="' + esc(state.subject) + '">' +
            (errors.subject ? '<div class="fw-err-msg">' + esc(errors.subject) + '</div>' : '') +
          '</div>';
      }

      /* 照片提示语 */
      var isOnlineMeeting = !!(rule && rule.hasMeeting && state.meetingForm === '线上');
      var tipText = rule ? rule.photoTip : '请选择工作类型以查看对应拍照要求';
      var tipDetail = rule ? rule.photoDetail : '支持 JPG / JPEG / PNG / GIF，2～9 张，单张不超过 20 MB。';
      var previewLines = buildDailyPreviewLines(state);
      var isDraft = state.status === '草稿';

      host.innerHTML =
        '<div class="fw-form">' +
          errSummary +
          '<section class="fw-sec">' +
            '<h3 class="fw-sec-h">基本信息</h3>' +
            '<div class="fw-grid">' +
              '<div class="fw-field" data-f="bizType">' +
                '<label class="fw-label"><span class="fw-req">*</span>业务类型</label>' +
                (isEdit
                  ? '<div class="fw-ro">' + esc(state.bizType) + '</div>'
                  : '<select class="fw-sel" data-fw-biz>' + BIZ_TYPES.map(function (bt) { return '<option value="' + esc(bt) + '"' + (bt === state.bizType ? ' selected' : '') + '>' + esc(bt) + '</option>'; }).join('') + '</select>') +
              '</div>' +
              '<div class="fw-field' + (errors.workType ? ' has-err' : '') + '" data-f="workType">' +
                '<label class="fw-label"><span class="fw-req">*</span>工作类型</label>' +
                '<select class="fw-sel" data-fw-work><option value="">请选择工作类型</option>' +
                  wtList.map(function (w) { return '<option value="' + esc(w.name) + '"' + (w.name === state.workType ? ' selected' : '') + '>' + esc(w.name) + '</option>'; }).join('') +
                '</select>' +
                (errors.workType ? '<div class="fw-err-msg">' + esc(errors.workType) + '</div>' : '') +
              '</div>' +
              chHtml +
              targetHtml +
            '</div>' +
          '</section>' +
          (excHtml
            ? '<section class="fw-sec"><h3 class="fw-sec-h">专属信息<span class="fw-sec-sub">随工作类型动态呈现</span></h3><div class="fw-grid">' + excHtml + '</div></section>'
            : '') +
          '<section class="fw-sec">' +
            '<h3 class="fw-sec-h">现场记录<span class="fw-sec-sub">' + esc(state.bizType) + '</span></h3>' +
            '<div class="fw-grid">' +
              '<div class="fw-field fw-full' + (errors.photos ? ' has-err' : '') + '" data-f="photos">' +
                '<label class="fw-label"><span class="fw-req">*</span>照片（' + state.photos.length + ' / 9，至少 2 张）</label>' +
                '<div class="fw-photo-tip' + (isOnlineMeeting ? ' online' : '') + '" data-fw-tip>' +
                  '<div class="fw-photo-tip-h"><span>拍照要求：' + esc(tipText) + '</span><span class="fw-photo-tip-more">' + (photoTipOpen ? '收起示例' : '展开示例要求') + '</span></div>' +
                  (isOnlineMeeting ? '<div style="margin-top:4px;font-size:12px">线上会议仍需 2～9 张图片，允许上传会议主题 / 参会画面 / 授课交流截图，并请避开不必要的个人信息。</div>' : '') +
                  (photoTipOpen ? '<div class="fw-photo-tip-detail">' + esc(tipDetail) + '</div>' : '') +
                '</div>' +
                '<div class="fw-photo-box">' +
                  '<div class="fw-photo-grid">' +
                    state.photos.map(function (ph, idx) {
                      return '<div class="fw-photo-card">' +
                        '<img src="' + esc(ph.url) + '" alt="' + esc(ph.name || '照片') + '" data-ph-view="' + idx + '">' +
                        '<div class="fw-photo-ops">' +
                          '<button type="button" data-ph-rep="' + idx + '">替换</button>' +
                          '<button type="button" data-ph-del="' + idx + '">移除</button>' +
                        '</div>' +
                      '</div>';
                    }).join('') +
                    (state.photos.length < 9
                      ? '<button type="button" class="fw-photo-add" data-fw-upload><span>＋ 上传照片</span><span style="font-size:11px;color:#909399">JPG/PNG/GIF</span></button>'
                      : '') +
                  '</div>' +
                  '<div class="fw-photo-bar">' +
                    '<span>支持 JPG / JPEG / PNG / GIF，2～9 张，单张 ≤ 20 MB</span>' +
                    '<button type="button" class="fw-photo-quick" data-fw-demo-photo>添加 1 张示例图</button>' +
                  '</div>' +
                  '<input type="file" accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif" multiple hidden data-fw-file>' +
                  '<input type="file" accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif" hidden data-fw-file-rep>' +
                '</div>' +
                (errors.photos ? '<div class="fw-err-msg">' + esc(errors.photos) + '</div>' : '') +
              '</div>' +
              '<div class="fw-field fw-full' + (errors.content ? ' has-err' : '') + '" data-f="content">' +
                '<label class="fw-label"><span class="fw-req">*</span>内容</label>' +
                '<textarea class="fw-ta" data-bind="content" maxlength="200" placeholder="' + esc(BIZ_CONTENT_PLACEHOLDER[state.bizType] || '请输入 10～200 字') + '">' + esc(state.content) + '</textarea>' +
                '<span class="fw-count' + (state.content.trim().length > 200 ? ' err' : '') + '" data-cnt="content">' + state.content.trim().length + ' / 200</span>' +
                (errors.content ? '<div class="fw-err-msg">' + esc(errors.content) + '</div>' : '') +
              '</div>' +
              '<div class="fw-field fw-full' + (errors.supplement ? ' has-err' : '') + '" data-f="supplement">' +
                '<label class="fw-label">补充内容</label>' +
                '<textarea class="fw-ta" style="height:64px" data-bind="supplement" maxlength="200" placeholder="选填，最多 200 字（属于本条外勤，与日报页全日补充分开）">' + esc(state.supplement) + '</textarea>' +
                '<span class="fw-count" data-cnt="supplement">' + state.supplement.length + ' / 200</span>' +
                (errors.supplement ? '<div class="fw-err-msg">' + esc(errors.supplement) + '</div>' : '') +
              '</div>' +
              '<div class="fw-field fw-full">' +
                '<button type="button" class="fw-fold-btn" data-fw-daily-tg>' +
                  '<span>' + (dailyOpen ? '▾' : '▸') + ' 工作日报预览</span>' +
                  (isDraft ? '<span class="tag">尚未计入</span>' : '') +
                '</button>' +
                (dailyOpen
                  ? '<div class="fw-daily-body"><div><b>本次拟新增内容：</b><ul>' + previewLines.map(function (ln) { return '<li>' + esc(ln) + '</li>'; }).join('') + '</ul></div>' +
                    '<div class="fw-daily-done"><b>当日已完成条目：</b>上午已完成 1 条门店拜访（09:58 签到）</div></div>'
                  : '') +
              '</div>' +
            '</div>' +
          '</section>' +
          '<section class="fw-sec">' +
            '<h3 class="fw-sec-h">归属信息</h3>' +
            '<div class="fw-grid">' +
              '<div class="fw-field"><label class="fw-label">负责人</label>' +
                '<select class="fw-sel" data-bind="employee">' + persons.map(function (p) { return '<option value="' + esc(p.name) + '"' + (p.name === state.employee ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
              '</div>' +
              '<div class="fw-field"><label class="fw-label">归属部门</label><div class="fw-ro" data-fw-dept>' + esc(state.department) + '</div></div>' +
              '<div class="fw-field"><label class="fw-label">汇报日期（考勤日）</label><div class="fw-ro">' + esc(state.date) + (isDraft ? '（预计）' : '') + '</div></div>' +
              '<div class="fw-field"><label class="fw-label">定位地址</label><input class="fw-inp" data-bind="location" placeholder="选填，如广东省佛山市禅城区" value="' + esc(state.location) + '"></div>' +
            '</div>' +
          '</section>' +
        '</div>';

      bindEvents();
    }

    function validateFiles(files) {
      var bad = '';
      var ok = [];
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        if (!/\.(jpe?g|png|gif)$/i.test(f.name) && !/^image\/(jpeg|png|gif)$/i.test(f.type || '')) {
          bad = '仅支持上传 JPG / JPEG / PNG / GIF 图片';
          continue;
        }
        if (f.size > 20 * 1024 * 1024) {
          bad = '单张图片不能超过 20 MB，请更换图片';
          continue;
        }
        ok.push(f);
      }
      return { ok: ok, err: bad };
    }

    function bindEvents() {
      var bizSel = host.querySelector('[data-fw-biz]');
      if (bizSel) {
        bizSel.onchange = function () {
          var nextBiz = bizSel.value;
          if (nextBiz === state.bizType) return;
          var excl = exclusiveFilledLabels();
          var doSwitch = function () {
            clearExclusiveFields();
            state.bizType = nextBiz;
            state.workType = '';
            state.channels = [];
            errors = {}; errorList = [];
            render();
          };
          if (excl.length) {
            openConfirm(
              '切换业务类型确认',
              '切换至「<b>' + esc(nextBiz) + '</b>」后，以下专属字段将被清除：<br><span style="color:#E21413">' + esc(excl.join('、')) + '</span><br><br>已上传的照片、内容与补充内容将会保留。',
              doSwitch,
              function () { bizSel.value = state.bizType; },
              '确认切换'
            );
          } else {
            doSwitch();
          }
        };
      }

      var workSel = host.querySelector('[data-fw-work]');
      if (workSel) {
        workSel.onchange = function () {
          var prevWork = state.workType;
          var nextWork = workSel.value;
          var prevRule = getRule(state.bizType, prevWork);
          var nextRule = getRule(state.bizType, nextWork);
          var nextChannels = state.channels.slice();
          if (!nextRule || nextRule.channelMode === 'hidden') {
            nextChannels = [];
          } else if (nextRule.channelMode === 'fixed') {
            nextChannels = nextRule.fixedChannel.slice();
          } else if (nextRule.channelMode === 'multi') {
            if (!prevRule || prevRule.channelMode !== 'multi') nextChannels = [];
          }
          var targetValid = true;
          var invalidReason = '';
          if (state.targetId || state.targetUnfiled) {
            if (!nextRule || nextRule.targetMode === 'none') {
              targetValid = false; invalidReason = '新工作类型无需选择外勤对象';
            } else if (state.targetUnfiled && nextRule.targetMode !== 'intent') {
              targetValid = false; invalidReason = '新工作类型不支持「尚未建档」对象';
            } else if (state.targetId && nextRule.channelMode === 'multi' && !nextChannels.length) {
              targetValid = false; invalidReason = '请先重新选择适用业务渠道后再选择外勤对象';
            } else if (state.targetId) {
              var cands = getCandidateCustomers(nextRule, nextChannels);
              if (!cands.some(function (c) { return c.id === state.targetId; })) {
                targetValid = false; invalidReason = '原外勤对象不适用于新工作类型「' + nextWork + '」的范围';
              }
            }
          }
          var applyWork = function (dropTarget) {
            state.workType = nextWork;
            state.channels = nextChannels;
            if (dropTarget) {
              state.targetId = state.targetName = state.targetType = state.targetRegion = '';
              state.targetUnfiled = false;
              origIntentSnapshot = null;
            }
            if (!(nextRule && nextRule.hasIntent)) {
              state.brand = state.brandOther = state.contact = state.phone = state.visitProgress = '';
              origIntentSnapshot = null;
            }
            if (!(nextRule && nextRule.hasActivityCount)) state.activityCount = '';
            if (!(nextRule && nextRule.hasAccompany)) state.accompanyTarget = '';
            if (!(nextRule && nextRule.hasResearch)) state.researchConclusion = '';
            if (!(nextRule && nextRule.hasMeeting)) { state.meetingForm = state.subject = ''; }
            errors = {}; errorList = [];
            render();
          };
          if (!targetValid) {
            openConfirm('外勤对象不适用', esc(invalidReason) + '，是否移除当前已选对象并继续切换？', function () { applyWork(true); }, function () { workSel.value = prevWork; }, '移除并切换');
          } else {
            applyWork(false);
          }
        };
      }

      host.querySelectorAll('[data-ch]').forEach(function (btn) {
        btn.onclick = function () {
          var ch = btn.getAttribute('data-ch');
          var rule = getRule(state.bizType, state.workType);
          var next = state.channels.slice();
          var idx = next.indexOf(ch);
          if (idx >= 0) next.splice(idx, 1); else next.push(ch);

          if (state.targetId && rule && rule.targetMode !== 'none') {
            var cands = next.length ? getCandidateCustomers(rule, next) : [];
            if (!cands.some(function (c) { return c.id === state.targetId; })) {
              var msg = next.length
                ? '移除/变更「' + esc(ch) + '」后，当前外勤对象「' + esc(state.targetName) + '」超出所选渠道范围，请重新选择' + (rule.targetMode === 'intent' ? '（也可改为「尚未建档」）' : '') + '。'
                : '取消全部渠道后，当前外勤对象「' + esc(state.targetName) + '」已失效，请重新选择渠道及外勤对象。';
              openConfirm('外勤对象超出范围', msg, function () {
                state.channels = next;
                state.targetId = state.targetName = state.targetType = state.targetRegion = '';
                state.targetUnfiled = false;
                origIntentSnapshot = null;
                delete errors.target;
                delete errors.channels;
                render();
              }, null, '确认移除');
              return;
            }
          }
          state.channels = next;
          delete errors.channels;
          render();
        };
      });

      var pickBtn = host.querySelector('[data-fw-pick-target]');
      if (pickBtn) {
        pickBtn.onclick = function () {
          var rule = getRule(state.bizType, state.workType);
          openCustomerPicker(rule, state.channels, state, function (picked) {
            var applyPick = function () {
              if (picked.unfiled) {
                state.targetId = state.targetName = state.targetType = state.targetRegion = '';
                state.targetUnfiled = true;
                origIntentSnapshot = null;
              } else if (picked.customer) {
                state.targetId = picked.customer.id;
                state.targetName = picked.customer.name;
                state.targetType = picked.customer.type;
                state.targetRegion = picked.customer.region;
                state.targetUnfiled = false;
                if (rule && rule.hasIntent) applyIntentCustomer(picked.customer);
              }
              delete errors.target;
              render();
            };
            if (rule && rule.hasIntent && intentModified() && (!picked.customer || picked.customer.id !== state.targetId)) {
              openConfirm('重新带入客户资料', '更换后将重新带入客户资料，当前已修改的品牌、联系人、电话及进度将被覆盖。是否继续？', applyPick, null, '确认更换');
            } else {
              applyPick();
            }
          });
        };
      }

      var tipEl = host.querySelector('[data-fw-tip]');
      if (tipEl) tipEl.onclick = function () { photoTipOpen = !photoTipOpen; render(); };
      var dailyTg = host.querySelector('[data-fw-daily-tg]');
      if (dailyTg) dailyTg.onclick = function () { dailyOpen = !dailyOpen; render(); };

      var fileInp = host.querySelector('[data-fw-file]');
      var repInp = host.querySelector('[data-fw-file-rep]');
      var repIdx = -1;
      var upBtn = host.querySelector('[data-fw-upload]');
      if (upBtn && fileInp) upBtn.onclick = function () { fileInp.value = ''; fileInp.click(); };
      if (fileInp) {
        fileInp.onchange = function () {
          var res = validateFiles(fileInp.files || []);
          if (state.photos.length + res.ok.length > 9) {
            errors.photos = '最多上传 9 张照片';
            res.ok = res.ok.slice(0, Math.max(0, 9 - state.photos.length));
          } else if (res.err) {
            errors.photos = res.err;
          } else {
            delete errors.photos;
          }
          var pending = res.ok.length;
          if (!pending) { render(); return; }
          res.ok.forEach(function (f) {
            var reader = new FileReader();
            reader.onload = function () {
              state.photos.push({ name: f.name, size: f.size, url: reader.result });
              if (--pending === 0) render();
            };
            reader.readAsDataURL(f);
          });
        };
      }
      if (repInp) {
        repInp.onchange = function () {
          var f = (repInp.files || [])[0];
          if (!f || repIdx < 0) return;
          var res = validateFiles([f]);
          if (res.err) { errors.photos = res.err; render(); return; }
          var reader = new FileReader();
          reader.onload = function () {
            state.photos[repIdx] = { name: f.name, size: f.size, url: reader.result };
            delete errors.photos;
            render();
          };
          reader.readAsDataURL(f);
        };
      }
      var demoBtn = host.querySelector('[data-fw-demo-photo]');
      if (demoBtn) {
        demoBtn.onclick = function () {
          if (state.photos.length >= 9) { errors.photos = '最多上传 9 张照片'; render(); return; }
          var n = state.photos.length + 1;
          var colors = ['#DCE8F5', '#E3EAE1', '#F3EFE6', '#EFEAF8', '#FCEEF0'];
          state.photos.push({
            name: (state.workType || '外勤') + '_示例图' + n + '.jpg',
            size: 1680000,
            url: makePhotoSvg((state.workType || '外勤工作') + ' 现场' + n, state.date + ' · 示例照片', colors[n % colors.length])
          });
          delete errors.photos;
          render();
        };
      }
      host.querySelectorAll('[data-ph-view]').forEach(function (img) {
        img.onclick = function () { openLightbox(state.photos[+img.dataset.phView]); };
      });
      host.querySelectorAll('[data-ph-del]').forEach(function (b) {
        b.onclick = function () { state.photos.splice(+b.dataset.phDel, 1); delete errors.photos; render(); };
      });
      host.querySelectorAll('[data-ph-rep]').forEach(function (b) {
        b.onclick = function () { repIdx = +b.dataset.phRep; if (repInp) { repInp.value = ''; repInp.click(); } };
      });

      host.querySelectorAll('[data-bind]').forEach(function (el) {
        var k = el.getAttribute('data-bind');
        var ev = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(ev, function () {
          if (k === 'activityCount') {
            el.value = el.value.replace(/\D/g, '').slice(0, 3);
          }
          state[k] = el.value;
          if (k === 'employee') {
            var p = persons.find(function (x) { return x.name === el.value; });
            state.department = p ? p.dept : currentUser.dept;
            var deptEl = host.querySelector('[data-fw-dept]');
            if (deptEl) deptEl.textContent = state.department;
          }
          if (k === 'brand' && el.value !== '其他') {
            state.brandOther = '';
            delete errors.brandOther;
            render();
            return;
          }
          if (k === 'brand' || k === 'meetingForm') {
            render();
            return;
          }
          var cnt = host.querySelector('[data-cnt="' + k + '"]');
          if (cnt) {
            var len = (k === 'supplement' ? state[k].length : state[k].trim().length);
            cnt.textContent = len + ' / 200';
          }
          if (errors[k]) {
            delete errors[k];
            var field = host.querySelector('[data-f="' + k + '"]');
            if (field) {
              field.classList.remove('has-err');
              var em = field.querySelector('.fw-err-msg');
              if (em) em.remove();
            }
          }
        });
      });
    }

    function validate() {
      var rule = getRule(state.bizType, state.workType);
      errors = {};
      errorList = [];
      function addErr(k, msg) { errors[k] = msg; errorList.push(msg); }

      if (!state.workType || !rule) addErr('workType', '请选择工作类型');
      if (rule && rule.channelMode === 'multi' && !state.channels.length) addErr('channels', '请至少选择 1 个业务渠道');
      if (rule && rule.targetMode === 'required') {
        if (!state.targetId) addErr('target', '请选择外勤对象');
        else if (rule.channelMode !== 'multi' || state.channels.length) {
          var cands = getCandidateCustomers(rule, state.channels);
          if (!cands.some(function (c) { return c.id === state.targetId; })) addErr('target', '所选外勤对象超出当前适用范围，请重选');
        }
      }
      if (rule && rule.targetMode === 'intent' && !state.targetUnfiled && !state.targetId) {
        addErr('target', '请选择已有意向客户或标记「尚未建档」');
      }
      if (rule && rule.hasActivityCount) {
        if (state.activityCount === '' || !/^\d{1,3}$/.test(state.activityCount)) addErr('activityCount', '请填写活动人数（0～999 的整数）');
      }
      if (rule && rule.hasAccompany) {
        var alen = state.accompanyTarget.trim().length;
        if (alen < 2 || alen > 100) addErr('accompanyTarget', '请填写接待/陪同对象（2～100 字）');
      }
      if (rule && rule.hasResearch) {
        var rlen = state.researchConclusion.trim().length;
        if (rlen < 10 || rlen > 200) addErr('researchConclusion', '请填写调研结论（10～200 字）');
      }
      if (rule && rule.hasIntent) {
        if (!state.brand) addErr('brand', '请选择竞品品牌');
        if (state.brand === '其他' && !state.brandOther.trim()) addErr('brandOther', '请填写其他品牌说明');
        var clen = state.contact.trim().length;
        if (clen < 2 || clen > 50) addErr('contact', '请填写联系人（2～50 字）');
        if (!state.phone.trim() || !/^[0-9+\-;,]{5,100}$/.test(state.phone.trim())) addErr('phone', '请填写有效的联系电话（允许数字、+、-、;、,）');
        if (!state.visitProgress) addErr('visitProgress', '请选择拜访进度');
      }
      if (rule && rule.hasMeeting) {
        if (!state.meetingForm) addErr('meetingForm', '请选择会议形式');
        var slen = state.subject.trim().length;
        if (slen < 2 || slen > 255) addErr('subject', '请填写会议主题（2～255 字）');
      }
      if (state.photos.length < 2) addErr('photos', '至少上传 2 张照片');
      else if (state.photos.length > 9) addErr('photos', '最多上传 9 张照片');
      var ctLen = state.content.trim().length;
      if (ctLen < 10 || ctLen > 200) addErr('content', '请填写内容（去首尾空格后 10～200 字）');
      if (state.supplement.length > 200) addErr('supplement', '补充内容最多 200 字');

      render();
      if (errorList.length) {
        var firstKey = Object.keys(errors)[0];
        var targetEl = host.querySelector('[data-f="' + firstKey + '"]') || host.querySelector('[data-fw-errsum]');
        if (targetEl && targetEl.scrollIntoView) targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var focusable = targetEl && targetEl.querySelector('input,select,textarea,button');
        if (focusable) focusable.focus();
        return false;
      }
      return true;
    }

    function buildOutput(updateCustomer) {
      var rule = getRule(state.bizType, state.workType);
      var chOut = rule && rule.channelMode === 'hidden' ? [] : (rule && rule.channelMode === 'fixed' ? rule.fixedChannel.slice() : state.channels.slice());
      return {
        bizType: state.bizType,
        workType: state.workType,
        channels: chOut,
        channel: chOut.length ? chOut.join('、') : '—',
        targetId: rule && rule.targetMode !== 'none' && !state.targetUnfiled ? state.targetId : '',
        targetName: rule && rule.targetMode !== 'none' && !state.targetUnfiled ? state.targetName : '',
        targetType: rule && rule.targetMode !== 'none' && !state.targetUnfiled ? state.targetType : '',
        targetRegion: rule && rule.targetMode !== 'none' && !state.targetUnfiled ? state.targetRegion : '',
        targetUnfiled: !!(rule && rule.targetMode === 'intent' && state.targetUnfiled),
        activityCount: rule && rule.hasActivityCount ? Number(state.activityCount) : undefined,
        accompanyTarget: rule && rule.hasAccompany ? state.accompanyTarget.trim() : '',
        researchConclusion: rule && rule.hasResearch ? state.researchConclusion.trim() : '',
        brand: rule && rule.hasIntent ? state.brand : '',
        brandOther: rule && rule.hasIntent && state.brand === '其他' ? state.brandOther.trim() : '',
        contact: rule && rule.hasIntent ? state.contact.trim() : '',
        phone: rule && rule.hasIntent ? state.phone.trim() : '',
        visitProgress: rule && rule.hasIntent ? state.visitProgress : '',
        meetingForm: rule && rule.hasMeeting ? state.meetingForm : '',
        subject: rule && rule.hasMeeting ? state.subject.trim() : (state.targetName || state.accompanyTarget.trim() || state.workType),
        photos: state.photos.slice(),
        photo: state.photos.length ? state.photos.length + ' 张照片' : '—',
        content: state.content.trim(),
        supplement: state.supplement.trim() || '—',
        employee: state.employee,
        owner: state.employee,
        department: state.department,
        date: state.date,
        reportDate: state.date,
        location: state.location.trim() || '—',
        updateCustomer: !!updateCustomer
      };
    }

    function submit(done) {
      if (!validate()) return;
      var rule = getRule(state.bizType, state.workType);
      if (rule && rule.hasIntent && intentModified()) {
        var labels = { brand: '品牌', brandOther: '其他品牌说明', contact: '联系人', phone: '联系电话', visitProgress: '拜访进度' };
        var diffs = Object.keys(labels).filter(function (k) {
          return String(state[k] || '') !== String(origIntentSnapshot[k] || '');
        }).map(function (k) {
          return '<tr><td>' + labels[k] + '</td><td>' + esc(origIntentSnapshot[k] || '—') + '</td><td class="fw-diff-new">' + esc(state[k] || '—') + '</td></tr>';
        }).join('');
        openModalBox({
          title: '确认意向客户资料变更',
          html: '<div>检测到您修改了已有意向客户「<b>' + esc(state.targetName) + '</b>」的资料，请选择保存方式：</div>' +
            '<table class="fw-diff-tbl"><thead><tr><th>字段</th><th>原客户值</th><th>本次修改值</th></tr></thead><tbody>' + diffs + '</tbody></table>',
          buttons: [
            { label: '仅记本次', onClick: function () { done(buildOutput(false)); } },
            { label: '确认更新客户', primary: true, onClick: function () {
              var c = findCustomer(state.targetId);
              if (c) {
                c.brand = state.brand;
                c.brandOther = state.brand === '其他' ? state.brandOther : '';
                c.contact = state.contact;
                c.phone = state.phone;
                c.visitProgress = state.visitProgress;
              }
              done(buildOutput(true));
            }}
          ]
        });
        return;
      }
      done(buildOutput(false));
    }

    render();
    return {
      submit: submit,
      getState: function () { return state; }
    };
  }

  /* ── 提交后：未建档意向客户提示（含疑似重复客户） ───────────── */
  function showUnfiledFollowup(rec, onClose) {
    var dups = CUSTOMERS.filter(function (c) {
      return c.type === '意向客户（卫浴）' && (
        (rec.phone && c.phone && c.phone.indexOf(rec.phone.slice(-6)) >= 0) ||
        (rec.contact && c.contact && c.contact === rec.contact)
      );
    });
    var dupHtml = dups.length
      ? '<div style="margin-top:10px;padding:8px 12px;border:1px solid #FDE68A;border-radius:6px;background:#FFFBEB;font-size:12.5px;color:#92400E"><b>发现疑似重复客户：</b>' + dups.map(function (d) { return esc(d.name + '（' + d.contact + ' / ' + d.phone + '）'); }).join('；') + '</div>'
      : '';
    openModalBox({
      title: '外勤已提交 · 对象尚未建档',
      html: '<div>本次意向客户拜访已提交。建议尽快为该客户完成建档以便后续跟进与统计。</div>' + dupHtml,
      onClose: onClose,
      buttons: [
        { label: '稍后处理' },
        { label: '新建意向客户', primary: true, onClick: function () {
          openConfirm('新建意向客户', '已带入本次拜访的联系人「<b>' + esc(rec.contact || '—') + '</b>」与联系电话「<b>' + esc(rec.phone || '—') + '</b>」，原型中已模拟跳转至意向客户建档页。', null, null, '知道了');
        }}
      ]
    });
  }

  /* ── 详情页完整分组 HTML ───────────────────────────────────── */
  function renderDetailHtml(r, secChevSvg) {
    injectStyle();
    var bt = r.bizType || inferBizType(r.workType) || '客户拜访';
    var rule = getRule(bt, r.workType);
    var chText = formatChannels(r.channels || r.channel);
    var tText = formatTargetSummary(r);
    if (r.targetName && !r.targetUnfiled && r.targetType) {
      tText = r.targetName + '（' + r.targetType + (r.targetRegion ? ' · ' + r.targetRegion : '') + '）';
    }
    var photos = Array.isArray(r.photos) ? r.photos : (r.photo && r.photo !== '—' ? [{ name: r.photo, url: makePhotoSvg(r.subject || r.workType || '外勤照片', (r.date || '') + ' · 现场记录') }] : []);
    var photosHtml = photos.length
      ? '<div class="fw-detail-photos">' + photos.map(function (ph, i) {
          return '<button type="button" class="fw-detail-photo" data-fw-dphoto="' + i + '"><img src="' + esc(ph.url) + '" alt="' + esc(ph.name || '现场照片') + '"></button>';
        }).join('') + '</div>'
      : '—';
    var previewLines = buildDailyPreviewLines(r);
    var sec = function (title, items) {
      return '<section class="section"><h2 class="section-h"><span class="sec-h-trig" role="button" tabindex="0" aria-expanded="true">' + (secChevSvg || '') + '<span>' + esc(title) + '</span></span></h2>' +
        '<div class="kv-grid cols-2">' + items.map(function (f) {
          var wide = f[2] && f[2].wide ? ' wide' : '';
          var val = (f[2] && f[2].html !== undefined) ? f[2].html : esc(f[1] === undefined || f[1] === null || f[1] === '' ? '—' : f[1]);
          return '<div class="kv' + wide + '"><span class="kv-label">' + esc(f[0]) + '</span><span class="kv-value">' + val + '</span></div>';
        }).join('') + '</div></section>';
    };

    var excItems = [];
    if (r.activityCount !== undefined && r.activityCount !== null && r.activityCount !== '') excItems.push(['活动人数', r.activityCount + ' 人']);
    if (r.accompanyTarget) excItems.push(['接待/陪同对象', r.accompanyTarget, { wide: true }]);
    if (r.researchConclusion) excItems.push(['调研结论', r.researchConclusion, { wide: true }]);
    if (r.brand || (rule && rule.hasIntent)) {
      excItems.push(['品牌', r.brand || '—']);
      if (r.brand === '其他' && r.brandOther) excItems.push(['其他品牌说明', r.brandOther]);
      excItems.push(['联系人', r.contact || '—']);
      excItems.push(['联系电话', r.phone || '—']);
      excItems.push(['拜访进度', r.visitProgress || '—']);
    }
    if (r.meetingForm || (rule && rule.hasMeeting)) {
      excItems.push(['会议形式', r.meetingForm || '—']);
      excItems.push(['主题', r.subject || '—']);
    }

    var sceneItems = [
      ['负责人', r.employee || '—'],
      ['归属部门', r.department || '—'],
      ['汇报日期', r.reportDate || r.date || '—'],
      ['高级外勤', r.seniorField || '否'],
      ['签到时间', r.signInTime || '—'],
      ['签到地址', r.signInAddr || r.location || '—']
    ];
    if (r.signOutTime || r.signOutAddr) {
      sceneItems.push(['签退时间', r.signOutTime || '—']);
      sceneItems.push(['签退地址', r.signOutAddr || '—']);
    }

    var stVal = r.status || '已完成';
    var sysItems = [
      ['外勤工作编号', r.code || r.id || '—'],
      ['外勤状态', stVal, { html: statusBadge(stVal) }],
      ['最后修改人', r.updatedBy || r.employee || '—'],
      ['最后修改时间', r.updated || r.reportDate || r.date || '—'],
      ['关联日报', r.relatedDailyReport && r.relatedDailyReport !== '—' ? r.relatedDailyReport : '—',
        r.relatedDailyReport && r.relatedDailyReport !== '—' ? { html: '<span style="color:#2878E5;cursor:pointer">' + esc(r.relatedDailyReport) + '</span>' } : undefined],
      ['计入外勤', (r.counted || '是') + (r.countReason ? '（' + r.countReason + '）' : '')],
      ['当日是否达标', r.dayStandard || '达标']
    ];

    var dailyHtml =
      '<div data-fw-ddaily>' +
        '<button type="button" class="fw-fold-btn" data-fw-ddaily-tg><span>▸ 展开工作日报预览</span>' + (stVal === '草稿' ? '<span class="tag">尚未计入</span>' : '') + '</button>' +
        '<div class="fw-daily-body" hidden><ul>' + previewLines.map(function (ln) { return '<li>' + esc(ln) + '</li>'; }).join('') + '</ul></div>' +
      '</div>';

    return (
      sec('基本信息', [
        ['业务类型', bt],
        ['工作类型', r.workType || '—'],
        ['业务渠道', chText],
        ['外勤对象', tText]
      ]) +
      (excItems.length ? sec('专属信息', excItems) : '') +
      sec('现场记录', [
        ['照片（' + photos.length + ' 张）', '', { html: photosHtml, wide: true }],
        ['内容', r.content || '—', { wide: true }],
        ['补充内容', r.supplement || '—', { wide: true }]
      ]) +
      sec('工作日报预览', [['日报汇总', '', { html: dailyHtml, wide: true }]]) +
      sec('归属与现场信息', sceneItems) +
      sec('系统信息与结果', sysItems)
    );
  }

  function bindDetailEvents(container, r) {
    var photos = Array.isArray(r.photos) ? r.photos : (r.photo && r.photo !== '—' ? [{ name: r.photo, url: makePhotoSvg(r.subject || r.workType || '外勤照片', (r.date || '') + ' · 现场记录') }] : []);
    container.querySelectorAll('[data-fw-dphoto]').forEach(function (btn) {
      btn.onclick = function () { openLightbox(photos[+btn.dataset.fwDphoto]); };
    });
    var tg = container.querySelector('[data-fw-ddaily-tg]');
    if (tg) {
      tg.onclick = function () {
        var body = container.querySelector('[data-fw-ddaily] .fw-daily-body');
        if (!body) return;
        body.hidden = !body.hidden;
        tg.querySelector('span').textContent = body.hidden ? '▸ 展开工作日报预览' : '▾ 收起工作日报预览';
      };
    }
  }

  window.FieldWork = {
    BIZ_TYPES: BIZ_TYPES,
    CHANNELS: CHANNELS,
    WORK_TYPES: WORK_TYPES,
    STATUS_LIST: STATUS_LIST,
    CUSTOMERS: CUSTOMERS,
    SAMPLE_RECORDS: SAMPLE_RECORDS,
    getRule: getRule,
    inferBizType: inferBizType,
    formatChannels: formatChannels,
    formatTargetSummary: formatTargetSummary,
    statusBadge: statusBadge,
    statusTone: statusTone,
    mountForm: mountForm,
    showUnfiledFollowup: showUnfiledFollowup,
    renderDetailHtml: renderDetailHtml,
    bindDetailEvents: bindDetailEvents,
    openLightbox: openLightbox
  };
})();
