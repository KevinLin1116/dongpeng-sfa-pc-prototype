/* 自研 SFA 外勤工作产品方案 V1.0 — 配置字典、渠道客户联动、动态表单与详情渲染 */
(function () {
  'use strict';

  var CHANNELS = ['经销', '家装', '乡镇或流通'];
  var BRANDS = ['箭牌', '九牧', '恒洁', '惠达', '法恩莎', '安华', '其他'];
  var VISIT_PROGRESS = ['初次拜访', '二次拜访', '多次拜访'];
  var MEETING_FORMS = ['线上', '线下'];
  var STATUS_LIST = ['已签到', '填报中', '已完成'];
  var BIZ_TYPES = ['促销活动', '渠道拓展', '客户拜访', '会议'];

  var BIZ_CONTENT_PLACEHOLDER = {
    '促销活动': '请填写活动结果',
    '渠道拓展': '请填写开发进展',
    '客户拜访': '请填写拜访结论',
    '会议': '请填写会议决定'
  };

  /* 4 大业务类型 × 21 种工作类型规则字典 */
  var WORK_TYPES = {
    '促销活动': [
      { name: '集训', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '集训现场大合照＋培训授课 / 互动环节特写照', photoDetail: '候选对象为所选渠道门店/网点及代理商（卫浴）。建议包含能体现参训人员与品牌主题的现场全景，以及授课讲解或互动交流的特写画面。' },
      { name: '订货会', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '订货会现场全景照＋客户订货沟通 / 签约场景照', photoDetail: '候选对象为所选渠道门店/网点及代理商（卫浴）。建议清晰展示活动主题物料、到场规模及客户沟通或签约动作。' },
      { name: '新店开业', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_stores_only', hasActivityCount: true,
        photoTip: '门店开业现场全景照＋活动现场人流 / 签单场景照', photoDetail: '仅支持选择对应渠道门店或网点（不含代理商）。建议拍摄门头开业布置与现场客流。' },
      { name: '三工活动', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '活动现场施工 / 服务场景照＋活动现场品牌物料 / 宣传布置照', photoDetail: '候选对象为所选渠道门店/网点及代理商（卫浴）。建议体现现场服务动作与品牌宣传物料布置情况。' },
      { name: '设计师活动', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '设计师活动现场全景照＋设计师交流 / 方案讲解场景照', photoDetail: '候选对象为所选渠道门店/网点及代理商（卫浴）。建议体现活动环境全景及方案讲解、互动交流场景。' },
      { name: '其他动销活动', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_plus_dealers', hasActivityCount: true,
        photoTip: '活动现场全景照＋活动执行 / 客户互动场景照', photoDetail: '候选对象为所选渠道门店/网点及代理商（卫浴）。建议展示活动现场布置与实际客户互动执行情况。' }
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
        photoTip: '客户接待现场照＋客户参观展厅 / 门店场景照', photoDetail: '无需填写业务渠道与外勤对象，须填写接待/陪同对象。' },
      { name: '市场调研', channelMode: 'hidden', targetMode: 'none', hasResearch: true,
        photoTip: '调研门店 / 市场全景照＋调研现场竞品陈列 / 市场环境特写照', photoDetail: '「内容」记录调研过程，「调研结论」记录发现与建议，两项均必填。' }
    ],
    '客户拜访': [
      { name: '代理商拜访', channelMode: 'multi', targetMode: 'required', targetScope: 'dealer_bath',
        photoTip: '代理商门头/办公环境照/与代理商负责人沟通洽谈场景照', photoDetail: '候选对象为代理商（卫浴）。' },
      { name: '经销商拜访', channelMode: 'multi', targetMode: 'none',
        photoTip: '经销商门店门头全景照＋与经销商沟通洽谈场景照', photoDetail: '业务渠道多选必填，无需选择外勤对象。' },
      { name: '门店拜访', channelMode: 'multi', targetMode: 'required', targetScope: 'channel_stores_only',
        photoTip: '门店门头全景照＋与门店负责人沟通 / 店内陈列检查场景照', photoDetail: '候选对象按所选渠道对应门店或网点合并。' },
      { name: '头部装企拜访', channelMode: 'fixed', fixedChannel: ['家装'], targetMode: 'required', targetScope: 'home_store_bath',
        photoTip: '装企公司门头 / 办公环境照＋与装企负责人沟通洽谈场景照', photoDetail: '固定「家装」渠道，候选对象为家装门店（卫浴）。' },
      { name: '意向客户拜访', channelMode: 'multi', targetMode: 'intent', targetScope: 'intent_bath', hasIntent: true,
        photoTip: '客户办公 / 经营场所门头照＋与意向客户沟通洽谈场景照', photoDetail: '外勤对象选填（可选择已有意向客户），并完善品牌、联系人、联系电话与拜访进度。' }
    ],
    '会议': [
      { name: '客户会议', channelMode: 'multi', targetMode: 'none', hasMeeting: true,
        photoTip: '会议现场全景照（体现会议主题、参会人员）＋客户参会 / 交流场景照', photoDetail: '线上会议仍需至少 1 张图片，可上传会议主题/参会画面/授课交流截图，注意避开不必要个人信息。' },
      { name: '培训会议', channelMode: 'hidden', targetMode: 'none', hasMeeting: true,
        photoTip: '培训现场全景照（体现培训主题、参训人员）＋培训授课 / 学员互动场景照', photoDetail: '线上培训可上传会议主题/参会画面/授课截图，并提醒避开不必要个人信息。' },
      { name: '公司内部会议', channelMode: 'hidden', targetMode: 'none', hasMeeting: true,
        photoTip: '会议现场全景照（体现会议主题、参会人员）＋会议发言 / 讨论环节特写照', photoDetail: '线上会议可上传会议主题与参会截图，注意避开不必要个人信息。' },
      { name: '其他会议', channelMode: 'hidden', targetMode: 'none', hasMeeting: true,
        photoTip: '会议现场全景照＋会议核心环节 / 参会人员场景照', photoDetail: '线上会议仍需至少 1 张图片，并避免展示无关个人信息。' }
    ]
  };

  /* 候选客户库（沿用客户资产主档结构与字段；保留原 C-* ID 兼容既有样例数据） */
  var CUSTOMERS = [
    /* ── 零售门店（卫浴） ── */
    { id: 'C-R-001', masterKey: 'retail', code: 'DPWY04501901', name: '东鹏卫浴·惠州旗舰店', type: '零售门店（卫浴）', storeType: '旗舰店', bathGrade: 'S级', channelName: '零售渠道', dealer: '佛山鹏盛建材有限公司', operate: '经营中', state: '生效', updated: '2026-11-09 16:20', region: '广东省 / 惠州市 / 惠城区', channel: '经销' },
    { id: 'C-R-002', masterKey: 'retail', code: 'DPWY04501902', name: '东鹏卫浴·禅城中心店', type: '零售门店（卫浴）', storeType: '品牌专卖店', bathGrade: 'A级', channelName: '零售渠道', dealer: '佛山鹏盛建材有限公司', operate: '经营中', state: '生效', updated: '2026-11-08 17:10', region: '广东省 / 佛山市 / 禅城区', channel: '经销' },
    { id: 'C-R-003', masterKey: 'retail', code: 'DPWY04501903', name: '兴华建材店', type: '零售门店（卫浴）', storeType: '标准店', bathGrade: 'B级', channelName: '零售渠道', dealer: '广州筑家装饰有限公司', operate: '经营中', state: '生效', updated: '2026-11-08 11:30', region: '广东省 / 广州市 / 番禺区', channel: '经销' },
    { id: 'C-R-004', masterKey: 'retail', code: 'DPWY04501904', name: '兴华建材店', type: '零售门店（卫浴）', storeType: '分销店', bathGrade: 'C级', channelName: '零售渠道', dealer: '武汉悦居装饰有限公司', operate: '经营中', state: '生效', updated: '2026-11-07 15:40', region: '湖南省 / 长沙市 / 岳麓区', channel: '经销' },
    { id: 'R-2607-0218', masterKey: 'retail', code: 'DPWY04501826', name: '东鹏卫浴·滨江体验店', type: '零售门店（卫浴）', storeType: '品牌专卖店', bathGrade: 'S级', channelName: '零售渠道', dealer: '杭州东鹏建材有限公司', operate: '经营中', state: '生效', updated: '2026-11-08 16:20', region: '浙江省 / 杭州市 / 滨江区', channel: '经销' },
    { id: 'R-2607-0219', masterKey: 'retail', code: 'DPWY04501827', name: '东鹏整装卫浴·星河店', type: '零售门店（卫浴）', storeType: '分销店', bathGrade: 'A级', channelName: '零售渠道', dealer: '佛山鹏盛建材有限公司', operate: '经营中', state: '生效', updated: '2026-11-08 15:42', region: '广东省 / 佛山市 / 南海区', channel: '经销' },
    { id: 'R-2607-0220', masterKey: 'retail', code: 'DPWY04501828', name: '东鹏洁具·华景专卖店', type: '零售门店（卫浴）', storeType: '品牌专卖店', bathGrade: 'A级', channelName: '零售渠道', dealer: '成都华景商贸有限公司', operate: '经营中', state: '生效', updated: '2026-11-07 18:05', region: '四川省 / 成都市 / 武侯区', channel: '经销' },
    { id: 'R-2607-0221', masterKey: 'retail', code: 'DPWY04501829', name: '东鹏卫浴·新城店', type: '零售门店（卫浴）', storeType: '标准店', bathGrade: 'C级', channelName: '零售渠道', dealer: '苏州新城建材有限公司', operate: '已关闭', state: '失效', updated: '2026-11-06 11:18', region: '江苏省 / 苏州市 / 吴中区', channel: '经销' },
    { id: 'R-2607-0222', masterKey: 'retail', code: 'DPWY04501830', name: '东鹏整装卫浴·悦居馆', type: '零售门店（卫浴）', storeType: '旗舰店', bathGrade: 'B级', channelName: '家装渠道', dealer: '武汉悦居装饰有限公司', operate: '建设中', state: '生效', updated: '2026-11-05 14:33', region: '湖北省 / 武汉市 / 洪山区', channel: '经销' },
    /* ── 家装门店（卫浴） ── */
    { id: 'C-H-001', masterKey: 'home', code: 'DPJZ02600501', name: '星艺整装·佛山总部', type: '家装门店（卫浴）', storeType: '家装渠道-旗舰', bathGrade: 'S级', channelName: '家装渠道', dealer: '佛山鹏盛建材有限公司', operate: '经营中', state: '生效', updated: '2026-11-09 14:20', region: '广东省 / 佛山市 / 南海区', channel: '家装' },
    { id: 'C-H-002', masterKey: 'home', code: 'DPJZ02600502', name: '华浔品味装饰·东莞中心', type: '家装门店（卫浴）', storeType: '家装渠道-样板间', bathGrade: 'A级', channelName: '家装渠道', dealer: '广州筑家装饰有限公司', operate: '经营中', state: '生效', updated: '2026-11-08 18:05', region: '广东省 / 东莞市 / 南城街道', channel: '家装' },
    { id: 'H-2611-0041', masterKey: 'home', code: 'DPJZ02600418', name: '和美整装设计中心', type: '家装门店（卫浴）', storeType: '家装渠道-样板间', bathGrade: 'A级', channelName: '家装渠道', dealer: '宁波和美装饰有限公司', operate: '经营中', state: '生效', updated: '2026-11-09 10:08', region: '浙江省 / 宁波市 / 鄞州区', channel: '家装' },
    { id: 'H-2611-0042', masterKey: 'home', code: 'DPJZ02600419', name: '筑家空间设计馆', type: '家装门店（卫浴）', storeType: '家装渠道-旗舰', bathGrade: 'S级', channelName: '家装渠道', dealer: '广州筑家装饰有限公司', operate: '经营中', state: '生效', updated: '2026-11-08 16:14', region: '广东省 / 广州市 / 番禺区', channel: '家装' },
    { id: 'H-2611-0043', masterKey: 'home', code: 'DPJZ02600420', name: '家年华整装门店', type: '家装门店（卫浴）', storeType: '家装渠道-普通', bathGrade: 'B级', channelName: '家装渠道', dealer: '杭州东鹏建材有限公司', operate: '经营中', state: '生效', updated: '2026-11-08 13:02', region: '江苏省 / 南京市 / 建邺区', channel: '家装' },
    { id: 'H-2611-0044', masterKey: 'home', code: 'DPJZ02600421', name: '优居全案设计', type: '家装门店（卫浴）', storeType: '家装渠道-普通', bathGrade: 'C级', channelName: '家装渠道', dealer: '成都华景商贸有限公司', operate: '建设中', state: '失效', updated: '2026-11-07 09:44', region: '四川省 / 成都市 / 锦江区', channel: '家装' },
    /* ── 流通网点（卫浴） ── */
    { id: 'C-N-001', masterKey: 'network', code: 'WD26110201', name: '南庄宏达五金水暖网点', type: '流通网点（卫浴）', networkType: '展区', bizKind: '五金', attribute: '乡镇', dealerName: '佛山鹏盛建材有限公司', dealerCode: '1000018207', repName: '何雨薇', networkState: '生效', region: '广东省 / 佛山市 / 禅城区', channel: '乡镇或流通' },
    { id: 'C-N-002', masterKey: 'network', code: 'WD26110202', name: '博罗祥顺建材分销点', type: '流通网点（卫浴）', networkType: '惠选店', bizKind: '卫浴', attribute: '县城', dealerName: '广州筑家装饰有限公司', dealerCode: '1000018215', repName: '张帆', networkState: '生效', region: '广东省 / 惠州市 / 博罗县', channel: '乡镇或流通' },
    { id: 'N-2611-0108', masterKey: 'network', code: 'WD26110108', name: '宏达卫浴经营部', type: '流通网点（卫浴）', networkType: '展区', bizKind: '卫浴', attribute: '乡镇', dealerName: '合肥宏达建材有限公司', dealerCode: '1000018210', repName: '李昊', networkState: '生效', region: '安徽省 / 合肥市 / 蜀山区', channel: '乡镇或流通' },
    { id: 'N-2611-0109', masterKey: 'network', code: 'WD26110109', name: '新桥建材卫浴店', type: '流通网点（卫浴）', networkType: '中岛', bizKind: '五金', attribute: '县城', dealerName: '郑州新桥商贸有限公司', dealerCode: '1000018211', repName: '赵阳', networkState: '待审批', region: '河南省 / 郑州市 / 新郑市', channel: '乡镇或流通' },
    { id: 'N-2611-0110', masterKey: 'network', code: 'WD26110110', name: '金盛水暖批发部', type: '流通网点（卫浴）', networkType: '惠选店', bizKind: '卫浴', attribute: '乡镇', dealerName: '临沂金盛建材有限公司', dealerCode: '1000018212', repName: '王强', networkState: '生效', region: '山东省 / 临沂市 / 兰山区', channel: '乡镇或流通' },
    { id: 'N-2611-0111', masterKey: 'network', code: 'WD26110111', name: '兴隆水电材料店', type: '流通网点（卫浴）', networkType: '待合作', bizKind: '瓷砖', attribute: '乡镇', dealerName: '赣州兴隆建材有限公司', dealerCode: '1000018213', repName: '陈航', networkState: '待提交', region: '江西省 / 赣州市 / 章贡区', channel: '乡镇或流通' },
    /* ── 代理商（卫浴）（展示 3 列：客户编码、代理商名称、业务员） ── */
    { id: 'C-D-001', masterKey: 'dealer', code: '1000018301', name: '佛山盛源卫浴经销有限公司', salesman: '林文凯', type: '代理商（卫浴）', region: '广东省 / 佛山市 / 顺德区', channel: '' },
    { id: 'C-D-002', masterKey: 'dealer', code: '1000018302', name: '长沙宏景家居商贸有限公司', salesman: '韩雪', type: '代理商（卫浴）', region: '湖南省 / 长沙市 / 雨花区', channel: '' },
    { id: '1000018206', masterKey: 'dealer', code: '1000018206', name: '杭州东鹏建材有限公司', salesman: '沈嘉诚', type: '代理商（卫浴）', region: '浙江省 / 杭州市 / 滨江区', channel: '' },
    { id: '1000018207', masterKey: 'dealer', code: '1000018207', name: '佛山鹏盛建材有限公司', salesman: '何雨薇', type: '代理商（卫浴）', region: '广东省 / 佛山市 / 南海区', channel: '' },
    { id: 'C-A-001', masterKey: 'dealer', code: '1000018401', name: '华南东鹏代理商（广州宏图）', salesman: '陈志强', type: '代理商（卫浴）', region: '广东省 / 广州市 / 天河区', channel: '' },
    { id: 'C-A-002', masterKey: 'dealer', code: '1000018402', name: '赣州鹏达建材代理商', salesman: '陈航', type: '代理商（卫浴）', region: '江西省 / 赣州市 / 章贡区', channel: '' },
    { id: '1000018208', masterKey: 'dealer', code: '1000018208', name: '成都华景商贸有限公司', salesman: '周浩然', type: '代理商（卫浴）', region: '四川省 / 成都市 / 武侯区', channel: '' },
    { id: '1000018209', masterKey: 'dealer', code: '1000018209', name: '武汉悦居装饰有限公司', salesman: '许欣', type: '代理商（卫浴）', region: '湖北省 / 武汉市 / 洪山区', channel: '' },
    /* ── 意向客户（卫浴） ── */
    { id: 'C-I-001', masterKey: 'intent', code: 'YX26110001', name: '顺德美居卫浴体验馆（意向）', type: '意向客户（卫浴）', region: '广东省 / 佛山市 / 顺德区', channel: '经销',
      brand: '箭牌', brandOther: '', contact: '陈志强', phone: '13800138201', visitProgress: '二次拜访' },
    { id: 'C-I-002', masterKey: 'intent', code: 'YX26110002', name: '天河优家整装设计中心（意向）', type: '意向客户（卫浴）', region: '广东省 / 广州市 / 天河区', channel: '家装',
      brand: '九牧', brandOther: '', contact: '林佳慧', phone: '13922114455', visitProgress: '初次拜访' },
    { id: 'C-I-003', masterKey: 'intent', code: 'YX26110003', name: '南海乐居建材商行（意向）', type: '意向客户（卫浴）', region: '广东省 / 佛山市 / 南海区', channel: '乡镇或流通',
      brand: '其他', brandOther: '地方区域品牌（鑫洁）', contact: '黄文斌', phone: '13633229900', visitProgress: '多次拜访' }
  ];

  var INTENT_SHARED_KEY = 'sfa.intent.customers.v1';
  function loadSharedIntents() {
    try {
      var raw = localStorage.getItem(INTENT_SHARED_KEY);
      if (!raw) return;
      var list = JSON.parse(raw);
      if (!Array.isArray(list) || !list.length) return;
      var byId = {};
      CUSTOMERS.forEach(function (c) { if (c.masterKey === 'intent') byId[c.id] = c; });
      var added = [];
      list.forEach(function (item) {
        if (!item || !item.id) return;
        var rawCh = Array.isArray(item.channels) && item.channels.length
          ? item.channels.slice()
          : String(item.channel || '').split(/[、,，]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        var norm = Object.assign({}, item, {
          masterKey: 'intent',
          type: '意向客户（卫浴）',
          channels: rawCh,
          channel: rawCh.join('、'),
          region: item.region || [item.province, item.city, item.district].filter(Boolean).join(' / ') || item.location || '待补充地区'
        });
        if (Object.prototype.hasOwnProperty.call(byId, norm.id)) {
          Object.assign(byId[norm.id], norm);
        } else {
          added.push(norm);
          byId[norm.id] = norm;
        }
      });
      if (added.length) {
        CUSTOMERS.unshift.apply(CUSTOMERS, added);
      }
    } catch (e) {}
  }
  function saveSharedIntents() {
    try {
      var intents = CUSTOMERS.filter(function (c) { return c.masterKey === 'intent' || c.type === '意向客户（卫浴）'; });
      localStorage.setItem(INTENT_SHARED_KEY, JSON.stringify(intents));
    } catch (e) {}
  }
  loadSharedIntents();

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
  function normalizePhone(s) {
    return String(s || '').replace(/[\s+\-;,]/g, '');
  }
  function findDuplicateIntents(contact, phone) {
    var cPhone = normalizePhone(phone);
    var cContact = String(contact || '').trim();
    if (!cPhone && !cContact) return [];
    return CUSTOMERS.filter(function (c) {
      if (c.type !== '意向客户（卫浴）') return false;
      var hitPhone = cPhone && normalizePhone(c.phone) === cPhone;
      var hitContact = cContact && String(c.contact || '').trim() === cContact;
      return !!(hitPhone || hitContact);
    });
  }
  var autoIntentSeq = 10;
  function createIntentCustomerFromState(st, chOut) {
    var d = new Date();
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    var seq = autoIntentSeq++;
    var ym = String(d.getFullYear()).slice(-2) + p2(d.getMonth() + 1);
    var chList = Array.isArray(chOut) ? chOut.slice() : [];
    var contactName = String(st.contact || '').trim();
    var newCust = {
      id: 'C-I-' + Date.now() + '-' + seq,
      masterKey: 'intent',
      code: 'YX' + ym + String(1000 + seq),
      type: '意向客户（卫浴）',
      name: contactName,
      contact: contactName,
      brand: st.brand || '',
      brandOther: st.brand === '其他' ? String(st.brandOther || '').trim() : '',
      phone: String(st.phone || '').trim(),
      visitProgress: st.visitProgress || '',
      channel: chList.join('、'),
      channels: chList,
      owner: st.employee || '',
      department: st.department || '',
      region: (st.location && st.location !== '—') ? st.location : '待补充地区'
    };
    CUSTOMERS.unshift(newCust);
    saveSharedIntents();
    return newCust;
  }
  function updateIntentCustomerFromState(cust, st, chOut) {
    if (!cust) return;
    /* 保留原客户名称 cust.name 不被覆盖 */
    cust.contact = String(st.contact || '').trim();
    cust.brand = st.brand || '';
    cust.brandOther = st.brand === '其他' ? String(st.brandOther || '').trim() : '';
    cust.phone = String(st.phone || '').trim();
    cust.visitProgress = st.visitProgress || '';
    if (Array.isArray(chOut) && chOut.length) {
      cust.channels = chOut.slice();
      cust.channel = chOut.join('、');
    }
    saveSharedIntents();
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
          ok = storeTypes.indexOf(c.type) >= 0 || c.type === '代理商（卫浴）'; break;
        case 'dealer_common':
        case 'dealer_bath':
          ok = c.type === '代理商（卫浴）'; break;
        case 'home_store_bath':
          ok = c.type === '家装门店（卫浴）'; break;
        case 'intent_bath':
          var cChs = Array.isArray(c.channels) && c.channels.length
            ? c.channels
            : String(c.channel || '').split(/[、,，]/).map(function (s) { return s.trim(); }).filter(Boolean);
          ok = c.type === '意向客户（卫浴）' && (!chs.length || !cChs.length || chs.some(function (x) { return cChs.indexOf(x) >= 0; }));
          break;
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
      : (s === '填报中' ? 'wait' : 'info');
    return '<span class="lk-st ' + cls + '">' + esc(s) + '</span>';
  }
  function statusTone(st) {
    return st === '已完成' ? 'ok' : (st === '填报中' ? 'warn' : 'info');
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
      targetId: 'C-D-001', targetName: '佛山盛源卫浴经销有限公司', targetType: '代理商（卫浴）', targetRegion: '广东省 / 佛山市 / 顺德区', targetUnfiled: false,
      activityCount: 68,
      photos: [
        { name: '订货会全景.jpg', size: 2450000, url: makePhotoSvg('订货会现场全景', '2026-11-12 10:15 · 顺德区', '#D6E6F5') },
        { name: '签约现场.jpg', size: 1980000, url: makePhotoSvg('客户订货签约场景', '2026-11-12 11:02 · 顺德区', '#E3EAE1') }
      ],
      content: '共到场 68 位核心客户，现场达成智能坐便器套系订货 142 万元，超额完成目标 18%。',
      signInTime: '2026-11-12 09:20', signInCountry: '中国', signInProvince: '广东省', signInCity: '佛山市', signInDistrict: '顺德区', signInAddr: '广东省佛山市顺德区大良国际会展中心',
      status: '已完成',
      updatedBy: '杜鹏', updated: '2026-11-12 16:48', location: '广东省佛山市顺德区大良国际会展中心'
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
      signInTime: '2026-11-12 09:10', signInCountry: '中国', signInProvince: '广东省', signInCity: '惠州市', signInDistrict: '惠城区', signInAddr: '广东省惠州市惠城区江北东鹏旗舰店',
      status: '已签到',
      updatedBy: '徐磊', updated: '2026-11-12 11:10', location: '广东省惠州市惠城区江北东鹏旗舰店'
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
      signInTime: '2026-11-11 13:55', signInCountry: '中国', signInProvince: '广东省', signInCity: '广州市', signInDistrict: '天河区', signInAddr: '广东省广州市天河区黄埔大道马会家居',
      status: '已完成',
      updatedBy: '韩雪', updated: '2026-11-11 17:20', location: '广东省广州市天河区黄埔大道马会家居'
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
      signInTime: '2026-11-11 09:45', signInCountry: '中国', signInProvince: '广东省', signInCity: '佛山市', signInDistrict: '禅城区', signInAddr: '广东省佛山市禅城区东鹏总部展厅',
      status: '填报中',
      updatedBy: '郑凯', updated: '2026-11-11 12:15', location: '广东省佛山市禅城区东鹏总部展厅'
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
      signInTime: '2026-11-10 15:10', signInCountry: '中国', signInProvince: '广东省', signInCity: '佛山市', signInDistrict: '南海区', signInAddr: '广东省佛山市南海区桂城万科广场周边',
      status: '填报中',
      updatedBy: '林文凯', updated: '2026-11-10 16:00', location: '广东省佛山市南海区桂城万科广场周边'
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
      signInTime: '2026-11-09 09:58', signInCountry: '中国', signInProvince: '广东省', signInCity: '佛山市', signInDistrict: '禅城区', signInAddr: '广东省佛山市禅城区季华五路东鹏中心店',
      status: '已完成',
      updatedBy: '徐磊', updated: '2026-11-09 11:50', location: '广东省佛山市禅城区季华五路东鹏中心店'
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
      signInTime: '2026-11-08 14:00', signInCountry: '中国', signInProvince: '广东省', signInCity: '佛山市', signInDistrict: '顺德区', signInAddr: '广东省佛山市顺德区乐从家居城 B 座',
      status: '已完成',
      updatedBy: '杜鹏', updated: '2026-11-08 15:36', location: '广东省佛山市顺德区乐从家居城 B 座'
    },
    {
      id: 'FW-20261108-008', code: '2026110800008', date: '2026-11-08', reportDate: '2026-11-08',
      employee: '韩雪', owner: '韩雪', department: '华南大区',
      bizType: '客户拜访', workType: '意向客户拜访', channels: ['家装'], channel: '家装',
      targetId: '', targetName: '', targetType: '', targetRegion: '', targetUnfiled: false,
      brand: '其他', brandOther: '地方高端定制卫浴（美雅）', contact: '周总', phone: '13755668899', visitProgress: '初次拜访',
      photos: [
        { name: '客户门头.jpg', size: 1820000, url: makePhotoSvg('未建档客户门头', '2026-11-08 10:30 · 海珠区', '#FCEEF0') },
        { name: '初次洽谈.jpg', size: 1580000, url: makePhotoSvg('初次拜访洽谈现场', '2026-11-08 11:05 · 海珠区', '#E6EFF8') }
      ],
      content: '陌生拜访海珠区新开业整装设计馆，对方暂无主推卫浴品牌，已留存画册并约下周详谈。',
      signInTime: '2026-11-08 10:20', signInCountry: '中国', signInProvince: '广东省', signInCity: '广州市', signInDistrict: '海珠区', signInAddr: '广东省广州市海珠区琶洲保利世贸中心',
      status: '填报中',
      updatedBy: '韩雪', updated: '2026-11-08 11:35', location: '广东省广州市海珠区琶洲保利世贸中心'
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
      signInTime: '2026-11-07 19:25', signInCountry: '', signInProvince: '', signInCity: '', signInDistrict: '', signInAddr: '线上会议（无线下定位）',
      status: '已完成',
      updatedBy: '杜鹏', updated: '2026-11-07 20:45', location: '线上会议'
    },
    {
      id: 'FW-20261106-010', code: '2026110600010', date: '2026-11-06', reportDate: '2026-11-06',
      employee: '王敏', owner: '王敏', department: '华东大区',
      bizType: '会议', workType: '公司内部会议', channels: [], channel: '—',
      meetingForm: '线下', subject: '卫浴事业部经营分析会',
      photos: [
        { name: '会议全景.jpg', size: 1940000, url: makePhotoSvg('内部经营分析会全景', '2026-11-06 09:30 · 禅城区', '#EEF2F6') },
        { name: '会议讨论.jpg', size: 1650000, url: makePhotoSvg('会议讨论环节特写', '2026-11-06 10:15 · 禅城区', '#E5E7EB') }
      ],
      content: '复盘 10 月各销区出货及回款达成率，明确 11 月重点改善区域与帮扶计划。',
      signInTime: '2026-11-06 09:15', signInCountry: '中国', signInProvince: '广东省', signInCity: '佛山市', signInDistrict: '禅城区', signInAddr: '广东省佛山市禅城区东鹏总部 3 楼会议室',
      status: '已签到',
      updatedBy: '王敏', updated: '2026-11-06 11:30', location: '广东省佛山市禅城区东鹏总部 3 楼会议室'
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
      '.fw-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 18px;align-items:start}' +
      '.fw-field{display:flex;flex-direction:column;gap:6px;min-width:0}' +
      '.fw-field.fw-span2{grid-column:span 2}' +
      '.fw-field.fw-row-start{grid-column-start:1}' +
      '.fw-field.fw-full{grid-column:1/-1}' +
      '.fw-kv-span2{grid-column:span 2}' +
      '.fw-kv-row-start{grid-column-start:1}' +
      '.fw-label{display:flex;align-items:center;gap:4px;font-size:13px;line-height:20px;color:#606266}' +
      '.fw-req{color:#E21413;font-weight:600;margin-right:2px}' +
      '.fw-inp,.fw-sel,.fw-ta{box-sizing:border-box;width:100%;height:36px;padding:0 10px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#303133;font:inherit;font-size:13.5px;outline:0}' +
      '.fw-inp:hover,.fw-sel:hover,.fw-ta:hover{border-color:#C0C4CC}' +
      '.fw-inp:focus,.fw-sel:focus,.fw-ta:focus{border-color:#E21413;box-shadow:0 0 0 2px rgba(226,20,19,.08)}' +
      '.fw-inp[readonly],.fw-ro{box-sizing:border-box;width:100%;min-height:36px;padding:7px 10px;border:1px solid #EBEEF5;border-radius:4px;background:#F5F7FA;color:#606266;font-size:13.5px;line-height:20px}' +
      '.fw-ta{height:82px;padding:8px 10px;line-height:1.5;resize:vertical}' +
      '.fw-count{align-self:flex-end;font-size:11.5px;color:#909399;line-height:1}' +
      '.fw-count.err{color:#E21413}' +
      '.fw-field.has-err .fw-inp,.fw-field.has-err .fw-sel,.fw-field.has-err .fw-ta,.fw-field.has-err .fw-target-btn,.fw-field.has-err .fw-photo-box,.fw-field.has-err .sp-trigger,.fw-field.has-err .sp-multi-trigger{border-color:#E21413!important}' +
      '.fw-err-msg{font-size:12px;color:#E21413;line-height:1.4}' +
      '.fw-err-summary{margin:0 0 14px;padding:10px 12px;border:1px solid #FECACA;border-radius:6px;background:#FFF5F5;color:#B91C1C;font-size:12.5px;line-height:1.6}' +
      '.fw-err-summary b{display:block;margin-bottom:2px;font-weight:600}' +
      '.fw-err-summary ul{margin:0;padding-left:18px}' +
      '.fw-target-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;box-sizing:border-box;width:100%;min-height:36px;padding:6px 10px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#303133;font:inherit;font-size:13px;text-align:left;cursor:pointer}' +
      '.fw-target-btn:hover:not(:disabled){border-color:#C0C4CC}' +
      '.fw-target-btn:disabled{background:#F5F7FA;color:#909399;cursor:not-allowed}' +
      '.fw-target-btn .fw-t-ph{color:#909399}' +
      '.fw-target-meta{font-size:12px;color:#909399;margin-top:2px}' +
      '.fw-photo-tip{padding:8px 12px;border:1px solid #E5E7EB;border-radius:6px;background:#F8FAFC;font-size:12.5px;color:#475569;line-height:1.5}' +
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
      '.fw-lb-stage{position:relative;display:flex;align-items:center;justify-content:center;min-height:240px;background:#F5F7FA;border-radius:6px;border:1px solid #EBEEF5;padding:12px 52px;overflow:hidden}' +
      '.fw-lightbox-img{display:block;max-width:100%;max-height:66vh;object-fit:contain;border-radius:4px}' +
      '.fw-lb-nav{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:1px solid #DCDFE6;background:rgba(255,255,255,.92);color:#303133;font-size:22px;line-height:1;display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.08);transition:all .15s}' +
      '.fw-lb-nav.prev{left:10px}.fw-lb-nav.next{right:10px}' +
      '.fw-lb-nav:hover:not(:disabled){border-color:#E21413;color:#E21413;background:#FFF5F5}' +
      '.fw-lb-nav:disabled{opacity:.35;cursor:not-allowed;box-shadow:none}' +
      '.fw-lb-meta{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;font-size:12px;color:#909399}' +
      '.fw-lb-cnt{margin-left:auto;font-variant-numeric:tabular-nums;color:#606266;font-weight:500}' +
      '.fw-btn{display:inline-flex;align-items:center;justify-content:center;height:34px;padding:0 14px;border-radius:4px;font:inherit;font-size:13px;cursor:pointer;border:1px solid #DCDFE6;background:#fff;color:#303133}' +
      '.fw-btn:hover{border-color:#C0C4CC}' +
      '.fw-btn.pri{border:0;background:linear-gradient(148.66deg,#F96766 0%,#E21413 100%);color:#fff;font-weight:500}' +
      '.fw-btn.pri:hover{opacity:.92}' +
      '.fw-loc-wrap{position:relative;width:100%}' +
      '.fw-loc-input{padding-right:36px!important}' +
      '.fw-loc-globe{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:28px;height:28px;border:0;border-radius:4px;background:transparent;color:#7C838E;display:grid;place-items:center;cursor:pointer;padding:0;transition:color .15s,background .15s}' +
      '.fw-loc-globe:hover{color:#E21413;background:#FFF5F5}' +
      '.fw-loc-suggest{position:absolute;left:0;top:calc(100% + 4px);z-index:80;width:max(100%,360px);max-width:min(460px,82vw);max-height:260px;overflow-y:auto;background:#fff;border:1px solid #DCDFE6;border-radius:6px;box-shadow:0 8px 24px rgba(16,24,40,.14);padding:4px 0}' +
      '.fw-loc-suggest[hidden]{display:none!important}' +
      '.fw-loc-opt{display:flex;flex-direction:column;gap:2px;width:100%;padding:9px 14px;border:0;background:#fff;text-align:left;cursor:pointer;font-family:inherit;transition:background .12s}' +
      '.fw-loc-opt:hover{background:#F5F7FA}' +
      '.fw-loc-opt-addr{font-size:13px;color:#303133;line-height:1.45;word-break:break-all}' +
      '.fw-loc-opt-addr mark{background:transparent;color:#E21413;font-weight:500}' +
      '.fw-map-mask{position:fixed;inset:0;z-index:2250;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(48,49,51,.42);backdrop-filter:blur(1px)}' +
      '.fw-map-box{width:min(820px,calc(100vw - 32px));max-height:calc(100vh - 32px);background:#fff;border:1px solid #EBEEF5;border-radius:8px;box-shadow:0 16px 40px rgba(16,24,40,.2);display:flex;flex-direction:column;overflow:hidden}' +
      '.fw-map-head{height:54px;padding:0 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #EBEEF5}' +
      '.fw-map-head h3{margin:0;font-size:16px;font-weight:600;color:#303133}' +
      '.fw-map-tools{padding:12px 20px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #EBEEF5;background:#FAFAFA}' +
      '.fw-map-search{position:relative;flex:1;min-width:0}' +
      '.fw-map-search input{width:100%;height:36px;padding:0 12px 0 34px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;font-size:13.5px;color:#303133;outline:0;box-sizing:border-box}' +
      '.fw-map-search input:focus{border-color:#E21413;box-shadow:0 0 0 2px rgba(226,20,19,.08)}' +
      '.fw-map-search>svg{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#909399;pointer-events:none}' +
      '.fw-map-suggest{position:absolute;left:0;top:calc(100% + 4px);z-index:20;width:100%;max-height:240px;overflow-y:auto;background:#fff;border:1px solid #DCDFE6;border-radius:6px;box-shadow:0 8px 24px rgba(16,24,40,.14);padding:4px 0}' +
      '.fw-map-suggest[hidden]{display:none!important}' +
      '.fw-map-city{height:36px;padding:0 12px;border:1px solid #EBEEF5;border-radius:4px;background:#fff;color:#606266;font-size:13px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}' +
      '.fw-map-canvas{position:relative;height:360px;background:#EEF3F7;overflow:hidden;cursor:crosshair;user-select:none}' +
      '.fw-map-svg{display:block;width:100%;height:100%;transition:transform .18s ease;transform-origin:center center}' +
      '.fw-map-poi{position:absolute;transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:12px;background:rgba(255,255,255,.94);border:1px solid #DCDFE6;box-shadow:0 2px 6px rgba(16,24,40,.12);font-size:11.5px;color:#303133;cursor:pointer;white-space:nowrap;transition:all .15s}' +
      '.fw-map-poi:hover,.fw-map-poi.on{border-color:#E21413;color:#E21413;background:#FFF5F5;z-index:2}' +
      '.fw-map-poi i{width:6px;height:6px;border-radius:50%;background:#4590E6;flex:none}' +
      '.fw-map-poi.on i{background:#E21413}' +
      '.fw-map-pin{position:absolute;transform:translate(-50%,-100%);pointer-events:none;z-index:4;transition:left .18s ease,top .18s ease}' +
      '.fw-map-pin-card{position:absolute;left:50%;bottom:38px;transform:translateX(-50%);background:#fff;border:1px solid #EBEEF5;border-radius:6px;padding:6px 10px;box-shadow:0 4px 12px rgba(16,24,40,.15);white-space:nowrap;max-width:300px;overflow:hidden;text-overflow:ellipsis;font-size:12px;color:#303133;font-weight:500}' +
      '.fw-map-zoom{position:absolute;right:14px;bottom:14px;display:flex;flex-direction:column;gap:4px;z-index:5}' +
      '.fw-map-zoom button{width:30px;height:30px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#606266;font-size:15px;font-weight:600;cursor:pointer;display:grid;place-items:center;box-shadow:0 2px 6px rgba(16,24,40,.08)}' +
      '.fw-map-zoom button:hover{color:#E21413;border-color:#E21413}' +
      '.fw-map-foot{padding:12px 20px;display:flex;align-items:center;justify-content:space-between;gap:14px;border-top:1px solid #EBEEF5;background:#FAFAFA}' +
      '.fw-map-picked{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}' +
      '.fw-map-picked strong{font-size:13.5px;color:#303133;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.fw-map-picked span{font-size:12px;color:#909399}' +
      '.fw-map-acts{display:flex;gap:8px;flex:none}' +
      '.fw-cp-mask{position:fixed;inset:0;z-index:2260;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(48,49,51,.42);backdrop-filter:blur(1px)}' +
      '.fw-cp-box{width:min(1080px,calc(100vw - 40px));max-height:86vh;background:#fff;border:1px solid #EBEEF5;border-radius:8px;box-shadow:0 16px 40px rgba(16,24,40,.2);display:flex;flex-direction:column;overflow:hidden}' +
      '.fw-cp-head{height:54px;padding:0 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #EBEEF5;flex:none}' +
      '.fw-cp-head h3{margin:0;font-size:16px;font-weight:600;color:#303133}' +
      '.fw-cp-tabs{display:flex;align-items:center;gap:8px;padding:12px 20px 0;flex:none;flex-wrap:wrap}' +
      '.fw-cp-tabs[hidden]{display:none!important}' +
      '.fw-cp-tab{height:32px;padding:0 14px;border:1px solid #E5E6EB;border-radius:4px;background:#fff;color:#606266;font:inherit;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:border-color .15s,color .15s,background .15s}' +
      '.fw-cp-tab:hover{border-color:#F3A5A5;color:#E21413}' +
      '.fw-cp-tab.on{border-color:#E21413;background:#FFF5F5;color:#E21413;font-weight:500}' +
      '.fw-cp-tab-cnt{font-size:12px;color:#909399;font-variant-numeric:tabular-nums}' +
      '.fw-cp-tab.on .fw-cp-tab-cnt{color:#E21413}' +
      '.fw-cp-lk{flex:1;min-height:240px;overflow:auto;padding:12px 20px 8px}' +
      '.fw-cp-lk .lk-bar{margin-top:0!important}' +
      '.fw-cp-lk .lk-tbl tbody tr{cursor:pointer}' +
      '.fw-cp-lk .lk-tbl tbody tr.fw-cp-sel td{background:#FFF5F5!important}' +
      '.fw-cp-lk .lk-tbl tbody tr.fw-cp-sel td:first-child{box-shadow:inset 3px 0 0 #E21413}' +
      '.fw-cp-radio{accent-color:#E21413;cursor:pointer;vertical-align:middle;margin:0}' +
      '.fw-cp-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;border-top:1px solid #EBEEF5;background:#FAFAFA;flex:none}' +
      '.fw-cp-sum{font-size:13px;color:#606266;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.fw-cp-sum b{color:#303133;font-weight:500}' +
      '.fw-cp-acts{display:flex;align-items:center;gap:8px;flex:none}' +
      '.fw-cp-acts .fw-btn.pri:disabled{opacity:.45;cursor:not-allowed}' +
      '.fw-dup-bar{grid-column:1/-1;display:flex;flex-direction:column;gap:6px;padding:9px 12px;border:1px solid #FDE68A;border-radius:6px;background:#FFFBEB;font-size:12.5px;color:#92400E;line-height:1.5}' +
      '.fw-dup-list{display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
      '.fw-dup-btn{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border:1px solid #F59E0B;border-radius:4px;background:#fff;color:#92400E;font:inherit;font-size:12px;cursor:pointer}' +
      '.fw-dup-btn:hover{border-color:#E21413;color:#E21413;background:#FFF5F5}' +
      '.fw-dup-modal-list{display:flex;flex-direction:column;gap:8px;margin-top:10px;max-height:320px;overflow-y:auto}' +
      '.fw-dup-card{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:1px solid #E5E6EB;border-radius:6px;background:#fff;cursor:pointer;transition:border-color .15s,background .15s}' +
      '.fw-dup-card:hover{border-color:#F3A5A5}' +
      '.fw-dup-card.sel{border-color:#E21413;background:#FFF5F5}' +
      '.fw-dup-card input[type=radio]{margin-top:3px;accent-color:#E21413;flex:none}' +
      '.fw-dup-card-bd{display:flex;flex-direction:column;gap:3px;min-width:0;font-size:12.5px;color:#606266}' +
      '.fw-dup-card-tt{font-size:13.5px;font-weight:600;color:#303133}' +
      '.fw-dup-card-meta{display:flex;flex-wrap:wrap;gap:4px 12px}' +
      '@media(max-width:960px){.fw-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.fw-field.fw-span2,.fw-kv-span2{grid-column:1/-1}.fw-field.fw-row-start,.fw-kv-row-start{grid-column-start:auto}}' +
      '@media(max-width:640px){.fw-grid{grid-template-columns:1fr}}';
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

  function openLightbox(photosOrSingle, startIdx) {
    var list = Array.isArray(photosOrSingle)
      ? photosOrSingle.filter(function (p) { return p && p.url; })
      : (photosOrSingle ? [photosOrSingle] : []);
    if (!list.length) return;
    var idx = Math.max(0, Math.min(list.length - 1, Number(startIdx) || 0));
    var multi = list.length > 1;
    var cur = list[idx];
    var onArrow = null;

    openModalBox({
      title: cur.name || '照片预览',
      wide: true,
      html:
        '<div class="fw-lb-stage">' +
          (multi ? '<button type="button" class="fw-lb-nav prev" data-fw-lb-nav="-1" aria-label="上一张">‹</button>' : '') +
          '<img class="fw-lightbox-img" data-fw-lb-img src="' + esc(cur.url) + '" alt="' + esc(cur.name || '现场照片') + '">' +
          (multi ? '<button type="button" class="fw-lb-nav next" data-fw-lb-nav="1" aria-label="下一张">›</button>' : '') +
        '</div>' +
        '<div class="fw-lb-meta">' +
          '<span data-fw-lb-size>' + (cur.size ? ('文件大小：' + (cur.size / 1024 / 1024).toFixed(2) + ' MB') : '') + '</span>' +
          (multi ? '<span class="fw-lb-cnt" data-fw-lb-cnt>' + (idx + 1) + ' / ' + list.length + '</span>' : '') +
        '</div>',
      buttons: [{ label: '关闭' }],
      onMount: function (mask) {
        var titleEl = mask.querySelector('.fw-d-head h3');
        var imgEl = mask.querySelector('[data-fw-lb-img]');
        var sizeEl = mask.querySelector('[data-fw-lb-size]');
        var cntEl = mask.querySelector('[data-fw-lb-cnt]');
        var prevBtn = mask.querySelector('[data-fw-lb-nav="-1"]');
        var nextBtn = mask.querySelector('[data-fw-lb-nav="1"]');

        function sync() {
          var p = list[idx];
          if (titleEl) titleEl.textContent = p.name || '照片预览';
          if (imgEl) { imgEl.src = p.url; imgEl.alt = p.name || '现场照片'; }
          if (sizeEl) sizeEl.textContent = p.size ? ('文件大小：' + (p.size / 1024 / 1024).toFixed(2) + ' MB') : '';
          if (cntEl) cntEl.textContent = (idx + 1) + ' / ' + list.length;
          if (prevBtn) prevBtn.disabled = idx <= 0;
          if (nextBtn) nextBtn.disabled = idx >= list.length - 1;
        }
        function step(delta) {
          var next = idx + delta;
          if (next < 0 || next >= list.length) return;
          idx = next;
          sync();
        }
        sync();
        if (prevBtn) prevBtn.onclick = function () { step(-1); };
        if (nextBtn) nextBtn.onclick = function () { step(1); };
        if (multi) {
          onArrow = function (e) {
            if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
          };
          document.addEventListener('keydown', onArrow);
        }
      },
      onClose: function () {
        if (onArrow) document.removeEventListener('keydown', onArrow);
      }
    });
  }

  /* ── 定位组件与地图选点弹窗 ────────────────────────────────── */
  var FW_POI_CATALOG = [
    { name: '东鹏控股总部大厦', addr: '广东省佛山市禅城区石湾镇街道季华西路东鹏控股总部大厦', city: '佛山市禅城区', country: '中国', province: '广东省', cityName: '佛山市', district: '禅城区', lng: 113.0468, lat: 23.0096, x: 56, y: 62 },
    { name: '中国陶瓷城', addr: '广东省佛山市禅城区江湾三路2号中国陶瓷城', city: '佛山市禅城区', country: '中国', province: '广东省', cityName: '佛山市', district: '禅城区', lng: 113.0892, lat: 23.0084, x: 72, y: 32 },
    { name: '大良国际会展中心', addr: '广东省佛山市顺德区大良国际会展中心', city: '佛山市顺德区', country: '中国', province: '广东省', cityName: '佛山市', district: '顺德区', lng: 113.2815, lat: 22.8388, x: 42, y: 46 },
    { name: '乐从家居城 B 座', addr: '广东省佛山市顺德区乐从家居城 B 座', city: '佛山市顺德区', country: '中国', province: '广东省', cityName: '佛山市', district: '顺德区', lng: 113.1052, lat: 22.9524, x: 34, y: 64 },
    { name: '桂城万科广场', addr: '广东省佛山市南海区桂城万科广场周边', city: '佛山市南海区', country: '中国', province: '广东省', cityName: '佛山市', district: '南海区', lng: 113.1512, lat: 23.0358, x: 64, y: 28 },
    { name: '绿岛湖国际中心', addr: '广东省佛山市禅城区绿岛湖都市产业区绿岛湖国际中心', city: '佛山市禅城区', country: '中国', province: '广东省', cityName: '佛山市', district: '禅城区', lng: 113.0086, lat: 23.0094, x: 46, y: 34 },
    { name: '黄埔大道马会家居', addr: '广东省广州市天河区黄埔大道马会家居', city: '广州市天河区', country: '中国', province: '广东省', cityName: '广州市', district: '天河区', lng: 113.3462, lat: 23.1246, x: 26, y: 40 },
    { name: '琶洲保利世贸中心', addr: '广东省广州市海珠区琶洲保利世贸中心', city: '广州市海珠区', country: '中国', province: '广东省', cityName: '广州市', district: '海珠区', lng: 113.3638, lat: 23.0992, x: 76, y: 58 },
    { name: '江北东鹏旗舰店', addr: '广东省惠州市惠城区江北东鹏旗舰店', city: '惠州市惠城区', country: '中国', province: '广东省', cityName: '惠州市', district: '惠城区', lng: 114.4165, lat: 23.1118, x: 52, y: 48 }
  ];
  function parseSignInRegion(addr, poi) {
    if (poi && (poi.province || poi.cityName || poi.district)) {
      return {
        country: poi.country || '中国',
        province: poi.province || '',
        city: poi.cityName || '',
        district: poi.district || ''
      };
    }
    var raw = String(addr || '').trim();
    if (!raw || raw === '—' || raw === '待定位' || raw.indexOf('线上') >= 0) {
      return { country: '', province: '', city: '', district: '' };
    }
    var hit = FW_POI_CATALOG.find(function (p) { return raw === p.addr || (p.name && raw.indexOf(p.name) >= 0); });
    if (hit) {
      return { country: hit.country || '中国', province: hit.province, city: hit.cityName, district: hit.district };
    }
    var res = { country: '中国', province: '', city: '', district: '' };
    var pm = raw.match(/(北京市|上海市|天津市|重庆市|[^省市区县\s]+(?:省|自治区|特别行政区))/);
    if (pm) res.province = pm[1];
    var rest1 = pm ? raw.slice(raw.indexOf(pm[1]) + pm[1].length) : raw;
    var cm = rest1.match(/([^省市区县镇\s]+(?:市|州|盟|地区))/);
    if (cm) res.city = cm[1];
    else if (/^(北京市|上海市|天津市|重庆市)$/.test(res.province)) res.city = res.province;
    var rest2 = cm ? rest1.slice(rest1.indexOf(cm[1]) + cm[1].length) : rest1;
    var dm = rest2.match(/([^市区县镇\s]+?(?:高新区|新区|区|县|旗|市))/);
    if (dm) res.district = dm[1];
    if (!res.province && !res.city && !res.district) res.country = '';
    return res;
  }
  function searchPois(keyword) {
    var q = String(keyword || '').trim();
    var ql = q.toLowerCase();
    var list = !q
      ? FW_POI_CATALOG.slice(0, 8)
      : FW_POI_CATALOG.filter(function (p) {
          return p.addr.toLowerCase().indexOf(ql) >= 0 || p.name.toLowerCase().indexOf(ql) >= 0 || p.city.toLowerCase().indexOf(ql) >= 0;
        });
    if (q && list.length < 6) {
      var prefix = '广东省佛山市禅城区';
      var suffixes = [
        { n: q + '商业广场', s: prefix + q + '商业广场A座', dx: 0.004, dy: 0.002, x: 36, y: 42 },
        { n: q + '地铁站A口', s: prefix + q + '地铁站A口', dx: -0.002, dy: 0.003, x: 48, y: 36 },
        { n: q + '家居建材城', s: prefix + q + '国际家居建材城1号馆', dx: 0.006, dy: -0.003, x: 64, y: 48 },
        { n: q + '东鹏旗舰展厅', s: prefix + '季华大道' + q + '东鹏品牌体验馆', dx: 0.002, dy: 0.005, x: 54, y: 64 }
      ];
      suffixes.forEach(function (it) {
        if (list.length < 8 && !list.some(function (x) { return x.addr === it.s; })) {
          list.push({ name: it.n, addr: it.s, city: prefix, country: '中国', province: '广东省', cityName: '佛山市', district: '禅城区', lng: +(113.005 + it.dx).toFixed(4), lat: +(23.006 + it.dy).toFixed(4), x: it.x, y: it.y });
        }
      });
    }
    return list;
  }
  function highlightAddr(addr, q) {
    var safe = esc(addr);
    var t = String(q || '').trim();
    if (!t) return safe;
    var escQ = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(escQ, 'ig'), function (m) { return '<mark>' + m + '</mark>'; });
  }
  function mapCanvasSvgHtml() {
    return '<svg class="fw-map-svg" data-fw-map-svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="800" height="360" fill="#EDF1F5"/>' +
      '<path d="M-20 245 Q170 210 290 255 T560 225 T830 250 L830 370 L-20 370 Z" fill="#D4E8F8"/>' +
      '<ellipse cx="320" cy="152" rx="115" ry="52" fill="#D4E8F8"/>' +
      '<ellipse cx="215" cy="116" rx="68" ry="34" fill="#DCEFE0"/>' +
      '<ellipse cx="520" cy="108" rx="74" ry="30" fill="#DCEFE0"/>' +
      '<g stroke="#FFFFFF" stroke-width="11" fill="none" stroke-linecap="round">' +
        '<path d="M0 95 L800 88"/><path d="M0 198 L800 186"/><path d="M165 0 L195 360"/><path d="M365 0 L390 360"/><path d="M585 0 L560 360"/>' +
      '</g>' +
      '<g stroke="#F8D87B" stroke-width="7" fill="none"><path d="M0 282 L800 268"/></g>' +
      '<g stroke="#F8FAFC" stroke-width="4" fill="none">' +
        '<path d="M85 0 L85 360"/><path d="M270 0 L282 360"/><path d="M475 0 L465 360"/><path d="M695 0 L680 360"/>' +
        '<path d="M0 44 L800 40"/><path d="M0 144 L800 138"/><path d="M0 326 L800 318"/>' +
      '</g>' +
      '<g fill="#8A94A6" font-family="sans-serif" font-size="11">' +
        '<text x="410" y="92">科海路</text><text x="415" y="191">科润路</text><text x="480" y="274">季华西路</text><text x="372" y="340" transform="rotate(-3 372 340)">湖田路</text>' +
        '<text x="292" y="156" fill="#5A8AC2" font-weight="600">绿岛湖中心湖</text>' +
      '</g>' +
    '</svg>';
  }
  function openMapPicker(initialAddr, onPick) {
    injectStyle();
    var mask = document.createElement('div');
    mask.className = 'fw-map-mask';
    var qInit = String(initialAddr || '').trim();
    var initList = searchPois(qInit);
    var selected = initList[0] || FW_POI_CATALOG[0];
    var zoom = 1;
    mask.innerHTML =
      '<div class="fw-map-box" role="dialog" aria-modal="true" aria-label="地图选点">' +
        '<div class="fw-map-head"><h3>地图选点</h3><button type="button" class="fw-d-close" data-fw-mclose aria-label="关闭">×</button></div>' +
        '<div class="fw-map-tools">' +
          '<div class="fw-map-search">' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>' +
            '<input type="text" data-fw-mq value="' + esc(qInit) + '" placeholder="输入写字楼、街道、门店名称搜索位置" autocomplete="off">' +
            '<div class="fw-map-suggest" data-fw-msug hidden></div>' +
          '</div>' +
          '<div class="fw-map-city"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18"/></svg><span data-fw-mcity>' + esc(selected.city) + '</span></div>' +
        '</div>' +
        '<div class="fw-map-canvas" data-fw-mcanvas>' +
          mapCanvasSvgHtml() +
          '<div data-fw-mpois></div>' +
          '<div class="fw-map-pin" data-fw-mpin style="left:' + selected.x + '%;top:' + selected.y + '%">' +
            '<div class="fw-map-pin-card" data-fw-mpincard>' + esc(selected.name) + '</div>' +
            '<svg width="28" height="34" viewBox="0 0 24 30" fill="none"><path d="M12 1C6.5 1 2 5.4 2 10.9c0 7.4 10 17.6 10 17.6s10-10.2 10-17.6C22 5.4 17.5 1 12 1z" fill="#E21413" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="11" r="3.8" fill="#fff"/></svg>' +
          '</div>' +
          '<div class="fw-map-zoom">' +
            '<button type="button" data-fw-mz="in" title="放大">+</button>' +
            '<button type="button" data-fw-mz="out" title="缩小">−</button>' +
            '<button type="button" data-fw-mz="reset" title="回到选中点">◎</button>' +
          '</div>' +
        '</div>' +
        '<div class="fw-map-foot">' +
          '<div class="fw-map-picked"><strong data-fw-maddr>' + esc(selected.addr) + '</strong><span data-fw-mcoord>' + selected.lng.toFixed(4) + ', ' + selected.lat.toFixed(4) + '</span></div>' +
          '<div class="fw-map-acts"><button type="button" class="fw-btn" data-fw-mclose>取消</button><button type="button" class="fw-btn pri" data-fw-mok>确定选点</button></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(mask);

    var poisHost = mask.querySelector('[data-fw-mpois]');
    var pinEl = mask.querySelector('[data-fw-mpin]');
    var pinCard = mask.querySelector('[data-fw-mpincard]');
    var addrEl = mask.querySelector('[data-fw-maddr]');
    var coordEl = mask.querySelector('[data-fw-mcoord]');
    var cityEl = mask.querySelector('[data-fw-mcity]');
    var svgEl = mask.querySelector('[data-fw-map-svg]');
    var qInp = mask.querySelector('[data-fw-mq]');
    var sugBox = mask.querySelector('[data-fw-msug]');

    function close() {
      document.removeEventListener('keydown', onEsc);
      mask.remove();
    }
    function onEsc(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    function syncSelected(poi) {
      selected = poi;
      pinEl.style.left = poi.x + '%';
      pinEl.style.top = poi.y + '%';
      pinCard.textContent = poi.name;
      addrEl.textContent = poi.addr;
      coordEl.textContent = Number(poi.lng).toFixed(4) + ', ' + Number(poi.lat).toFixed(4);
      if (cityEl && poi.city) cityEl.textContent = poi.city;
      renderPois(searchPois(qInp.value || ''));
    }
    function renderPois(list) {
      poisHost.innerHTML = list.slice(0, 8).map(function (p, i) {
        return '<button type="button" class="fw-map-poi' + (p.addr === selected.addr ? ' on' : '') + '" data-idx="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%"><i></i><span>' + esc(p.name) + '</span></button>';
      }).join('');
      poisHost.querySelectorAll('.fw-map-poi').forEach(function (btn) {
        btn.onclick = function (e) {
          e.stopPropagation();
          var item = list[+btn.dataset.idx];
          if (item) syncSelected(item);
        };
      });
    }
    function renderSug() {
      var list = searchPois(qInp.value);
      sugBox.innerHTML = list.map(function (p, i) {
        return '<button type="button" class="fw-loc-opt" data-idx="' + i + '"><span class="fw-loc-opt-addr">' + highlightAddr(p.addr, qInp.value) + '</span></button>';
      }).join('');
      sugBox.hidden = false;
      sugBox.querySelectorAll('.fw-loc-opt').forEach(function (btn) {
        btn.onmousedown = function (e) {
          e.preventDefault();
          var p = list[+btn.dataset.idx];
          if (p) { qInp.value = p.name; syncSelected(p); }
          sugBox.hidden = true;
        };
      });
    }
    renderPois(initList);
    qInp.oninput = renderSug;
    qInp.onfocus = function () { if (qInp.value.trim()) renderSug(); };
    qInp.onblur = function () { setTimeout(function () { sugBox.hidden = true; }, 120); };
    mask.querySelector('[data-fw-mcanvas]').onclick = function (e) {
      if (e.target.closest('.fw-map-zoom,.fw-map-poi')) return;
      var rect = e.currentTarget.getBoundingClientRect();
      var x = Math.max(8, Math.min(92, +(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)));
      var y = Math.max(12, Math.min(88, +(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)));
      var lng = +(112.990 + (x / 100) * 0.032).toFixed(4);
      var lat = +(23.020 - (y / 100) * 0.026).toFixed(4);
      var pickedCity = selected.city || '广东省佛山市禅城区';
      var pickedReg = parseSignInRegion(pickedCity, selected);
      syncSelected({ name: '地图自选位置', addr: pickedCity + '（' + lng.toFixed(4) + ', ' + lat.toFixed(4) + '）', city: pickedCity, country: pickedReg.country || '中国', province: pickedReg.province, cityName: pickedReg.city, district: pickedReg.district, lng: lng, lat: lat, x: x, y: y });
    };
    mask.querySelectorAll('[data-fw-mz]').forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        var act = btn.dataset.fwMz;
        zoom = act === 'in' ? Math.min(1.8, +(zoom + 0.2).toFixed(2)) : (act === 'out' ? Math.max(1, +(zoom - 0.2).toFixed(2)) : 1);
        svgEl.style.transform = 'scale(' + zoom + ')';
      };
    });
    mask.querySelectorAll('[data-fw-mclose]').forEach(function (btn) { btn.onclick = close; });
    mask.querySelector('[data-fw-mok]').onclick = function () { if (onPick) onPick(selected.addr, selected); close(); };
    mask.addEventListener('click', function (e) { if (e.target === mask) close(); });
    document.addEventListener('keydown', onEsc);
  }

  /* ── 外勤对象选择器弹窗（沿用各客户资产主档列表结构） ───────── */
  function assetStatusBadge(s) {
    var v = String(s || '—');
    if (v === '—') return '—';
    var cls = (v === '生效' || v === '经营中') ? 'done'
      : (v === '待审批' || v === '待提交' || v === '建设中') ? 'wait'
      : (v === '失效' || v === '已关闭') ? 'off'
      : 'off';
    return '<span class="lk-st ' + cls + '">' + esc(v) + '</span>';
  }
  var MASTER_ORDER = [
    { key: 'retail', label: '零售门店' },
    { key: 'home', label: '家装门店' },
    { key: 'network', label: '流通网点' },
    { key: 'dealer', label: '代理商（卫浴）' },
    { key: 'intent', label: '意向客户' }
  ];
  function inferMasterKey(c) {
    if (c && c.masterKey) return c.masterKey;
    var t = (c && c.type) || '';
    if (t.indexOf('零售门店') >= 0) return 'retail';
    if (t.indexOf('家装门店') >= 0) return 'home';
    if (t.indexOf('流通网点') >= 0) return 'network';
    if (t.indexOf('意向客户') >= 0) return 'intent';
    return 'dealer';
  }
  function makeStoreMasterSchema(label) {
    return {
      label: label,
      search: { label: label, ph: '搜索门店名称、编码或经销商', keys: ['name', 'code', 'dealer', 'region'] },
      filters: ['storeType', 'bathGrade', 'channelName', 'operate', 'state'],
      cols: [
        { k: 'name', t: '门店名称', w: '210px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-celltx" title="' + esc(r.name) + '">' + esc(r.name) + '</span>'; } },
        { k: 'code', t: '门店编码', w: '132px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-mono">' + esc(r.code || '—') + '</span>'; } },
        { k: 'storeType', t: '店态', w: '124px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '店态', opts: [['品牌专卖店', '品牌专卖店'], ['旗舰店', '旗舰店'], ['标准店', '标准店'], ['分销店', '分销店'], ['家装渠道-样板间', '家装渠道-样板间'], ['家装渠道-旗舰', '家装渠道-旗舰'], ['家装渠道-普通', '家装渠道-普通'], ['社区店', '社区店']] } },
        { k: 'bathGrade', t: '卫浴门店分级', w: '112px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '卫浴门店分级', opts: [['S级', 'S级'], ['A级', 'A级'], ['B级', 'B级'], ['C级', 'C级'], ['D级', 'D级']] } },
        { k: 'channelName', t: '客户渠道', w: '100px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '客户渠道', opts: [['零售渠道', '零售渠道'], ['家装渠道', '家装渠道'], ['流通渠道', '流通渠道'], ['工程渠道', '工程渠道']] } },
        { k: 'dealer', t: '所属经销商', w: '176px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-celltx" title="' + esc(r.dealer || '—') + '">' + esc(r.dealer || '—') + '</span>'; } },
        { k: 'operate', t: '经营状态', w: '96px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '经营状态', opts: [['经营中', '经营中'], ['已关闭', '已关闭'], ['建设中', '建设中']] }, cell: function (r) { return assetStatusBadge(r.operate); } },
        { k: 'state', t: '状态', w: '82px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '状态', opts: [['生效', '生效'], ['失效', '失效']] }, cell: function (r) { return assetStatusBadge(r.state); } },
        { k: 'updated', t: '最后修改时间', w: '148px', sortable: true, searchable: false, cell: function (r) { return '<span class="lk-mono">' + esc(r.updated || '—') + '</span>'; } }
      ]
    };
  }
  var MASTER_SCHEMAS = {
    retail: makeStoreMasterSchema('零售门店'),
    home: makeStoreMasterSchema('家装门店'),
    network: {
      label: '流通网点',
      search: { label: '流通网点', ph: '搜索网点名称、编码、代理商或业务员', keys: ['name', 'code', 'dealerName', 'dealerCode', 'repName'] },
      filters: ['networkType', 'bizKind', 'attribute', 'networkState'],
      cols: [
        { k: 'name', t: '网点名称', w: '188px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-celltx" title="' + esc(r.name) + '">' + esc(r.name) + '</span>'; } },
        { k: 'code', t: '网点编码', w: '124px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-mono">' + esc(r.code || '—') + '</span>'; } },
        { k: 'networkType', t: '网点类型', w: '94px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '网点类型', opts: [['五金', '五金'], ['中岛', '中岛'], ['展区', '展区'], ['惠选店', '惠选店'], ['待合作', '待合作']] } },
        { k: 'bizKind', t: '经营类型', w: '94px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '经营类型', opts: [['瓷砖', '瓷砖'], ['灯具', '灯具'], ['卫浴', '卫浴'], ['厨电', '厨电'], ['五金', '五金'], ['其他', '其他']] } },
        { k: 'attribute', t: '区域属性', w: '90px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '区域属性', opts: [['县城', '县城'], ['乡镇', '乡镇']] } },
        { k: 'dealerName', t: '代理商名称', w: '186px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-celltx" title="' + esc(r.dealerName || '—') + '">' + esc(r.dealerName || '—') + '</span>'; } },
        { k: 'dealerCode', t: '代理商编码', w: '122px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-mono">' + esc(r.dealerCode || '—') + '</span>'; } },
        { k: 'repName', t: '经销商业务员', w: '112px', sortable: true, searchable: true },
        { k: 'networkState', t: '网点状态', w: '96px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '网点状态', opts: [['生效', '生效'], ['待审批', '待审批'], ['待提交', '待提交']] }, cell: function (r) { return assetStatusBadge(r.networkState); } }
      ]
    },
    dealer: {
      label: '代理商（卫浴）',
      search: { label: '代理商（卫浴）', ph: '搜索客户编码、代理商名称或业务员', keys: ['code', 'name', 'salesman'] },
      filters: [],
      cols: [
        { k: 'code', t: '客户编码', w: '160px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-mono">' + esc(r.code || '—') + '</span>'; } },
        { k: 'name', t: '代理商名称', w: '320px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-celltx" title="' + esc(r.name) + '">' + esc(r.name) + '</span>'; } },
        { k: 'salesman', t: '业务员', w: '140px', sortable: true, searchable: true, cell: function (r) { return esc(r.salesman || '—'); } }
      ]
    },
    intent: {
      label: '意向客户',
      search: { label: '意向客户', ph: '搜索客户名称、编码、联系人或地区', keys: ['name', 'code', 'contact', 'phone', 'region'] },
      filters: ['channel', 'visitProgress'],
      cols: [
        { k: 'name', t: '意向客户名称', w: '216px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-celltx" title="' + esc(r.name) + '">' + esc(r.name) + '</span>'; } },
        { k: 'code', t: '客户编码', w: '124px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-mono">' + esc(r.code || '—') + '</span>'; } },
        { k: 'channel', t: '所属渠道', w: '110px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '所属渠道', opts: [['经销', '经销'], ['家装', '家装'], ['乡镇或流通', '乡镇或流通']] } },
        { k: 'brand', t: '经营品牌', w: '130px', sortable: true, searchable: true, cell: function (r) { return esc(r.brand === '其他' && r.brandOther ? r.brandOther : (r.brand || '—')); }, text: function (r) { return r.brand === '其他' && r.brandOther ? r.brandOther : (r.brand || ''); } },
        { k: 'contact', t: '联系人', w: '96px', sortable: true, searchable: true },
        { k: 'phone', t: '联系电话', w: '128px', sortable: true, searchable: true, cell: function (r) { return '<span class="lk-mono">' + esc(r.phone || '—') + '</span>'; } },
        { k: 'visitProgress', t: '拜访进度', w: '100px', sortable: true, searchable: true, flt: { type: 'enum', ctl: 'select', label: '拜访进度', opts: [['初次拜访', '初次拜访'], ['二次拜访', '二次拜访'], ['多次拜访', '多次拜访']] } },
        { k: 'region', t: '所属地区', w: '190px', sortable: true, searchable: true }
      ]
    }
  };

  function openCustomerPicker(rule, selectedChannels, currentState, onPick) {
    injectStyle();
    var list = getCandidateCustomers(rule, selectedChannels);
    var optional = !!(rule && rule.targetMode === 'intent');
    var chosen = (currentState && currentState.targetId) || '';

    var buckets = {};
    list.forEach(function (c) {
      var mk = inferMasterKey(c);
      if (!buckets[mk]) buckets[mk] = [];
      buckets[mk].push(c);
    });
    var tabs = MASTER_ORDER.filter(function (m) { return buckets[m.key] && buckets[m.key].length; })
      .map(function (m) { return { key: m.key, label: m.label, rows: buckets[m.key] }; });

    if (!tabs.length) {
      openModalBox({
        title: '选择外勤对象',
        html: '<div style="padding:28px 16px;text-align:center;color:#909399">当前渠道下暂无匹配的外勤对象</div>',
        buttons: [{ label: '知道了', primary: true }]
      });
      return;
    }

    var activeTabKey = tabs[0].key;
    if (chosen) {
      for (var ti = 0; ti < tabs.length; ti++) {
        if (tabs[ti].rows.some(function (r) { return r.id === chosen; })) { activeTabKey = tabs[ti].key; break; }
      }
    }

    var mask = document.createElement('div');
    mask.className = 'fw-cp-mask';
    var singleTitle = tabs.length === 1 ? ('选择外勤对象 · ' + tabs[0].label) : '选择外勤对象';
    mask.innerHTML =
      '<div class="fw-cp-box" role="dialog" aria-modal="true" aria-label="' + esc(singleTitle) + '">' +
        '<header class="fw-cp-head"><h3>' + esc(singleTitle) + '</h3><button class="fw-d-close" type="button" data-cp-close aria-label="关闭">×</button></header>' +
        '<div class="fw-cp-tabs" data-cp-tabs' + (tabs.length <= 1 ? ' hidden' : '') + '></div>' +
        '<div class="fw-cp-lk" data-cp-lk></div>' +
        '<footer class="fw-cp-foot">' +
          '<div class="fw-cp-sum" data-cp-sum>未选择对象</div>' +
          '<div class="fw-cp-acts">' +
            (optional ? '<button type="button" class="fw-btn" data-cp-clear>清空</button>' : '') +
            '<button type="button" class="fw-btn" data-cp-close>取消</button>' +
            '<button type="button" class="fw-btn pri" data-cp-ok>确定</button>' +
          '</div>' +
        '</footer>' +
      '</div>';

    var tabsEl = mask.querySelector('[data-cp-tabs]');
    var lkHost = mask.querySelector('[data-cp-lk]');
    var sumEl = mask.querySelector('[data-cp-sum]');
    var okBtn = mask.querySelector('[data-cp-ok]');
    var dummyColsHost = document.createElement('div');
    var obs = null;

    function close() {
      if (obs) { obs.disconnect(); obs = null; }
      document.removeEventListener('keydown', onKey);
      mask.remove();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
    }
    function confirmPick() {
      if (chosen) { onPick({ unfiled: false, customer: findCustomer(chosen) }); close(); }
      else if (optional) { onPick({ unfiled: false, customer: null }); close(); }
    }
    function updateFoot() {
      var found = chosen ? findCustomer(chosen) : null;
      if (sumEl) {
        sumEl.innerHTML = found
          ? ('已选：<b>' + esc(found.name) + '</b>' + (found.code ? '（' + esc(found.code) + '）' : ''))
          : '未选择对象';
      }
      if (okBtn) okBtn.disabled = !found && !optional;
    }
    function syncSelectionUi() {
      lkHost.querySelectorAll('tbody tr').forEach(function (tr) {
        var rd = tr.querySelector('input[name="fw-cp-radio"]');
        var on = !!(rd && rd.value === chosen);
        if (rd) rd.checked = on;
        tr.classList.toggle('fw-cp-sel', on);
      });
      updateFoot();
    }
    function selectRow(id) {
      chosen = (optional && chosen === id) ? '' : id;
      syncSelectionUi();
    }
    function renderTabs() {
      if (tabs.length <= 1) return;
      tabsEl.innerHTML = tabs.map(function (t) {
        return '<button type="button" class="fw-cp-tab' + (t.key === activeTabKey ? ' on' : '') + '" data-cp-tab="' + esc(t.key) + '">' +
          esc(t.label) + '<span class="fw-cp-tab-cnt">' + t.rows.length + '</span></button>';
      }).join('');
      tabsEl.querySelectorAll('[data-cp-tab]').forEach(function (b) {
        b.onclick = function () {
          var next = b.getAttribute('data-cp-tab');
          if (next === activeTabKey) return;
          activeTabKey = next;
          renderTabs();
          mountTabList();
        };
      });
    }
    function mountTabList() {
      if (obs) { obs.disconnect(); obs = null; }
      var tab = tabs.find(function (t) { return t.key === activeTabKey; }) || tabs[0];
      var schema = MASTER_SCHEMAS[tab.key] || MASTER_SCHEMAS.dealer;
      lkHost.innerHTML = '';

      if (window.ListKit && typeof window.ListKit.mount === 'function') {
        var radioCol = {
          k: '_pick', t: '', w: '44px', align: 'center', sortable: false, searchable: false,
          cell: function (r) {
            return '<input type="radio" class="fw-cp-radio" name="fw-cp-radio" value="' + esc(r.id) + '"' + (r.id === chosen ? ' checked' : '') + ' aria-label="选择">';
          },
          text: function () { return ''; }
        };
        var cols = [radioCol].concat(schema.cols.map(function (c) {
          return Object.assign({
            cell: function (r) { return esc(r[c.k] == null || r[c.k] === '' ? '—' : r[c.k]); },
            text: function (r) { return String(r[c.k] == null ? '' : r[c.k]); }
          }, c);
        }));
        window.ListKit.mount({
          el: lkHost,
          key: 'fw-cp-' + tab.key + '-v1',
          name: schema.label,
          pageSize: 10,
          rows: function () { return tab.rows; },
          select: false,
          rowKey: function (r) { return r.id; },
          exportBtn: false,
          colsBtn: dummyColsHost,
          search: schema.search,
          filters: schema.filters,
          columns: cols,
          onRowClick: function (r) { selectRow(r.id); }
        });
        if (window.MutationObserver) {
          obs = new MutationObserver(function () {
            lkHost.querySelectorAll('tbody tr').forEach(function (tr) {
              var rd = tr.querySelector('input[name="fw-cp-radio"]');
              var on = !!(rd && rd.value === chosen);
              if (rd && rd.checked !== on) rd.checked = on;
              if (tr.classList.contains('fw-cp-sel') !== on) tr.classList.toggle('fw-cp-sel', on);
            });
          });
          obs.observe(lkHost, { childList: true, subtree: true });
        }
        syncSelectionUi();
      } else {
        lkHost.innerHTML = tab.rows.map(function (c) {
          return '<button type="button" class="fw-cust-item' + (chosen === c.id ? ' sel' : '') + '" data-pick="' + esc(c.id) + '">' +
            '<span class="fw-cust-name">' + esc(c.name) + '</span>' +
            '<span class="fw-cust-sub"><span>' + esc(c.code || '—') + '</span><span>' + esc(c.salesman || c.region || '') + '</span></span>' +
          '</button>';
        }).join('');
        lkHost.querySelectorAll('[data-pick]').forEach(function (b) {
          b.onclick = function () {
            chosen = b.getAttribute('data-pick');
            lkHost.querySelectorAll('[data-pick]').forEach(function (x) { x.classList.toggle('sel', x === b); });
            updateFoot();
          };
        });
      }
      updateFoot();
    }

    lkHost.addEventListener('dblclick', function (e) {
      var tr = e.target.closest('tbody tr');
      if (!tr) return;
      var rd = tr.querySelector('input[name="fw-cp-radio"]');
      if (rd && rd.value) {
        chosen = rd.value;
        confirmPick();
      }
    });
    mask.querySelectorAll('[data-cp-close]').forEach(function (b) { b.onclick = close; });
    var clrBtn = mask.querySelector('[data-cp-clear]');
    if (clrBtn) clrBtn.onclick = function () { onPick({ unfiled: false, customer: null }); close(); };
    if (okBtn) okBtn.onclick = confirmPick;
    mask.addEventListener('click', function (e) { if (e.target === mask) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(mask);

    renderTabs();
    mountTabList();
  }

  function nowDateTimeStr() {
    var d = new Date();
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }

  /* ── 表单控制器 ────────────────────────────────────────────── */
  function mountForm(host, opts) {
    injectStyle();
    opts = opts || {};
    var isEdit = !!opts.isEdit;
    var rec = opts.record || null;
    var currentUser = opts.currentUser || { name: '林文凯', dept: '华南大区' };
    var persons = (typeof opts.persons === 'function' ? opts.persons() : opts.persons) || [{ name: currentUser.name, dept: currentUser.dept }];

    var initBiz = rec ? (rec.bizType || inferBizType(rec.workType) || '客户拜访') : (BIZ_TYPES.indexOf(opts.bizType) >= 0 ? opts.bizType : '客户拜访');
    var lockBiz = isEdit || !!opts.lockBizType || (!rec && BIZ_TYPES.indexOf(opts.bizType) >= 0);
    var initWork = rec ? (rec.workType || '') : '';
    var initRule = getRule(initBiz, initWork);
    var initChannels = rec ? normalizeChannels(rec.channels || rec.channel) : [];
    if (initRule && initRule.channelMode === 'fixed') initChannels = initRule.fixedChannel.slice();

    var initPhotos = [];
    if (rec && Array.isArray(rec.photos)) initPhotos = rec.photos.slice();
    else if (rec && rec.photo && rec.photo !== '—') {
      initPhotos = [{ name: rec.photo, size: 1620000, url: makePhotoSvg(rec.subject || rec.workType || '外勤照片', (rec.date || '2026-11-12') + ' · 现场记录') }];
    }

    var initAddr = rec ? (rec.signInAddr || rec.location || '') : '';
    var initReg = parseSignInRegion(initAddr);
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
      employee: rec ? (rec.employee || currentUser.name) : currentUser.name,
      department: rec ? (rec.department || currentUser.dept) : currentUser.dept,
      date: (rec && (rec.reportDate || rec.date)) ? (rec.reportDate || rec.date) : nowDateTimeStr(),
      status: rec ? (STATUS_LIST.indexOf(rec.status) >= 0 ? rec.status : '填报中') : '填报中',
      location: rec ? (rec.location || rec.signInAddr || '') : '',
      signInTime: rec ? (rec.signInTime || '') : '',
      signInAddr: initAddr,
      signInCountry: rec && rec.signInCountry !== undefined ? rec.signInCountry : initReg.country,
      signInProvince: rec && rec.signInProvince !== undefined ? rec.signInProvince : initReg.province,
      signInCity: rec && rec.signInCity !== undefined ? rec.signInCity : initReg.city,
      signInDistrict: rec && rec.signInDistrict !== undefined ? rec.signInDistrict : initReg.district
    };
    var errors = {};
    var errorList = [];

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
    }
    function applyIntentCustomer(c) {
      if (!c) {
        state.brand = state.brandOther = state.contact = state.phone = state.visitProgress = '';
        return;
      }
      state.brand = c.brand || '';
      state.brandOther = c.brand === '其他' ? (c.brandOther || '') : '';
      state.contact = c.contact || '';
      state.phone = c.phone || '';
      state.visitProgress = c.visitProgress || '';
    }

    function render() {
      var rule = getRule(state.bizType, state.workType);
      var wtList = WORK_TYPES[state.bizType] || [];
      var errSummary = errorList.length
        ? '<div class="fw-err-summary" data-fw-errsum><b>请先完善以下必填或合规项（共 ' + errorList.length + ' 项）：</b><ul>' + errorList.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>'
        : '';

      /* 渠道控件（统一走平台 select-picker 多选下拉组件，固定渠道走只读文本框） */
      var showChannel = !rule || rule.channelMode !== 'hidden';
      var chHtml = '';
      if (showChannel) {
        if (rule && rule.channelMode === 'fixed') {
          chHtml = '<div class="fw-field" data-f="channels"><label class="fw-label">业务渠道</label>' +
            '<div class="fw-ro">' + esc(rule.fixedChannel.join('、')) + '</div></div>';
        } else {
          chHtml = '<div class="fw-field' + (errors.channels ? ' has-err' : '') + '" data-f="channels">' +
            '<label class="fw-label"><span class="fw-req">*</span>业务渠道</label>' +
            '<select multiple class="fw-sel" data-fw-channels data-placeholder="请选择业务渠道">' + CHANNELS.map(function (ch) {
              var on = state.channels.indexOf(ch) >= 0;
              return '<option value="' + esc(ch) + '"' + (on ? ' selected' : '') + '>' + esc(ch) + '</option>';
            }).join('') + '</select>' +
            (errors.channels ? '<div class="fw-err-msg">' + esc(errors.channels) + '</div>' : '') +
          '</div>';
        }
      }

      /* 会议形式控件（无渠道的会议放到第一行第 3 列，保证 3 列齐整） */
      var meetingFormHtml = '';
      var meetingFormOnRow1 = false;
      if (rule && rule.hasMeeting) {
        meetingFormHtml =
          '<div class="fw-field' + (errors.meetingForm ? ' has-err' : '') + '" data-f="meetingForm">' +
            '<label class="fw-label"><span class="fw-req">*</span>会议形式</label>' +
            '<select class="fw-sel" data-bind="meetingForm"><option value="">请选择会议形式</option>' +
              MEETING_FORMS.map(function (mf) { return '<option value="' + esc(mf) + '"' + (state.meetingForm === mf ? ' selected' : '') + '>' + esc(mf) + '</option>'; }).join('') +
            '</select>' +
            (errors.meetingForm ? '<div class="fw-err-msg">' + esc(errors.meetingForm) + '</div>' : '') +
          '</div>';
        if (!showChannel) meetingFormOnRow1 = true;
      }

      /* 外勤对象控件（按同排字段自动分配列宽） */
      var targetSpanCls = '';
      if (rule && rule.hasActivityCount) targetSpanCls = ' fw-span2';
      else if (rule && rule.hasIntent) targetSpanCls = '';
      else targetSpanCls = ' fw-full';

      var targetHtml = '';
      if (rule && rule.targetMode !== 'none') {
        var needCh = rule.channelMode === 'multi' && !state.channels.length;
        var disabled = !state.workType || needCh;
        var tReq = rule.targetMode === 'required';
        var tLabel = state.targetName || '';
        targetHtml = '<div class="fw-field' + targetSpanCls + (errors.target ? ' has-err' : '') + '" data-f="target">' +
          '<label class="fw-label">' + (tReq ? '<span class="fw-req">*</span>' : '') + '外勤对象</label>' +
          '<button type="button" class="fw-target-btn" data-fw-pick-target' + (disabled ? ' disabled' : '') + '>' +
            (disabled ? '<span class="fw-t-ph">请先选择工作类型或渠道</span>'
              : tLabel ? '<span>' + esc(tLabel) + '</span>'
              : '<span class="fw-t-ph">' + (rule.targetMode === 'intent' ? '选填，搜索并选择意向客户' : '搜索并选择外勤对象') + '</span>') +
            '<span style="color:#909399;font-size:12px">' + (disabled ? '' : '选择') + '</span>' +
          '</button>' +
          (!disabled && state.targetName ? '<div class="fw-target-meta">' + esc(state.targetType) + ' · ' + esc(state.targetRegion) + '</div>' : '') +
          (errors.target ? '<div class="fw-err-msg">' + esc(errors.target) + '</div>' : '') +
        '</div>';
      } else if (!state.workType) {
        targetHtml = '<div class="fw-field fw-full" data-f="target"><label class="fw-label">外勤对象</label>' +
          '<button type="button" class="fw-target-btn" disabled><span class="fw-t-ph">请先选择工作类型或渠道</span></button></div>';
      }

      /* 专属条件字段（站在业务员视角：对象/联系人/电话 -> 品牌/进度；主题占宽格） */
      var excHtml = '';
      if (rule && rule.hasActivityCount) {
        excHtml += '<div class="fw-field' + (errors.activityCount ? ' has-err' : '') + '" data-f="activityCount">' +
          '<label class="fw-label"><span class="fw-req">*</span>活动人数</label>' +
          '<input class="fw-inp" data-bind="activityCount" type="text" inputmode="numeric" placeholder="请输入大于 0 的整数" value="' + esc(state.activityCount) + '">' +
          (errors.activityCount ? '<div class="fw-err-msg">' + esc(errors.activityCount) + '</div>' : '') +
        '</div>';
      }
      if (rule && rule.hasAccompany) {
        excHtml += '<div class="fw-field fw-full' + (errors.accompanyTarget ? ' has-err' : '') + '" data-f="accompanyTarget">' +
          '<label class="fw-label"><span class="fw-req">*</span>接待/陪同对象</label>' +
          '<input class="fw-inp" data-bind="accompanyTarget" placeholder="请填写接待/陪同对象" value="' + esc(state.accompanyTarget) + '">' +
          (errors.accompanyTarget ? '<div class="fw-err-msg">' + esc(errors.accompanyTarget) + '</div>' : '') +
        '</div>';
      }
      if (rule && rule.hasIntent) {
        excHtml +=
          '<div class="fw-field' + (errors.contact ? ' has-err' : '') + '" data-f="contact">' +
            '<label class="fw-label"><span class="fw-req">*</span>联系人</label>' +
            '<input class="fw-inp" data-bind="contact" placeholder="请填写联系人" value="' + esc(state.contact) + '">' +
            (errors.contact ? '<div class="fw-err-msg">' + esc(errors.contact) + '</div>' : '') +
          '</div>' +
          '<div class="fw-field' + (errors.phone ? ' has-err' : '') + '" data-f="phone">' +
            '<label class="fw-label"><span class="fw-req">*</span>联系电话</label>' +
            '<input class="fw-inp" data-bind="phone" value="' + esc(state.phone) + '">' +
            (errors.phone ? '<div class="fw-err-msg">' + esc(errors.phone) + '</div>' : '') +
          '</div>' +
          '<div data-fw-dup-bar class="fw-dup-bar" hidden></div>' +
          '<div class="fw-field fw-row-start' + (errors.brand ? ' has-err' : '') + '" data-f="brand">' +
            '<label class="fw-label"><span class="fw-req">*</span>品牌</label>' +
            '<select class="fw-sel" data-bind="brand"><option value="">请选择品牌</option>' +
              BRANDS.map(function (b) { return '<option value="' + esc(b) + '"' + (state.brand === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') +
            '</select>' +
            (errors.brand ? '<div class="fw-err-msg">' + esc(errors.brand) + '</div>' : '') +
          '</div>' +
          (state.brand === '其他'
            ? '<div class="fw-field' + (errors.brandOther ? ' has-err' : '') + '" data-f="brandOther">' +
                '<label class="fw-label"><span class="fw-req">*</span>其他品牌说明</label>' +
                '<input class="fw-inp" data-bind="brandOther" placeholder="请说明其他品牌名称" value="' + esc(state.brandOther) + '">' +
                (errors.brandOther ? '<div class="fw-err-msg">' + esc(errors.brandOther) + '</div>' : '') +
              '</div>'
            : '') +
          '<div class="fw-field' + (errors.visitProgress ? ' has-err' : '') + '" data-f="visitProgress">' +
            '<label class="fw-label"><span class="fw-req">*</span>拜访进度</label>' +
            '<select class="fw-sel" data-bind="visitProgress"><option value="">请选择拜访进度</option>' +
              VISIT_PROGRESS.map(function (vp) { return '<option value="' + esc(vp) + '"' + (state.visitProgress === vp ? ' selected' : '') + '>' + esc(vp) + '</option>'; }).join('') +
            '</select>' +
            (errors.visitProgress ? '<div class="fw-err-msg">' + esc(errors.visitProgress) + '</div>' : '') +
          '</div>';
      }
      if (rule && rule.hasMeeting) {
        if (!meetingFormOnRow1) excHtml += meetingFormHtml;
        excHtml +=
          '<div class="fw-field ' + (meetingFormOnRow1 ? 'fw-full' : 'fw-span2') + (errors.subject ? ' has-err' : '') + '" data-f="subject">' +
            '<label class="fw-label"><span class="fw-req">*</span>主题</label>' +
            '<input class="fw-inp" data-bind="subject" placeholder="请输入会议主题" value="' + esc(state.subject) + '">' +
            (errors.subject ? '<div class="fw-err-msg">' + esc(errors.subject) + '</div>' : '') +
          '</div>';
      }

      /* 调研结论放在「现场记录」的「内容」正下方，贴合业务员填报动线 */
      var researchHtml = '';
      if (rule && rule.hasResearch) {
        researchHtml = '<div class="fw-field fw-full' + (errors.researchConclusion ? ' has-err' : '') + '" data-f="researchConclusion">' +
          '<label class="fw-label"><span class="fw-req">*</span>调研结论</label>' +
          '<textarea class="fw-ta" data-bind="researchConclusion" placeholder="请填写调研发现与建议">' + esc(state.researchConclusion) + '</textarea>' +
          (errors.researchConclusion ? '<div class="fw-err-msg">' + esc(errors.researchConclusion) + '</div>' : '') +
        '</div>';
      }

      /* 拍摄要点提示 */
      var tipText = rule ? ('拍摄要点：' + rule.photoTip) : '请选择工作类型以查看对应拍摄要点';

      host.innerHTML =
        '<div class="fw-form">' +
          errSummary +
          '<section class="fw-sec">' +
            '<h3 class="fw-sec-h">基本信息</h3>' +
            '<div class="fw-grid">' +
              '<div class="fw-field' + (errors.workType ? ' has-err' : '') + '" data-f="workType">' +
                '<label class="fw-label"><span class="fw-req">*</span>工作类型</label>' +
                '<select class="fw-sel" data-fw-work><option value="">请选择工作类型</option>' +
                  wtList.map(function (w) { return '<option value="' + esc(w.name) + '"' + (w.name === state.workType ? ' selected' : '') + '>' + esc(w.name) + '</option>'; }).join('') +
                '</select>' +
                (errors.workType ? '<div class="fw-err-msg">' + esc(errors.workType) + '</div>' : '') +
              '</div>' +
              (showChannel ? chHtml : (meetingFormOnRow1 ? meetingFormHtml : '')) +
              targetHtml +
              excHtml +
              '<div class="fw-field fw-row-start"><label class="fw-label">汇报日期</label><div class="fw-ro">' + esc(state.date) + '</div></div>' +
              '<div class="fw-field"><label class="fw-label">负责人</label><div class="fw-ro">' + esc(state.employee) + '</div></div>' +
              '<div class="fw-field"><label class="fw-label">所属部门</label><div class="fw-ro" data-fw-dept>' + esc(state.department) + '</div></div>' +
            '</div>' +
          '</section>' +
          '<section class="fw-sec">' +
            '<h3 class="fw-sec-h">现场记录<span class="fw-sec-sub">' + esc(state.bizType) + '</span></h3>' +
            '<div class="fw-grid">' +
              '<div class="fw-field fw-full' + (errors.photos ? ' has-err' : '') + '" data-f="photos">' +
                '<label class="fw-label"><span class="fw-req">*</span>照片（' + state.photos.length + ' 张，至少 1 张）</label>' +
                '<div class="fw-photo-tip">' +
                  '<div>' + esc(tipText) + '</div>' +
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
                    '<button type="button" class="fw-photo-add" data-fw-upload><span>＋ 上传照片</span><span style="font-size:11px;color:#909399">JPG/PNG</span></button>' +
                  '</div>' +
                  '<div class="fw-photo-bar">' +
                    '<span>支持 JPG / JPEG / PNG，至少 1 张</span>' +
                    '<button type="button" class="fw-photo-quick" data-fw-demo-photo>添加 1 张示例图</button>' +
                  '</div>' +
                  '<input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" multiple hidden data-fw-file>' +
                  '<input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" hidden data-fw-file-rep>' +
                '</div>' +
                (errors.photos ? '<div class="fw-err-msg">' + esc(errors.photos) + '</div>' : '') +
              '</div>' +
              '<div class="fw-field fw-full' + (errors.content ? ' has-err' : '') + '" data-f="content">' +
                '<label class="fw-label"><span class="fw-req">*</span>内容</label>' +
                '<textarea class="fw-ta" data-bind="content" placeholder="' + esc(BIZ_CONTENT_PLACEHOLDER[state.bizType] || '请填写内容') + '">' + esc(state.content) + '</textarea>' +
                (errors.content ? '<div class="fw-err-msg">' + esc(errors.content) + '</div>' : '') +
              '</div>' +
              researchHtml +
            '</div>' +
          '</section>' +
          '<section class="fw-sec">' +
            '<h3 class="fw-sec-h">签到信息</h3>' +
            '<div class="fw-grid">' +
              (isEdit && state.signInTime
                ? '<div class="fw-field"><label class="fw-label">签到时间</label><div class="fw-ro">' + esc(state.signInTime) + '</div></div>'
                : '') +
              '<div class="fw-field"><label class="fw-label">签到国家</label><div class="fw-ro" data-fw-reg="country">' + esc(state.signInCountry || '—') + '</div></div>' +
              '<div class="fw-field"><label class="fw-label">签到省</label><div class="fw-ro" data-fw-reg="province">' + esc(state.signInProvince || '—') + '</div></div>' +
              '<div class="fw-field"><label class="fw-label">签到市</label><div class="fw-ro" data-fw-reg="city">' + esc(state.signInCity || '—') + '</div></div>' +
              '<div class="fw-field"><label class="fw-label">签到区</label><div class="fw-ro" data-fw-reg="district">' + esc(state.signInDistrict || '—') + '</div></div>' +
              '<div class="fw-field fw-full" data-f="location">' +
                '<label class="fw-label">签到定位</label>' +
                '<div class="fw-loc-wrap">' +
                  '<input class="fw-inp fw-loc-input" data-fw-loc placeholder="输入地址搜索，或点击右侧地球图标地图选点" autocomplete="off" value="' + esc(state.location || state.signInAddr || '') + '">' +
                  '<button type="button" class="fw-loc-globe" data-fw-loc-globe title="地图选点" aria-label="地图选点">' +
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18"/></svg>' +
                  '</button>' +
                  '<div class="fw-loc-suggest" data-fw-loc-suggest hidden></div>' +
                '</div>' +
              '</div>' +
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
        if (!/\.(jpe?g|png)$/i.test(f.name) && !/^image\/(jpeg|png)$/i.test(f.type || '')) {
          bad = '仅支持上传 JPG / JPEG / PNG 图片';
          continue;
        }
        ok.push(f);
      }
      return { ok: ok, err: bad };
    }

    function updateDupBar() {
      var bar = host.querySelector('[data-fw-dup-bar]');
      if (!bar) return;
      var rule = getRule(state.bizType, state.workType);
      if (!(rule && rule.hasIntent) || state.targetId) {
        bar.hidden = true;
        bar.innerHTML = '';
        return;
      }
      var dups = findDuplicateIntents(state.contact, state.phone);
      if (!dups.length) {
        bar.hidden = true;
        bar.innerHTML = '';
        return;
      }
      bar.hidden = false;
      bar.innerHTML =
        '<div>发现疑似重复意向客户（<b>' + dups.length + '</b> 条），点击可直接关联并带出已有资料：</div>' +
        '<div class="fw-dup-list">' +
          dups.map(function (c) {
            return '<button type="button" class="fw-dup-btn" data-dup-pick="' + esc(c.id) + '">' +
              '<span>' + esc(c.name) + '（' + esc(c.contact || '—') + ' / ' + esc(c.phone || '—') + '）</span>' +
              '<b>关联</b>' +
            '</button>';
          }).join('') +
        '</div>';
      bar.querySelectorAll('[data-dup-pick]').forEach(function (btn) {
        btn.onclick = function () {
          var hit = findCustomer(btn.getAttribute('data-dup-pick'));
          if (!hit) return;
          state.targetId = hit.id;
          state.targetName = hit.name;
          state.targetType = hit.type;
          state.targetRegion = hit.region;
          state.targetUnfiled = false;
          applyIntentCustomer(hit);
          delete errors.target;
          render();
        };
      });
    }

    function bindEvents() {
      updateDupBar();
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
              '切换至「<b>' + esc(nextBiz) + '</b>」后，以下专属字段将被清除：<br><span style="color:#E21413">' + esc(excl.join('、')) + '</span><br><br>已上传的照片与内容将会保留。',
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
            }
            if (!(nextRule && nextRule.hasIntent)) {
              state.brand = state.brandOther = state.contact = state.phone = state.visitProgress = '';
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

      var chSel = host.querySelector('[data-fw-channels]');
      if (chSel) {
        chSel.onchange = function () {
          var rule = getRule(state.bizType, state.workType);
          var next = Array.prototype.filter.call(chSel.options, function (o) { return o.selected; }).map(function (o) { return o.value; });

          if (state.targetId && rule && rule.targetMode !== 'none') {
            var cands = next.length ? getCandidateCustomers(rule, next) : [];
            if (!cands.some(function (c) { return c.id === state.targetId; })) {
              var msg = next.length
                ? '变更渠道后，当前外勤对象「' + esc(state.targetName) + '」超出所选渠道范围，请重新选择。'
                : '取消全部渠道后，当前外勤对象「' + esc(state.targetName) + '」已失效，请重新选择渠道及外勤对象。';
              openConfirm('外勤对象超出范围', msg, function () {
                state.channels = next;
                state.targetId = state.targetName = state.targetType = state.targetRegion = '';
                state.targetUnfiled = false;
                delete errors.target;
                delete errors.channels;
                render();
              }, function () {
                Array.prototype.forEach.call(chSel.options, function (o) {
                  o.selected = state.channels.indexOf(o.value) >= 0;
                });
                if (chSel.__selectPicker && typeof chSel.__selectPicker.sync === 'function') {
                  chSel.__selectPicker.sync();
                }
              }, '确认移除');
              return;
            }
          }
          state.channels = next;
          delete errors.channels;
          /* 就地更新校验态与外勤对象按钮，不重绘整表单以免关闭多选下拉弹层 */
          var chField = host.querySelector('[data-f="channels"]');
          if (chField) {
            chField.classList.remove('has-err');
            var errMsg = chField.querySelector('.fw-err-msg');
            if (errMsg) errMsg.remove();
          }
          var tBtn = host.querySelector('[data-fw-pick-target]');
          if (tBtn && rule && rule.targetMode !== 'none') {
            var needCh = rule.channelMode === 'multi' && !state.channels.length;
            var disabled = !state.workType || needCh;
            tBtn.disabled = disabled;
            var tLabel = state.targetName || '';
            tBtn.innerHTML =
              (disabled ? '<span class="fw-t-ph">请先选择工作类型或渠道</span>'
                : tLabel ? '<span>' + esc(tLabel) + '</span>'
                : '<span class="fw-t-ph">' + (rule.targetMode === 'intent' ? '选填，搜索并选择意向客户' : '搜索并选择外勤对象') + '</span>') +
              '<span style="color:#909399;font-size:12px">' + (disabled ? '' : '选择') + '</span>';
          }
        };
      }

      var pickBtn = host.querySelector('[data-fw-pick-target]');
      if (pickBtn) {
        pickBtn.onclick = function () {
          var rule = getRule(state.bizType, state.workType);
          openCustomerPicker(rule, state.channels, state, function (picked) {
            if (!picked || !picked.customer) {
              state.targetId = state.targetName = state.targetType = state.targetRegion = '';
              state.targetUnfiled = false;
            } else {
              state.targetId = picked.customer.id;
              state.targetName = picked.customer.name;
              state.targetType = picked.customer.type;
              state.targetRegion = picked.customer.region;
              state.targetUnfiled = false;
              if (rule && rule.hasIntent) applyIntentCustomer(picked.customer);
            }
            delete errors.target;
            render();
          });
        };
      }

      var fileInp = host.querySelector('[data-fw-file]');
      var repInp = host.querySelector('[data-fw-file-rep]');
      var repIdx = -1;
      var upBtn = host.querySelector('[data-fw-upload]');
      if (upBtn && fileInp) upBtn.onclick = function () { fileInp.value = ''; fileInp.click(); };
      if (fileInp) {
        fileInp.onchange = function () {
          var res = validateFiles(fileInp.files || []);
          if (res.err) {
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
        img.onclick = function () { openLightbox(state.photos, +img.dataset.phView); };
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
            el.value = el.value.replace(/\D/g, '');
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
            var len = state[k].trim().length;
            cnt.textContent = len + ' / 200';
          }
          if (k === 'contact' || k === 'phone') updateDupBar();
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

      var locInp = host.querySelector('[data-fw-loc]');
      var locSug = host.querySelector('[data-fw-loc-suggest]');
      var locGlobe = host.querySelector('[data-fw-loc-globe]');
      function syncSignInRegionFromLoc(addr, poi) {
        var reg = parseSignInRegion(addr, poi);
        state.signInCountry = reg.country;
        state.signInProvince = reg.province;
        state.signInCity = reg.city;
        state.signInDistrict = reg.district;
        ['country', 'province', 'city', 'district'].forEach(function (rk) {
          var el = host.querySelector('[data-fw-reg="' + rk + '"]');
          if (el) el.textContent = reg[rk] || '—';
        });
      }
      function renderLocSug() {
        if (!locInp || !locSug) return;
        var list = searchPois(locInp.value);
        locSug.innerHTML = list.map(function (p, i) {
          return '<button type="button" class="fw-loc-opt" data-idx="' + i + '"><span class="fw-loc-opt-addr">' + highlightAddr(p.addr, locInp.value) + '</span></button>';
        }).join('');
        locSug.hidden = false;
        locSug.querySelectorAll('.fw-loc-opt').forEach(function (btn) {
          btn.onmousedown = function (e) {
            e.preventDefault();
            var p = list[+btn.dataset.idx];
            if (p) {
              locInp.value = p.addr;
              state.location = p.addr;
              state.signInAddr = p.addr;
              syncSignInRegionFromLoc(p.addr, p);
            }
            locSug.hidden = true;
          };
        });
      }
      if (locInp) {
        locInp.oninput = function () {
          state.location = locInp.value;
          state.signInAddr = locInp.value;
          syncSignInRegionFromLoc(locInp.value);
          renderLocSug();
        };
        locInp.onfocus = function () { renderLocSug(); };
        locInp.onblur = function () { setTimeout(function () { if (locSug) locSug.hidden = true; }, 120); };
      }
      if (locGlobe) {
        locGlobe.onclick = function () {
          openMapPicker(state.location || state.signInAddr, function (addr, poi) {
            state.location = addr;
            state.signInAddr = addr;
            if (locInp) locInp.value = addr;
            syncSignInRegionFromLoc(addr, poi);
          });
        };
      }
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
      if (rule && rule.hasActivityCount) {
        var acRaw = String(state.activityCount || '').trim();
        if (!acRaw || !/^\d+$/.test(acRaw) || Number(acRaw) <= 0) addErr('activityCount', '请填写活动人数（大于 0 的整数）');
      }
      if (rule && rule.hasAccompany) {
        if (!state.accompanyTarget.trim()) addErr('accompanyTarget', '请填写接待/陪同对象');
      }
      if (rule && rule.hasResearch) {
        if (!state.researchConclusion.trim()) addErr('researchConclusion', '请填写调研结论');
      }
      if (rule && rule.hasIntent) {
        if (!state.brand) addErr('brand', '请选择竞品品牌');
        if (state.brand === '其他' && !state.brandOther.trim()) addErr('brandOther', '请填写其他品牌说明');
        if (!state.contact.trim()) addErr('contact', '请填写联系人');
        if (!state.phone.trim()) addErr('phone', '请填写联系电话');
        if (!state.visitProgress) addErr('visitProgress', '请选择拜访进度');
      }
      if (rule && rule.hasMeeting) {
        if (!state.meetingForm) addErr('meetingForm', '请选择会议形式');
        if (!state.subject.trim()) addErr('subject', '请填写会议主题');
      }
      if (state.photos.length < 1) addErr('photos', '至少上传 1 张照片');
      if (!state.content.trim()) addErr('content', '请填写内容');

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

    function buildOutput(opts) {
      opts = typeof opts === 'object' && opts ? opts : { updateCustomer: !!opts };
      var rule = getRule(state.bizType, state.workType);
      var chOut = rule && rule.channelMode === 'hidden' ? [] : (rule && rule.channelMode === 'fixed' ? rule.fixedChannel.slice() : state.channels.slice());
      return {
        bizType: state.bizType,
        workType: state.workType,
        channels: chOut,
        channel: chOut.length ? chOut.join('、') : '—',
        targetId: rule && rule.targetMode !== 'none' ? state.targetId : '',
        targetName: rule && rule.targetMode !== 'none' ? state.targetName : '',
        targetType: rule && rule.targetMode !== 'none' ? state.targetType : '',
        targetRegion: rule && rule.targetMode !== 'none' ? state.targetRegion : '',
        targetUnfiled: false,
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
        employee: state.employee,
        owner: state.employee,
        department: state.department,
        date: state.date,
        reportDate: state.date,
        location: (state.location || state.signInAddr || '').trim() || '—',
        signInAddr: (state.location || state.signInAddr || '').trim() || '—',
        signInCountry: state.signInCountry || '',
        signInProvince: state.signInProvince || '',
        signInCity: state.signInCity || '',
        signInDistrict: state.signInDistrict || '',
        updateCustomer: !!opts.updateCustomer,
        autoCreatedCustomer: !!opts.autoCreatedCustomer,
        linkedCustomerName: opts.linkedCustomerName || ''
      };
    }

    function submit(done) {
      if (!validate()) return;
      var rule = getRule(state.bizType, state.workType);
      if (rule && rule.hasIntent) {
        var chOut = rule.channelMode === 'hidden' ? [] : (rule.channelMode === 'fixed' ? rule.fixedChannel.slice() : state.channels.slice());

        /* 场景二：已选择外勤对象 → 直接同步更新已有意向客户档案（保留原客户名称） */
        if (state.targetId) {
          var existing = findCustomer(state.targetId);
          if (existing) updateIntentCustomerFromState(existing, state, chOut);
          done(buildOutput({
            updateCustomer: !!existing,
            autoCreatedCustomer: false,
            linkedCustomerName: existing ? existing.name : state.targetName
          }));
          return;
        }

        /* 场景一：未选择外勤对象 → 提交前主动查重 */
        var dups = findDuplicateIntents(state.contact, state.phone);
        if (dups.length) {
          var pickedId = dups[0].id;
          var listHtml = dups.map(function (c) {
            var brandTxt = c.brand === '其他' && c.brandOther ? (c.brand + '（' + c.brandOther + '）') : (c.brand || '—');
            var chTxt = Array.isArray(c.channels) && c.channels.length ? c.channels.join('、') : (c.channel || '—');
            return '<label class="fw-dup-card' + (c.id === pickedId ? ' sel' : '') + '" data-dup-card="' + esc(c.id) + '">' +
              '<input type="radio" name="fw-dup-pick" value="' + esc(c.id) + '"' + (c.id === pickedId ? ' checked' : '') + '>' +
              '<span class="fw-dup-card-bd">' +
                '<span class="fw-dup-card-tt">' + esc(c.name) + ' <span style="font-weight:400;color:#909399;font-size:12px">' + esc(c.code || '') + '</span></span>' +
                '<span class="fw-dup-card-meta">' +
                  '<span>联系人：' + esc(c.contact || '—') + '</span>' +
                  '<span>联系电话：' + esc(c.phone || '—') + '</span>' +
                  '<span>竞品品牌：' + esc(brandTxt) + '</span>' +
                  '<span>拜访进度：' + esc(c.visitProgress || '—') + '</span>' +
                  '<span>适用渠道：' + esc(chTxt) + '</span>' +
                '</span>' +
              '</span>' +
            '</label>';
          }).join('');
          openModalBox({
            title: '发现疑似重复意向客户',
            wide: true,
            html: '<div>检测到以下已有「意向客户（卫浴）」与本次填写的联系人或联系电话一致，请选择处理方式：</div>' +
              '<div class="fw-dup-modal-list">' + listHtml + '</div>',
            buttons: [
              { label: '忽略重复，继续新建并关联', onClick: function () {
                var newCust = createIntentCustomerFromState(state, chOut);
                state.targetId = newCust.id;
                state.targetName = newCust.name;
                state.targetType = newCust.type;
                state.targetRegion = newCust.region;
                state.targetUnfiled = false;
                done(buildOutput({
                  updateCustomer: false,
                  autoCreatedCustomer: true,
                  linkedCustomerName: newCust.name
                }));
              }},
              { label: '关联已有客户并更新', primary: true, onClick: function () {
                var hit = findCustomer(pickedId) || dups[0];
                state.targetId = hit.id;
                state.targetName = hit.name;
                state.targetType = hit.type;
                state.targetRegion = hit.region;
                state.targetUnfiled = false;
                updateIntentCustomerFromState(hit, state, chOut);
                done(buildOutput({
                  updateCustomer: true,
                  autoCreatedCustomer: false,
                  linkedCustomerName: hit.name
                }));
              }}
            ],
            onMount: function (mask) {
              mask.querySelectorAll('[data-dup-card]').forEach(function (card) {
                card.onclick = function () {
                  pickedId = card.getAttribute('data-dup-card');
                  mask.querySelectorAll('[data-dup-card]').forEach(function (el) {
                    var on = el.getAttribute('data-dup-card') === pickedId;
                    el.classList.toggle('sel', on);
                    var rd = el.querySelector('input[type=radio]');
                    if (rd) rd.checked = on;
                  });
                };
              });
            }
          });
          return;
        }

        /* 未命中重复 → 自动创建意向客户并回写关联 */
        var created = createIntentCustomerFromState(state, chOut);
        state.targetId = created.id;
        state.targetName = created.name;
        state.targetType = created.type;
        state.targetRegion = created.region;
        state.targetUnfiled = false;
        done(buildOutput({
          updateCustomer: false,
          autoCreatedCustomer: true,
          linkedCustomerName: created.name
        }));
        return;
      }
      done(buildOutput({ updateCustomer: false, autoCreatedCustomer: false }));
    }

    render();
    return {
      submit: submit,
      getState: function () { return state; }
    };
  }

  /* 兼容保留：旧版「提交后手工建档」弹窗已移除，改为提交时自动建档并关联 */
  function showUnfiledFollowup(rec, onClose) {
    if (typeof onClose === 'function') onClose();
  }

  /* ── 详情页完整分组 HTML ───────────────────────────────────── */
  function renderDetailHtml(r, secChevSvg) {
    injectStyle();
    var bt = r.bizType || inferBizType(r.workType) || '客户拜访';
    var rule = getRule(bt, r.workType);
    var chText = formatChannels(r.channels || r.channel);
    var tText = formatTargetSummary(r);
    var photos = Array.isArray(r.photos) ? r.photos : (r.photo && r.photo !== '—' ? [{ name: r.photo, url: makePhotoSvg(r.subject || r.workType || '外勤照片', (r.date || '') + ' · 现场记录') }] : []);
    var photosHtml = photos.length
      ? '<div class="fw-detail-photos">' + photos.map(function (ph, i) {
          return '<button type="button" class="fw-detail-photo" data-fw-dphoto="' + i + '"><img src="' + esc(ph.url) + '" alt="' + esc(ph.name || '现场照片') + '"></button>';
        }).join('') + '</div>'
      : '—';
    var sec = function (title, items) {
      return '<section class="section"><h2 class="section-h"><span class="sec-h-trig" role="button" tabindex="0" aria-expanded="true">' + (secChevSvg || '') + '<span>' + esc(title) + '</span></span></h2>' +
        '<div class="kv-grid">' + items.map(function (f) {
          var opts = f[2] || {};
          var cls = (opts.wide ? ' wide' : '') + (opts.span2 ? ' fw-kv-span2' : '') + (opts.rowStart ? ' fw-kv-row-start' : '');
          var val = (opts.html !== undefined) ? opts.html : esc(f[1] === undefined || f[1] === null || f[1] === '' ? '—' : f[1]);
          return '<div class="kv' + cls + '"><span class="kv-label">' + esc(f[0]) + '</span><span class="kv-value">' + val + '</span></div>';
        }).join('') + '</div></section>';
    };

    var showChannel = !rule || rule.channelMode !== 'hidden';
    var hasMeeting = !!(r.meetingForm || (rule && rule.hasMeeting));
    var hasIntent = !!(r.brand || (rule && rule.hasIntent));
    var hasActivityCount = r.activityCount !== undefined && r.activityCount !== null && r.activityCount !== '';
    var hasTarget = !rule || rule.targetMode !== 'none';
    var meetingFormOnRow1 = hasMeeting && !showChannel;

    var basicItems = [
      ['业务类型', bt],
      ['工作类型', r.workType || '—']
    ];
    if (showChannel) basicItems.push(['业务渠道', chText]);
    else if (meetingFormOnRow1) basicItems.push(['会议形式', r.meetingForm || '—']);

    if (hasActivityCount) {
      if (hasTarget) basicItems.push(['外勤对象', tText, { span2: true }]);
      basicItems.push(['活动人数', r.activityCount + ' 人']);
    } else if (hasIntent) {
      basicItems.push(['外勤对象', tText]);
      basicItems.push(['联系人', r.contact || '—']);
      basicItems.push(['联系电话', r.phone || '—']);
      basicItems.push(['品牌', r.brand || '—', { rowStart: true }]);
      if (r.brand === '其他' && r.brandOther) basicItems.push(['其他品牌说明', r.brandOther]);
      basicItems.push(['拜访进度', r.visitProgress || '—']);
    } else if (hasTarget) {
      basicItems.push(['外勤对象', tText, { wide: true }]);
    }
    if (r.accompanyTarget) basicItems.push(['接待/陪同对象', r.accompanyTarget, { wide: true }]);
    if (hasMeeting) {
      if (!meetingFormOnRow1) {
        basicItems.push(['会议形式', r.meetingForm || '—']);
        basicItems.push(['主题', r.subject || '—', { span2: true }]);
      } else {
        basicItems.push(['主题', r.subject || '—', { wide: true }]);
      }
    }
    basicItems.push(['汇报日期', r.reportDate || r.date || '—', { rowStart: true }]);
    basicItems.push(['负责人', r.employee || '—']);
    basicItems.push(['所属部门', r.department || '—']);

    var recordItems = [
      ['照片（' + photos.length + ' 张）', '', { html: photosHtml, wide: true }],
      ['内容', r.content || '—', { wide: true }]
    ];
    if (r.researchConclusion || (rule && rule.hasResearch)) {
      recordItems.push(['调研结论', r.researchConclusion || '—', { wide: true }]);
    }

    var signInAddr = r.signInAddr || r.location || '';
    var signInReg = parseSignInRegion(signInAddr);
    var sCountry = r.signInCountry !== undefined ? r.signInCountry : signInReg.country;
    var sProvince = r.signInProvince !== undefined ? r.signInProvince : signInReg.province;
    var sCity = r.signInCity !== undefined ? r.signInCity : signInReg.city;
    var sDistrict = r.signInDistrict !== undefined ? r.signInDistrict : signInReg.district;
    var hasMapAddr = signInAddr && signInAddr !== '—' && signInAddr !== '待定位' && signInAddr.indexOf('线上') < 0;
    var signInAddrHtml = hasMapAddr
      ? '<button class="att-ref-link" type="button" data-open-map="' + esc(signInAddr) + '"><svg viewBox="0 0 24 24"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg><span>' + esc(signInAddr) + '</span></button>'
      : esc(signInAddr || '—');
    var signInItems = [
      ['签到时间', r.signInTime || '—'],
      ['签到国家', sCountry || '—'],
      ['签到省', sProvince || '—'],
      ['签到市', sCity || '—'],
      ['签到区', sDistrict || '—'],
      ['签到定位', signInAddr || '—', { html: signInAddrHtml, wide: true }]
    ];

    var stVal = STATUS_LIST.indexOf(r.status) >= 0 ? r.status : '已完成';
    var sysItems = [
      ['外勤工作编号', r.code || r.id || '—'],
      ['外勤状态', stVal, { html: statusBadge(stVal) }],
      ['最后修改人', r.updatedBy || r.employee || '—'],
      ['最后修改时间', r.updated || r.reportDate || r.date || '—']
    ];

    return (
      sec('基本信息', basicItems) +
      sec('现场记录', recordItems) +
      sec('签到信息', signInItems) +
      sec('系统信息', sysItems)
    );
  }

  function bindDetailEvents(container, r) {
    var photos = Array.isArray(r.photos) ? r.photos : (r.photo && r.photo !== '—' ? [{ name: r.photo, url: makePhotoSvg(r.subject || r.workType || '外勤照片', (r.date || '') + ' · 现场记录') }] : []);
    container.querySelectorAll('[data-fw-dphoto]').forEach(function (btn) {
      btn.onclick = function () { openLightbox(photos, +btn.dataset.fwDphoto); };
    });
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
    openLightbox: openLightbox,
    ensureStyle: injectStyle,
    openMapPicker: openMapPicker,
    parseSignInRegion: parseSignInRegion,
    searchPois: searchPois,
    highlightAddr: highlightAddr
  };
})();
