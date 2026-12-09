/* 产品上样规则主从数据原型；规则主表与产品分组明细分开存储。 */
(function (global) {
  'use strict';
  var KEY = 'dp-sfa-product-sampling-rules-v2';
  var seed = [
    {id:'sr-001',name:'卫浴旗舰店智能套系上样规则',requirement:'按门店展示空间分组上样；智能坐便器与浴室柜套系保持完整陈列并上传现场全景照片。',status:'生效',createdAt:'2026-10-18 10:24',updatedAt:'2026-11-12 16:40',groups:[
      {id:'g-001',name:'智能坐便器核心组',productIds:['p-003','p-005','p-006'],requiredCount:2},
      {id:'g-002',name:'淋浴花洒配套组',productIds:['p-007','p-005'],requiredCount:1}
    ]},
    {id:'sr-002',name:'卫浴门店基础上样规则',requirement:'卫浴产品按功能系列组合上样，确保智能马桶与淋浴产品均有展示。',status:'生效',createdAt:'2026-09-22 14:05',updatedAt:'2026-11-10 09:18',groups:[
      {id:'g-003',name:'智能卫浴组',productIds:['p-003','p-005'],requiredCount:2},
      {id:'g-004',name:'淋浴配套组',productIds:['p-007','p-005'],requiredCount:1}
    ]},
    {id:'sr-003',name:'华东旗舰店旧版形象上样规则',requirement:'历史形象标准版本，已停用不再用于新任务发布。',status:'停用',createdAt:'2026-08-09 11:36',updatedAt:'2026-10-28 17:12',groups:[
      {id:'g-005',name:'旗舰形象组',productIds:['p-001','p-003','p-006'],requiredCount:3}
    ]},
    {id:'sr-004',name:'2026 Q4 新品上样基础规则',requirement:'新品上市期间优先展示指定主推款，组内达到最低上样数量即可完成打卡。',status:'生效',createdAt:'2026-10-20 08:52',updatedAt:'2026-11-09 12:06',groups:[
      {id:'g-006',name:'新品优选组',productIds:['p-003','p-005','p-006'],requiredCount:1}
    ]},
    {id:'sr-005',name:'整装卫浴标准展区上样规则',requirement:'整装体验区需完成主推智能马桶、台上盆及墙地砖套系三类同步陈列。',status:'生效',createdAt:'2026-10-15 11:10',updatedAt:'2026-11-08 15:22',groups:[
      {id:'g-007',name:'主推整装组',productIds:['p-003','p-005','p-006'],requiredCount:2}
    ]},
    {id:'sr-006',name:'乡镇流通网点精简上样规则',requirement:'面向乡镇渠道网点，聚焦高性价比走量款，至少陈列 1 款核心主推品。',status:'生效',createdAt:'2026-10-12 09:30',updatedAt:'2026-11-07 18:05',groups:[
      {id:'g-008',name:'流通走量组',productIds:['p-005','p-006'],requiredCount:1}
    ]},
    {id:'sr-007',name:'县级专卖店浴室柜专区内上样规则',requirement:'浴室柜专区需配备标准台盆及龙头组合，灯带完好且价签清晰可见。',status:'生效',createdAt:'2026-10-08 14:45',updatedAt:'2026-11-06 10:30',groups:[
      {id:'g-009',name:'浴室柜组合组',productIds:['p-005','p-007'],requiredCount:1},
      {id:'g-010',name:'配套洁具组',productIds:['p-003','p-006'],requiredCount:1}
    ]},
    {id:'sr-008',name:'双十一大促主推爆品上样规则',requirement:'大促期间门店入口黄金陈列位须摆放指定爆款智能坐便器及配套物料。',status:'生效',createdAt:'2026-10-05 16:00',updatedAt:'2026-11-05 19:14',groups:[
      {id:'g-011',name:'大促爆品组',productIds:['p-003','p-005','p-007'],requiredCount:2}
    ]},
    {id:'sr-009',name:'家装渠道样板间卫浴上样规则',requirement:'家装合作样板间需按设计师方案完成指定色系洁具与花洒实景安装。',status:'生效',createdAt:'2026-09-29 10:12',updatedAt:'2026-11-04 14:20',groups:[
      {id:'g-012',name:'样板间洁具组',productIds:['p-003','p-005'],requiredCount:2}
    ]},
    {id:'sr-010',name:'华南大区核心门店焕新上样规则',requirement:'华南区老店焕新专项，重点替换旧款坐便器并按新展架规范重新排布。',status:'生效',createdAt:'2026-09-24 15:18',updatedAt:'2026-11-03 11:42',groups:[
      {id:'g-013',name:'焕新主推组',productIds:['p-003','p-005','p-006'],requiredCount:2},
      {id:'g-014',name:'花洒升级组',productIds:['p-007'],requiredCount:1}
    ]},
    {id:'sr-011',name:'新开业形象店首发全套上样规则',requirement:'新开业形象店开业验收前需完成全部核心系列上样并提交 45° 展位照。',status:'生效',createdAt:'2026-09-18 09:40',updatedAt:'2026-11-02 16:15',groups:[
      {id:'g-015',name:'首发智能组',productIds:['p-003','p-005'],requiredCount:2},
      {id:'g-016',name:'首发套系组',productIds:['p-006','p-007'],requiredCount:2}
    ]},
    {id:'sr-012',name:'工程渠道展厅标配样品规则',requirement:'工程合作展厅标配基础款卫浴及墙地砖套系，便于项目甲方现场选型。',status:'生效',createdAt:'2026-09-12 13:25',updatedAt:'2026-11-01 09:50',groups:[
      {id:'g-017',name:'工程标配组',productIds:['p-003','p-006'],requiredCount:2}
    ]},
    {id:'sr-013',name:'春季旧款清仓过渡上样规则',requirement:'过渡期临时规则，已随季末清仓结束停用。',status:'停用',createdAt:'2026-04-10 10:00',updatedAt:'2026-07-01 12:00',groups:[
      {id:'g-018',name:'过渡清仓组',productIds:['p-005'],requiredCount:1}
    ]},
    {id:'sr-014',name:'社区轻量化体验店上样规则',requirement:'面向 60㎡ 以下社区店，精选高频刚需单品组合展示，保持展台整洁。',status:'生效',createdAt:'2026-09-05 11:08',updatedAt:'2026-10-30 17:35',groups:[
      {id:'g-019',name:'社区精选组',productIds:['p-003','p-005'],requiredCount:1}
    ]}
  ];
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function read() {
    try { var value = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(value)) return value; } catch (e) {}
    return clone(seed);
  }
  var rows = read();
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {} }
  global.ProductSamplingRuleData = {
    STORAGE_KEY: KEY,
    all: function () { return clone(rows); },
    get: function (id) { var row = rows.find(function (r) { return r.id === String(id); }); return row ? clone(row) : null; },
    save: function (input) {
      var row = clone(input);
      if (row.id) {
        var i = rows.findIndex(function (r) { return r.id === row.id; });
        if (i < 0) return null;
        rows[i] = Object.assign({}, rows[i], row);
      } else {
        row.id = 'sr-' + String(Date.now()).slice(-8);
        row.createdAt = row.createdAt || new Date().toLocaleString('zh-CN', {hour12:false}).replaceAll('/', '-');
        rows.unshift(row);
      }
      row.updatedAt = new Date().toLocaleString('zh-CN', {hour12:false}).replaceAll('/', '-');
      persist(); return this.get(row.id);
    }
  };
})(window);
