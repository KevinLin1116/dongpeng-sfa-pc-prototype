(function(){
  'use strict';

  const tenantObj=window.Tenant&&typeof window.Tenant.current==='function'?window.Tenant.current():{id:'bath',name:'卫浴事业部'};
  const tenantId=tenantObj.id==='tile'?'tile':'bath';

  /* 各租户客户资产对象归属（卫浴 / 瓷砖） */
  const TENANT_TYPES={
    bath:['retail','home','network','intent'],
    tile:['tile_store','business_district','market_level_config']
  };

  /* 卫浴经销商 / 分销商 / 代理商静态主档（按租户分别提供） */
  const BATH_DEALERS=[
    {code:'1000018206',name:'杭州东鹏建材有限公司',region:'华东大区',contact:'沈嘉诚',state:'生效'},
    {code:'1000018207',name:'佛山鹏盛建材有限公司',region:'华南大区',contact:'何雨薇',state:'生效'},
    {code:'1000018208',name:'成都华景商贸有限公司',region:'西南大区',contact:'周浩然',state:'生效'},
    {code:'1000018209',name:'武汉悦居装饰有限公司',region:'华中大区',contact:'许欣',state:'生效'},
    {code:'1000018210',name:'合肥宏达建材有限公司',region:'华东大区',contact:'李昊',state:'生效'},
    {code:'1000018211',name:'郑州新桥商贸有限公司',region:'华中大区',contact:'赵阳',state:'生效'},
    {code:'1000018212',name:'临沂金盛建材有限公司',region:'华东大区',contact:'王强',state:'生效'},
    {code:'1000018213',name:'赣州兴隆建材有限公司',region:'华南大区',contact:'陈航',state:'生效'},
    {code:'1000018214',name:'宁波和美装饰有限公司',region:'华东大区',contact:'周晴',state:'生效'},
    {code:'1000018215',name:'广州筑家装饰有限公司',region:'华南大区',contact:'张帆',state:'生效'}
  ];
  const TILE_DEALERS=[
    {code:'2000021001',name:'佛山冠鹏陶瓷商贸有限公司',region:'华南大区',contact:'陈志强',state:'生效'},
    {code:'2000021002',name:'南京宏盛居建材有限公司',region:'华东大区',contact:'周文博',state:'生效'},
    {code:'2000021003',name:'成都锦城空间装饰有限公司',region:'西南大区',contact:'刘思敏',state:'生效'},
    {code:'2000021004',name:'长沙瑞祥家居建材有限公司',region:'华中大区',contact:'杨俊杰',state:'生效'},
    {code:'2000021005',name:'青岛海岳陶瓷有限公司',region:'华东大区',contact:'高远',state:'生效'}
  ];
  const DEALERS=tenantId==='tile'?TILE_DEALERS:BATH_DEALERS;

  const CHANNEL_CODE_MAP={
    '零售渠道':'CH-LS01',
    '家装渠道':'CH-JZ02',
    '工程渠道':'CH-GC03',
    '分销渠道':'CH-FX04',
    '流通渠道':'CH-LT05'
  };

  /* 卫浴：零售门店 / 家装门店 共用同一套 33 字段定义 */
  const BATH_STORE_GROUPS=[
    ['基本信息',['门店名称','门店编码','客户渠道','店面性质','店态','经营状态','状态','店面渠道','卫浴门店分级','所属经销商','门店建档时间','门店东鹏展示面积（㎡）']],
    ['经营地址',['国家','省','市','区','乡镇','定位','详细地址']],
    ['客户信息',['代理商','代理商编码','公司营业执照全称','法人代表','法人联系电话','大区','大区总','店长姓名','店长联系方式','设计面积（㎡）']],
    ['系统信息',['创建人','创建时间','最后修改人','最后修改时间']]
  ];

  const SELECT_OPTIONS={
    '客户渠道':['零售渠道','家装渠道','流通渠道','工程渠道'],
    '店面性质':['直营店','分销店'],
    '店态':['品牌专卖店','旗舰店','标准店','分销店','家装渠道-样板间','家装渠道-旗舰','家装渠道-普通','社区店'],
    '经营状态':['经营中','已关闭','建设中'],
    '状态':['生效','失效'],
    '店面渠道':['卫浴零售渠道','卫浴家装渠道','卫浴流通渠道'],
    '卫浴门店分级':['S级','A级','B级','C级','D级'],
    '瓷砖门店分级':['S级','A级','B级','C级','D级'],
    '是否东鹏网点':['是','否'],
    '网点类型':['五金','中岛','展区','惠选店','待合作'],
    '经营类型':['瓷砖','灯具','卫浴','厨电','五金','其他'],
    '区域属性':['县城','乡镇'],
    '竞品品牌（卫浴）':['箭牌','九牧','恒洁','惠达','法恩莎','安华','其他'],
    '拜访进度':['初次拜访','二次拜访','多次拜访'],
    /* 瓷砖商圈档案（正式环境元数据校准口径） */
    '市场等级':['超一级','一级','二级','三级','四级','五级','六级','未列市场'],
    '是否主城区':['主城区','非主城区'],
    '商圈业态':['全国连锁','区域连锁','地方头部','地方普通'],
    'SABC 客户等级':['S','A','B','C'],
    '商圈平均租金':['100元/㎡以下','100元/㎡～300元/㎡','300元/㎡以上'],
    '马可波罗':['进驻','未进驻','已撤销'],
    '诺贝尔':['进驻','未进驻','已撤销'],
    '蒙娜丽莎':['进驻','未进驻','已撤销'],
    '商圈关闭原因':['租期届满/租赁纠纷','运营与管理不善','商圈搬迁'],
    '记录状态':['生效','审核中','正常','变更中','作废']
  };
  const OWNER_ORG_MAP={
    '林文凯':{opCenter:'总部运营中心',retailGroup:'广东省区',lineGroup:'粤海线组'},
    '陈志强':{opCenter:'总部运营中心',retailGroup:'广东省区',lineGroup:'粤海线组'},
    '徐磊':{opCenter:'华东大区',retailGroup:'江苏省区',lineGroup:'苏南线组'},
    '韩雪':{opCenter:'西南大区',retailGroup:'四川省区',lineGroup:'川南线组'},
    '王晓宁':{opCenter:'华东大区',retailGroup:'浙江省区',lineGroup:'浙北线组'},
    '陈志远':{opCenter:'华南大区',retailGroup:'广东省区',lineGroup:'珠三角线组'},
    '刘振东':{opCenter:'西南大区',retailGroup:'四川省区',lineGroup:'蓉城线组'},
    '李明浩':{opCenter:'华中大区',retailGroup:'湖北省区',lineGroup:'江城线组'},
    '张帆':{opCenter:'华南大区',retailGroup:'广西省区',lineGroup:'桂南线组'}
  };
  const COMPETITOR_BRANDS=['蒙娜丽莎','马可波罗','诺贝尔','冠珠','欧神诺','简一','箭牌','九牧','恒洁','其它'];
  const COMPETITOR_BRAND_CODES={'蒙娜丽莎':'MNL','马可波罗':'MKL','诺贝尔':'NBE','冠珠':'GZH','欧神诺':'OSN','简一':'JNY','箭牌':'ARP','九牧':'JOM','恒洁':'HEG','其它':'OTH'};
  const MULTI_OPTIONS={
    '主营卫浴品牌':['九牧','箭牌','小牧','潜水艇','其他'],
    '适用渠道':['经销','家装','乡镇或流通']
  };

  function selectOptsFor(label){
    if(tenantId==='tile'){
      if(label==='店面渠道')return ['瓷砖零售渠道','瓷砖家装渠道','瓷砖工程渠道','瓷砖整装渠道'];
      if(label==='客户渠道')return ['零售渠道','家装渠道','工程渠道','分销渠道'];
      if(label==='经营状态'&&kind==='business_district')return ['经营中','已关闭','建设中'];
      if(kind==='business_district'&&(label==='市场等级'||label==='是否主城区'))return [];
    }
    return SELECT_OPTIONS[label]||[];
  }

  const types={
    /* ── 卫浴租户（3 对象） ───────────────────────────── */
    retail:{
      label:'零售门店',
      search:['name','code','addr','dealer','agent'],
      tabs:['详细信息','任务明细'],
      list:[
        ['name','门店名称','22%'],
        ['code','门店编码','130px'],
        ['storeType','店态','110px'],
        ['bathGrade','卫浴门店分级','110px'],
        ['channel','客户渠道','100px'],
        ['dealer','所属经销商','18%'],
        ['operate','经营状态','96px'],
        ['state','状态','84px'],
        ['updated','最后修改时间','148px']
      ],
      filters:['q','storeType','bathGrade','channel','operate','state'],
      groups:BATH_STORE_GROUPS
    },
    home:{
      label:'家装门店',
      search:['name','code','addr','dealer','agent'],
      tabs:['详细信息','任务明细'],
      list:[
        ['name','门店名称','22%'],
        ['code','门店编码','130px'],
        ['storeType','店态','120px'],
        ['bathGrade','卫浴门店分级','110px'],
        ['channel','客户渠道','100px'],
        ['dealer','所属经销商','18%'],
        ['operate','经营状态','96px'],
        ['state','状态','84px'],
        ['updated','最后修改时间','148px']
      ],
      filters:['q','storeType','bathGrade','channel','operate','state'],
      groups:BATH_STORE_GROUPS
    },
    network:{
      label:'流通网点',
      search:['name','code','addr','dealerName','dealerCode','repName'],
      tabs:['详细信息','审批流程','任务明细'],
      list:[
        ['name','网点名称','20%'],
        ['code','网点编码','124px'],
        ['networkType','网点类型','90px'],
        ['bizType','经营类型','90px'],
        ['attribute','区域属性','86px'],
        ['dealerName','代理商名称','19%'],
        ['dealerCode','代理商编码','118px'],
        ['repName','经销商业务员','110px'],
        ['networkState','网点状态','96px']
      ],
      filters:['q','networkType','bizType','attribute','networkState'],
      groups:[
        ['网点基础信息',['网点名称','网点编码','网点联系人','网点联系电话','是否东鹏网点','网点类型','经营类型','主营卫浴品牌','水电工资源','区域属性','网点状态','经销商业务员']],
        ['网点影像资料',['门头照片','网点照片','上样照片']],
        ['网点地址',['国家','省','市','区','乡镇','定位','详细地址']],
        ['网点归属',['代理商名称','代理商编码','所属大区','渠道经理','线组业务']],
        ['审批信息',['审批状态','审批流程编号','审批人','审批时间']],
        ['其他信息',['创建人','创建时间','网点变更申请人','网点变更原因','网点变更日期','最后修改人','最后修改时间']]
      ]
    },
    intent:{
      label:'意向客户',
      search:['name','code','contact','phone','brand','owner','region','addr'],
      tabs:['详细信息'],
      list:[
        ['name','客户名称','20%'],
        ['code','客户编码','124px'],
        ['channel','适用渠道','112px'],
        ['brand','竞品品牌（卫浴）','128px'],
        ['contact','企业联系人','104px'],
        ['phone','联系电话','124px'],
        ['visitProgress','拜访进度','100px'],
        ['owner','负责人','96px'],
        ['state','状态','84px'],
        ['updated','最后修改时间','148px']
      ],
      filters:['q','channel','brand','visitProgress','state'],
      groups:[
        ['基本信息',['客户名称','客户编码','适用渠道','竞品品牌（卫浴）','其他品牌说明','拜访进度','状态']],
        ['联系与归属',['企业联系人','联系电话','负责人','所属部门']],
        ['地区与地址',['省','市','区','定位','详细地址']],
        ['系统信息',['创建人','创建时间','最后修改人','最后修改时间']]
      ]
    },

    /* ── 瓷砖租户（2 对象：门店档案 + 商圈档案） ─────── */
    tile_store:{
      label:'门店档案',
      search:['name','code','dealer','agent','custCode','addr'],
      tabs:['详细信息','任务明细'],
      list:[
        ['name','门店名称','22%'],
        ['code','店面编码','132px'],
        ['storeType','店态','110px'],
        ['tileGrade','瓷砖门店分级','110px'],
        ['dealer','所属经销商','18%'],
        ['salesRep','负责业务员','104px'],
        ['operate','经营状态','96px'],
        ['state','状态','84px']
      ],
      filters:['q','storeType','tileGrade','operate','state'],
      groups:[
        ['基础信息',['门店名称','店面编码','经营状态','状态','门店建档时间']],
        ['渠道与客户归属',['所属经销商','客户编码','公司营业执照全称','法人代表','法人联系电话','负责业务员','大区','大区总','店面渠道','代理商','代理商编码','客户渠道','客户渠道编码']],
        ['经营与面积',['最近一次全面装修完成时间','店态','店面性质','门店东鹏展示面积（㎡）','店长姓名','店长联系方式','设计面积（㎡）','瓷砖门店分级']],
        ['地址与定位',['国家','省','市','区/县','详细地址','定位经度','定位纬度']],
        ['系统信息',['创建人','创建时间','最后修改人','最后修改时间']]
      ]
    },
    business_district:{
      label:'商圈档案',
      search:['name','code','owner','city','addr'],
      tabs:['详细信息','商圈竞品','零售门店','任务'],
      list:[
        ['name','商圈名称','22%'],
        ['code','商圈编码','130px'],
        ['districtFormat','商圈业态','126px'],
        ['city','所在城市','96px'],
        ['marketLevel','市场等级','96px'],
        ['owner','负责人','96px'],
        ['operate','经营状态','96px'],
        ['oaStatus','OA 审批状态','104px']
      ],
      filters:['q','districtFormat','operate','oaStatus'],
      groups:[
        ['基本信息',['商圈名称','经营状态','商圈照片（门头照）','商圈业态']],
        ['经营信息',['商圈开始经营时间','商圈面积(㎡)','商圈平均租金','马可波罗','诺贝尔','蒙娜丽莎']],
        ['地区定位',['定位','国家','省','市','区','乡镇','详细地址','市场等级','是否主城区']],
        ['归属信息',['负责人','运营中心','零售组','线组']],
        ['关闭信息',['商圈关闭原因','商圈关闭日期','商圈关闭照片','商圈存续年限']],
        ['审批信息',['OA 审批状态','审批流程','审批人','审批时间']],
        ['系统信息',['商圈编码','最后修改人','最后修改时间']]
      ]
    },
    market_level_config:{
      label:'市场等级配置',
      search:['province','city','district','town','fullArea'],
      tabs:['详细信息'],
      list:[
        ['province','省','110px'],
        ['city','市','110px'],
        ['district','区/县','110px'],
        ['town','乡镇','124px'],
        ['marketLevel','市场等级','104px'],
        ['isMainUrban','是否主城区','110px'],
        ['recordState','状态','96px']
      ],
      filters:['q','marketLevel','isMainUrban','recordState'],
      groups:[
        ['基本信息',['省','市','区/县','乡镇','市场等级','是否主城区']],
        ['系统信息',['创建人','创建时间','最后修改人','最后修改时间']]
      ]
    }
  };

  const records={
    retail:[
      {id:'R-2607-0218',code:'DPWY04501826',name:'东鹏卫浴·滨江体验店',channel:'零售渠道',nature:'直营店',storeType:'品牌专卖店',operate:'经营中',state:'生效',storeChannel:'卫浴零售渠道',bathGrade:'S级',dealer:'杭州东鹏建材有限公司',archive:'2024-06-18',area:'186',country:'中国',province:'浙江省',city:'杭州市',district:'滨江区',town:'长河街道',location:'120.2120,30.2084',addr:'浙江省杭州市滨江区江南大道 518 号',agent:'杭州东鹏建材有限公司',agentCode:'1000018206',license:'杭州东鹏建材有限公司',legal:'许建华',phone:'138****2401',region:'华东大区',regionHead:'王晓宁',manager:'王晓宁',managerPhone:'139****1810',designArea:186,creator:'系统管理员',created:'2026-08-11 10:24',updatedBy:'林文凯',updated:'2026-11-08 16:20'},
      {id:'R-2607-0219',code:'DPWY04501827',name:'东鹏整装卫浴·星河店',channel:'零售渠道',nature:'分销店',storeType:'分销店',operate:'经营中',state:'生效',storeChannel:'卫浴零售渠道',bathGrade:'A级',dealer:'佛山鹏盛建材有限公司',archive:'2024-07-05',area:'168',country:'中国',province:'广东省',city:'佛山市',district:'南海区',town:'桂城街道',location:'113.1458,23.0288',addr:'广东省佛山市南海区桂澜路 88 号',agent:'佛山鹏盛建材有限公司',agentCode:'1000018207',license:'佛山鹏盛建材有限公司',legal:'王敏',phone:'138****2402',region:'华南大区',regionHead:'陈志远',manager:'梁嘉怡',managerPhone:'139****1811',designArea:168,creator:'系统管理员',created:'2026-08-12 09:15',updatedBy:'林文凯',updated:'2026-11-08 15:42'},
      {id:'R-2607-0220',code:'DPWY04501828',name:'东鹏洁具·华景专卖店',channel:'零售渠道',nature:'分销店',storeType:'品牌专卖店',operate:'经营中',state:'生效',storeChannel:'卫浴零售渠道',bathGrade:'A级',dealer:'成都华景商贸有限公司',archive:'2024-08-22',area:'142',country:'中国',province:'四川省',city:'成都市',district:'武侯区',town:'红牌楼街道',location:'104.0185,30.6352',addr:'四川省成都市武侯区佳灵路 66 号',agent:'成都华景商贸有限公司',agentCode:'1000018208',license:'成都华景商贸有限公司',legal:'陈卓',phone:'138****2403',region:'西南大区',regionHead:'刘振东',manager:'周启明',managerPhone:'139****1812',designArea:142,creator:'系统管理员',created:'2026-08-15 11:30',updatedBy:'林文凯',updated:'2026-11-07 18:05'},
      {id:'R-2607-0221',code:'DPWY04501829',name:'东鹏卫浴·新城店',channel:'零售渠道',nature:'分销店',storeType:'标准店',operate:'已关闭',state:'失效',storeChannel:'卫浴零售渠道',bathGrade:'C级',dealer:'苏州新城建材有限公司',archive:'2024-04-10',area:'98',country:'中国',province:'江苏省',city:'苏州市',district:'吴中区',town:'城南街道',location:'120.6321,31.2638',addr:'江苏省苏州市吴中区迎春路 120 号',agent:'杭州东鹏建材有限公司',agentCode:'1000018206',license:'苏州新城建材有限公司',legal:'林静',phone:'138****2404',region:'华东大区',regionHead:'王晓宁',manager:'陈昕',managerPhone:'139****1813',designArea:98,creator:'系统管理员',created:'2026-08-20 14:00',updatedBy:'林文凯',updated:'2026-11-06 11:18'},
      {id:'R-2607-0222',code:'DPWY04501830',name:'东鹏整装卫浴·悦居馆',channel:'家装渠道',nature:'直营店',storeType:'旗舰店',operate:'建设中',state:'生效',storeChannel:'卫浴家装渠道',bathGrade:'B级',dealer:'武汉悦居装饰有限公司',archive:'2025-02-14',area:'156',country:'中国',province:'湖北省',city:'武汉市',district:'洪山区',town:'珞南街道',location:'114.3422,30.5240',addr:'湖北省武汉市洪山区珞喻路 168 号',agent:'武汉悦居装饰有限公司',agentCode:'1000018209',license:'武汉悦居装饰有限公司',legal:'赵远',phone:'138****2405',region:'华中大区',regionHead:'李明浩',manager:'许欣',managerPhone:'139****1814',designArea:156,creator:'系统管理员',created:'2026-09-01 16:40',updatedBy:'林文凯',updated:'2026-11-05 14:33'}
    ],
    home:[
      {id:'H-2611-0041',code:'DPJZ02600418',name:'和美整装设计中心',channel:'家装渠道',nature:'分销店',storeType:'家装渠道-样板间',operate:'经营中',state:'生效',storeChannel:'卫浴家装渠道',bathGrade:'A级',dealer:'宁波和美装饰有限公司',archive:'2025-01-16',area:'120',country:'中国',province:'浙江省',city:'宁波市',district:'鄞州区',town:'百丈街道',location:'121.5682,29.8691',addr:'浙江省宁波市鄞州区中山东路 790 号',agent:'宁波和美装饰有限公司',agentCode:'1000018214',license:'宁波和美装饰有限公司',legal:'周晴',phone:'138****3101',region:'华东大区',regionHead:'王晓宁',manager:'周晴',managerPhone:'139****3501',designArea:120,creator:'系统管理员',created:'2026-09-03 14:32',updatedBy:'林文凯',updated:'2026-11-09 10:08'},
      {id:'H-2611-0042',code:'DPJZ02600419',name:'筑家空间设计馆',channel:'家装渠道',nature:'直营店',storeType:'家装渠道-旗舰',operate:'经营中',state:'生效',storeChannel:'卫浴家装渠道',bathGrade:'S级',dealer:'广州筑家装饰有限公司',archive:'2025-03-08',area:'210',country:'中国',province:'广东省',city:'广州市',district:'番禺区',town:'市桥街道',location:'113.3842,22.9377',addr:'广东省广州市番禺区番禺大道 102 号',agent:'广州筑家装饰有限公司',agentCode:'1000018215',license:'广州筑家装饰有限公司',legal:'张帆',phone:'138****3102',region:'华南大区',regionHead:'陈志远',manager:'梁成',managerPhone:'139****3502',designArea:210,creator:'系统管理员',created:'2026-09-05 11:20',updatedBy:'林文凯',updated:'2026-11-08 16:14'},
      {id:'H-2611-0043',code:'DPJZ02600420',name:'家年华整装门店',channel:'家装渠道',nature:'分销店',storeType:'家装渠道-普通',operate:'经营中',state:'生效',storeChannel:'卫浴家装渠道',bathGrade:'B级',dealer:'杭州东鹏建材有限公司',archive:'2025-04-12',area:'96',country:'中国',province:'江苏省',city:'南京市',district:'建邺区',town:'兴隆街道',location:'118.7322,32.0036',addr:'江苏省南京市建邺区江东中路 168 号',agent:'杭州东鹏建材有限公司',agentCode:'1000018206',license:'南京家年华装饰有限公司',legal:'刘航',phone:'138****3103',region:'华东大区',regionHead:'王晓宁',manager:'刘航',managerPhone:'139****3503',designArea:96,creator:'系统管理员',created:'2026-09-10 09:40',updatedBy:'林文凯',updated:'2026-11-08 13:02'},
      {id:'H-2611-0044',code:'DPJZ02600421',name:'优居全案设计',channel:'家装渠道',nature:'分销店',storeType:'家装渠道-普通',operate:'建设中',state:'失效',storeChannel:'卫浴家装渠道',bathGrade:'C级',dealer:'成都华景商贸有限公司',archive:'2025-05-20',area:'84',country:'中国',province:'四川省',city:'成都市',district:'锦江区',town:'春熙路街道',location:'104.0815,30.6542',addr:'四川省成都市锦江区红星路三段 16 号',agent:'成都华景商贸有限公司',agentCode:'1000018208',license:'成都优居设计有限公司',legal:'孙悦',phone:'138****3104',region:'西南大区',regionHead:'刘振东',manager:'孙悦',managerPhone:'139****3504',designArea:84,creator:'系统管理员',created:'2026-09-15 16:50',updatedBy:'林文凯',updated:'2026-11-07 09:44'}
    ],
    network:[
      {id:'N-2611-0108',name:'宏达卫浴经营部',code:'WD26110108',contact:'李昊',contactPhone:'138****2201',isDongpeng:'是',networkType:'展区',bizType:'卫浴',mainBrand:'箭牌、九牧',plumber:'本地合作水电工 6 名',attribute:'乡镇',networkState:'生效',repName:'李昊',signPhoto:'门头实景_宏达.jpg',networkPhoto:'网点陈列_宏达.jpg',samplePhoto:'卫浴上样_宏达.jpg',country:'中国',province:'安徽省',city:'合肥市',district:'蜀山区',town:'南岗镇',location:'117.1682,31.8624',addr:'安徽省合肥市蜀山区望江西路 306 号',dealerName:'合肥宏达建材有限公司',dealerCode:'1000018210',region:'华东大区',channelManager:'王晓宁',lineSales:'李昊',creator:'系统管理员',created:'2026-08-18 10:10',changeBy:'李昊',changeReason:'新增门头上样物料并更新联系人电话',changeDate:'2026-10-22',updatedBy:'林文凯',updated:'2026-11-10 09:26'},
      {id:'N-2611-0109',name:'新桥建材卫浴店',code:'WD26110109',contact:'赵阳',contactPhone:'139****2202',isDongpeng:'是',networkType:'中岛',bizType:'五金',mainBrand:'九牧、潜水艇',plumber:'常驻水电工 3 名',attribute:'县城',networkState:'待审批',repName:'赵阳',signPhoto:'门头实景_新桥.jpg',networkPhoto:'网点全景_新桥.jpg',samplePhoto:'上样展架_新桥.jpg',country:'中国',province:'河南省',city:'郑州市',district:'新郑市',town:'龙湖镇',location:'113.6889,34.6025',addr:'河南省郑州市新郑市龙湖镇双湖大道 41 号',dealerName:'郑州新桥商贸有限公司',dealerCode:'1000018211',region:'华中大区',channelManager:'李明浩',lineSales:'赵阳',creator:'系统管理员',created:'2026-08-24 14:15',changeBy:'—',changeReason:'—',changeDate:'—',updatedBy:'林文凯',updated:'2026-11-10 08:52'},
      {id:'N-2611-0110',name:'金盛水暖批发部',code:'WD26110110',contact:'王强',contactPhone:'136****2203',isDongpeng:'是',networkType:'惠选店',bizType:'卫浴',mainBrand:'小牧、箭牌',plumber:'签约安装师傅 8 名',attribute:'乡镇',networkState:'生效',repName:'王强',signPhoto:'门头实景_金盛.jpg',networkPhoto:'店内陈列_金盛.jpg',samplePhoto:'惠选区上样_金盛.jpg',country:'中国',province:'山东省',city:'临沂市',district:'兰山区',town:'义堂镇',location:'118.2348,35.1204',addr:'山东省临沂市兰山区临西十一路 58 号',dealerName:'临沂金盛建材有限公司',dealerCode:'1000018212',region:'华东大区',channelManager:'王晓宁',lineSales:'王强',creator:'系统管理员',created:'2026-09-02 11:05',changeBy:'王强',changeReason:'升级为惠选店并补全上样照片',changeDate:'2026-11-01',updatedBy:'林文凯',updated:'2026-11-09 17:36'},
      {id:'N-2611-0111',name:'兴隆水电材料店',code:'WD26110111',contact:'陈航',contactPhone:'137****2204',isDongpeng:'否',networkType:'待合作',bizType:'瓷砖',mainBrand:'其他',plumber:'兼职水电工 2 名',attribute:'乡镇',networkState:'待提交',repName:'陈航',signPhoto:'门头照片_兴隆.jpg',networkPhoto:'网点照片_兴隆.jpg',samplePhoto:'待上样区域_兴隆.jpg',country:'中国',province:'江西省',city:'赣州市',district:'章贡区',town:'沙石镇',location:'114.9402,25.8142',addr:'江西省赣州市章贡区文明大道 219 号',dealerName:'赣州兴隆建材有限公司',dealerCode:'1000018213',region:'华南大区',channelManager:'陈志远',lineSales:'陈航',creator:'系统管理员',created:'2026-09-08 09:42',changeBy:'—',changeReason:'—',changeDate:'—',updatedBy:'林文凯',updated:'2026-11-09 15:21'}
    ],
    intent:[
      {id:'C-I-001',masterKey:'intent',type:'意向客户（卫浴）',code:'YX26110001',name:'顺德美居卫浴体验馆（意向）',channel:'经销',channels:['经销'],brand:'箭牌',brandOther:'',contact:'陈志强',phone:'13800138201',visitProgress:'二次拜访',state:'生效',owner:'林文凯',department:'华南大区',province:'广东省',city:'佛山市',district:'顺德区',region:'广东省 / 佛山市 / 顺德区',location:'广东省佛山市顺德区大良街道南国东路 18 号',addr:'广东省佛山市顺德区大良街道南国东路 18 号美居卫浴馆',creator:'林文凯',created:'2026-11-02 10:15',updatedBy:'林文凯',updated:'2026-11-09 16:40'},
      {id:'C-I-002',masterKey:'intent',type:'意向客户（卫浴）',code:'YX26110002',name:'天河优家整装设计中心（意向）',channel:'家装',channels:['家装'],brand:'九牧',brandOther:'',contact:'林佳慧',phone:'13922114455',visitProgress:'初次拜访',state:'生效',owner:'何雨薇',department:'华南大区',province:'广东省',city:'广州市',district:'天河区',region:'广东省 / 广州市 / 天河区',location:'广东省广州市天河区黄埔大道中 306 号优家整装',addr:'广东省广州市天河区黄埔大道中 306 号优家整装 2F',creator:'何雨薇',created:'2026-11-05 14:20',updatedBy:'何雨薇',updated:'2026-11-08 17:12'},
      {id:'C-I-003',masterKey:'intent',type:'意向客户（卫浴）',code:'YX26110003',name:'南海乐居建材商行（意向）',channel:'乡镇或流通',channels:['乡镇或流通'],brand:'其他',brandOther:'地方区域品牌（鑫洁）',contact:'黄文斌',phone:'13633229900',visitProgress:'多次拜访',state:'生效',owner:'张帆',department:'华南大区',province:'广东省',city:'佛山市',district:'南海区',region:'广东省 / 佛山市 / 南海区',location:'广东省佛山市南海区狮山镇科技路 82 号',addr:'广东省佛山市南海区狮山镇科技路 82 号乐居建材商行',creator:'张帆',created:'2026-10-28 09:30',updatedBy:'林文凯',updated:'2026-11-10 09:18'},
      {id:'C-I-004',masterKey:'intent',type:'意向客户（卫浴）',code:'YX26110004',name:'禅城悦享卫浴生活馆（意向）',channel:'经销、家装',channels:['经销','家装'],brand:'恒洁',brandOther:'',contact:'周晓东',phone:'13544556677',visitProgress:'二次拜访',state:'生效',owner:'林文凯',department:'华南大区',province:'广东省',city:'佛山市',district:'禅城区',region:'广东省 / 佛山市 / 禅城区',location:'广东省佛山市禅城区季华西路绿岛广场',addr:'广东省佛山市禅城区季华西路绿岛广场 A 座 112 号',creator:'林文凯',created:'2026-11-06 11:05',updatedBy:'林文凯',updated:'2026-11-10 10:02'},
      {id:'C-I-005',masterKey:'intent',type:'意向客户（卫浴）',code:'YX26110005',name:'番禺名匠整装体验中心（意向）',channel:'家装',channels:['家装'],brand:'法恩莎',brandOther:'',contact:'梁敏仪',phone:'13788990011',visitProgress:'初次拜访',state:'失效',owner:'韩雪',department:'华南大区',province:'广东省',city:'广州市',district:'番禺区',region:'广东省 / 广州市 / 番禺区',location:'广东省广州市番禺区番禺大道北 537 号',addr:'广东省广州市番禺区番禺大道北 537 号名匠整装馆',creator:'韩雪',created:'2026-10-19 15:40',updatedBy:'韩雪',updated:'2026-11-03 18:20'}
    ],
    tile_store:[
      {id:'TS-2611-0001',name:'东鹏瓷砖·佛山中国陶瓷城旗舰店',code:'DPCZ07570018',operate:'经营中',state:'生效',archive:'2024-03-15',dealer:'佛山冠鹏陶瓷商贸有限公司',custCode:'RTM-CZ-8801',license:'佛山冠鹏陶瓷商贸有限公司',legal:'陈志强',phone:'138****5101',salesRep:'陈志强',region:'华南大区',regionHead:'陈志远',storeChannel:'瓷砖零售渠道',agent:'佛山冠鹏陶瓷商贸有限公司',agentCode:'2000021001',channel:'零售渠道',channelCode:'CH-LS01',renovationDate:'2026-05-20',storeType:'旗舰店',nature:'直营店',area:'680',manager:'林晓峰',managerPhone:'139****6201',designArea:'720',tileGrade:'S级',country:'中国',province:'广东省',city:'佛山市',district:'禅城区',addr:'广东省佛山市禅城区江湾三路 2 号中国陶瓷城 1F',lng:'113.0954',lat:'23.0126',creator:'系统管理员',created:'2026-07-12 09:30',updatedBy:'林文凯',updated:'2026-11-10 10:15'},
      {id:'TS-2611-0002',name:'东鹏岩板·南京卡子门红星专卖店',code:'DPCZ02500104',operate:'经营中',state:'生效',archive:'2024-08-06',dealer:'南京宏盛居建材有限公司',custCode:'RTM-CZ-8802',license:'南京宏盛居建材有限公司',legal:'周文博',phone:'138****5102',salesRep:'徐磊',region:'华东大区',regionHead:'王晓宁',storeChannel:'瓷砖零售渠道',agent:'南京宏盛居建材有限公司',agentCode:'2000021002',channel:'零售渠道',channelCode:'CH-LS01',renovationDate:'2026-07-10',storeType:'品牌专卖店',nature:'分销店',area:'420',manager:'周佳',managerPhone:'139****6202',designArea:'450',tileGrade:'A级',country:'中国',province:'江苏省',city:'南京市',district:'秦淮区',addr:'江苏省南京市秦淮区卡子门大街 29 号红星美凯龙 2F',lng:'118.8032',lat:'31.9971',creator:'系统管理员',created:'2026-07-20 14:12',updatedBy:'林文凯',updated:'2026-11-09 16:40'},
      {id:'TS-2611-0003',name:'东鹏整装选材馆·成都富森美店',code:'DPCZ02800091',operate:'经营中',state:'生效',archive:'2025-01-18',dealer:'成都锦城空间装饰有限公司',custCode:'RTM-CZ-8803',license:'成都锦城空间装饰有限公司',legal:'刘思敏',phone:'138****5103',salesRep:'韩雪',region:'西南大区',regionHead:'刘振东',storeChannel:'瓷砖家装渠道',agent:'成都锦城空间装饰有限公司',agentCode:'2000021003',channel:'家装渠道',channelCode:'CH-JZ02',renovationDate:'2026-06-15',storeType:'标准店',nature:'分销店',area:'260',manager:'张浩',managerPhone:'139****6203',designArea:'280',tileGrade:'B级',country:'中国',province:'四川省',city:'成都市',district:'武侯区',addr:'四川省成都市武侯区盛和二路 18 号富森美家居 B 座',lng:'104.0581',lat:'30.5948',creator:'系统管理员',created:'2026-08-05 11:05',updatedBy:'林文凯',updated:'2026-11-08 14:22'},
      {id:'TS-2611-0004',name:'东鹏瓷砖·长沙郁金香分销店',code:'DPCZ07310045',operate:'建设中',state:'失效',archive:'2025-10-08',dealer:'长沙瑞祥家居建材有限公司',custCode:'RTM-CZ-8804',license:'长沙瑞祥家居建材有限公司',legal:'杨俊杰',phone:'138****5104',salesRep:'郑凯',region:'华中大区',regionHead:'李明浩',storeChannel:'瓷砖零售渠道',agent:'长沙瑞祥家居建材有限公司',agentCode:'2000021004',channel:'分销渠道',channelCode:'CH-FX04',renovationDate:'2026-10-20',storeType:'分销店',nature:'分销店',area:'185',manager:'刘畅',managerPhone:'139****6204',designArea:'200',tileGrade:'C级',country:'中国',province:'湖南省',city:'长沙市',district:'雨花区',addr:'湖南省长沙市雨花区万家丽中路三段郁金香建材广场 1F',lng:'113.0321',lat:'28.1496',creator:'系统管理员',created:'2026-10-10 15:50',updatedBy:'林文凯',updated:'2026-11-06 09:18'}
    ],
    business_district:[
      {
        id:'BD-2611-0001',
        name:'佛山中国陶瓷城商圈',
        operate:'经营中',
        signPhoto:'商圈照片_中国陶瓷城.jpg',
        marketLevel:'二级',
        isMainUrban:'主城区',
        districtFormat:'区域连锁',
        owner:'陈志强',
        opCenter:'总部运营中心',
        retailGroup:'广东省区',
        lineGroup:'粤海线组',
        sabc:'S',
        startDate:'2008-10-18',
        area:'125000',
        avgRent:'100元/㎡～300元/㎡',
        marcoPolo:'进驻',
        nabel:'进驻',
        monalisa:'进驻',
        location:'广东省佛山市禅城区江湾三路2号中国陶瓷城',
        country:'中国',
        province:'广东省',
        city:'佛山市',
        district:'禅城区',
        town:'石湾街道',
        addr:'广东省佛山市禅城区江湾三路 2 号',
        code:'SQ2026110001',
        oaStatus:'已通过',
        updated:'2026-11-10 10:15',
        updatedBy:'林文凯',
        competitors:[
          {seq:'JPMKL00001',brand:'马可波罗',status:'经营中',openDate:'2015-05-01',closeDate:'',pos:'A类',floor:1,isCore:'是',country:'中国',province:'广东省',city:'佛山市',district:'禅城区',town:'石湾街道',location:'广东省佛山市禅城区江湾三路2号中国陶瓷城A座1F',addr:'广东省佛山市禅城区江湾三路2号A座1F'},
          {seq:'JPNBE00002',brand:'诺贝尔',status:'经营中',openDate:'2016-08-18',closeDate:'',pos:'A类',floor:1,isCore:'是',country:'中国',province:'广东省',city:'佛山市',district:'禅城区',town:'石湾街道',location:'广东省佛山市禅城区江湾三路2号中国陶瓷城B座1F',addr:'广东省佛山市禅城区江湾三路2号B座1F'},
          {seq:'JPMNL00003',brand:'蒙娜丽莎',status:'装修中',openDate:'2026-10-01',closeDate:'',pos:'B类',floor:2,isCore:'是',country:'中国',province:'广东省',city:'佛山市',district:'禅城区',town:'石湾街道',location:'广东省佛山市禅城区江湾三路2号中国陶瓷城C座2F',addr:'广东省佛山市禅城区江湾三路2号C座2F'}
        ],
        relatedStores:['东鹏瓷砖·佛山中国陶瓷城旗舰店']
      },
      {
        id:'BD-2611-0002',
        name:'南京卡子门红星美凯龙商圈',
        operate:'经营中',
        signPhoto:'商圈照片_南京卡子门.jpg',
        marketLevel:'一级',
        isMainUrban:'主城区',
        districtFormat:'全国连锁',
        owner:'徐磊',
        opCenter:'华东大区',
        retailGroup:'江苏省区',
        lineGroup:'苏南线组',
        sabc:'A',
        startDate:'2012-09-20',
        area:'98000',
        avgRent:'300元/㎡以上',
        marcoPolo:'进驻',
        nabel:'进驻',
        monalisa:'未进驻',
        location:'江苏省南京市秦淮区卡子门大街29号红星美凯龙建材馆',
        country:'中国',
        province:'江苏省',
        city:'南京市',
        district:'秦淮区',
        town:'双桥门街道',
        addr:'江苏省南京市秦淮区卡子门大街 29 号',
        code:'SQ2026110002',
        oaStatus:'审批中',
        updated:'2026-11-09 16:40',
        updatedBy:'林文凯',
        competitors:[
          {seq:'JPMKL00001',brand:'马可波罗',status:'经营中',openDate:'2019-04-12',closeDate:'',pos:'A类',floor:1,isCore:'是',country:'中国',province:'江苏省',city:'南京市',district:'秦淮区',town:'双桥门街道',location:'江苏省南京市秦淮区卡子门大街29号红星美凯龙1F',addr:'江苏省南京市秦淮区卡子门大街29号1F'},
          {seq:'JPJNY00002',brand:'简一',status:'已闭店',openDate:'2020-11-01',closeDate:'2025-09-30',pos:'A类',floor:2,isCore:'否',country:'中国',province:'江苏省',city:'南京市',district:'秦淮区',town:'双桥门街道',location:'江苏省南京市秦淮区卡子门大街29号红星美凯龙2F',addr:'江苏省南京市秦淮区卡子门大街29号2F'}
        ],
        relatedStores:['东鹏岩板·南京卡子门红星专卖店']
      },
      {
        id:'BD-2611-0003',
        name:'成都富森美高新南商圈',
        operate:'经营中',
        signPhoto:'商圈照片_成都富森美.jpg',
        marketLevel:'一级',
        isMainUrban:'主城区',
        districtFormat:'地方头部',
        owner:'韩雪',
        opCenter:'西南大区',
        retailGroup:'四川省区',
        lineGroup:'川南线组',
        sabc:'A',
        startDate:'2016-11-11',
        area:'142000',
        avgRent:'100元/㎡～300元/㎡',
        marcoPolo:'进驻',
        nabel:'未进驻',
        monalisa:'进驻',
        location:'四川省成都市高新区盛和二路18号富森美家居建材馆',
        country:'中国',
        province:'四川省',
        city:'成都市',
        district:'高新区',
        town:'桂溪街道',
        addr:'四川省成都市高新区盛和二路 18 号',
        code:'SQ2026110003',
        oaStatus:'已通过',
        updated:'2026-11-08 14:22',
        updatedBy:'林文凯',
        competitors:[
          {seq:'JPMNL00001',brand:'蒙娜丽莎',status:'经营中',openDate:'2018-06-08',closeDate:'',pos:'A类',floor:1,isCore:'是',country:'中国',province:'四川省',city:'成都市',district:'高新区',town:'桂溪街道',location:'四川省成都市高新区盛和二路18号富森美家居1F',addr:'四川省成都市高新区盛和二路18号1F'}
        ],
        relatedStores:['东鹏整装选材馆·成都富森美店']
      },
      {
        id:'BD-2611-0004',
        name:'佛山绿岛湖建材家居商圈',
        operate:'建设中',
        signPhoto:'商圈照片_绿岛湖.jpg',
        marketLevel:'三级',
        isMainUrban:'非主城区',
        districtFormat:'地方普通',
        owner:'陈志强',
        opCenter:'总部运营中心',
        retailGroup:'广东省区',
        lineGroup:'粤海线组',
        sabc:'B',
        startDate:'2024-03-01',
        area:'56000',
        avgRent:'100元/㎡以下',
        marcoPolo:'未进驻',
        nabel:'未进驻',
        monalisa:'未进驻',
        location:'广东省佛山市禅城区绿岛湖都市产业区绿岛湖国际中心',
        country:'中国',
        province:'广东省',
        city:'佛山市',
        district:'禅城区',
        town:'南庄镇',
        addr:'广东省佛山市禅城区南庄镇绿岛湖国际中心',
        code:'SQ2026110004',
        oaStatus:'待提交',
        updated:'2026-11-10 09:05',
        updatedBy:'林文凯',
        competitors:[],
        relatedStores:[]
      }
    ],
    market_level_config:[
      {id:'MLC-00001',code:'00001',province:'安徽省',city:'安庆市',district:'',town:'',fullArea:'安徽省安庆市',marketLevel:'三级',isMainUrban:'非主城区',owner:'王晓宁',dept:'华东大区',recordState:'生效',creator:'系统管理员',created:'2026-06-10 09:00',updatedBy:'林文凯',updated:'2026-10-12 11:20'},
      {id:'MLC-00002',code:'00002',province:'安徽省',city:'安庆市',district:'大观区',town:'',fullArea:'安徽省安庆市大观区',marketLevel:'三级',isMainUrban:'主城区',owner:'王晓宁',dept:'华东大区',recordState:'生效',creator:'系统管理员',created:'2026-06-10 09:05',updatedBy:'林文凯',updated:'2026-10-12 11:25'},
      {id:'MLC-00003',code:'00003',province:'安徽省',city:'安庆市',district:'太湖县',town:'晋熙镇',fullArea:'安徽省安庆市太湖县晋熙镇',marketLevel:'六级',isMainUrban:'非主城区',owner:'王晓宁',dept:'华东大区',recordState:'生效',creator:'系统管理员',created:'2026-06-10 09:10',updatedBy:'林文凯',updated:'2026-10-12 11:30'},
      {id:'MLC-00004',code:'00004',province:'广东省',city:'佛山市',district:'',town:'',fullArea:'广东省佛山市',marketLevel:'二级',isMainUrban:'非主城区',owner:'陈志强',dept:'总部运营中心',recordState:'生效',creator:'系统管理员',created:'2026-06-15 10:00',updatedBy:'林文凯',updated:'2026-11-01 14:15'},
      {id:'MLC-00005',code:'00005',province:'广东省',city:'佛山市',district:'禅城区',town:'石湾街道',fullArea:'广东省佛山市禅城区石湾街道',marketLevel:'二级',isMainUrban:'主城区',owner:'陈志强',dept:'总部运营中心',recordState:'生效',creator:'系统管理员',created:'2026-06-15 10:05',updatedBy:'林文凯',updated:'2026-11-01 14:20'},
      {id:'MLC-00006',code:'00006',province:'广东省',city:'佛山市',district:'禅城区',town:'南庄镇',fullArea:'广东省佛山市禅城区南庄镇',marketLevel:'三级',isMainUrban:'非主城区',owner:'陈志强',dept:'总部运营中心',recordState:'生效',creator:'系统管理员',created:'2026-06-15 10:12',updatedBy:'林文凯',updated:'2026-11-01 14:25'},
      {id:'MLC-00007',code:'00007',province:'江苏省',city:'南京市',district:'秦淮区',town:'',fullArea:'江苏省南京市秦淮区',marketLevel:'一级',isMainUrban:'主城区',owner:'徐磊',dept:'江苏省区',recordState:'生效',creator:'系统管理员',created:'2026-07-01 09:30',updatedBy:'林文凯',updated:'2026-11-03 16:00'},
      {id:'MLC-00008',code:'00008',province:'四川省',city:'成都市',district:'高新区',town:'',fullArea:'四川省成都市高新区',marketLevel:'一级',isMainUrban:'主城区',owner:'韩雪',dept:'四川省区',recordState:'生效',creator:'系统管理员',created:'2026-07-02 10:15',updatedBy:'林文凯',updated:'2026-11-04 10:40'},
      {id:'MLC-00009',code:'00009',province:'浙江省',city:'杭州市',district:'滨江区',town:'',fullArea:'浙江省杭州市滨江区',marketLevel:'一级',isMainUrban:'主城区',owner:'王晓宁',dept:'浙江省区',recordState:'生效',creator:'系统管理员',created:'2026-07-05 11:00',updatedBy:'林文凯',updated:'2026-11-05 09:15'},
      {id:'MLC-00010',code:'00010',province:'湖北省',city:'武汉市',district:'洪山区',town:'',fullArea:'湖北省武汉市洪山区',marketLevel:'一级',isMainUrban:'主城区',owner:'李明浩',dept:'华中大区',recordState:'生效',creator:'系统管理员',created:'2026-07-08 15:20',updatedBy:'林文凯',updated:'2026-11-06 17:10'},
      {id:'MLC-00011',code:'00011',province:'广东省',city:'广州市',district:'天河区',town:'',fullArea:'广东省广州市天河区',marketLevel:'超一级',isMainUrban:'主城区',owner:'陈志远',dept:'华南大区',recordState:'生效',creator:'系统管理员',created:'2026-07-10 16:00',updatedBy:'林文凯',updated:'2026-11-07 13:45'},
      {id:'MLC-00012',code:'00012',province:'广东省',city:'佛山市',district:'禅城区',town:'南庄镇',fullArea:'广东省佛山市禅城区南庄镇（旧规则）',marketLevel:'四级',isMainUrban:'非主城区',owner:'陈志强',dept:'总部运营中心',recordState:'作废',creator:'系统管理员',created:'2025-12-01 09:00',updatedBy:'系统管理员',updated:'2026-06-15 10:10'}
    ]
  };

  const STORAGE_KEY='dp-customer-assets-v6';
  const INTENT_SHARED_KEY='sfa.intent.customers.v1';
  function normalizeIntentRecord(r){
    const ts=nowStr();
    const rawCh=Array.isArray(r.channels)&&r.channels.length
      ?r.channels
      :String(r.channel||'').split(/[、,，]+/).map(s=>s.trim()).filter(Boolean);
    const regionText=String(r.region||'').trim();
    const regionParts=regionText&&regionText!=='待补充地区'?regionText.split(/\s*\/\s*/).filter(Boolean):[];
    const province=r.province||(regionParts[0]||'');
    const city=r.city||(regionParts[1]||'');
    const district=r.district||(regionParts[2]||'');
    const location=r.location||(regionText&&regionText!=='待补充地区'&&!regionParts[1]?regionText:'');
    const addr=r.addr||(location||'');
    return Object.assign({},r,{
      masterKey:'intent',
      type:'意向客户（卫浴）',
      name:String(r.name||r.contact||'未命名意向客户').trim(),
      contact:String(r.contact||'').trim(),
      phone:String(r.phone||'').trim(),
      brand:r.brand||'',
      brandOther:r.brand==='其他'?String(r.brandOther||'').trim():'',
      visitProgress:r.visitProgress||'',
      channels:rawCh,
      channel:rawCh.join('、'),
      state:r.state||'生效',
      owner:r.owner||'林文凯',
      department:r.department||'华南大区',
      province,
      city,
      district,
      region:[province,city,district].filter(Boolean).join(' / ')||regionText||location||'',
      location,
      addr,
      creator:r.creator||r.owner||'林文凯',
      created:r.created||ts,
      updatedBy:r.updatedBy||r.owner||'林文凯',
      updated:r.updated||ts
    });
  }
  function loadSharedIntents(){
    try{
      const raw=localStorage.getItem(INTENT_SHARED_KEY);
      if(!raw)return;
      const list=JSON.parse(raw);
      if(!Array.isArray(list)||!list.length)return;
      const byId=new Map();
      (records.intent||[]).forEach(r=>byId.set(r.id,r));
      const merged=[];
      const seen=new Set();
      list.forEach(item=>{
        if(!item||!item.id)return;
        const prev=byId.get(item.id)||{};
        merged.push(normalizeIntentRecord(Object.assign({},prev,item)));
        seen.add(item.id);
      });
      (records.intent||[]).forEach(r=>{
        if(!seen.has(r.id))merged.push(r);
      });
      records.intent=merged;
    }catch(e){}
  }
  function saveSharedIntents(){
    try{
      const list=(records.intent||[]).map(r=>normalizeIntentRecord(r));
      localStorage.setItem(INTENT_SHARED_KEY,JSON.stringify(list));
    }catch(e){}
  }
  function loadSavedRecords(){
    try{
      const raw=sessionStorage.getItem(STORAGE_KEY);
      if(raw){
        const parsed=JSON.parse(raw);
        if(parsed&&typeof parsed==='object'){
          Object.keys(records).forEach(k=>{if(Array.isArray(parsed[k]))records[k]=parsed[k];});
        }
      }
    }catch(e){}
    loadSharedIntents();
  }
  function persistRecords(){
    try{sessionStorage.setItem(STORAGE_KEY,JSON.stringify(records));}catch(e){}
    saveSharedIntents();
  }
  loadSavedRecords();

  const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
  const params=new URLSearchParams(location.search);
  const allowedKinds=TENANT_TYPES[tenantId];
  const rawType=params.get('type');
  let kind=(rawType&&allowedKinds.includes(rawType))?rawType:allowedKinds[0];
  let current=null, lk=null, detailTab=0, editMode=false, openedDirectlyInEdit=false;

  const isEmbed=()=>window.self!==window.top||document.documentElement.classList.contains('ds-embed');
  function notifyHost(type){if(!isEmbed())return;try{parent.postMessage({type:type||'ds:data'},'*');}catch(e){}}
  function syncDrawerHeader(title,subHtml){
    if(!isEmbed())return;
    try{
      if(title!=null)parent.postMessage({type:'ds:title',text:title},'*');
      if(subHtml!=null)parent.postMessage({type:'ds:sub',html:subHtml},'*');
    }catch(e){}
  }
  function closeLayer(){
    if(!isEmbed())return false;
    try{parent.postMessage({type:'ds:close'},'*');}catch(e){}
    return true;
  }
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function toast(s){
    const n=$('#toast');
    if(!n)return;
    n.textContent=s;
    n.classList.add('on');
    clearTimeout(toast.t);
    toast.t=setTimeout(()=>n.classList.remove('on'),2200);
  }
  function nowStr(){
    const d=new Date();
    const p=n=>String(n).padStart(2,'0');
    return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
  }
  function todayStr(){
    const d=new Date();
    const p=n=>String(n).padStart(2,'0');
    return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
  }

  /* ── 通用轻量模态弹窗（门店分级 / 网点退出） ───────────── */
  const actionModal=document.createElement('div');
  actionModal.className='ca-modal-mask';
  actionModal.hidden=true;
  actionModal.setAttribute('role','dialog');
  actionModal.setAttribute('aria-modal','true');
  actionModal.innerHTML='<section class="ca-modal-box"><header class="ca-modal-head"><h3 id="ca-modal-title"></h3><button type="button" class="ca-modal-close" aria-label="关闭">×</button></header><div class="ca-modal-body" id="ca-modal-body"></div><footer class="ca-modal-foot"><button type="button" class="btn" id="ca-modal-cancel">取消</button><button type="button" class="btn btn-primary" id="ca-modal-confirm">确定</button></footer></section>';
  document.body.appendChild(actionModal);

  let modalConfirmFn=null;
  function closeActionModal(){
    actionModal.hidden=true;
    modalConfirmFn=null;
  }
  function openActionModal(cfg){
    $('#ca-modal-title').textContent=cfg.title||'操作';
    $('#ca-modal-body').innerHTML=cfg.bodyHtml||'';
    $('#ca-modal-confirm').textContent=cfg.confirmText||'确定';
    modalConfirmFn=cfg.onConfirm||null;
    actionModal.hidden=false;
    const first=$('#ca-modal-body').querySelector('select,textarea,input');
    if(first)setTimeout(()=>first.focus(),0);
  }
  actionModal.querySelector('.ca-modal-close').onclick=closeActionModal;
  $('#ca-modal-cancel').onclick=closeActionModal;
  $('#ca-modal-confirm').onclick=()=>{if(modalConfirmFn)modalConfirmFn();};
  actionModal.addEventListener('click',e=>{if(e.target===actionModal)closeActionModal();});

  /* 卫浴门店分级设置弹窗（支持列表批量 & 详情单条） */
  function openBathGradeModal(targetRows,fromDetail){
    if(!targetRows||!targetRows.length){
      toast('请先勾选需要设置门店级别的门店');
      return;
    }
    const isBatch=targetRows.length>1||!fromDetail;
    const currentGrade=targetRows.length===1&&targetRows[0].bathGrade?targetRows[0].bathGrade:'';
    const tipText=fromDetail
      ?('当前门店：<b>'+esc(targetRows[0].name)+'</b>（'+esc(targetRows[0].code||targetRows[0].id)+'）')
      :('已勾选 <b>'+targetRows.length+'</b> 家'+types[kind].label+'，保存后将统一更新【卫浴门店分级】');
    openActionModal({
      title:isBatch&&!fromDetail?'批量设置门店级别':'设置门店级别',
      bodyHtml:
        '<div class="ca-modal-tip">'+tipText+'</div>'+
        '<div class="ca-modal-field"><label><span class="req">*</span>卫浴门店分级</label>'+
        '<select id="ca-grade-select"><option value="">请选择卫浴门店分级</option>'+
        ['S级','A级','B级','C级','D级'].map(g=>'<option value="'+g+'"'+(currentGrade===g?' selected':'')+'>'+g+'</option>').join('')+
        '</select></div>',
      confirmText:'确定保存',
      onConfirm:()=>{
        const sel=$('#ca-grade-select');
        const val=sel?sel.value:'';
        if(!val){toast('请选择卫浴门店分级');return;}
        const ts=nowStr();
        const ids=new Set(targetRows.map(r=>r.id));
        records[kind].forEach(r=>{
          if(ids.has(r.id)){
            r.bathGrade=val;
            r.updated=ts;
            r.updatedBy='林文凯';
          }
        });
        persistRecords();
        notifyHost('ds:data');
        closeActionModal();
        if(fromDetail&&current){
          current=records[kind].find(r=>r.id===current.id)||current;
          openDetail(current.id);
        }else{
          if(lk&&lk.clearSel)lk.clearSel();
          mountList();
        }
        toast('已设置门店级别为 '+val);
      }
    });
  }

  /* 流通网点退出弹窗（详情页点击，填写退出原因） */
  function openNetworkExitModal(rec){
    if(!rec)return;
    openActionModal({
      title:'网点退出',
      confirmText:'确认退出',
      bodyHtml:
        '<div class="ca-modal-tip">确认将流通网点 <b>'+esc(rec.name)+'</b>（'+esc(rec.code||rec.id)+'）办理退出？退出后网点状态将变更为「失效」。</div>'+
        '<div class="ca-modal-field"><label><span class="req">*</span>退出原因</label>'+
        '<textarea id="ca-exit-reason" placeholder="请输入网点退出原因（必填）"></textarea></div>',
      onConfirm:()=>{
        const ta=$('#ca-exit-reason');
        const reason=ta?ta.value.trim():'';
        if(!reason){toast('请填写退出原因');if(ta)ta.focus();return;}
        const ts=nowStr();
        const target=records.network.find(r=>r.id===rec.id)||rec;
        target.networkState='失效';
        target.changeBy='林文凯';
        target.changeReason='【网点退出】'+reason;
        target.changeDate=todayStr();
        target.updated=ts;
        target.updatedBy='林文凯';
        const flows=networkFlowsFor(target);
        flows.unshift({
          flowNo:'WF-'+target.code+'-EXIT',
          content:'流通网点退出审批：'+target.name+'（'+reason+'）',
          status:'审批中',
          initiator:'林文凯',
          dept:target.region||'卫浴事业部',
          startedAt:ts,
          updatedAt:ts,
          endTime:'—',
          nodes:[
            {role:'发起申请',name:'林文凯',dept:target.region||'卫浴事业部',status:'done',st:'已提交',time:ts,opinion:'退出原因：'+reason},
            {role:'渠道经理审批',name:target.channelManager||'陈志远',dept:target.region||'卫浴事业部',status:'doing',st:'审批中',time:'',opinion:''}
          ]
        });
        persistRecords();
        notifyHost('ds:data');
        closeActionModal();
        current=target;
        openDetail(target.id);
        toast('已完成网点退出，状态已更新为失效');
      }
    });
  }

  /* ── 关联选择弹窗（所属经销商 / 代理商 / 代理商名称 / 网点转移） ── */
  const relationPicker=document.createElement('div');
  relationPicker.className='relation-picker';
  relationPicker.hidden=true;
  relationPicker.setAttribute('role','dialog');
  relationPicker.setAttribute('aria-modal','true');
  relationPicker.setAttribute('aria-label','选择关联对象');
  relationPicker.innerHTML='<div class="relation-picker-card"><header class="relation-picker-head"><div><h2 class="relation-picker-title">选择关联对象</h2></div><button type="button" class="relation-picker-close" aria-label="关闭">×</button></header><div class="relation-picker-tools"><div class="relation-master-tabs" hidden></div><label class="relation-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input type="search" placeholder="搜索名称或编码" aria-label="搜索名称或编码"></label></div><div class="relation-picker-table"></div><footer class="relation-picker-foot"><span class="relation-picker-count"></span><div><button type="button" class="btn relation-cancel">取消</button><button type="button" class="btn btn-primary relation-confirm" disabled>确定</button></div></footer></div>';
  document.body.appendChild(relationPicker);

  let relationHost=null, relationTarget='', relationPickedRow=null, relationCustomCallback=null, relationCustomLabel='代理商';
  function dealerColsFor(label){
    const isAgent=label.includes('代理商');
    return [
      {key:'name',title:isAgent?'代理商名称':'经销商名称'},
      {key:'code',title:isAgent?'代理商编码':'经销商编码'},
      {key:'region',title:'所属大区'},
      {key:'contact',title:'联系人'},
      {key:'state',title:'状态'}
    ];
  }
  function relationTitleFor(label){
    if(relationCustomCallback)return relationCustomLabel;
    if(label==='所属经销商')return tenantId==='tile'?'选择瓷砖经销商':'选择卫浴分销商';
    if(label==='代理商名称')return '选择代理商';
    if(label==='代理商')return tenantId==='tile'?'选择代理商':'选择卫浴经销商';
    return '选择关联对象';
  }
  function renderRelationOptions(query=''){
    const label=relationHost?(relationHost.dataset.relationLabel||''):relationCustomLabel;
    const cols=dealerColsFor(relationCustomCallback?'代理商名称':label);
    let rows=DEALERS.slice();
    const hostVal=relationHost?(relationHost.dataset.value||''):'';
    if(hostVal&&!rows.some(r=>r.name===hostVal)){
      rows.unshift({code:'',name:hostVal,region:'—',contact:'—',state:'生效'});
    }
    const q=query.trim().toLowerCase();
    if(q)rows=rows.filter(r=>cols.some(c=>String(r[c.key]??'').toLowerCase().includes(q)));
    const selected=relationTarget||hostVal||'';
    relationPicker.querySelector('.relation-picker-title').textContent=relationTitleFor(label);
    relationPicker.querySelector('.relation-picker-count').textContent='共 '+rows.length+' 条';
    const table=relationPicker.querySelector('.relation-picker-table');
    table.innerHTML=rows.length
      ?'<table><thead><tr><th class="relation-radio-col"></th>'+cols.map(c=>'<th>'+esc(c.title)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>{
        const active=selected===r.name;
        return '<tr class="'+(active?'selected':'')+'" data-value="'+esc(r.name)+'" data-code="'+esc(r.code||'')+'" tabindex="0"><td class="relation-radio-col"><span class="relation-radio '+(active?'checked':'')+'"></span></td>'+cols.map(c=>'<td class="'+(c.key==='name'?'primary':'')+'" title="'+esc(r[c.key]||'—')+'">'+esc(r[c.key]||'—')+'</td>').join('')+'</tr>';
      }).join('')+'</tbody></table>'
      :'<div class="relation-empty">没有匹配的数据</div>';
    table.querySelectorAll('tbody tr').forEach(row=>{
      const choose=()=>{
        relationTarget=row.dataset.value;
        relationPickedRow={name:row.dataset.value,code:row.dataset.code||''};
        renderRelationOptions(relationPicker.querySelector('input').value);
      };
      row.onclick=choose;
      row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}};
    });
    relationPicker.querySelector('.relation-confirm').disabled=!relationTarget;
  }
  function closeRelationPicker(){
    relationPicker.hidden=true;
    relationHost=null;
    relationTarget='';
    relationPickedRow=null;
    relationCustomCallback=null;
  }
  function openRelationPicker(host){
    relationCustomCallback=null;
    relationHost=host;relationTarget='';relationPickedRow=null;
    const input=relationPicker.querySelector('input');input.value='';
    renderRelationOptions();
    relationPicker.hidden=false;
    input.focus();
  }
  function openAgentTransferPicker(targetRows,fromDetail){
    if(!targetRows||!targetRows.length){
      toast('请先勾选需要转移的流通网点');
      return;
    }
    relationHost=null;
    relationTarget=targetRows.length===1?(targetRows[0].dealerName||''):'';
    relationPickedRow=relationTarget?{name:relationTarget,code:targetRows[0].dealerCode||''}:null;
    relationCustomLabel=fromDetail
      ?('网点转移 · '+targetRows[0].name)
      :('批量网点转移（已选 '+targetRows.length+' 个网点）');
    relationCustomCallback=picked=>{
      const ts=nowStr();
      const ids=new Set(targetRows.map(r=>r.id));
      records.network.forEach(r=>{
        if(ids.has(r.id)){
          r.dealerName=picked.name;
          r.dealerCode=picked.code||r.dealerCode;
          r.updated=ts;
          r.updatedBy='林文凯';
        }
      });
      persistRecords();
      notifyHost('ds:data');
      if(fromDetail&&current){
        current=records.network.find(r=>r.id===current.id)||current;
        openDetail(current.id);
      }else{
        if(lk&&lk.clearSel)lk.clearSel();
        mountList();
      }
      toast('已转移至代理商「'+picked.name+'」并更新编码 '+picked.code);
    };
    const input=relationPicker.querySelector('input');input.value='';
    renderRelationOptions();
    relationPicker.hidden=false;
    input.focus();
  }
  function syncDealerCodeField(sourceLabel,codeVal){
    const targetLabel=sourceLabel==='代理商'?'代理商编码':sourceLabel==='代理商名称'?'代理商编码':'';
    if(!targetLabel)return;
    const lbl=Array.from(document.querySelectorAll('#form-body .form-field label')).find(el=>(el.dataset.rawLabel||'')===targetLabel);
    const inp=lbl&&lbl.parentElement?lbl.parentElement.querySelector('input'):null;
    if(inp)inp.value=codeVal||'';
  }
  function confirmRelation(){
    if(!relationTarget)return;
    if(relationCustomCallback&&relationPickedRow){
      const cb=relationCustomCallback, picked=relationPickedRow;
      closeRelationPicker();
      cb(picked);
      return;
    }
    if(!relationHost)return;
    const host=relationHost, label=host.dataset.relationLabel||'';
    host.dataset.value=relationTarget;
    const value=host.querySelector('.relation-value');
    value.textContent=relationTarget;
    value.classList.remove('empty');
    host.setAttribute('aria-label',label+'：'+relationTarget+'，点击更换');
    const code=relationPickedRow?relationPickedRow.code:'';
    if(code)syncDealerCodeField(label,code);
    closeRelationPicker();
    host.focus();
  }
  relationPicker.querySelector('input').addEventListener('input',e=>renderRelationOptions(e.target.value));
  relationPicker.querySelector('.relation-confirm').onclick=confirmRelation;
  relationPicker.querySelector('.relation-cancel').onclick=closeRelationPicker;
  relationPicker.querySelector('.relation-picker-close').onclick=closeRelationPicker;
  document.addEventListener('pointerdown',e=>{if(!relationPicker.hidden&&!relationPicker.contains(e.target)&&!e.target.closest('[data-object-picker]')&&!e.target.closest('[data-transfer-trigger]'))closeRelationPicker();});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!apDrawerMask.hidden){closeApDrawer();return;}
      if(!actionModal.hidden){closeActionModal();return;}
      if(!relationPicker.hidden){const target=relationHost;closeRelationPicker();target?.focus();}
    }
  });

  /* ── 流通网点审批流查看面板（复用标准 ApprovalPanel 组件） ── */
  const apDrawerMask=document.createElement('div');
  apDrawerMask.className='ca-ap-mask';
  apDrawerMask.hidden=true;
  apDrawerMask.setAttribute('role','dialog');
  apDrawerMask.setAttribute('aria-modal','true');
  apDrawerMask.innerHTML='<aside class="ca-ap-drawer"><header class="ca-ap-head"><div class="ca-ap-head-l"><h3>审批流程</h3><span class="ca-ap-code" id="ca-ap-code"></span></div><button type="button" class="ca-modal-close" id="ca-ap-close" aria-label="关闭">×</button></header><div class="ca-ap-body"><div class="approval-panel" id="ca-ap-host"></div></div></aside>';
  document.body.appendChild(apDrawerMask);

  function closeApDrawer(){apDrawerMask.hidden=true;}
  $('#ca-ap-close').onclick=closeApDrawer;
  apDrawerMask.addEventListener('click',e=>{if(e.target===apDrawerMask)closeApDrawer();});

  function networkFlowsFor(rec){
    if(!rec)return [];
    if(Array.isArray(rec.approvalFlows)&&rec.approvalFlows.length)return rec.approvalFlows;
    const code=rec.code||rec.id||'WD26110001';
    const initUser=rec.repName||'林文凯';
    const approver=rec.channelManager||'陈志远';
    const dept=rec.region||'华东大区';
    const created=rec.created||'2026-08-18 10:10';
    const isPending=rec.networkState==='待审批';
    const list=[];
    if(isPending||rec.changeReason&&rec.changeReason!=='—'){
      const active=isPending;
      list.push({
        flowNo:'WF-'+code+'-02',
        content:active?('流通网点准入审批：'+rec.name):('网点信息变更：'+(rec.changeReason||'更新资料')),
        status:active?'审批中':'已通过',
        initiator:rec.changeBy&&rec.changeBy!=='—'?rec.changeBy:initUser,
        dept:dept,
        startedAt:rec.updated||'2026-11-01 09:20',
        updatedAt:rec.updated||'2026-11-01 16:45',
        endTime:active?'—':(rec.updated||'2026-11-01 16:45'),
        nodes:active
          ?[
              {role:'发起申请',name:initUser,dept:dept,status:'done',st:'已提交',time:created,opinion:'提交流通网点申请资料'},
              {role:'渠道经理审批',name:approver,dept:dept,status:'doing',st:'审批中',time:'',opinion:''}
            ]
          :[
              {role:'发起申请',name:rec.changeBy&&rec.changeBy!=='—'?rec.changeBy:initUser,dept:dept,status:'done',st:'已提交',time:(rec.changeDate||'2026-10-22')+' 09:30',opinion:rec.changeReason||'提交网点变更'},
              {role:'渠道经理审批',name:approver,dept:dept,status:'done',st:'已通过',time:rec.updated||'2026-11-01 16:45',opinion:'核验门头与上样照片无误，同意通过'}
            ]
      });
    }
    list.push({
      flowNo:'WF-'+code+'-01',
      content:'流通网点建档准入：'+rec.name,
      status:rec.networkState==='待提交'?'已驳回':'已通过',
      initiator:initUser,
      dept:dept,
      startedAt:created,
      updatedAt:created.slice(0,10)+' 15:40',
      endTime:created.slice(0,10)+' 15:40',
      nodes:[
        {role:'发起申请',name:initUser,dept:dept,status:'done',st:'已提交',time:created,opinion:'提报网点基础资料与门头影像'},
        {role:'渠道经理审批',name:approver,dept:dept,status:rec.networkState==='待提交'?'reject':'done',st:rec.networkState==='待提交'?'已驳回':'已通过',time:created.slice(0,10)+' 15:40',opinion:rec.networkState==='待提交'?'上样照片需补充清晰陈列全景':'资料齐全，准入通过'}
      ]
    });
    rec.approvalFlows=list;
    return list;
  }

  function mountNetworkApprovalPanel(host,rec,flow,onUpdated){
    if(!window.ApprovalPanel||typeof window.ApprovalPanel.mount!=='function'){
      host.innerHTML='<div style="padding:16px;color:var(--muted)">审批流组件未加载</div>';
      return;
    }
    const isDoing=flow.status==='审批中';
    ApprovalPanel.mount(host,{
      initiator:flow.initiator,
      dept:flow.dept,
      time:flow.startedAt,
      sourceLabel:'流通网点审批',
      status:flow.status,
      subject:flow.content,
      subjectShort:'流通网点',
      code:flow.flowNo,
      readonly:!isDoing,
      nodes:flow.nodes,
      transferCandidates:['陈志远（华南大区总监）','王晓宁（华东大区总监）','刘振东（西南大区总监）','林文凯（总部运营）'],
      onApprove:note=>{
        const ts=nowStr();
        flow.status='已通过';
        flow.updatedAt=ts;
        flow.endTime=ts;
        const doingNode=flow.nodes.find(n=>n.status==='doing');
        if(doingNode){doingNode.status='done';doingNode.st='已通过';doingNode.time=ts;doingNode.opinion=note||'同意';}
        if(rec.networkState==='待审批')rec.networkState='生效';
        rec.updated=ts;
        rec.updatedBy='林文凯';
        persistRecords();
        notifyHost('ds:data');
        if(typeof onUpdated==='function')onUpdated();
        toast('审批已通过');
      },
      onReject:note=>{
        const ts=nowStr();
        flow.status='已驳回';
        flow.updatedAt=ts;
        flow.endTime=ts;
        const doingNode=flow.nodes.find(n=>n.status==='doing');
        if(doingNode){doingNode.status='reject';doingNode.st='已驳回';doingNode.time=ts;doingNode.opinion=note||'不同意';}
        if(rec.networkState==='待审批')rec.networkState='待提交';
        rec.updated=ts;
        rec.updatedBy='林文凯';
        persistRecords();
        notifyHost('ds:data');
        if(typeof onUpdated==='function')onUpdated();
        toast('已驳回该审批流程');
      },
      onTransfer:toName=>{
        const ts=nowStr();
        flow.updatedAt=ts;
        const idx=flow.nodes.findIndex(n=>n.status==='doing');
        if(idx>=0){
          const prev=flow.nodes[idx].name;
          flow.nodes.splice(idx,0,{role:'转办',from:prev,to:toName,status:'done',st:'转办',time:ts});
          flow.nodes[idx+1].name=toName;
        }
        persistRecords();
        if(typeof onUpdated==='function')onUpdated();
        toast('已转办给 '+toName);
      },
      onRecall:()=>{
        const ts=nowStr();
        flow.status='已撤回';
        flow.updatedAt=ts;
        flow.endTime=ts;
        persistRecords();
        notifyHost('ds:data');
        if(typeof onUpdated==='function')onUpdated();
        toast('已撤回该审批流程');
      }
    });
  }

  function openNetworkApprovalFlow(rec,flowNo){
    const flows=networkFlowsFor(rec);
    const flow=flows.find(f=>f.flowNo===flowNo)||flows[0];
    if(!flow)return;
    $('#ca-ap-code').textContent=flow.flowNo;
    apDrawerMask.hidden=false;
    mountNetworkApprovalPanel($('#ca-ap-host'),rec,flow,()=>{
      openNetworkApprovalFlow(rec,flow.flowNo);
      openDetail(rec.id,true);
    });
  }

  function loadType(k,updateUrl=true){
    if(!allowedKinds.includes(k))k=allowedKinds[0];
    kind=k;current=null;detailTab=0;
    if(updateUrl)history.replaceState(null,'','?type='+k);
    $('#detail-view').style.display='none';
    $('#form-view').style.display='none';
    $('#list-view').style.display='block';
    $('#page-title').textContent=types[k].label;
    $('#global-tab').textContent=types[k].label;
    $$('[data-customer-asset-link]').forEach(a=>a.classList.toggle('on',a.dataset.customerAssetLink===k));
    if(!isEmbed())mountList();
  }

  function filterDefs(k){
    const d=types[k];
    const opts={
      storeType:SELECT_OPTIONS['店态'].map(x=>[x,x]),
      channel:selectOptsFor('客户渠道').map(x=>[x,x]),
      operate:selectOptsFor('经营状态').map(x=>[x,x]),
      state:SELECT_OPTIONS['状态'].map(x=>[x,x]),
      bathGrade:SELECT_OPTIONS['卫浴门店分级'].map(x=>[x,x]),
      tileGrade:SELECT_OPTIONS['瓷砖门店分级'].map(x=>[x,x]),
      networkType:SELECT_OPTIONS['网点类型'].map(x=>[x,x]),
      bizType:SELECT_OPTIONS['经营类型'].map(x=>[x,x]),
      attribute:SELECT_OPTIONS['区域属性'].map(x=>[x,x]),
      networkState:[['生效','生效'],['失效','失效'],['待审批','待审批'],['待提交','待提交']],
      intentChannel:MULTI_OPTIONS['适用渠道'].map(x=>[x,x]),
      brand:SELECT_OPTIONS['竞品品牌（卫浴）'].map(x=>[x,x]),
      visitProgress:SELECT_OPTIONS['拜访进度'].map(x=>[x,x]),
      districtFormat:SELECT_OPTIONS['商圈业态'].map(x=>[x,x]),
      oaStatus:[['已通过','已通过'],['审批中','审批中'],['已驳回','已驳回'],['待提交','待提交']],
      marketLevel:SELECT_OPTIONS['市场等级'].map(x=>[x,x]),
      isMainUrban:SELECT_OPTIONS['是否主城区'].map(x=>[x,x]),
      recordState:SELECT_OPTIONS['记录状态'].map(x=>[x,x])
    };
    const searchLabel=k==='network'?'网点名称':k==='intent'?'客户名称':k==='business_district'?'商圈名称':k==='market_level_config'?'省/市/区/乡镇':'门店名称';
    const searchPh=k==='network'
      ?'搜索网点名称、编码、代理商或地址'
      :k==='intent'
        ?'搜索客户名称、编码、联系人、手机号或地址'
        :k==='business_district'
          ?'搜索商圈名称、编码、负责人或城市'
          :k==='market_level_config'
            ?'搜索省、市、区/县或乡镇'
            :'搜索门店名称、编码或地址';
    const map={
      q:{type:'text',label:searchLabel,opts:[],placeholder:searchPh},
      storeType:{type:'enum',label:'店态',opts:opts.storeType},
      channel:k==='intent'
        ?{type:'enum',label:'适用渠道',opts:opts.intentChannel,match:(r,v)=>{
            const arr=Array.isArray(v)?v.map(String):[String(v)];
            if(!arr.length)return true;
            const chs=Array.isArray(r.channels)&&r.channels.length
              ?r.channels
              :String(r.channel||'').split(/[、,，]+/).map(s=>s.trim()).filter(Boolean);
            return chs.some(x=>arr.includes(x));
          }}
        :{type:'enum',label:'客户渠道',opts:opts.channel},
      brand:{type:'enum',label:'竞品品牌（卫浴）',opts:opts.brand},
      visitProgress:{type:'enum',label:'拜访进度',opts:opts.visitProgress},
      operate:{type:'enum',label:'经营状态',opts:opts.operate},
      state:{type:'enum',label:'状态',opts:opts.state},
      bathGrade:{type:'enum',label:'卫浴门店分级',opts:opts.bathGrade},
      tileGrade:{type:'enum',label:'瓷砖门店分级',opts:opts.tileGrade},
      networkType:{type:'enum',label:'网点类型',opts:opts.networkType},
      bizType:{type:'enum',label:'经营类型',opts:opts.bizType},
      attribute:{type:'enum',label:'区域属性',opts:opts.attribute},
      networkState:{type:'enum',label:'网点状态',opts:opts.networkState},
      districtFormat:{type:'enum',label:'商圈业态',opts:opts.districtFormat},
      oaStatus:{type:'enum',label:'OA 审批状态',opts:opts.oaStatus},
      marketLevel:{type:'enum',label:'市场等级',opts:opts.marketLevel},
      isMainUrban:{type:'enum',label:'是否主城区',opts:opts.isMainUrban},
      recordState:{type:'enum',label:'状态',opts:opts.recordState}
    };
    return d.filters.map(f=>({k:f==='q'?'name':f,flt:map[f]}));
  }

  function stateToneClass(val){
    if(val==='生效'||val==='已通过'||val==='正常')return 'done';
    if(val==='待审批'||val==='待提交'||val==='审批中'||val==='审核中'||val==='变更中')return 'run';
    return 'wait';
  }

  function mountList(){
    if(lk&&lk.destroy)lk.destroy();
    $('#cols-slot').innerHTML='';
    const d=types[kind], defs=filterDefs(kind), fltMap={};
    defs.forEach(x=>fltMap[x.k]=x.flt);
    const cols=d.list.map(([key,title,w])=>({
      k:key,t:title,w,flt:fltMap[key],
      cell:r=>{
        if(key==='name'||key==='fullArea')return '<span style="font-weight:600">'+esc(r[key])+'</span>';
        if(key==='brand'&&r.brand==='其他'&&r.brandOther)return esc('其他（'+r.brandOther+'）');
        if(key==='state'||key==='networkState'||key==='oaStatus'||key==='recordState')return '<span class="lk-st '+stateToneClass(r[key])+'"><i></i>'+esc(r[key]||'—')+'</span>';
        return esc(r[key]||'—');
      },
      text:r=>(key==='brand'&&r.brand==='其他'&&r.brandOther)?('其他（'+r.brandOther+'）'):(r[key]||'—')
    }));
    ListKit.auditCols({skip:['up'],editor:'updatedBy'}).forEach(c=>cols.push(c));
    cols.push({
      k:'ops',t:'操作',w:'116px',align:'right',pin:'last',
      cell:r=>'<div class="lk-acts"><button class="lk-a pri" type="button" data-ca-view="'+esc(r.id)+'">查看</button><button class="lk-a" type="button" data-ca-edit="'+esc(r.id)+'">编辑</button></div>'
    });
    const searchLabel=kind==='network'?'网点名称':kind==='intent'?'客户名称':kind==='business_district'?'商圈名称':kind==='market_level_config'?'省/市/区/乡镇':'门店名称';
    const searchPh=kind==='network'
      ?'搜索网点名称、编码、代理商或地址'
      :kind==='intent'
        ?'搜索客户名称、编码、联系人、手机号或地址'
        :kind==='business_district'
          ?'搜索商圈名称、编码、负责人或城市'
          :kind==='market_level_config'
            ?'搜索省、市、区/县或乡镇'
            :'搜索门店名称、编码或地址';
    const batchActs=[];
    if(tenantId==='bath'&&(kind==='retail'||kind==='home')){
      batchActs.push({label:'批量设置门店级别',onClick:rows=>openBathGradeModal(rows,false)});
    }
    if(tenantId==='bath'&&kind==='network'){
      batchActs.push({label:'批量网点转移',onClick:rows=>openAgentTransferPicker(rows,false)});
    }
    if(tenantId==='tile'&&kind==='market_level_config'){
      batchActs.push({label:'批量作废',onClick:rows=>openVoidMarketConfigModal(rows,false)});
    }
    lk=ListKit.mount({
      el:'#lk',key:'customer-assets-'+tenantId+'-'+kind,name:d.label,rows:()=>records[kind],
      select:true,rowKey:r=>r.id,onRowClick:r=>openDetailDrawer(r.id),
      colsBtn:'#cols-slot',exportBtn:false,
      search:{label:searchLabel,keys:d.search,ph:searchPh},
      filters:defs.filter(x=>x.k!=='name').map(x=>x.k),
      batch:batchActs,
      columns:cols,pageSize:20
    });
  }

  function calcSurviveYears(startDate,closeDate){
    if(!startDate||!closeDate)return '';
    const s=new Date(startDate), e=new Date(closeDate);
    if(isNaN(s.getTime())||isNaN(e.getTime()))return '';
    const diff=(e.getTime()-s.getTime())/(1000*60*60*24);
    if(diff<0)return '0.00';
    return (diff/365).toFixed(2);
  }
  function parseDivisionFromText(text){
    const s=String(text||'').trim();
    const res={province:'',city:'',district:'',town:''};
    const pm=s.match(/(北京市|上海市|天津市|重庆市|[^省市区县]+省|[^省市区县]+自治区)/);
    if(pm)res.province=pm[1];
    const rest1=pm?s.slice(s.indexOf(pm[1])+pm[1].length):s;
    const cm=rest1.match(/([^省市区县镇]+市|[^省市区县镇]+州)/);
    if(cm)res.city=cm[1];
    else if(/^(北京市|上海市|天津市|重庆市)$/.test(res.province))res.city=res.province;
    const rest2=cm?rest1.slice(rest1.indexOf(cm[1])+cm[1].length):rest1;
    const dm=rest2.match(/([^市区县镇]+?(?:高新区|新区|区|县|市))/);
    if(dm)res.district=dm[1];
    const rest3=dm?rest2.slice(rest2.indexOf(dm[1])+dm[1].length):rest2;
    const tm=rest3.match(/([^街道镇乡]+?(?:街道|镇|乡))/);
    if(tm)res.town=tm[1];
    return res;
  }
  function matchMarketConfig(prov,city,district,town){
    const norm=s=>String(s||'').trim().replace(/[省市区县镇乡]$/,'');
    const p=(prov||'').trim(), c=(city||'').trim(), d=(district||'').trim(), t=(town||'').trim();
    if(!p&&!c&&!d&&!t)return {marketLevel:'未列市场',isMainUrban:'非主城区',source:'默认未匹配'};
    const active=(records.market_level_config||[]).filter(r=>r.recordState==='生效');
    const eq=(a,b)=>!b||(a===b)||norm(a)===norm(b);
    /* 1. 最细粒度：乡镇/街道级（生效记录） */
    if(t){
      const hitT=active.find(r=>r.town&&(r.town===t||t.includes(norm(r.town))||r.town.includes(norm(t)))&&eq(r.city,c)&&eq(r.province,p));
      if(hitT)return {marketLevel:hitT.marketLevel,isMainUrban:hitT.isMainUrban,source:'市场等级配置·乡镇级（'+hitT.fullArea+'）'};
    }
    /* 2. 中粒度：区/县级（不含乡镇的生效记录） */
    if(d){
      const hitD=active.find(r=>!r.town&&r.district&&(r.district===d||d.includes(norm(r.district))||r.district.includes(norm(d)))&&eq(r.city,c)&&eq(r.province,p));
      if(hitD)return {marketLevel:hitD.marketLevel,isMainUrban:hitD.isMainUrban,source:'市场等级配置·区县级（'+hitD.fullArea+'）'};
    }
    /* 3. 粗粒度：市级（不含区县与乡镇的生效记录） */
    if(c){
      const hitC=active.find(r=>!r.town&&!r.district&&r.city&&(r.city===c||c.includes(norm(r.city))||r.city.includes(norm(c)))&&eq(r.province,p));
      if(hitC)return {marketLevel:hitC.marketLevel,isMainUrban:hitC.isMainUrban,source:'市场等级配置·市级（'+hitC.fullArea+'）'};
    }
    if(/(北京|上海|广州|深圳)/.test(c||p))return {marketLevel:'超一级',isMainUrban:'主城区',source:'默认兜底规则'};
    return {marketLevel:'未列市场',isMainUrban:'非主城区',source:'未匹配到生效市场等级配置'};
  }
  function linkedStoresFor(bd){
    if(!bd)return [];
    return records.tile_store.filter(s=>(bd.relatedStores||[]).includes(s.name));
  }
  function openCloseDistrictModal(bd){
    if(!bd)return;
    const openStores=linkedStoresFor(bd).filter(s=>s.operate!=='已关闭');
    if(openStores.length){
      openActionModal({
        title:'无法关闭商圈',
        confirmText:'知道了',
        bodyHtml:'<div class="ca-modal-tip" style="background:#FFF1F1;border:1px solid #FADCDC;color:#303133">该商圈下仍有 <b>'+openStores.length+'</b> 家未关闭的关联门店，请先关闭全部关联门店后再执行商圈关闭：<br><br>'+
          openStores.map(s=>'• <b>'+esc(s.name)+'</b>（'+esc(s.code)+' · 状态：'+esc(s.operate||'经营中')+'）').join('<br>')+'</div>',
        onConfirm:()=>closeActionModal()
      });
      return;
    }
    const defCloseDate=bd.closeDate||todayStr();
    const defYears=calcSurviveYears(bd.startDate,defCloseDate);
    let closePhotoVal=bd.closePhoto||'';
    openActionModal({
      title:'关闭商圈',
      confirmText:'确认关闭',
      bodyHtml:
        '<div class="ca-modal-tip">正在关闭商圈：<b>'+esc(bd.name)+'</b>（'+esc(bd.code||bd.id)+'），关闭后经营状态将变更为「已关闭」。</div>'+
        '<div class="ca-modal-field"><label><span class="req">*</span>商圈关闭原因</label>'+
          '<select id="ca-close-reason"><option value="">请选择商圈关闭原因</option>'+
          SELECT_OPTIONS['商圈关闭原因'].map(r=>'<option value="'+esc(r)+'"'+(bd.closeReason===r?' selected':'')+'>'+esc(r)+'</option>').join('')+
          '</select></div>'+
        '<div class="ca-modal-field"><label><span class="req">*</span>商圈关闭日期</label>'+
          '<input type="date" id="ca-close-date" value="'+esc(defCloseDate)+'" style="height:36px;padding:0 10px;border:1px solid var(--line2);border-radius:4px"></div>'+
        '<div class="ca-modal-field"><label><span class="req">*</span>商圈关闭照片</label>'+
          '<input type="file" id="ca-close-photo-inp" accept="image/*" style="height:36px;padding:5px 8px;border:1px solid var(--line2);border-radius:4px;font-size:13px">'+
          '<span id="ca-close-photo-name" style="font-size:12px;color:var(--muted)">'+(closePhotoVal?'已选照片：'+esc(closePhotoVal):'请上传商圈关闭现场照片')+'</span></div>'+
        '<div class="ca-modal-field"><label>商圈存续年限（年）</label>'+
          '<input type="text" id="ca-close-years" readonly value="'+esc(defYears)+'" placeholder="按（关闭日期 - 开始经营时间）/ 365 自动计算" style="height:36px;padding:0 10px;border:1px solid var(--line2);border-radius:4px;background:#F5F7FA;color:var(--secondary)"></div>',
      onConfirm:()=>{
        const reason=($('#ca-close-reason')?.value||'').trim();
        const cDate=($('#ca-close-date')?.value||'').trim();
        const years=($('#ca-close-years')?.value||'').trim();
        if(!reason){toast('请选择商圈关闭原因');return;}
        if(!cDate){toast('请填写商圈关闭日期');return;}
        if(!closePhotoVal){toast('请上传商圈关闭照片');return;}
        const ts=nowStr();
        const target=records.business_district.find(r=>r.id===bd.id)||bd;
        target.operate='已关闭';
        target.closeReason=reason;
        target.closeDate=cDate;
        target.closePhoto=closePhotoVal;
        target.surviveYears=years||calcSurviveYears(target.startDate,cDate);
        target.updated=ts;
        target.updatedBy='林文凯';
        persistRecords();
        notifyHost('ds:data');
        closeActionModal();
        current=target;
        openDetail(target.id);
        toast('已关闭商圈：'+target.name);
      }
    });
    const dInp=$('#ca-close-date'), yInp=$('#ca-close-years'), pInp=$('#ca-close-photo-inp'), pName=$('#ca-close-photo-name');
    if(dInp&&yInp){
      dInp.onchange=()=>{yInp.value=calcSurviveYears(bd.startDate,dInp.value);};
    }
    if(pInp){
      pInp.onchange=()=>{
        const f=pInp.files&&pInp.files[0];
        if(f){
          closePhotoVal=f.name;
          if(pName)pName.textContent='已选照片：'+closePhotoVal;
        }
      };
    }
  }

  /* 市场等级配置作废弹窗（支持列表批量 & 详情单条） */
  function openVoidMarketConfigModal(targetRows,fromDetail){
    if(!targetRows||!targetRows.length){
      toast('请先勾选需要作废的配置记录');
      return;
    }
    const activeRows=targetRows.filter(r=>r.recordState!=='作废');
    if(!activeRows.length){
      toast('所选记录已处于作废状态');
      return;
    }
    const tipText=fromDetail
      ?('确认将市场等级配置 <b>'+esc(activeRows[0].fullArea||[activeRows[0].province,activeRows[0].city,activeRows[0].district,activeRows[0].town].filter(Boolean).join(''))+'</b> 作废？作废后将不再参与商圈市场等级匹配。')
      :('已勾选 <b>'+targetRows.length+'</b> 条市场等级配置（其中可作废 <b>'+activeRows.length+'</b> 条），确认后状态将变更为「作废」且不再参与商圈匹配。');
    openActionModal({
      title:fromDetail?'作废市场等级配置':'批量作废市场等级配置',
      confirmText:'确认作废',
      bodyHtml:'<div class="ca-modal-tip">'+tipText+'</div>',
      onConfirm:()=>{
        const ts=nowStr();
        const ids=new Set(activeRows.map(r=>r.id));
        records.market_level_config.forEach(r=>{
          if(ids.has(r.id)){
            r.recordState='作废';
            r.updated=ts;
            r.updatedBy='林文凯';
          }
        });
        persistRecords();
        notifyHost('ds:data');
        closeActionModal();
        if(fromDetail&&current){
          current=records.market_level_config.find(r=>r.id===current.id)||current;
          openDetail(current.id);
        }else{
          if(lk&&lk.clearSel)lk.clearSel();
          mountList();
        }
        toast('已作废 '+activeRows.length+' 条市场等级配置');
      }
    });
  }

  /* 严格映射每个对象的表单字段值 */
  function lookupFields(r){
    const k=kind;
    if(k==='retail'||k==='home'){
      return {
        '基本信息':{
          '门店名称':r.name,'门店编码':r.code,'客户渠道':r.channel,'店面性质':r.nature,'店态':r.storeType,
          '经营状态':r.operate,'状态':r.state,'店面渠道':r.storeChannel,'卫浴门店分级':r.bathGrade,
          '所属经销商':r.dealer,'门店建档时间':r.archive,'门店东鹏展示面积（㎡）':r.area
        },
        '经营地址':{
          '国家':r.country,'省':r.province,'市':r.city,'区':r.district,'乡镇':r.town,'定位':r.location,'详细地址':r.addr
        },
        '客户信息':{
          '代理商':r.agent,'代理商编码':r.agentCode,'公司营业执照全称':r.license,'法人代表':r.legal,
          '法人联系电话':r.phone,'大区':r.region,'大区总':r.regionHead,'店长姓名':r.manager,
          '店长联系方式':r.managerPhone,'设计面积（㎡）':r.designArea
        },
        '系统信息':{
          '创建人':r.creator,'创建时间':r.created,'最后修改人':r.updatedBy,'最后修改时间':r.updated
        }
      };
    }
    if(k==='network'){
      const f0=(typeof networkFlowsFor==='function'?networkFlowsFor(r):[])[0]||null;
      const lastNode=f0&&Array.isArray(f0.nodes)?f0.nodes[f0.nodes.length-1]:null;
      return {
        '网点基础信息':{
          '网点名称':r.name,'网点编码':r.code,'网点联系人':r.contact,'网点联系电话':r.contactPhone,
          '是否东鹏网点':r.isDongpeng,'网点类型':r.networkType,'经营类型':r.bizType,'主营卫浴品牌':r.mainBrand,
          '水电工资源':r.plumber,'区域属性':r.attribute,'网点状态':r.networkState,'经销商业务员':r.repName
        },
        '网点影像资料':{
          '门头照片':r.signPhoto,'网点照片':r.networkPhoto,'上样照片':r.samplePhoto
        },
        '网点地址':{
          '国家':r.country,'省':r.province,'市':r.city,'区':r.district,'乡镇':r.town,'定位':r.location,'详细地址':r.addr
        },
        '网点归属':{
          '代理商名称':r.dealerName,'代理商编码':r.dealerCode,'所属大区':r.region,'渠道经理':r.channelManager,'线组业务':r.lineSales
        },
        '审批信息':{
          '审批状态':(f0&&f0.status)||r.networkState||'—',
          '审批流程编号':(f0&&f0.flowNo)||'—',
          '审批人':(lastNode&&lastNode.name)||r.channelManager||'—',
          '审批时间':(lastNode&&lastNode.time)||'—'
        },
        '其他信息':{
          '创建人':r.creator,'创建时间':r.created,'网点变更申请人':r.changeBy,'网点变更原因':r.changeReason,
          '网点变更日期':r.changeDate,'最后修改人':r.updatedBy,'最后修改时间':r.updated
        }
      };
    }
    if(k==='intent'){
      const base={
        '客户名称':r.name,'客户编码':r.code,'适用渠道':r.channel,'竞品品牌（卫浴）':r.brand
      };
      if(r.brand==='其他'||r.brandOther)base['其他品牌说明']=r.brandOther||'';
      base['拜访进度']=r.visitProgress;
      base['状态']=r.state;
      return {
        '基本信息':base,
        '联系与归属':{
          '企业联系人':r.contact,'联系电话':r.phone,'负责人':r.owner,'所属部门':r.department
        },
        '地区与地址':{
          '省':r.province,'市':r.city,'区':r.district,'定位':r.location,'详细地址':r.addr
        },
        '系统信息':{
          '创建人':r.creator,'创建时间':r.created,'最后修改人':r.updatedBy,'最后修改时间':r.updated
        }
      };
    }
    if(k==='tile_store'){
      return {
        '基础信息':{
          '门店名称':r.name,'店面编码':r.code,'经营状态':r.operate,'状态':r.state,'门店建档时间':r.archive
        },
        '渠道与客户归属':{
          '所属经销商':r.dealer,'客户编码':r.custCode,'公司营业执照全称':r.license,'法人代表':r.legal,
          '法人联系电话':r.phone,'负责业务员':r.salesRep,'大区':r.region,'大区总':r.regionHead,
          '店面渠道':r.storeChannel,'代理商':r.agent,'代理商编码':r.agentCode,'客户渠道':r.channel,'客户渠道编码':r.channelCode
        },
        '经营与面积':{
          '最近一次全面装修完成时间':r.renovationDate,'店态':r.storeType,'店面性质':r.nature,
          '门店东鹏展示面积（㎡）':r.area,'店长姓名':r.manager,'店长联系方式':r.managerPhone,
          '设计面积（㎡）':r.designArea,'瓷砖门店分级':r.tileGrade
        },
        '地址与定位':{
          '国家':r.country,'省':r.province,'市':r.city,'区/县':r.district,'详细地址':r.addr,'定位经度':r.lng,'定位纬度':r.lat
        },
        '系统信息':{
          '创建人':r.creator,'创建时间':r.created,'最后修改人':r.updatedBy,'最后修改时间':r.updated
        }
      };
    }
    if(k==='market_level_config'){
      return {
        '基本信息':{
          '省':r.province,'市':r.city,'区/县':r.district,'乡镇':r.town,
          '市场等级':r.marketLevel,'是否主城区':r.isMainUrban
        },
        '系统信息':{
          '创建人':r.creator,'创建时间':r.created,'最后修改人':r.updatedBy,'最后修改时间':r.updated
        }
      };
    }
    /* business_district：商圈档案（精简布局 + 地区定位关联市场等级 + 归属信息下沉） */
    const bdGroups={
      '基本信息':{
        '商圈名称':r.name,'经营状态':r.operate,'商圈照片（门头照）':r.signPhoto,'商圈业态':r.districtFormat
      },
      '经营信息':{
        '商圈开始经营时间':r.startDate,'商圈面积(㎡)':r.area,'商圈平均租金':r.avgRent,
        '马可波罗':r.marcoPolo,'诺贝尔':r.nabel,'蒙娜丽莎':r.monalisa
      },
      '地区定位':{
        '定位':r.location,'国家':r.country,'省':r.province,'市':r.city,'区':r.district,'乡镇':r.town,
        '详细地址':r.addr,'市场等级':r.marketLevel,'是否主城区':r.isMainUrban
      },
      '归属信息':{
        '负责人':r.owner,'运营中心':r.opCenter,'零售组':r.retailGroup,'线组':r.lineGroup
      }
    };
    if(r.operate==='已关闭'||r.closeDate||r.closeReason||r.closePhoto){
      bdGroups['关闭信息']={
        '商圈关闭原因':r.closeReason||'','商圈关闭日期':r.closeDate||'','商圈关闭照片':r.closePhoto||'','商圈存续年限':r.surviveYears!=null&&r.surviveYears!==''?r.surviveYears:calcSurviveYears(r.startDate,r.closeDate)
      };
    }
    bdGroups['审批信息']={
      'OA 审批状态':r.oaStatus||'—',
      '审批流程':'DTC039 商圈准入审批',
      '审批人':r.updatedBy||'陈志远',
      '审批时间':r.oaStatus==='已通过'?(r.updated||'—'):'—'
    };
    bdGroups['系统信息']={
      '商圈编码':r.code,'最后修改人':r.updatedBy,'最后修改时间':r.updated
    };
    return bdGroups;
  }

  function statusMeta(k,r){
    if(k==='retail'||k==='home'||k==='tile_store'||k==='intent'){
      return {t:r.state||'—',tone:r.state==='生效'?'ok':'mute'};
    }
    if(k==='market_level_config'){
      return {t:r.recordState||'—',tone:(r.recordState==='生效'||r.recordState==='正常')?'ok':(r.recordState==='审核中'||r.recordState==='变更中')?'run':'mute'};
    }
    if(k==='network'){
      return {t:r.networkState||'—',tone:r.networkState==='生效'?'ok':(r.networkState==='待审批'||r.networkState==='待提交')?'warn':'mute'};
    }
    return {t:r.oaStatus||'—',tone:r.oaStatus==='已通过'?'ok':r.oaStatus==='审批中'?'warn':'mute'};
  }

  function hostDrawer(){
    try{
      if(window.top&&window.top.DSDrawer)return window.top.DSDrawer;
    }catch(e){}
    try{
      if(window.parent&&window.parent.DSDrawer)return window.parent.DSDrawer;
    }catch(e){}
    return window.DSDrawer||null;
  }
  function drawerSubHtml(code,statusText,tone){
    const dr=hostDrawer()||window.DSDrawer;
    const stHtml=statusText&&dr&&dr.st?dr.st(statusText,tone||'mute'):'';
    return (code?'<span class="lk-mono">'+esc(code)+'</span>':'')+stHtml;
  }
  function drawerSubFor(r){
    if(!r)return '';
    const m=statusMeta(kind,r);
    return drawerSubHtml(r.code||r.id,m.t,m.tone);
  }
  function genericRelatedRows(tabName,rec){
    const baseCode=(rec&&(rec.code||rec.id))||'REC';
    const targetName=(rec&&(rec.fullArea||rec.name))||'当前档案';
    const owner=(rec&&(rec.owner||rec.sales||rec.updatedBy))||'林文凯';
    const upd=(rec&&rec.updated)||'2026-11-10 09:26';
    if(tabName==='任务'||tabName==='任务明细'){
      return [
        {code:baseCode+'-RW01',content:targetName+' · 周期巡检与上样打卡',status:'进行中',tone:'run',owner:owner,created:'2026-11-01 09:00',updated:upd,target:targetName,desc:'按月度巡店计划完成门店/网点基础信息核验与陈列拍照打卡。'},
        {code:baseCode+'-RW02',content:targetName+' · 建档核查与资料完善',status:'已完成',tone:'ok',owner:owner,created:'2026-10-18 14:15',updated:'2026-11-08 16:20',target:targetName,desc:'完成基础档案资料复核、定位校对及负责人确认。'}
      ];
    }
    return [
      {code:baseCode+'-01',content:tabName+'记录',status:'正常',tone:'ok',owner:owner,created:'2026-11-01 09:00',updated:upd,target:targetName,desc:tabName+'关联业务明细记录。'},
      {code:baseCode+'-02',content:'最近业务变更',status:'已完成',tone:'ok',owner:owner,created:'2026-10-20 10:30',updated:'2026-11-08 16:20',target:targetName,desc:'最近一次关联业务变更与档案同步记录。'}
    ];
  }
  function openDetailDrawer(id){
    const r=records[kind].find(x=>x.id===id);
    if(!r)return;
    if(!window.DSDrawer||isEmbed()){openDetail(id);return;}
    DSDrawer.open({
      title:r.fullArea||r.name||types[kind].label,
      side:'right',
      sub:drawerSubFor(r),
      src:'客户资产.html?type='+encodeURIComponent(kind)+'&record='+encodeURIComponent(id)
    });
  }
  function openCreateDrawer(){
    if(!window.DSDrawer||isEmbed()){current=null;openForm(false);return;}
    DSDrawer.open({
      title:'新建'+types[kind].label,
      side:'right',
      src:'客户资产.html?type='+encodeURIComponent(kind)+'&mode=create'
    });
  }
  function openEditDrawer(id){
    const r=records[kind].find(x=>x.id===id);
    if(!r)return;
    if(!window.DSDrawer||isEmbed()){current=r;openForm(true);return;}
    DSDrawer.open({
      title:'编辑'+types[kind].label,
      side:'right',
      sub:drawerSubFor(r),
      src:'客户资产.html?type='+encodeURIComponent(kind)+'&record='+encodeURIComponent(id)+'&mode=edit'
    });
  }

  function renderDetailActions(){
    const host=$('#detail-view .detail-actions');
    if(!host)return;
    let html='';
    if(tenantId==='bath'&&(kind==='retail'||kind==='home')){
      html+='<button class="btn" type="button" id="detail-grade-btn">设置门店级别</button>';
    }else if(tenantId==='bath'&&kind==='network'){
      html+='<button class="btn" type="button" id="detail-transfer-btn" data-transfer-trigger="true">网点转移</button>';
      html+='<button class="btn" type="button" id="detail-exit-btn">网点退出</button>';
    }else if(tenantId==='tile'&&kind==='business_district'&&current&&current.operate!=='已关闭'){
      html+='<button class="btn" type="button" id="detail-close-bd-btn">关闭商圈</button>';
    }else if(tenantId==='tile'&&kind==='market_level_config'&&current&&current.recordState!=='作废'){
      html+='<button class="btn" type="button" id="detail-void-mlc-btn">作废</button>';
    }
    html+='<button class="btn" type="button" id="edit-btn">编辑</button>';
    host.innerHTML=html;

    const editBtn=$('#edit-btn');
    if(editBtn)editBtn.onclick=()=>{if(isEmbed())openForm(true);else if(current)openEditDrawer(current.id);};
    const gradeBtn=$('#detail-grade-btn');
    if(gradeBtn)gradeBtn.onclick=()=>{if(current)openBathGradeModal([current],true);};
    const transferBtn=$('#detail-transfer-btn');
    if(transferBtn)transferBtn.onclick=()=>{if(current)openAgentTransferPicker([current],true);};
    const exitBtn=$('#detail-exit-btn');
    if(exitBtn)exitBtn.onclick=()=>{if(current)openNetworkExitModal(current);};
    const closeBdBtn=$('#detail-close-bd-btn');
    if(closeBdBtn)closeBdBtn.onclick=()=>{if(current)openCloseDistrictModal(current);};
    const voidMlcBtn=$('#detail-void-mlc-btn');
    if(voidMlcBtn)voidMlcBtn.onclick=()=>{if(current)openVoidMarketConfigModal([current],true);};
  }

  function openDetail(id,keepTab){
    current=records[kind].find(r=>r.id===id);
    if(!current)return;
    if(!keepTab)detailTab=0;
    $('#list-view').style.display='none';
    $('#form-view').style.display='none';
    $('#detail-view').style.display='block';
    const title=current.fullArea||current.name||types[kind].label;
    $('#detail-title').textContent=title;
    $('#detail-code').textContent=current.code||current.id;
    renderDetailActions();
    renderDetail();
    if(isEmbed())syncDrawerHeader(title,drawerSubFor(current));
    else history.replaceState(null,'','?type='+kind+'&record='+encodeURIComponent(id));
    if(window.DSDA)DSDA.lift('#detail-view .detail-actions');
  }

  const uploadedSrcMap=new Map();
  function demoImageDataUrl(label,name){
    if(name&&uploadedSrcMap.has(name))return uploadedSrcMap.get(name);
    const title=(label||'图片').slice(0,8);
    const fname=(name||'示例图片.jpg').slice(0,22);
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240">'
      +'<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F7F8FA"/><stop offset="100%" stop-color="#EAECEF"/></linearGradient></defs>'
      +'<rect width="320" height="240" fill="url(#bg)"/>'
      +'<rect x="44" y="48" width="232" height="122" rx="8" fill="#fff" stroke="#DCDFE6" stroke-width="2"/>'
      +'<rect x="44" y="48" width="232" height="26" rx="8" fill="#E21413"/>'
      +'<rect x="44" y="64" width="232" height="10" fill="#E21413"/>'
      +'<text x="160" y="65" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="600" fill="#fff">DONGPENG · '+title.replace(/[<>&"]/g,'')+'</text>'
      +'<rect x="64" y="92" width="76" height="58" rx="4" fill="#F2F4F7" stroke="#E5E6EB"/>'
      +'<rect x="152" y="92" width="104" height="24" rx="4" fill="#FFF5F5" stroke="#FADCDC"/>'
      +'<rect x="152" y="124" width="104" height="26" rx="4" fill="#F5F7FA" stroke="#E5E6EB"/>'
      +'<circle cx="88" cy="112" r="9" fill="#DCDFE6"/>'
      +'<path d="M68 144l20-16 14 11 12-9 20 14H68z" fill="#C0C4CC"/>'
      +'<text x="160" y="204" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#606266">'+fname.replace(/[<>&"]/g,'')+'</text>'
      +'</svg>';
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
  let caLbCtx=null;
  function renderCaLightbox(){
    const mask=document.getElementById('ca-img-lightbox');
    if(!mask||!caLbCtx)return;
    const {list,idx}=caLbCtx;
    const cur=list[idx];
    const multi=list.length>1;
    const img=mask.querySelector('#ca-lb-img');
    const tit=mask.querySelector('#ca-lb-title');
    const cnt=mask.querySelector('#ca-lb-cnt');
    const prev=mask.querySelector('[data-ca-lb-nav="-1"]');
    const next=mask.querySelector('[data-ca-lb-nav="1"]');
    if(img){img.src=cur.src||demoImageDataUrl('图片',cur.title);img.alt=cur.title||'图片预览';}
    if(tit)tit.textContent=cur.title||'图片预览';
    if(cnt){cnt.textContent=(idx+1)+' / '+list.length;cnt.hidden=!multi;}
    if(prev){prev.hidden=!multi;prev.disabled=idx<=0;}
    if(next){next.hidden=!multi;next.disabled=idx>=list.length-1;}
  }
  function stepCaLightbox(delta){
    if(!caLbCtx)return;
    const next=caLbCtx.idx+delta;
    if(next<0||next>=caLbCtx.list.length)return;
    caLbCtx.idx=next;
    renderCaLightbox();
  }
  function openImageLightbox(itemsOrSrc,titleOrIdx){
    const list=Array.isArray(itemsOrSrc)
      ?itemsOrSrc.filter(Boolean).map(x=>({src:x.src,title:x.title||'图片预览'}))
      :[{src:itemsOrSrc,title:titleOrIdx||'图片预览'}];
    if(!list.length)return;
    const idx=Array.isArray(itemsOrSrc)?Math.max(0,Math.min(list.length-1,Number(titleOrIdx)||0)):0;
    let mask=document.getElementById('ca-img-lightbox');
    if(!mask){
      mask=document.createElement('div');
      mask.id='ca-img-lightbox';
      mask.className='ca-lightbox-mask';
      mask.hidden=true;
      mask.innerHTML='<div class="ca-lightbox-box"><div class="ca-lightbox-head"><span id="ca-lb-title">图片预览</span><div class="ca-lb-head-r"><span id="ca-lb-cnt" class="ca-lb-cnt" hidden></span><button type="button" class="ca-lightbox-close" aria-label="关闭预览">×</button></div></div><div class="ca-lightbox-body"><button type="button" class="ca-lb-nav prev" data-ca-lb-nav="-1" aria-label="上一张" hidden>‹</button><img id="ca-lb-img" alt="图片预览"><button type="button" class="ca-lb-nav next" data-ca-lb-nav="1" aria-label="下一张" hidden>›</button></div></div>';
      document.body.appendChild(mask);
      mask.addEventListener('click',e=>{
        const nav=e.target.closest('[data-ca-lb-nav]');
        if(nav){stepCaLightbox(+nav.dataset.caLbNav);return;}
        if(e.target===mask||e.target.closest('.ca-lightbox-close')){mask.hidden=true;caLbCtx=null;}
      });
      document.addEventListener('keydown',e=>{
        if(mask.hidden)return;
        if(e.key==='Escape'){mask.hidden=true;caLbCtx=null;}
        else if(e.key==='ArrowLeft'){e.preventDefault();stepCaLightbox(-1);}
        else if(e.key==='ArrowRight'){e.preventDefault();stepCaLightbox(1);}
      });
    }
    caLbCtx={list,idx};
    renderCaLightbox();
    mask.hidden=false;
  }

  const POI_CATALOG=[
    {name:'绿岛湖地铁站A口',addr:'广东省佛山市禅城区佛山2号线绿岛湖地铁站A口',city:'佛山市禅城区',lng:113.0054,lat:23.0061,x:38,y:36},
    {name:'绿岛湖地铁站C口',addr:'广东省佛山市禅城区佛山2号线绿岛湖地铁站C口',city:'佛山市禅城区',lng:113.0062,lat:23.0058,x:45,y:41},
    {name:'绿岛湖湿地公园',addr:'广东省佛山市禅城区科海路与湖田路交叉口处斜对面绿岛湖湿地公园',city:'佛山市禅城区',lng:113.0021,lat:23.0085,x:24,y:30},
    {name:'绿岛湖(地铁站)',addr:'广东省佛山市禅城区佛山2号线绿岛湖(地铁站)',city:'佛山市禅城区',lng:113.0058,lat:23.0060,x:41,y:38},
    {name:'绿岛湖国际中心',addr:'广东省佛山市禅城区绿岛湖都市产业区绿岛湖国际中心',city:'佛山市禅城区',lng:113.0086,lat:23.0094,x:58,y:26},
    {name:'金茂绿岛湖',addr:'广东省佛山市禅城区湖田路与科润路交叉口东南140米金茂绿岛湖',city:'佛山市禅城区',lng:113.0038,lat:23.0032,x:31,y:56},
    {name:'绿岛广场',addr:'广东省佛山市禅城区南庄镇季华大桥西129-131号绿岛广场',city:'佛山市禅城区',lng:113.0124,lat:23.0044,x:74,y:49},
    {name:'绿岛湖中心湖',addr:'广东省佛山市禅城区科润路与湖田路交叉口西北20米绿岛湖中心湖',city:'佛山市禅城区',lng:113.0069,lat:23.0048,x:51,y:44},
    {name:'绿岛湖行政服务中心',addr:'广东省佛山市禅城区季华西路131号绿岛湖行政服务中心',city:'佛山市禅城区',lng:113.0102,lat:23.0052,x:64,y:54},
    {name:'中国陶瓷城',addr:'广东省佛山市禅城区江湾三路2号中国陶瓷城',city:'佛山市禅城区',lng:113.0892,lat:23.0084,x:72,y:32},
    {name:'东鹏控股总部大厦',addr:'广东省佛山市禅城区石湾镇街道季华西路东鹏控股总部大厦',city:'佛山市禅城区',lng:113.0468,lat:23.0096,x:56,y:62},
    {name:'滨江体验店·江南大道',addr:'浙江省杭州市滨江区江南大道518号东鹏家居中心',city:'杭州市滨江区',lng:120.2120,lat:30.2084,x:46,y:42},
    {name:'卡子门红星美凯龙',addr:'江苏省南京市秦淮区卡子门大街29号红星美凯龙建材馆',city:'南京市秦淮区',lng:118.8045,lat:31.9942,x:62,y:38},
    {name:'富森美家居·南富森',addr:'四川省成都市高新区盛和二路18号富森美家居建材馆',city:'成都市高新区',lng:104.0668,lat:30.6088,x:36,y:52},
    {name:'光谷建材广场',addr:'湖北省武汉市洪山区雄楚大道968号光谷居然之家',city:'武汉市洪山区',lng:114.3982,lat:30.5064,x:68,y:60},
    {name:'章贡建材大市场',addr:'江西省赣州市章贡区文明大道219号兴隆建材广场',city:'赣州市章贡区',lng:114.9402,lat:25.8142,x:40,y:66},
    {name:'安庆大观家居建材广场',addr:'安徽省安庆市大观区菱湖南路98号家居建材广场',city:'安庆市大观区',lng:117.0246,lat:30.5138,x:42,y:34},
    {name:'安庆太湖县晋熙镇家居中心',addr:'安徽省安庆市太湖县晋熙镇人民路166号家居中心',city:'安庆市太湖县晋熙镇',lng:116.3082,lat:30.4541,x:66,y:58},
    {name:'安庆皖西南建材城',addr:'安徽省安庆市宜秀区振风大道118号皖西南建材城',city:'安庆市宜秀区',lng:117.0812,lat:30.5416,x:28,y:48}
  ];
  function searchPois(keyword,regionHint){
    const q=(keyword||'').trim();
    const qLower=q.toLowerCase();
    let list=!q
      ?POI_CATALOG.slice(0,8)
      :POI_CATALOG.filter(p=>p.addr.toLowerCase().includes(qLower)||p.name.toLowerCase().includes(qLower)||p.city.toLowerCase().includes(qLower));
    if(q&&list.length<6){
      const prefix=regionHint||'广东省佛山市禅城区';
      const suffixes=[
        {n:q+'商业广场',s:prefix+q+'商业广场A座',dx:0.004,dy:0.002,x:36,y:42},
        {n:q+'地铁站A口',s:prefix+q+'地铁站A口',dx:-0.002,dy:0.003,x:48,y:36},
        {n:q+'国际家居建材城',s:prefix+q+'国际家居建材城1号馆',dx:0.006,dy:-0.003,x:64,y:48},
        {n:q+'产业园区',s:prefix+'科润路'+q+'产业园3栋',dx:-0.005,dy:-0.004,x:28,y:58},
        {n:q+'东鹏旗舰展厅',s:prefix+'季华大道'+q+'东鹏品牌体验馆',dx:0.002,dy:0.005,x:54,y:64}
      ];
      suffixes.forEach(item=>{
        if(list.length<8&&!list.some(x=>x.addr===item.s)){
          list.push({name:item.n,addr:item.s,city:prefix,lng:+(113.005+item.dx).toFixed(4),lat:+(23.006+item.dy).toFixed(4),x:item.x,y:item.y});
        }
      });
    }
    return list;
  }
  function highlightAddr(addr,q){
    const safe=esc(addr);
    if(!q||!q.trim())return safe;
    const escQ=q.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    return safe.replace(new RegExp(escQ,'ig'),m=>'<mark>'+m+'</mark>');
  }
  function formatLocationText(loc,fallback){
    const raw=String(loc||'').trim();
    const isCoord=/^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/.test(raw);
    if(raw&&!isCoord)return raw;
    return String(fallback||'').trim();
  }
  function mapCanvasSvgHtml(){
    return '<svg class="ca-map-svg" id="ca-map-svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice">'+
      '<rect width="800" height="360" fill="#EDF1F5"/>'+
      '<path d="M-20 245 Q170 210 290 255 T560 225 T830 250 L830 370 L-20 370 Z" fill="#D4E8F8"/>'+
      '<ellipse cx="320" cy="152" rx="115" ry="52" fill="#D4E8F8"/>'+
      '<ellipse cx="215" cy="116" rx="68" ry="34" fill="#DCEFE0"/>'+
      '<ellipse cx="520" cy="108" rx="74" ry="30" fill="#DCEFE0"/>'+
      '<g stroke="#FFFFFF" stroke-width="11" fill="none" stroke-linecap="round">'+
        '<path d="M0 95 L800 88"/><path d="M0 198 L800 186"/><path d="M165 0 L195 360"/><path d="M365 0 L390 360"/><path d="M585 0 L560 360"/>'+
      '</g>'+
      '<g stroke="#F8D87B" stroke-width="7" fill="none">'+
        '<path d="M0 282 L800 268"/>'+
      '</g>'+
      '<g stroke="#F8FAFC" stroke-width="4" fill="none">'+
        '<path d="M85 0 L85 360"/><path d="M270 0 L282 360"/><path d="M475 0 L465 360"/><path d="M695 0 L680 360"/>'+
        '<path d="M0 44 L800 40"/><path d="M0 144 L800 138"/><path d="M0 326 L800 318"/>'+
      '</g>'+
      '<g fill="#8A94A6" font-family="sans-serif" font-size="11">'+
        '<text x="410" y="92">科海路</text><text x="415" y="191">科润路</text><text x="480" y="274">季华西路</text><text x="372" y="340" transform="rotate(-3 372 340)">湖田路</text>'+
        '<text x="292" y="156" fill="#5A8AC2" font-weight="600">绿岛湖中心湖</text>'+
      '</g>'+
    '</svg>';
  }
  function openMapPicker(inputEl){
    const formCity=(document.querySelector('#form-body input[placeholder="请输入市"]')?.value||'').trim();
    const formProv=(document.querySelector('#form-body input[placeholder="请输入省"]')?.value||'').trim();
    const regionHint=(formProv||formCity)?(formProv+formCity):'广东省佛山市禅城区';
    const mask=document.createElement('div');
    mask.className='ca-map-mask';
    const initialQuery=(inputEl.value||'').trim();
    const initialList=searchPois(initialQuery||'绿岛湖',regionHint);
    let selected=initialList[0]||POI_CATALOG[0];
    let zoom=1;
    mask.innerHTML=
      '<div class="ca-map-box" role="dialog" aria-modal="true" aria-label="地图选点">'+
        '<div class="ca-map-head"><h3>地图选点</h3><button type="button" class="ca-modal-close" aria-label="关闭">×</button></div>'+
        '<div class="ca-map-tools">'+
          '<div class="ca-map-search">'+
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>'+
            '<input type="text" id="ca-map-q" value="'+esc(initialQuery)+'" placeholder="输入写字楼、街道、公司名称搜索位置" autocomplete="off">'+
            '<div class="ca-map-suggest" id="ca-map-suggest" hidden></div>'+
          '</div>'+
          '<div class="ca-map-city"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18"/></svg><span>'+esc(selected.city||regionHint)+'</span></div>'+
        '</div>'+
        '<div class="ca-map-canvas" id="ca-map-canvas">'+
          mapCanvasSvgHtml()+
          '<div id="ca-map-pois"></div>'+
          '<div class="ca-map-pin" id="ca-map-pin" style="left:'+selected.x+'%;top:'+selected.y+'%">'+
            '<div class="ca-map-pin-card" id="ca-map-pin-card">'+esc(selected.name)+'</div>'+
            '<svg width="28" height="34" viewBox="0 0 24 30" fill="none"><path d="M12 1C6.5 1 2 5.4 2 10.9c0 7.4 10 17.6 10 17.6s10-10.2 10-17.6C22 5.4 17.5 1 12 1z" fill="#E21413" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="11" r="3.8" fill="#fff"/></svg>'+
          '</div>'+
          '<div class="ca-map-zoom">'+
            '<button type="button" id="ca-zoom-in" title="放大">+</button>'+
            '<button type="button" id="ca-zoom-out" title="缩小">−</button>'+
            '<button type="button" id="ca-zoom-reset" title="回到选中点">◎</button>'+
          '</div>'+
        '</div>'+
        '<div class="ca-map-foot">'+
          '<div class="ca-map-picked"><strong id="ca-map-addr">'+esc(selected.addr)+'</strong><span id="ca-map-coord">'+selected.lng.toFixed(4)+', '+selected.lat.toFixed(4)+'</span></div>'+
          '<div class="ca-map-acts"><button type="button" class="btn" id="ca-map-cancel">取消</button><button type="button" class="btn btn-primary" id="ca-map-ok">确定选点</button></div>'+
        '</div>'+
      '</div>';
    document.body.appendChild(mask);

    const poisHost=mask.querySelector('#ca-map-pois');
    const pinEl=mask.querySelector('#ca-map-pin');
    const pinCard=mask.querySelector('#ca-map-pin-card');
    const addrEl=mask.querySelector('#ca-map-addr');
    const coordEl=mask.querySelector('#ca-map-coord');
    const cityLabel=mask.querySelector('.ca-map-city span');
    const svgEl=mask.querySelector('#ca-map-svg');
    const qInp=mask.querySelector('#ca-map-q');
    const sugBox=mask.querySelector('#ca-map-suggest');

    function syncSelected(poi){
      selected=poi;
      pinEl.style.left=poi.x+'%';
      pinEl.style.top=poi.y+'%';
      pinCard.textContent=poi.name;
      addrEl.textContent=poi.addr;
      coordEl.textContent=Number(poi.lng).toFixed(4)+', '+Number(poi.lat).toFixed(4);
      if(cityLabel&&poi.city)cityLabel.textContent=poi.city;
      renderPois(searchPois(qInp.value||'',regionHint));
    }
    function renderPois(list){
      poisHost.innerHTML=list.slice(0,8).map((p,i)=>
        '<button type="button" class="ca-map-poi '+(p.addr===selected.addr?'on':'')+'" data-idx="'+i+'" style="left:'+p.x+'%;top:'+p.y+'%"><i></i><span>'+esc(p.name)+'</span></button>'
      ).join('');
      poisHost.querySelectorAll('.ca-map-poi').forEach(btn=>{
        btn.onclick=e=>{
          e.stopPropagation();
          const item=list[+btn.dataset.idx];
          if(item)syncSelected(item);
        };
      });
    }
    function renderSug(){
      const list=searchPois(qInp.value,regionHint);
      sugBox.innerHTML=list.map((p,i)=>
        '<button type="button" class="ca-loc-opt" data-idx="'+i+'"><span class="ca-loc-opt-addr">'+highlightAddr(p.addr,qInp.value)+'</span></button>'
      ).join('');
      sugBox.hidden=false;
      sugBox.querySelectorAll('.ca-loc-opt').forEach(btn=>{
        btn.onclick=()=>{
          const p=list[+btn.dataset.idx];
          if(p){qInp.value=p.name;syncSelected(p);}
          sugBox.hidden=true;
        };
      });
    }
    renderPois(initialList);

    qInp.oninput=renderSug;
    qInp.onfocus=()=>{if(qInp.value.trim())renderSug();};
    mask.querySelector('#ca-map-canvas').onclick=e=>{
      if(e.target.closest('.ca-map-zoom,.ca-map-poi'))return;
      const rect=e.currentTarget.getBoundingClientRect();
      const x=Math.max(8,Math.min(92,+(((e.clientX-rect.left)/rect.width)*100).toFixed(1)));
      const y=Math.max(12,Math.min(88,+(((e.clientY-rect.top)/rect.height)*100).toFixed(1)));
      const lng=+(112.990+(x/100)*0.032).toFixed(4);
      const lat=+(23.016-(y/100)*0.020).toFixed(4);
      const baseCity=selected.city||regionHint;
      const customAddr=baseCity+'季华西路'+Math.round(100+x*1.5)+'号';
      selected={name:'自选位置点',addr:customAddr,city:baseCity,lng,lat,x,y};
      pinEl.style.left=x+'%';
      pinEl.style.top=y+'%';
      pinCard.textContent=customAddr;
      addrEl.textContent=customAddr;
      coordEl.textContent=lng.toFixed(4)+', '+lat.toFixed(4);
      poisHost.querySelectorAll('.ca-map-poi.on').forEach(b=>b.classList.remove('on'));
    };
    mask.querySelector('#ca-zoom-in').onclick=()=>{zoom=Math.min(1.45,+(zoom+0.15).toFixed(2));svgEl.style.transform='scale('+zoom+')';};
    mask.querySelector('#ca-zoom-out').onclick=()=>{zoom=Math.max(0.85,+(zoom-0.15).toFixed(2));svgEl.style.transform='scale('+zoom+')';};
    mask.querySelector('#ca-zoom-reset').onclick=()=>{zoom=1;svgEl.style.transform='scale(1)';};

    const close=()=>{mask.remove();};
    mask.onclick=e=>{
      if(!e.target.closest('.ca-map-search'))sugBox.hidden=true;
      if(e.target===mask)close();
    };
    mask.querySelector('.ca-modal-close').onclick=close;
    mask.querySelector('#ca-map-cancel').onclick=close;
    mask.querySelector('#ca-map-ok').onclick=()=>{
      inputEl.value=selected.addr;
      inputEl.dataset.lng=selected.lng;
      inputEl.dataset.lat=selected.lat;
      inputEl.dispatchEvent(new Event('change',{bubbles:true}));
      const detailAddr=document.querySelector('#form-body textarea');
      if(detailAddr&&!detailAddr.value.trim())detailAddr.value=selected.addr;
      toast('已定位至：'+selected.addr);
      close();
    };
  }

  function openMapViewer(addrText,regionHint){
    const raw=String(addrText||'').trim();
    const matched=POI_CATALOG.find(p=>raw&&(raw.includes(p.name)||p.addr===raw))||searchPois(raw||'绿岛湖',regionHint)[0]||POI_CATALOG[0];
    const displayAddr=raw||matched.addr;
    const cityText=regionHint||matched.city||'广东省佛山市禅城区';
    const mask=document.createElement('div');
    mask.className='ca-map-mask';
    let zoom=1;
    mask.innerHTML=
      '<div class="ca-map-box" role="dialog" aria-modal="true" aria-label="查看地图点位">'+
        '<div class="ca-map-head"><h3>查看地图点位</h3><button type="button" class="ca-modal-close" aria-label="关闭">×</button></div>'+
        '<div class="ca-map-tools">'+
          '<div class="ca-map-city"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18"/></svg><span>'+esc(cityText)+'</span></div>'+
        '</div>'+
        '<div class="ca-map-canvas readonly" id="ca-map-canvas">'+
          mapCanvasSvgHtml()+
          '<div class="ca-map-pin" style="left:'+matched.x+'%;top:'+matched.y+'%">'+
            '<div class="ca-map-pin-card" title="'+esc(displayAddr)+'">'+esc(displayAddr)+'</div>'+
            '<svg width="28" height="34" viewBox="0 0 24 30" fill="none"><path d="M12 1C6.5 1 2 5.4 2 10.9c0 7.4 10 17.6 10 17.6s10-10.2 10-17.6C22 5.4 17.5 1 12 1z" fill="#E21413" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="11" r="3.8" fill="#fff"/></svg>'+
          '</div>'+
          '<div class="ca-map-zoom">'+
            '<button type="button" id="ca-zoom-in" title="放大">+</button>'+
            '<button type="button" id="ca-zoom-out" title="缩小">−</button>'+
            '<button type="button" id="ca-zoom-reset" title="回到定位点">◎</button>'+
          '</div>'+
        '</div>'+
        '<div class="ca-map-foot">'+
          '<div class="ca-map-picked"><strong title="'+esc(displayAddr)+'">'+esc(displayAddr)+'</strong><span>'+Number(matched.lng).toFixed(4)+', '+Number(matched.lat).toFixed(4)+'</span></div>'+
          '<div class="ca-map-acts"><button type="button" class="btn btn-primary" id="ca-map-close-btn">关闭</button></div>'+
        '</div>'+
      '</div>';
    document.body.appendChild(mask);
    const svgEl=mask.querySelector('#ca-map-svg');
    mask.querySelector('#ca-zoom-in').onclick=()=>{zoom=Math.min(1.45,+(zoom+0.15).toFixed(2));svgEl.style.transform='scale('+zoom+')';};
    mask.querySelector('#ca-zoom-out').onclick=()=>{zoom=Math.max(0.85,+(zoom-0.15).toFixed(2));svgEl.style.transform='scale('+zoom+')';};
    mask.querySelector('#ca-zoom-reset').onclick=()=>{zoom=1;svgEl.style.transform='scale(1)';};
    const close=()=>{mask.remove();};
    mask.onclick=e=>{if(e.target===mask)close();};
    mask.querySelector('.ca-modal-close').onclick=close;
    mask.querySelector('#ca-map-close-btn').onclick=close;
  }

  function bindMapViewLinks(container){
    container.querySelectorAll('[data-ca-map-view]').forEach(btn=>{
      btn.onclick=e=>{
        e.stopPropagation();
        openMapViewer(btn.dataset.caMapView,btn.dataset.caMapCity||'');
      };
    });
  }

  function renderDetail(){
    const d=types[kind];
    $('#detail-tabs').innerHTML=d.tabs.map((t,i)=>'<button class="'+(i===detailTab?'on':'')+'" data-tab="'+i+'">'+esc(t)+'</button>').join('');
    $$('#detail-tabs button').forEach(b=>b.onclick=()=>{detailTab=+b.dataset.tab;renderDetail();});
    const host=$('#detail-content');
    const tabName=d.tabs[detailTab];
    const currentCityHint=[current.province,current.city,current.district].filter(Boolean).join('');
    const locLinkHtml=(locVal,cityHint)=>{
      const text=formatLocationText(locVal);
      if(!text)return '—';
      return '<button type="button" class="ca-loc-link" data-ca-map-view="'+esc(text)+'" data-ca-map-city="'+esc(cityHint||currentCityHint)+'" title="点击查看地图点位">'+esc(text)+'</button>';
    };
    if(detailTab===0){
      const groups=lookupFields(current);
      const linkLabels=['所属经销商','代理商','代理商名称','大区总','经销商业务员','渠道经理','线组业务','负责业务员','负责人','定位'];
      host.innerHTML=Object.entries(groups).map(([title,fields])=>'<section class="section"><div class="section-h" role="button" tabindex="0" aria-expanded="true"><span class="chev"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span>'+esc(title)+'</div><div class="kv-grid">'+Object.entries(fields).map(([label,value])=>{
        const wide=String(value||'').length>48||label==='详细地址'||label==='网点变更原因';
        const isImg=/(照片|门头照)/.test(label)&&value&&value!=='—';
        const isLoc=label==='定位'&&value&&value!=='—';
        const imgItems=isImg?String(value).split(/[、,，]+/).map(s=>s.trim()).filter(Boolean):[];
        const valHtml=isImg
          ?'<div class="ca-img-thumbs">'+imgItems.map(fn=>'<button type="button" class="ca-img-thumb" data-ca-img-preview="'+esc(fn)+'" data-ca-img-label="'+esc(label)+'"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg><span>'+esc(fn)+'</span></button>').join('')+'</div>'
          :(isLoc?locLinkHtml(value,currentCityHint):esc(value==null||value===''?'—':value));
        return '<div class="kv '+(wide?'wide':'')+'"><span class="kv-label">'+esc(label)+'</span><span class="kv-value '+(linkLabels.includes(label)?'link':'')+'">'+valHtml+'</span></div>';
      }).join('')+'</div></section>').join('');
      bindMapViewLinks(host);
      host.querySelectorAll('[data-ca-img-preview]').forEach(btn=>{
        btn.onclick=()=>{
          const group=btn.closest('.ca-img-thumbs');
          const peers=group?[...group.querySelectorAll('[data-ca-img-preview]')]:[btn];
          const gallery=peers.map(el=>({src:demoImageDataUrl(el.dataset.caImgLabel,el.dataset.caImgPreview),title:el.dataset.caImgPreview}));
          const startIdx=Math.max(0,peers.indexOf(btn));
          openImageLightbox(gallery,startIdx);
        };
      });
      bindSectionCollapses(host);
      return;
    }
    if(tabName==='审批流程'){
      const flows=networkFlowsFor(current);
      const stCls=s=>s==='已通过'?'done':(s==='已驳回'||s==='已撤回')?'reject':'doing';
      const stTone=s=>s==='已通过'?'ok':(s==='已驳回'||s==='已撤回')?'err':'warn';
      host.innerHTML='<div class="related-bar"><b>审批流程</b><span>共 '+flows.length+' 条</span></div>'+
        (flows.length
          ?'<table class="related-table"><thead><tr><th>流程编号</th><th>业务内容</th><th>状态</th><th>流程发起人</th><th>发起时间</th><th>最后更新时间</th><th>结束时间</th></tr></thead><tbody>'+
            flows.map(f=>'<tr class="clickable" data-ca-flow="'+esc(f.flowNo)+'"><td class="kv-value link lk-mono">'+esc(f.flowNo)+'</td><td>'+esc(f.content)+'</td><td><span class="ca-ap-st '+stCls(f.status)+'">'+esc(f.status)+'</span></td><td>'+esc(f.initiator)+'</td><td class="lk-mono">'+esc(f.startedAt||'—')+'</td><td class="lk-mono">'+esc(f.updatedAt||'—')+'</td><td class="lk-mono">'+esc(f.endTime||'—')+'</td></tr>').join('')+
          '</tbody></table>'
          :'<div class="relation-empty">暂无审批流程记录</div>');
      host.querySelectorAll('[data-ca-flow]').forEach(tr=>{
        tr.onclick=()=>{
          const f=flows.find(x=>x.flowNo===tr.dataset.caFlow);
          const dr=hostDrawer();
          if(dr&&f){
            dr.open({
              title:f.content||'审批流程',
              side:'right',
              sub:drawerSubHtml(f.flowNo,f.status,stTone(f.status)),
              src:'客户资产.html?type='+encodeURIComponent(kind)+'&record='+encodeURIComponent(current.id)+'&flow='+encodeURIComponent(f.flowNo)
            });
            return;
          }
          openNetworkApprovalFlow(current,tr.dataset.caFlow);
        };
      });
      return;
    }
    if(tabName==='商圈竞品'){
      const kids=current.competitors||[];
      host.innerHTML='<div class="related-bar"><b>商圈竞品明细</b><span>共 '+kids.length+' 条</span></div>'+
        (kids.length
          ?'<table class="related-table"><thead><tr><th>竞品品牌</th><th>竞品状态</th><th>开业时间</th><th>撤店日期</th><th>竞品位置</th><th>楼层</th><th>定位</th><th>主要竞对</th></tr></thead><tbody>'+kids.map((c,i)=>{
            const compLoc=formatLocationText(c.location,c.addr||current.location||[c.province,c.city,c.district,c.town].filter(Boolean).join(''));
            const compCity=[c.province,c.city,c.district].filter(Boolean).join('')||currentCityHint;
            return '<tr class="clickable" data-ca-comp-idx="'+i+'"><td class="kv-value link">'+esc(c.brand||'—')+'</td><td>'+esc(c.status||'—')+'</td><td>'+esc(c.openDate||'—')+'</td><td>'+esc(c.closeDate||'—')+'</td><td>'+esc(c.pos||'—')+'</td><td>'+esc(c.floor||'—')+'</td><td>'+locLinkHtml(compLoc,compCity)+'</td><td>'+esc(c.isCore||'—')+'</td></tr>';
          }).join('')+'</tbody></table>'
          :'<div class="relation-empty">暂无竞品明细记录</div>');
      bindMapViewLinks(host);
      host.querySelectorAll('[data-ca-comp-idx]').forEach(tr=>{
        tr.onclick=()=>{
          const idx=+tr.dataset.caCompIdx;
          const c=kids[idx];
          const dr=hostDrawer();
          if(!c||!dr)return;
          const tone=c.status==='经营中'?'ok':(c.status==='已闭店'?'mute':'run');
          dr.open({
            title:(c.brand||'商圈竞品')+' · 商圈竞品',
            side:'right',
            sub:drawerSubHtml(c.seq||current.code,c.status||'经营中',tone),
            src:'客户资产.html?type=business_district&record='+encodeURIComponent(current.id)+'&comp='+idx
          });
        };
      });
      return;
    }
    if(tabName==='零售门店'){
      const stores=linkedStoresFor(current);
      const bdLocText=formatLocationText(current.location,current.addr);
      host.innerHTML='<div class="related-bar"><b>商圈关联门店（引用商圈信息）</b><span>共 '+stores.length+' 家</span></div>'+
        (stores.length
          ?'<table class="related-table"><thead><tr><th>门店名称</th><th>店面编码</th><th>所属商圈</th><th>市场等级</th><th>是否主城区</th><th>商圈定位</th><th>商圈业态</th><th>经营状态</th><th>状态</th></tr></thead><tbody>'+stores.map(s=>'<tr class="clickable" data-ca-store-id="'+esc(s.id)+'"><td class="kv-value link">'+esc(s.name)+'</td><td class="lk-mono">'+esc(s.code)+'</td><td>'+esc(current.name)+'</td><td>'+esc(current.marketLevel||'—')+'</td><td>'+esc(current.isMainUrban||'—')+'</td><td>'+locLinkHtml(bdLocText,currentCityHint)+'</td><td>'+esc(current.districtFormat||'—')+'</td><td>'+esc(s.operate||'—')+'</td><td>'+esc(s.state||'—')+'</td></tr>').join('')+'</tbody></table>'
          :'<div class="relation-empty">暂无关联门店</div>');
      bindMapViewLinks(host);
      host.querySelectorAll('[data-ca-store-id]').forEach(tr=>{
        tr.onclick=()=>{
          const s=stores.find(x=>x.id===tr.dataset.caStoreId);
          const dr=hostDrawer();
          if(!s||!dr)return;
          const m=statusMeta('tile_store',s);
          dr.open({
            title:s.name,
            side:'right',
            sub:drawerSubHtml(s.code||s.id,m.t,m.tone),
            src:'客户资产.html?type=tile_store&record='+encodeURIComponent(s.id)
          });
        };
      });
      return;
    }
    const relRows=genericRelatedRows(tabName,current);
    host.innerHTML='<div class="related-bar"><b>'+esc(tabName)+'</b><span>共 '+relRows.length+' 条</span></div><table class="related-table"><thead><tr><th>编号</th><th>业务内容</th><th>状态</th><th>更新时间</th></tr></thead><tbody>'+
      relRows.map((row,i)=>'<tr class="clickable" data-ca-rel-idx="'+i+'"><td class="kv-value link lk-mono">'+esc(row.code)+'</td><td>'+esc(row.content)+'</td><td>'+esc(row.status)+'</td><td class="lk-mono">'+esc(row.updated)+'</td></tr>').join('')+
      '</tbody></table>';
    host.querySelectorAll('[data-ca-rel-idx]').forEach(tr=>{
      tr.onclick=()=>{
        const idx=+tr.dataset.caRelIdx;
        const row=relRows[idx];
        const dr=hostDrawer();
        if(!row||!dr)return;
        dr.open({
          title:row.content,
          side:'right',
          sub:drawerSubHtml(row.code,row.status,row.tone),
          src:'客户资产.html?type='+encodeURIComponent(kind)+'&record='+encodeURIComponent(current.id)+'&relTab='+encodeURIComponent(tabName)+'&relIdx='+idx
        });
      };
    });
  }

  function bindSectionCollapses(container){
    container.querySelectorAll('.section-h').forEach(h=>{
      const toggle=()=>{
        const s=h.parentElement;
        s.classList.toggle('collapsed');
        h.setAttribute('aria-expanded',String(!s.classList.contains('collapsed')));
      };
      h.onclick=toggle;
      h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}};
    });
  }
  function renderSectionsHtml(sections,cityHint){
    return Object.entries(sections).map(([title,fields])=>
      '<section class="section"><div class="section-h" role="button" tabindex="0" aria-expanded="true"><span class="chev"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span>'+esc(title)+'</div><div class="kv-grid">'+
      Object.entries(fields).map(([label,value])=>{
        const isLoc=label==='定位'&&value&&value!=='—';
        const wide=String(value||'').length>48||label==='详细地址'||label==='业务说明';
        const valHtml=isLoc?'<button type="button" class="ca-loc-link" data-ca-map-view="'+esc(value)+'" data-ca-map-city="'+esc(cityHint||'')+'" title="点击查看地图点位">'+esc(value)+'</button>':esc(value==null||value===''?'—':value);
        return '<div class="kv '+(wide?'wide':'')+'"><span class="kv-label">'+esc(label)+'</span><span class="kv-value'+(isLoc?' link':'')+'">'+valHtml+'</span></div>';
      }).join('')+
      '</div></section>'
    ).join('');
  }
  function showSubDetailShell(title,codeText,statusText,tone){
    $('#list-view').style.display='none';
    $('#form-view').style.display='none';
    $('#detail-view').style.display='block';
    $('#detail-title').textContent=title;
    $('#detail-code').textContent=codeText||'';
    const actHost=$('#detail-view .detail-actions');
    if(actHost)actHost.innerHTML='';
    const tabsEl=$('#detail-tabs');
    if(tabsEl)tabsEl.style.display='none';
    if(isEmbed())syncDrawerHeader(title,drawerSubHtml(codeText,statusText,tone));
    if(window.DSDA)DSDA.lift('#detail-view .detail-actions');
  }
  function openCompetitorDetail(recordId,compIdx){
    const rec=records[kind].find(r=>r.id===recordId);
    const comp=rec&&(rec.competitors||[])[compIdx];
    if(!rec||!comp)return;
    current=rec;
    const compLoc=formatLocationText(comp.location,comp.addr||rec.location||[comp.province,comp.city,comp.district,comp.town].filter(Boolean).join(''));
    const compCity=[comp.province||rec.province,comp.city||rec.city,comp.district||rec.district].filter(Boolean).join('');
    const tone=comp.status==='经营中'?'ok':(comp.status==='已闭店'?'mute':'run');
    const title=(comp.brand||'商圈竞品')+' · 商圈竞品';
    showSubDetailShell(title,comp.seq||rec.code,comp.status||'经营中',tone);
    const host=$('#detail-content');
    host.innerHTML=renderSectionsHtml({
      '基本信息':{
        '竞品品牌':comp.brand||'—','竞品状态':comp.status||'—','开业时间':comp.openDate||'—',
        '撤店日期':comp.closeDate||'—','竞品位置':comp.pos||'—','楼层':comp.floor!=null&&comp.floor!==''?String(comp.floor):'—',
        '主要竞对':comp.isCore||'—'
      },
      '地区定位':{
        '定位':compLoc||'—','国家':comp.country||rec.country||'中国','省':comp.province||rec.province||'—',
        '市':comp.city||rec.city||'—','区':comp.district||rec.district||'—','乡镇':comp.town||rec.town||'—',
        '详细地址':comp.addr||compLoc||'—'
      },
      '所属商圈':{
        '商圈名称':rec.name||'—','商圈编码':rec.code||'—','市场等级':rec.marketLevel||'—',
        '是否主城区':rec.isMainUrban||'—','商圈业态':rec.districtFormat||'—','负责人':rec.owner||'—'
      }
    },compCity);
    bindMapViewLinks(host);
    bindSectionCollapses(host);
  }
  function openApprovalFlowDetail(recordId,flowNo){
    const rec=records[kind].find(r=>r.id===recordId);
    if(!rec)return;
    current=rec;
    const flows=networkFlowsFor(rec);
    const flow=flows.find(f=>f.flowNo===flowNo)||flows[0];
    if(!flow)return;
    const stTone=s=>s==='已通过'?'ok':(s==='已驳回'||s==='已撤回')?'err':'warn';
    const renderView=()=>{
      showSubDetailShell(flow.content||'审批流程',flow.flowNo,flow.status,stTone(flow.status));
      const host=$('#detail-content');
      const leftHtml=renderSectionsHtml({
        '审批流程信息':{
          '流程编号':flow.flowNo,'业务内容':flow.content,'审批状态':flow.status,
          '流程发起人':flow.initiator,'发起部门':flow.dept||'—','发起时间':flow.startedAt||'—',
          '最后更新时间':flow.updatedAt||'—','结束时间':flow.endTime||'—'
        },
        '关联流通网点':{
          '网点名称':rec.name||'—','网点编码':rec.code||'—','网点类型':rec.networkType||'—',
          '代理商名称':rec.agentName||rec.dealer||'—','代理商编码':rec.agentCode||'—','负责人':rec.sales||'—'
        }
      },'');
      host.innerHTML='<div class="ca-ap-split"><div class="ca-ap-split-main">'+leftHtml+'</div><div class="ca-ap-split-side" id="ca-ap-split-host"></div></div>';
      bindSectionCollapses(host);
      mountNetworkApprovalPanel($('#ca-ap-split-host'),rec,flow,renderView);
    };
    renderView();
  }
  function openGenericRelatedDetail(recordId,relTab,relIdx){
    const rec=records[kind].find(r=>r.id===recordId);
    if(!rec)return;
    current=rec;
    const relRows=genericRelatedRows(relTab,rec);
    const row=relRows[relIdx]||relRows[0];
    if(!row)return;
    showSubDetailShell(row.content,row.code,row.status,row.tone);
    const host=$('#detail-content');
    host.innerHTML=renderSectionsHtml({
      '基本信息':{
        '编号':row.code,'所属页签':relTab,'业务内容':row.content,
        '状态':row.status,'负责人':row.owner,'创建时间':row.created,
        '更新时间':row.updated,'业务说明':row.desc
      },
      '关联对象':{
        '对象名称':row.target,'对象编码':rec.code||rec.id,'最近修改人':rec.updatedBy||'林文凯'
      }
    },'');
    bindSectionCollapses(host);
  }

  function genNetworkCode(){
    const seq=records.network.length+108+1;
    return 'WD2611'+String(seq).padStart(4,'0');
  }
  function genIntentCode(){
    const max=(records.intent||[]).reduce((m,r)=>{
      const hit=String(r.code||'').match(/(\d{4})$/);
      return hit?Math.max(m,Number(hit[1])):m;
    },records.intent?records.intent.length:0);
    return 'YX2611'+String(max+1).padStart(4,'0');
  }
  function genDistrictCode(){
    const seq=records.business_district.length+1;
    return 'SQ202611'+String(seq).padStart(4,'0');
  }
  function genMarketConfigCode(){
    const seq=(records.market_level_config||[]).length+1;
    return String(seq).padStart(5,'0');
  }

  function fieldsForForm(edit){
    const cur=edit&&current?current:{};
    const groups=lookupFields(cur);
    const out={};
    Object.entries(groups).forEach(([g,fields])=>{
      if(g==='系统信息'||g==='其他信息')return;
      /* 新建商圈时不展示「关闭信息」分组 */
      if(kind==='business_district'&&!edit&&g==='关闭信息')return;
      const obj={};
      Object.entries(fields).forEach(([l,v])=>{
        if(kind==='network'&&l==='网点状态')return;
        /* 商圈档案：运营中心/零售组/线组由负责人自动带出，仅详情页展示，新建编辑页不展示 */
        if(kind==='business_district'&&(l==='运营中心'||l==='零售组'||l==='线组'))return;
        if(!edit){
          if(kind==='network'){
            if(l==='网点编码')obj[l]=genNetworkCode();
            else if(l==='经销商业务员')obj[l]='林文凯';
            else if(l==='国家')obj[l]='中国';
            else obj[l]='';
          }else if(kind==='intent'){
            if(l==='客户编码')obj[l]=genIntentCode();
            else if(l==='状态')obj[l]='生效';
            else if(l==='负责人')obj[l]='林文凯';
            else if(l==='所属部门')obj[l]='华南大区';
            else obj[l]='';
          }else if(kind==='market_level_config'){
            if(l==='市场等级')obj[l]='三级';
            else if(l==='是否主城区')obj[l]='非主城区';
            else obj[l]='';
          }else if(kind==='business_district'){
            if(l==='国家')obj[l]='中国';
            else if(l==='负责人')obj[l]='林文凯';
            else if(l==='经营状态')obj[l]='经营中';
            else if(l==='市场等级')obj[l]='未列市场';
            else if(l==='是否主城区')obj[l]='非主城区';
            else obj[l]='';
          }else{
            obj[l]=l==='状态'?'生效':l==='国家'?'中国':'';
          }
        }else{
          obj[l]=v==null?'':v;
        }
      });
      if(Object.keys(obj).length)out[g]=obj;
    });
    if(kind==='business_district'&&edit&&!out['关闭信息']){
      out['关闭信息']={
        '商圈关闭原因':cur.closeReason||'',
        '商圈关闭日期':cur.closeDate||'',
        '商圈关闭照片':cur.closePhoto||'',
        '商圈存续年限':cur.surviveYears!=null?String(cur.surviveYears):calcSurviveYears(cur.startDate,cur.closeDate)
      };
    }
    if(kind==='intent'){
      const base=out['基本信息']||{};
      const ordered={};
      ['客户名称','客户编码','适用渠道','竞品品牌（卫浴）','其他品牌说明','拜访进度','状态'].forEach(k=>{
        ordered[k]=k==='其他品牌说明'?(edit?(cur.brandOther||''):''):(base[k]==null?'':base[k]);
      });
      out['基本信息']=ordered;
    }
    return out;
  }

  function requiredSetForKind(){
    if(kind==='retail'||kind==='home')return new Set(['门店名称','门店编码']);
    if(kind==='intent')return new Set(['客户名称','适用渠道','竞品品牌（卫浴）','企业联系人','联系电话','拜访进度']);
    if(kind==='tile_store')return new Set(['门店名称','店面编码']);
    if(kind==='market_level_config'){
      return new Set(['省','市','市场等级','是否主城区']);
    }
    if(kind==='business_district'){
      return new Set([
        '商圈名称','经营状态','商圈照片（门头照）','商圈业态','负责人',
        '商圈开始经营时间','商圈面积(㎡)','商圈平均租金','马可波罗','诺贝尔','蒙娜丽莎',
        '定位','国家','省','市','区','乡镇','详细地址'
      ]);
    }
    return new Set([
      '网点名称','网点编码','网点联系人','网点联系电话','是否东鹏网点','网点类型','经营类型','主营卫浴品牌','水电工资源','区域属性','经销商业务员',
      '门头照片','网点照片','上样照片',
      '国家','省','市','区','乡镇','定位','详细地址',
      '代理商名称','代理商编码','所属大区','渠道经理','线组业务'
    ]);
  }

  /* 商圈竞品明细子表渲染（无竞品编号；右对齐头部添加按钮；支持复制与删除；真实定位默认带出并可手工变更） */
  function renderCompetitorSubRow(row,idx,parentDiv){
    row=row||{};
    const brand=row.brand||COMPETITOR_BRANDS[0];
    const status=row.status||'经营中';
    const isClosed=status==='已闭店';
    const dCountry=row.country||(parentDiv&&parentDiv.country)||'中国';
    const dProv=row.province||(parentDiv&&parentDiv.province)||'';
    const dCity=row.city||(parentDiv&&parentDiv.city)||'';
    const dDist=row.district||(parentDiv&&parentDiv.district)||'';
    const dTown=row.town||(parentDiv&&parentDiv.town)||'';
    const fallbackLoc=(parentDiv&&(parentDiv.location||parentDiv.addr))||[dProv,dCity,dDist,dTown].filter(Boolean).join('');
    const dLoc=row.location||row.addr||fallbackLoc||'';
    const dAddr=row.addr||dLoc||'';
    const mkSel=(col,opts,val)=>'<select data-col="'+col+'">'+opts.map(o=>'<option value="'+esc(o)+'"'+(val===o?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select>';
    return '<tr data-country="'+esc(dCountry)+'" data-province="'+esc(dProv)+'" data-city="'+esc(dCity)+'" data-district="'+esc(dDist)+'" data-town="'+esc(dTown)+'" data-location="'+esc(dLoc)+'" data-addr="'+esc(dAddr)+'">'+
      '<td>'+mkSel('brand',COMPETITOR_BRANDS,COMPETITOR_BRANDS.includes(brand)?brand:'其它')+'</td>'+
      '<td>'+mkSel('status',['装修中','经营中','已闭店'],status)+'</td>'+
      '<td><input type="date" data-col="openDate" value="'+esc(row.openDate||'')+'"></td>'+
      '<td><span class="ca-subtbl-closedate"'+(isClosed?'':' hidden')+'><input type="date" data-col="closeDate" value="'+esc(row.closeDate||'')+'"></span><span class="ca-subtbl-hint"'+(isClosed?' hidden':'')+' title="仅当竞品状态选为「已闭店」时才需要填写撤店日期">仅已闭店时填写</span></td>'+
      '<td>'+mkSel('pos',['A类','B类'],String(row.pos||'A类').replace(/\s+/g,''))+'</td>'+
      '<td><input type="number" data-col="floor" min="-3" step="1" placeholder="如 1 或 -1" title="填写数字楼层（不能为 0，不能小于 -3）" value="'+esc(row.floor!=null?String(row.floor).replace(/F$/i,''):'')+'"></td>'+
      '<td>'+mkSel('isCore',['是','否'],row.isCore||'是')+'</td>'+
      '<td><div class="ca-subtbl-loc-wrap"><input type="text" data-col="location" value="'+esc(dLoc)+'" placeholder="点击地球选点或输入定位" title="'+esc(dLoc)+'"><button type="button" class="ca-subtbl-loc-btn" title="在地图上变更定位" aria-label="在地图上变更定位"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.2 9.5h17.6M3.2 14.5h17.6"/><path d="M12 3a13.5 13.5 0 0 1 3.6 9A13.5 13.5 0 0 1 12 21a13.5 13.5 0 0 1-3.6-9A13.5 13.5 0 0 1 12 3z"/></svg></button></div></td>'+
      '<td><div class="ca-subtbl-acts"><button type="button" class="ca-subtbl-copy">复制</button><button type="button" class="ca-subtbl-del">删除</button></div></td>'+
      '</tr>';
  }
  function renderCompetitorSection(rows,parentDiv){
    const list=Array.isArray(rows)?rows:[];
    return '<section class="form-section ca-subtbl-section"><div class="ca-subtbl-head-row"><h3 role="button" tabindex="0" aria-expanded="true"><span class="chev"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span>商圈竞品明细</h3><button type="button" class="ca-subtbl-add" id="ca-comp-add">+ 添加竞品明细</button></div>'+
      '<div class="form-grid"><div class="form-field wide"><div class="ca-subtbl-wrap"><table class="ca-subtbl" style="min-width:1060px"><thead><tr><th style="width:116px"><span class="req">*</span>竞品品牌</th><th style="width:106px"><span class="req">*</span>竞品状态</th><th style="width:146px"><span class="req">*</span>开业时间</th><th style="width:146px" title="仅当竞品状态选为「已闭店」时可填写">撤店日期（已闭店填）</th><th style="width:88px"><span class="req">*</span>竞品位置</th><th style="width:104px"><span class="req">*</span>楼层</th><th style="width:88px"><span class="req">*</span>主要竞对</th><th style="width:220px">定位（默认同商圈，可更改）</th><th style="width:94px">操作</th></tr></thead>'+
      '<tbody id="ca-comp-body">'+(list.length?list.map((r,i)=>renderCompetitorSubRow(r,i,parentDiv)).join(''):'')+'</tbody></table>'+
      '</div></div></div></section>';
  }
  function collectCompetitorRows(){
    const body=$('#ca-comp-body');
    if(!body)return [];
    return Array.from(body.querySelectorAll('tr')).map(tr=>{
      const locText=(tr.querySelector('[data-col="location"]')?.value||tr.dataset.location||'').trim();
      return {
        brand:tr.querySelector('[data-col="brand"]').value.trim(),
        status:tr.querySelector('[data-col="status"]').value,
        openDate:tr.querySelector('[data-col="openDate"]').value,
        closeDate:tr.querySelector('[data-col="closeDate"]').value,
        pos:tr.querySelector('[data-col="pos"]').value,
        floor:tr.querySelector('[data-col="floor"]').value.trim(),
        isCore:tr.querySelector('[data-col="isCore"]').value,
        country:tr.dataset.country||'中国',
        province:tr.dataset.province||'',
        city:tr.dataset.city||'',
        district:tr.dataset.district||'',
        town:tr.dataset.town||'',
        location:locText,
        addr:tr.dataset.addr||locText
      };
    });
  }

  function openForm(edit){
    editMode=!!edit;
    $('#detail-view').style.display='none';
    $('#list-view').style.display='none';
    $('#form-view').style.display='block';
    const formTitle=(edit?'编辑':'新建')+types[kind].label;
    $('#form-title').textContent=formTitle;
    if(isEmbed())syncDrawerHeader(formTitle,edit&&current?drawerSubFor(current):'');
    const groups=fieldsForForm(editMode);
    const reqSet=requiredSetForKind();

    const bdCloseVisible=kind==='business_district'&&((groups['基本信息']&&groups['基本信息']['经营状态']==='已关闭'));
    let formHtml=Object.entries(groups).map(([g,fields])=>
      '<section class="form-section"'+(g==='关闭信息'?' data-bd-close-section="true"'+(bdCloseVisible?'':' hidden'):'')+'><h3 role="button" tabindex="0" aria-expanded="true"><span class="chev"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span>'+esc(g)+'</h3><div class="form-grid">'+
      Object.entries(fields).map(([label,value])=>{
        const isTextarea=label==='详细地址';
        const isMulti=Boolean(MULTI_OPTIONS[label]);
        const isImg=/(照片|门头照)/.test(label);
        const isLocation=label==='定位';
        const isWide=isTextarea;
        const opts=selectOptsFor(label);
        const isSelect=opts.length>0;
        const isPerson=['大区总','经销商业务员','渠道经理','线组业务','负责业务员','负责人'].includes(label);
        const isDept=['所属部门','大区','所属大区','运营中心/子公司（SFA组织）','零售组（SFA组织）','线组（SFA组织）'].includes(label);
        const isObject=['所属经销商','代理商','代理商名称'].includes(label);
        const isDate=/(时间|日期)$/.test(label)&&label!=='创建时间'&&label!=='最后修改时间';
        const isNumber=label==='设计面积（㎡）'||label==='商圈面积(㎡)'||label==='商圈存续年限'||(kind==='tile_store'&&label==='门店东鹏展示面积（㎡）');
        const bdLockedAfterApprove=edit&&current&&current.code&&current.oaStatus==='已通过'&&(label==='商圈开始经营时间'||label==='商圈面积(㎡)');
        const isBdAutoRegion=kind==='business_district'&&(label==='市场等级'||label==='是否主城区');
        const isReadonly=(kind==='network'&&label==='网点编码')
          ||(kind==='intent'&&label==='客户编码')
          ||(kind==='business_district'&&(isBdAutoRegion||label==='商圈存续年限'||bdLockedAfterApprove));
        const isAutoReq=(g==='关闭信息'&&label!=='商圈存续年限')||(kind==='intent'&&label==='其他品牌说明');
        const reqMark=(reqSet.has(label)||isAutoReq)?'<span class="req">*</span>':'';

        const CLOUD_SVG='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a5 5 0 0 1-.8-9.93A6 6 0 0 1 19.8 10.5 4.2 4.2 0 0 1 17.5 19Z"/><path d="M12 12v5"/><path d="m9.5 14.5 2.5-2.5 2.5 2.5"/></svg>';
        const imgSizeKB=name=>42+(String(name||'').split('').reduce((a,ch)=>a+ch.charCodeAt(0),0)%64);
        const renderImgFieldInner=files=>{
          if(!files.length){
            return '<div class="ca-img-box" tabindex="0" title="支持拖拽、粘贴或点击右侧图标上传图片">'+
              '<span class="ca-img-placeholder">拖拽或点击后粘贴图片，支持jpg、gif、png等格式的图...</span>'+
              '<label class="ca-img-cloud" title="点击选择图片" aria-label="上传图片">'+CLOUD_SVG+'<input type="file" accept="image/*" multiple hidden></label>'+
            '</div>';
          }
          const totalKB=files.reduce((sum,f)=>sum+(Number(f.sizeKB)||45),0);
          const totalText=totalKB>=1024?(totalKB/1024).toFixed(1)+'MB':totalKB+'KB';
          return '<div class="ca-img-box has-files" tabindex="0">'+
              '<div class="ca-img-grid">'+files.map((f,i)=>
                '<div class="ca-img-item" data-img-idx="'+i+'" title="'+esc(f.name)+'（点击查看大图）">'+
                  '<img src="'+esc(f.src||demoImageDataUrl(label,f.name))+'" alt="'+esc(f.name)+'">'+
                  '<button type="button" class="ca-img-rm" data-img-rm="'+i+'" title="删除图片" aria-label="删除图片">×</button>'+
                '</div>'
              ).join('')+'</div>'+
              '<label class="ca-img-cloud" title="继续添加图片" aria-label="继续添加图片">'+CLOUD_SVG+'<input type="file" accept="image/*" multiple hidden></label>'+
            '</div>'+
            '<div class="ca-img-bar"><span>共添加了 '+files.length+' 个文件，总大小'+totalText+'</span><button type="button" class="ca-img-clear">全部删除</button></div>';
        };

        let ctl='';
        if(isSelect){
          ctl='<select><option value="">请选择'+esc(label)+'</option>'+opts.map(opt=>'<option value="'+esc(opt)+'"'+(value===opt?' selected':'')+'>'+esc(opt)+'</option>').join('')+'</select>';
        }else if(isMulti){
          const chosen=String(value||'').split(/[、,，\s]+/).filter(Boolean);
          ctl='<select multiple data-multi-field="'+esc(label)+'" data-placeholder="请选择'+esc(label)+'">'+MULTI_OPTIONS[label].map(opt=>'<option value="'+esc(opt)+'"'+(chosen.includes(opt)?' selected':'')+'>'+esc(opt)+'</option>').join('')+'</select>';
        }else if(isImg){
          const initList=(value&&value!=='—')?String(value).split(/[、,，]+/).map(s=>s.trim()).filter(Boolean).map(name=>({name,sizeKB:imgSizeKB(name),src:demoImageDataUrl(label,name)})):[];
          ctl='<div class="ca-img-field" data-img-field="'+esc(label)+'" data-value="'+esc(initList.map(x=>x.name).join('、'))+'">'+renderImgFieldInner(initList)+'</div>';
        }else if(isLocation){
          ctl='<div class="ca-loc-wrap" data-loc-wrap="true">'+
            '<input type="text" class="ca-loc-input" autocomplete="off" value="'+esc(value||'')+'" placeholder="请输入写字楼、街道、公司名称">'+
            '<button type="button" class="ca-loc-globe" title="打开地图选点" aria-label="打开地图选点"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.2 9.5h17.6M3.2 14.5h17.6"/><path d="M12 3a13.5 13.5 0 0 1 3.6 9A13.5 13.5 0 0 1 12 21a13.5 13.5 0 0 1-3.6-9A13.5 13.5 0 0 1 12 3z"/></svg></button>'+
            '<div class="ca-loc-suggest" hidden></div>'+
            '</div>';
        }else if(isPerson||isDept){
          ctl='<div class="op-host" data-picker="'+(isPerson?'person':'department')+'" data-value="'+esc(value||'')+'"></div>';
        }else if(isObject){
          ctl='<button type="button" class="relation-trigger" data-object-picker="true" data-relation-label="'+esc(label)+'" data-value="'+esc(value||'')+'" aria-label="'+esc(label)+'：'+esc(value||'请选择')+'，点击选择"><span class="relation-value '+(!value?'empty':'')+'">'+esc(value||'请选择')+'</span><span class="relation-plus" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></button>';
        }else if(isTextarea){
          ctl='<textarea placeholder="请输入'+esc(label)+'">'+esc(value||'')+'</textarea>';
        }else if(isDate){
          ctl='<input type="date" value="'+esc(String(value||'').slice(0,10))+'">';
        }else if(isNumber){
          ctl='<input type="number" min="0" step="0.01" value="'+esc(value==null?'':value)+'" placeholder="请输入'+esc(label)+'">';
        }else{
          const roPh=isBdAutoRegion?'根据地区定位自动匹配':'系统自动生成';
          ctl='<input'+(isReadonly?' readonly':'')+' value="'+esc(value||'')+'" placeholder="'+(isReadonly?roPh:'请输入'+esc(label))+'">';
        }
        return '<div class="form-field '+(isWide?'wide':'')+'"><label data-raw-label="'+esc(label)+'" title="'+esc(label)+'">'+reqMark+esc(label)+'</label>'+ctl+'</div>';
      }).join('')+
      '</div></section>'
    ).join('');

    if(kind==='business_district'){
      const dg=groups['地区定位']||{};
      formHtml+=renderCompetitorSection(editMode&&current?current.competitors:[],{
        country:dg['国家']||'中国',province:dg['省']||'',city:dg['市']||'',district:dg['区']||'',town:dg['乡镇']||'',location:dg['定位']||'',addr:dg['详细地址']||''
      });
    }
    $('#form-body').innerHTML=formHtml;

    $('#form-body').querySelectorAll('.form-section h3').forEach(h=>{
      const toggle=()=>{
        const s=h.closest('.form-section');
        if(!s)return;
        s.classList.toggle('collapsed');
        h.setAttribute('aria-expanded',String(!s.classList.contains('collapsed')));
      };
      h.onclick=toggle;
      h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}};
    });

    /* 图片上传交互（多图网格 + 拖拽/粘贴上传 + 单张×删除 + 大图预览 + 全部删除） */
    const CLOUD_SVG='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a5 5 0 0 1-.8-9.93A6 6 0 0 1 19.8 10.5 4.2 4.2 0 0 1 17.5 19Z"/><path d="M12 12v5"/><path d="m9.5 14.5 2.5-2.5 2.5 2.5"/></svg>';
    const imgSizeKB=name=>42+(String(name||'').split('').reduce((a,ch)=>a+ch.charCodeAt(0),0)%64);
    $('#form-body').querySelectorAll('[data-img-field]').forEach(row=>{
      const lbl=row.dataset.imgField||'图片';
      let files=(row.dataset.value||'').split(/[、,，]+/).map(s=>s.trim()).filter(Boolean).map(name=>({name,sizeKB:imgSizeKB(name),src:demoImageDataUrl(lbl,name)}));

      const redraw=()=>{
        row.dataset.value=files.map(f=>f.name).join('、');
        if(!files.length){
          row.innerHTML='<div class="ca-img-box" tabindex="0" title="支持拖拽、粘贴或点击右侧图标上传图片">'+
            '<span class="ca-img-placeholder">拖拽或点击后粘贴图片，支持jpg、gif、png等格式的图...</span>'+
            '<label class="ca-img-cloud" title="点击选择图片" aria-label="上传图片">'+CLOUD_SVG+'<input type="file" accept="image/*" multiple hidden></label>'+
          '</div>';
        }else{
          const totalKB=files.reduce((sum,f)=>sum+(Number(f.sizeKB)||45),0);
          const totalText=totalKB>=1024?(totalKB/1024).toFixed(1)+'MB':totalKB+'KB';
          row.innerHTML='<div class="ca-img-box has-files" tabindex="0">'+
              '<div class="ca-img-grid">'+files.map((f,i)=>
                '<div class="ca-img-item" data-img-idx="'+i+'" title="'+esc(f.name)+'（点击查看大图）">'+
                  '<img src="'+esc(f.src||demoImageDataUrl(lbl,f.name))+'" alt="'+esc(f.name)+'">'+
                  '<button type="button" class="ca-img-rm" data-img-rm="'+i+'" title="删除图片" aria-label="删除图片">×</button>'+
                '</div>'
              ).join('')+'</div>'+
              '<label class="ca-img-cloud" title="继续添加图片" aria-label="继续添加图片">'+CLOUD_SVG+'<input type="file" accept="image/*" multiple hidden></label>'+
            '</div>'+
            '<div class="ca-img-bar"><span>共添加了 '+files.length+' 个文件，总大小'+totalText+'</span><button type="button" class="ca-img-clear">全部删除</button></div>';
        }
        bindEvents();
      };

      const appendFileObjs=fileList=>{
        const arr=Array.from(fileList||[]).filter(f=>!f.type||f.type.startsWith('image/'));
        if(!arr.length)return;
        arr.forEach((file,idx)=>{
          const fname=file.name||(lbl+'_'+(Date.now()%10000+idx)+'.png');
          const sizeKB=Math.max(1,Math.round((file.size||45000)/1024));
          if(typeof FileReader!=='undefined'){
            const reader=new FileReader();
            reader.onload=()=>{
              const src=reader.result?String(reader.result):demoImageDataUrl(lbl,fname);
              uploadedSrcMap.set(fname,src);
              files.push({name:fname,sizeKB,src});
              redraw();
            };
            reader.readAsDataURL(file);
          }else{
            files.push({name:fname,sizeKB,src:demoImageDataUrl(lbl,fname)});
            redraw();
          }
        });
      };

      const bindEvents=()=>{
        const box=row.querySelector('.ca-img-box');
        const inp=row.querySelector('input[type="file"]');
        const clearBtn=row.querySelector('.ca-img-clear');
        if(inp)inp.onchange=()=>{appendFileObjs(inp.files);inp.value='';};
        if(clearBtn)clearBtn.onclick=()=>{files=[];redraw();};
        row.querySelectorAll('[data-img-rm]').forEach(btn=>{
          btn.onclick=e=>{
            e.stopPropagation();
            const idx=+btn.dataset.imgRm;
            files.splice(idx,1);
            redraw();
          };
        });
        row.querySelectorAll('.ca-img-item').forEach(item=>{
          item.onclick=()=>{
            const gallery=files.map(x=>({src:x.src||demoImageDataUrl(lbl,x.name),title:x.name}));
            if(gallery.length)openImageLightbox(gallery,+item.dataset.imgIdx);
          };
        });
        if(box){
          box.ondragover=e=>{e.preventDefault();box.classList.add('drag');};
          box.ondragleave=()=>{box.classList.remove('drag');};
          box.ondrop=e=>{
            e.preventDefault();
            box.classList.remove('drag');
            if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){
              appendFileObjs(e.dataTransfer.files);
            }
          };
          box.onpaste=e=>{
            const items=e.clipboardData&&e.clipboardData.items?Array.from(e.clipboardData.items):[];
            const pasted=items.filter(it=>it.type&&it.type.startsWith('image/')).map(it=>it.getAsFile()).filter(Boolean);
            if(pasted.length){
              e.preventDefault();
              appendFileObjs(pasted);
            }
          };
        }
      };

      bindEvents();
    });

    /* 定位字段：输入联想相似地址 + 点击地球展开地图选点 */
    $('#form-body').querySelectorAll('[data-loc-wrap]').forEach(wrap=>{
      const inp=wrap.querySelector('.ca-loc-input');
      const globe=wrap.querySelector('.ca-loc-globe');
      const sug=wrap.querySelector('.ca-loc-suggest');
      if(!inp||!globe||!sug)return;
      const getHint=()=>{
        const p=document.querySelector('#form-body input[placeholder="请输入省"]')?.value.trim()||'';
        const c=document.querySelector('#form-body input[placeholder="请输入市"]')?.value.trim()||'';
        return (p+c)||'广东省佛山市禅城区';
      };
      const showSuggest=()=>{
        const q=inp.value.trim();
        if(!q){sug.hidden=true;return;}
        const list=searchPois(q,getHint());
        sug.innerHTML=list.length
          ?list.map((item,idx)=>'<button type="button" class="ca-loc-opt" data-idx="'+idx+'"><span class="ca-loc-opt-addr">'+highlightAddr(item.addr,q)+'</span></button>').join('')
          :'<div class="ca-loc-empty">未找到相似地址，可点击右侧地球图标在地图上直接选点</div>';
        sug.hidden=false;
        sug.querySelectorAll('.ca-loc-opt').forEach(btn=>{
          btn.onmousedown=e=>{
            e.preventDefault();
            const item=list[+btn.dataset.idx];
            if(!item)return;
            inp.value=item.addr;
            inp.dataset.lng=item.lng;
            inp.dataset.lat=item.lat;
            inp.dispatchEvent(new Event('change',{bubbles:true}));
            const detailTa=document.querySelector('#form-body textarea');
            if(detailTa&&!detailTa.value.trim())detailTa.value=item.addr;
            sug.hidden=true;
          };
        });
      };
      inp.oninput=showSuggest;
      inp.onfocus=()=>{if(inp.value.trim())showSuggest();};
      inp.onblur=()=>{setTimeout(()=>{sug.hidden=true;},160);};
      inp.onkeydown=e=>{if(e.key==='Escape')sug.hidden=true;};
      globe.onclick=()=>{sug.hidden=true;openMapPicker(inp);};
    });

    /* 意向客户：仅当竞品品牌选为「其他」时显示「其他品牌说明」 */
    if(kind==='intent'){
      const fieldByLabel=lbl=>{
        const l=Array.from(document.querySelectorAll('#form-body .form-field label')).find(el=>el.dataset.rawLabel===lbl);
        return l?l.closest('.form-field'):null;
      };
      const brandField=fieldByLabel('竞品品牌（卫浴）');
      const otherField=fieldByLabel('其他品牌说明');
      const brandSel=brandField?brandField.querySelector('select'):null;
      const otherInp=otherField?otherField.querySelector('input'):null;
      const syncBrandOther=()=>{
        if(!otherField)return;
        const show=!!(brandSel&&brandSel.value==='其他');
        otherField.hidden=!show;
        if(!show&&otherInp)otherInp.value='';
      };
      syncBrandOther();
      if(brandSel)brandSel.addEventListener('change',syncBrandOther);
    }

    /* 瓷砖门店：选客户渠道自动带出客户渠道编码 */
    if(kind==='tile_store'){
      const chLbl=Array.from(document.querySelectorAll('#form-body .form-field label')).find(el=>el.dataset.rawLabel==='客户渠道');
      const codeLbl=Array.from(document.querySelectorAll('#form-body .form-field label')).find(el=>el.dataset.rawLabel==='客户渠道编码');
      const chSel=chLbl&&chLbl.parentElement?chLbl.parentElement.querySelector('select'):null;
      const codeInp=codeLbl&&codeLbl.parentElement?codeLbl.parentElement.querySelector('input'):null;
      if(chSel&&codeInp){
        chSel.onchange=()=>{if(CHANNEL_CODE_MAP[chSel.value])codeInp.value=CHANNEL_CODE_MAP[chSel.value];};
      }
    }

    /* 市场等级配置：省+市+区/县+乡镇实时拼接完整区域 */
    if(kind==='market_level_config'){
      const ctlByLabel=lbl=>{
        const l=Array.from(document.querySelectorAll('#form-body .form-field label')).find(el=>el.dataset.rawLabel===lbl);
        return l&&l.parentElement?l.parentElement.querySelector('input,select'):null;
      };
      const fullInp=ctlByLabel('完整区域');
      const pInp=ctlByLabel('省'), cInp=ctlByLabel('市'), dInp=ctlByLabel('区/县'), tInp=ctlByLabel('乡镇');
      const syncFullArea=()=>{
        if(fullInp)fullInp.value=[pInp?.value.trim(),cInp?.value.trim(),dInp?.value.trim(),tInp?.value.trim()].filter(Boolean).join('');
      };
      syncFullArea();
      [pInp,cInp,dInp,tInp].forEach(el=>{if(el)el.addEventListener('input',syncFullArea);});
    }

    /* 商圈档案：四级区划联动市场等级与主城区 + 定位/乡镇同步竞品街道 + 三品牌进驻自动生行 + 竞品校验 + 关闭联动 */
    if(kind==='business_district'){
      const ctlByLabel=lbl=>{
        const l=Array.from(document.querySelectorAll('#form-body .form-field label')).find(el=>el.dataset.rawLabel===lbl);
        return l&&l.parentElement?l.parentElement.querySelector('input,select,textarea'):null;
      };
      const locInp=ctlByLabel('定位');
      const provInp=ctlByLabel('省');
      const cityInp=ctlByLabel('市');
      const distInp=ctlByLabel('区');
      const townInp=ctlByLabel('乡镇');
      const mlCtl=ctlByLabel('市场等级');
      const muCtl=ctlByLabel('是否主城区');
      const opSel=ctlByLabel('经营状态');
      const startInp=ctlByLabel('商圈开始经营时间');
      const closeDateInp=ctlByLabel('商圈关闭日期');
      const yearsInp=ctlByLabel('商圈存续年限');
      const closeSection=document.querySelector('#form-body [data-bd-close-section]');

      const syncMarketAndCompetitors=(fromLocChange)=>{
        if(fromLocChange&&locInp&&locInp.value.trim()){
          const parsed=parseDivisionFromText(locInp.value.trim());
          if(parsed.province&&provInp)provInp.value=parsed.province;
          if(parsed.city&&cityInp)cityInp.value=parsed.city;
          if(parsed.district&&distInp)distInp.value=parsed.district;
          if(parsed.town&&townInp)townInp.value=parsed.town;
        }
        const m=matchMarketConfig(provInp?.value,cityInp?.value,distInp?.value,townInp?.value);
        if(mlCtl)mlCtl.value=m.marketLevel;
        if(muCtl)muCtl.value=m.isMainUrban;
        /* 父商圈定位或乡镇变更时，同步联动更新竞品明细定位与街道信息 */
        const compBody=$('#ca-comp-body');
        if(compBody&&(fromLocChange===true||fromLocChange==='town')){
          const p=provInp?.value.trim()||'';
          const c=cityInp?.value.trim()||'';
          const d=distInp?.value.trim()||'';
          const t=townInp?.value.trim()||'';
          const parentLoc=(locInp?.value.trim()||ctlByLabel('详细地址')?.value.trim()||[p,c,d,t].filter(Boolean).join(''));
          compBody.querySelectorAll('tr').forEach(tr=>{
            const prevDefault=[tr.dataset.province,tr.dataset.city,tr.dataset.district,tr.dataset.town].filter(Boolean).join('');
            if(p)tr.dataset.province=p;
            if(c)tr.dataset.city=c;
            if(d)tr.dataset.district=d;
            if(t)tr.dataset.town=t;
            const locCell=tr.querySelector('[data-col="location"]');
            if(locCell&&(!locCell.value.trim()||locCell.value.trim()===tr.dataset.location||locCell.value.trim()===prevDefault)){
              locCell.value=parentLoc;
              locCell.title=parentLoc;
              tr.dataset.location=parentLoc;
              tr.dataset.addr=parentLoc;
            }
          });
        }
      };
      /* 新建/编辑首次加载即执行一次四级区划联动回填 */
      syncMarketAndCompetitors(false);
      if(locInp)locInp.addEventListener('change',()=>syncMarketAndCompetitors(true));
      if(provInp)provInp.addEventListener('change',()=>syncMarketAndCompetitors(false));
      if(cityInp)cityInp.addEventListener('change',()=>syncMarketAndCompetitors(false));
      if(distInp)distInp.addEventListener('change',()=>syncMarketAndCompetitors(false));
      if(townInp)townInp.addEventListener('change',()=>syncMarketAndCompetitors('town'));

      /* 经营状态为「已关闭」时显示关闭信息，并实时计算存续年限 */
      const syncCloseSection=()=>{
        if(!closeSection||!opSel)return;
        const isClosed=opSel.value==='已关闭';
        closeSection.hidden=!isClosed;
        if(isClosed&&closeDateInp&&!closeDateInp.value)closeDateInp.value=todayStr();
        if(yearsInp&&closeDateInp&&startInp){
          yearsInp.value=calcSurviveYears(startInp.value,closeDateInp.value);
        }
      };
      if(opSel)opSel.addEventListener('change',syncCloseSection);
      if(startInp)startInp.addEventListener('change',syncCloseSection);
      if(closeDateInp)closeDateInp.addEventListener('change',syncCloseSection);

      const compBody=$('#ca-comp-body');
      const validateChildDivision=(tr,locStr)=>{
        const parsed=parseDivisionFromText(locStr);
        const parentProv=(provInp?.value||'').trim();
        const parentCity=(cityInp?.value||'').trim();
        const parentDist=(distInp?.value||'').trim();
        if((parentProv&&parsed.province&&parsed.province!==parentProv)||(parentCity&&parsed.city&&parsed.city!==parentCity)||(parentDist&&parsed.district&&parsed.district!==parentDist)){
          toast('校验不通过：竞品所在省市区（'+[parsed.province,parsed.city,parsed.district].filter(Boolean).join('')+'）与商圈（'+[parentProv,parentCity,parentDist].filter(Boolean).join('')+'）不一致');
          return false;
        }
        if(parsed.province)tr.dataset.province=parsed.province;
        if(parsed.city)tr.dataset.city=parsed.city;
        if(parsed.district)tr.dataset.district=parsed.district;
        if(parsed.town)tr.dataset.town=parsed.town;
        tr.dataset.addr=locStr;
        tr.dataset.location=locStr;
        return true;
      };
      const bindCompRowEvents=()=>{
        if(!compBody)return;
        compBody.querySelectorAll('tr').forEach(tr=>{
          const stSel=tr.querySelector('[data-col="status"]');
          const closeWrap=tr.querySelector('.ca-subtbl-closedate');
          const closeInp=tr.querySelector('[data-col="closeDate"]');
          const hintSpan=tr.querySelector('.ca-subtbl-hint');
          const locCellInp=tr.querySelector('[data-col="location"]');
          const locBtn=tr.querySelector('.ca-subtbl-loc-btn');
          const copyBtn=tr.querySelector('.ca-subtbl-copy');
          const delBtn=tr.querySelector('.ca-subtbl-del');
          if(stSel&&closeInp){
            stSel.onchange=()=>{
              const closed=stSel.value==='已闭店';
              if(closeWrap)closeWrap.hidden=!closed;else closeInp.hidden=!closed;
              if(hintSpan)hintSpan.hidden=closed;
              if(!closed)closeInp.value='';
            };
          }
          if(locCellInp){
            locCellInp.onchange=()=>{
              const v=locCellInp.value.trim();
              if(!v)return;
              if(!validateChildDivision(tr,v)){
                locCellInp.value=tr.dataset.location||tr.dataset.addr||'';
              }else{
                locCellInp.title=v;
              }
            };
          }
          if(locBtn&&locCellInp){
            locBtn.onclick=()=>{
              const proxy=document.createElement('input');
              proxy.value=locCellInp.value||tr.dataset.addr||tr.dataset.location||'';
              openMapPicker(proxy);
              const checkInt=setInterval(()=>{
                if(!document.querySelector('.ca-map-mask')){
                  clearInterval(checkInt);
                  const picked=(proxy.value||'').trim();
                  if(!picked||picked===(locCellInp.value||'').trim())return;
                  if(validateChildDivision(tr,picked)){
                    locCellInp.value=picked;
                    locCellInp.title=picked;
                  }
                }
              },180);
            };
          }
          if(copyBtn){
            copyBtn.onclick=()=>{
              const rowData={
                brand:tr.querySelector('[data-col="brand"]')?.value||COMPETITOR_BRANDS[0],
                status:tr.querySelector('[data-col="status"]')?.value||'经营中',
                openDate:tr.querySelector('[data-col="openDate"]')?.value||'',
                closeDate:tr.querySelector('[data-col="closeDate"]')?.value||'',
                pos:tr.querySelector('[data-col="pos"]')?.value||'A类',
                floor:tr.querySelector('[data-col="floor"]')?.value||'',
                isCore:tr.querySelector('[data-col="isCore"]')?.value||'是',
                country:tr.dataset.country||'中国',
                province:tr.dataset.province||'',
                city:tr.dataset.city||'',
                district:tr.dataset.district||'',
                town:tr.dataset.town||'',
                location:(locCellInp?.value||tr.dataset.location||'').trim(),
                addr:tr.dataset.addr||(locCellInp?.value||'').trim()
              };
              tr.insertAdjacentHTML('afterend',renderCompetitorSubRow(rowData,0,rowData));
              bindCompRowEvents();
              toast('已复制一行竞品明细');
            };
          }
          if(delBtn){
            delBtn.onclick=()=>tr.remove();
          }
        });
      };
      bindCompRowEvents();
      const addCompBtn=$('#ca-comp-add');
      const appendCompetitorRow=seed=>{
        if(!compBody)return;
        const idx=compBody.querySelectorAll('tr').length;
        const parentDiv={
          country:'中国',
          province:provInp?.value.trim()||'',
          city:cityInp?.value.trim()||'',
          district:distInp?.value.trim()||'',
          town:townInp?.value.trim()||'',
          location:locInp?.value.trim()||'',
          addr:ctlByLabel('详细地址')?.value.trim()||''
        };
        compBody.insertAdjacentHTML('beforeend',renderCompetitorSubRow(seed||{},idx,parentDiv));
        bindCompRowEvents();
      };
      if(addCompBtn&&compBody){
        addCompBtn.onclick=()=>appendCompetitorRow({});
      }
      /* 三品牌联动竞品明细：任意品牌选为「进驻」时，若无有效行则自动生成对应竞品明细 */
      ['马可波罗','诺贝尔','蒙娜丽莎'].forEach(brandName=>{
        const sel=ctlByLabel(brandName);
        if(!sel)return;
        sel.addEventListener('change',()=>{
          if(sel.value!=='进驻'||!compBody)return;
          const hasValid=Array.from(compBody.querySelectorAll('tr')).some(tr=>{
            const b=tr.querySelector('[data-col="brand"]')?.value;
            const st=tr.querySelector('[data-col="status"]')?.value;
            return b===brandName&&st!=='已闭店';
          });
          if(!hasValid){
            appendCompetitorRow({brand:brandName,status:'经营中',pos:'A类',isCore:'是'});
            toast('已自动新增「'+brandName+'」竞品明细行');
          }
        });
      });
    }

    /* 部门 / 人员选择器 */
    const mountOrgHost=(host,pk,label,val)=>{
      if(!window.OrgPicker)return;
      OrgPicker.mount(host,{
        kind:pk,
        value:val||'',
        regionOnly:label==='大区'||label==='所属大区',
        title:pk==='person'?'选择人员':'选择部门',
        multi:false,
        onChange:id=>{
          const x=pk==='person'
            ?OrgPicker.persons({includeInactive:true}).find(p=>p.id===id)
            :OrgPicker.departments({includeInactive:true}).find(d=>d.id===id);
          if(!x)return;
          host.dataset.value=x.name;
        }
      });
    };
    $('#form-body').querySelectorAll('[data-picker]').forEach(host=>{
      const pk=host.dataset.picker==='person'?'person':'department';
      const label=host.parentElement.querySelector('label')?.dataset.rawLabel||'';
      mountOrgHost(host,pk,label,host.dataset.value||'');
    });

    /* 关联经销商 / 代理商选择器 */
    $('#form-body').querySelectorAll('[data-object-picker]').forEach(el=>{
      el.onclick=()=>openRelationPicker(el);
      el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openRelationPicker(el);}};
    });

    if(window.DSDA)DSDA.lift('#form-view .form-foot');
  }

  function readFormValues(){
    const fields=$('#form-body').querySelectorAll('.form-field');
    const values={};
    fields.forEach(field=>{
      const lblEl=field.querySelector('label');
      const label=lblEl?(lblEl.dataset.rawLabel||lblEl.textContent):'';
      if(!label)return;
      const multi=field.querySelector('[data-multi-field]');
      const img=field.querySelector('[data-img-field]');
      const picker=field.querySelector('[data-picker]');
      const relation=field.querySelector('[data-object-picker]');
      const control=field.querySelector('input,textarea,select');
      let value='';
      if(multi){
        value=Array.from(multi.selectedOptions||multi.querySelectorAll('option:checked')).map(o=>o.value).join('、');
      }else if(img){
        value=img.dataset.value||'';
      }else if(picker){
        value=picker.dataset.value||'';
      }else if(relation){
        value=relation.dataset.value||'';
      }else if(control){
        value=control.value.trim();
      }
      values[label]=value;
    });
    return values;
  }

  function saveForm(){
    const reqSet=requiredSetForKind();
    const values=readFormValues();
    const missing=[];
    reqSet.forEach(lbl=>{if(lbl in values&&!values[lbl])missing.push(lbl);});
    if(missing.length){
      toast('请填写必填项：'+missing[0]);
      return;
    }
    if(kind==='intent'&&values['竞品品牌（卫浴）']==='其他'&&!String(values['其他品牌说明']||'').trim()){
      toast('请填写其他品牌说明');
      return;
    }

    let compRows=[];
    if(kind==='business_district'){
      if(!(Number(values['商圈面积(㎡)'])>0)){
        toast('商圈面积（㎡）必须大于 0');
        return;
      }
      if(values['经营状态']==='已关闭'){
        if(editMode&&current){
          const openStores=linkedStoresFor(current).filter(s=>s.operate!=='已关闭');
          if(openStores.length){
            toast('关联门店「'+openStores[0].name+'」尚未关闭，请先关闭关联门店后再关闭商圈');
            return;
          }
        }
        if(!values['商圈关闭原因']||!values['商圈关闭日期']||!values['商圈关闭照片']){
          toast('经营状态为「已关闭」时，请完整填写关闭原因、关闭日期和关闭照片');
          return;
        }
        values['商圈存续年限']=calcSurviveYears(values['商圈开始经营时间'],values['商圈关闭日期']);
      }
      compRows=collectCompetitorRows();
      const parentProv=(values['省']||'').trim();
      const parentCity=(values['市']||'').trim();
      const parentDist=(values['区']||'').trim();
      const bdStart=(values['商圈开始经营时间']||'').trim();
      for(let i=0;i<compRows.length;i++){
        const r=compRows[i];
        if(!r.brand||!r.status||!r.openDate||!r.pos||!r.floor||!r.isCore){
          toast('请完整填写第 '+(i+1)+' 行商圈竞品明细必填项（品牌/状态/开业时间/位置/楼层/主要竞对）');
          return;
        }
        if(!bdStart||r.openDate<bdStart){
          toast('第 '+(i+1)+' 行竞品「开业时间」不能早于商圈开始经营时间');
          return;
        }
        const flNum=Number(r.floor);
        if(!Number.isFinite(flNum)||flNum===0||flNum<-3){
          toast('第 '+(i+1)+' 行竞品「楼层」须为数字，不能为 0 且不能小于 -3');
          return;
        }
        if(r.status==='已闭店'){
          if(!r.closeDate){toast('第 '+(i+1)+' 行竞品状态为「已闭店」，请填写撤店日期');return;}
          if(r.closeDate<=r.openDate){toast('第 '+(i+1)+' 行竞品「撤店日期」须晚于「开业时间」');return;}
          if(values['经营状态']==='已关闭'&&values['商圈关闭日期']&&r.closeDate>values['商圈关闭日期']){
            toast('第 '+(i+1)+' 行竞品「撤店日期」不能晚于商圈关闭日期');
            return;
          }
        }
        if((parentProv&&r.province&&r.province!==parentProv)||(parentCity&&r.city&&r.city!==parentCity)||(parentDist&&r.district&&r.district!==parentDist)){
          toast('第 '+(i+1)+' 行竞品省市区（'+[r.province,r.city,r.district].filter(Boolean).join('')+'）与所属商圈（'+[parentProv,parentCity,parentDist].filter(Boolean).join('')+'）不一致');
          return;
        }
      }
    }

    const keyMap={
      /* 卫浴 零售/家装 & 瓷砖 门店共用 */
      '门店名称':'name','门店编码':'code','店面编码':'code','客户渠道':'channel','客户渠道编码':'channelCode',
      '店面性质':'nature','店态':'storeType','经营状态':'operate','状态':'state','店面渠道':'storeChannel',
      '卫浴门店分级':'bathGrade','瓷砖门店分级':'tileGrade','所属经销商':'dealer','客户编码':kind==='intent'?'code':'custCode',
      '客户名称':'name','适用渠道':'channel','竞品品牌（卫浴）':'brand','其他品牌说明':'brandOther',
      '企业联系人':'contact','联系电话':'phone','拜访进度':'visitProgress','所属部门':'department',
      '门店建档时间':'archive','最近一次全面装修完成时间':'renovationDate','门店东鹏展示面积（㎡）':'area',
      '国家':'country','省':'province','市':'city','区':'district','区/县':'district','乡镇':'town','定位':'location','详细地址':'addr',
      '定位经度':'lng','定位纬度':'lat',
      '代理商':'agent','代理商编码':kind==='network'?'dealerCode':'agentCode','公司营业执照全称':'license','法人代表':'legal',
      '法人联系电话':'phone','负责业务员':'salesRep','大区':'region','大区总':'regionHead','店长姓名':'manager',
      '店长联系方式':'managerPhone','设计面积（㎡）':'designArea',
      /* 流通网点 */
      '网点名称':'name','网点编码':'code','网点联系人':'contact','网点联系电话':'contactPhone',
      '是否东鹏网点':'isDongpeng','网点类型':'networkType','经营类型':'bizType','主营卫浴品牌':'mainBrand',
      '水电工资源':'plumber','区域属性':'attribute','经销商业务员':'repName',
      '门头照片':'signPhoto','网点照片':'networkPhoto','上样照片':'samplePhoto',
      '代理商名称':'dealerName','所属大区':'region','渠道经理':'channelManager','线组业务':'lineSales',
      /* 瓷砖 商圈档案 & 市场等级配置 */
      '商圈名称':'name','商圈照片（门头照）':'signPhoto','门头照':'signPhoto','市场等级':'marketLevel','是否主城区':'isMainUrban',
      '商圈业态':'districtFormat','负责人':'owner','运营中心':'opCenter','运营中心/子公司（SFA组织）':'opCenter',
      '零售组':'retailGroup','零售组（SFA组织）':'retailGroup','线组':'lineGroup','线组（SFA组织）':'lineGroup',
      '商圈开始经营时间':'startDate','商圈面积(㎡)':'area','商圈平均租金':'avgRent',
      '马可波罗':'marcoPolo','诺贝尔':'nabel','蒙娜丽莎':'monalisa',
      '商圈关闭原因':'closeReason','商圈关闭日期':'closeDate','商圈关闭照片':'closePhoto','商圈存续年限':'surviveYears'
    };

    const target=editMode&&current?current:{};
    Object.entries(values).forEach(([label,val])=>{
      const key=keyMap[label];
      if(key)target[key]=val;
    });
    if(kind==='market_level_config'){
      target.fullArea=[target.province,target.city,target.district,target.town].filter(Boolean).join('');
    }
    if(kind==='intent'){
      target.masterKey='intent';
      target.type='意向客户（卫浴）';
      target.code=target.code||genIntentCode();
      target.state=target.state||'生效';
      if(target.brand!=='其他')target.brandOther='';
      const chArr=String(target.channel||'').split(/[、,，]+/).map(s=>s.trim()).filter(Boolean);
      target.channels=chArr;
      target.channel=chArr.join('、');
      target.region=[target.province,target.city,target.district].filter(Boolean).join(' / ')||target.location||'';
    }
    if(kind==='business_district'){
      const orgInfo=OWNER_ORG_MAP[target.owner]||{opCenter:'总部运营中心',retailGroup:'广东省区',lineGroup:'粤海线组'};
      target.opCenter=orgInfo.opCenter;
      target.retailGroup=orgInfo.retailGroup;
      target.lineGroup=orgInfo.lineGroup;
      target.competitors=compRows;
    }

    const ts=nowStr();
    target.updated=ts;
    target.updatedBy='林文凯';

    if(editMode&&current){
      persistRecords();
      notifyHost('ds:data');
      toast('已保存');
      if(isEmbed()&&openedDirectlyInEdit){closeLayer();return;}
      openDetail(current.id);
    }else{
      const n=records[kind].length+1;
      target.id=(kind==='market_level_config'?'MLC-':kind.toUpperCase()+'-2611-')+String(n).padStart(kind==='market_level_config'?5:4,'0');
      target.creator='林文凯';
      target.created=ts;
      if(kind==='retail'||kind==='home'||kind==='tile_store'||kind==='intent'){
        target.state=target.state||'生效';
      }else if(kind==='network'){
        target.code=target.code||genNetworkCode();
        target.networkState='待审批';
        target.changeBy='—';
        target.changeReason='—';
        target.changeDate='—';
      }else if(kind==='market_level_config'){
        target.code=target.code||genMarketConfigCode();
        target.recordState=target.recordState||'生效';
      }else if(kind==='business_district'){
        target.code=target.code||genDistrictCode();
        target.oaStatus='审批中';
        target.relatedStores=[];
      }
      records[kind].unshift(target);
      persistRecords();
      notifyHost('ds:data');
      current=null;
      toast(kind==='business_district'?'已提交 OA 审批（DTC039 流程），并同步保存竞品明细':'已新建');
      if(isEmbed()){closeLayer();return;}
      $('#form-view').style.display='none';
      $('#list-view').style.display='block';
      mountList();
    }
  }

  function back(){
    if($('#form-view').style.display==='block'){
      if(isEmbed()&&(!current||openedDirectlyInEdit)){closeLayer();return;}
      if(current){openDetail(current.id);return;}
      $('#form-view').style.display='none';
      $('#list-view').style.display='block';
      return;
    }
    if(closeLayer())return;
    $('#detail-view').style.display='none';
    $('#list-view').style.display='block';
    history.replaceState(null,'','?type='+kind);
  }

  function openImportModal(){
    const label=types[kind]?types[kind].label:'客户资产';
    let pickedFile='';
    openActionModal({
      title:'导入'+label,
      confirmText:'确认导入',
      bodyHtml:
        '<label class="ca-import-drop" id="ca-import-drop">'+
          '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#909399" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 16.5v2A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-2"/></svg>'+
          '<strong id="ca-import-fname">点击选择文件</strong>'+
          '<span>支持 .xlsx / .csv，单次最多 500 条</span>'+
          '<input type="file" id="ca-import-file" accept=".xlsx,.xls,.csv" hidden>'+
        '</label>'+
        '<div class="ca-import-bar"><span>当前对象：'+esc(label)+'</span><button type="button" class="ca-import-tpl" id="ca-import-tpl">下载导入模板</button></div>',
      onConfirm:()=>{
        if(!pickedFile){
          toast('请先选择需要导入的文件');
          return;
        }
        closeActionModal();
        toast('已提交导入「'+pickedFile+'」');
      }
    });
    const fileInp=$('#ca-import-file');
    const fnameEl=$('#ca-import-fname');
    if(fileInp){
      fileInp.onchange=()=>{
        const f=fileInp.files&&fileInp.files[0];
        pickedFile=f?f.name:(label+'导入数据.xlsx');
        if(fnameEl)fnameEl.textContent='已选择：'+pickedFile;
      };
    }
    const tplBtn=$('#ca-import-tpl');
    if(tplBtn){
      tplBtn.onclick=()=>toast('已下载「'+label+'导入模板.xlsx」');
    }
  }

  $('#back-btn').onclick=back;
  $('#create-btn').onclick=()=>openCreateDrawer();
  $('#form-back').onclick=back;
  $('#form-cancel').onclick=back;
  $('#form-save').onclick=saveForm;
  const impBtn=$('#import-btn');
  if(impBtn)impBtn.onclick=openImportModal;
  $('#export-btn').onclick=()=>toast('已导出当前「'+(types[kind]?types[kind].label:'客户资产')+'」筛选结果');

  document.addEventListener('click',e=>{
    const vBtn=e.target.closest('[data-ca-view]');
    if(vBtn){e.stopPropagation();openDetailDrawer(vBtn.dataset.caView);return;}
    const eBtn=e.target.closest('[data-ca-edit]');
    if(eBtn){e.stopPropagation();openEditDrawer(eBtn.dataset.caEdit);return;}
    const a=e.target.closest('[data-customer-asset-link]');
    if(!a)return;
    e.preventDefault();
    loadType(a.dataset.customerAssetLink);
  });

  window.addEventListener('message',e=>{
    if(e.data&&e.data.type==='ds:data'&&!isEmbed()){loadSavedRecords();mountList();}
  });

  loadType(kind,false);
  const initialMode=params.get('mode')||'';
  const initialRecord=params.get('record')||'';
  const initialComp=params.get('comp');
  const initialFlow=params.get('flow')||'';
  const initialRelTab=params.get('relTab')||'';
  const initialRelIdx=params.get('relIdx');
  if(initialMode==='create'){setTimeout(()=>{current=null;openForm(false);},0);}
  else if(initialMode==='edit'&&initialRecord){openedDirectlyInEdit=true;setTimeout(()=>{current=records[kind].find(r=>r.id===initialRecord)||null;if(current)openForm(true);},0);}
  else if(initialRecord&&initialComp!==null&&initialComp!==''){setTimeout(()=>openCompetitorDetail(initialRecord,+initialComp),0);}
  else if(initialRecord&&initialFlow){setTimeout(()=>openApprovalFlowDetail(initialRecord,initialFlow),0);}
  else if(initialRecord&&initialRelTab){setTimeout(()=>openGenericRelatedDetail(initialRecord,initialRelTab,+(initialRelIdx||0)),0);}
  else if(initialRecord){setTimeout(()=>openDetail(initialRecord),0);}
})();
