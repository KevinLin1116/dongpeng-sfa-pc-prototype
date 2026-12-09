(function(){
  'use strict';

  const tenantObj=window.Tenant&&typeof window.Tenant.current==='function'?window.Tenant.current():{id:'bath',name:'卫浴事业部'};
  const tenantId=tenantObj.id==='tile'?'tile':'bath';

  /* 各租户客户资产对象归属（卫浴 / 瓷砖） */
  const TENANT_TYPES={
    bath:['retail','home','network'],
    tile:['tile_store','business_district']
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
    /* 瓷砖商圈档案 */
    '商圈业态':['专业建材市场','综合家居卖场','沿街建材商圈','连锁家居卖场'],
    'SABC 客户等级':['S 级','A 级','B 级','C 级'],
    '商圈平均租金':['60 元以下','60-90','90-120','120-180','180 元以上'],
    '马可波罗':['未进驻','已进驻'],
    '诺贝尔':['未进驻','已进驻'],
    '蒙娜丽莎':['未进驻','已进驻']
  };
  const MULTI_OPTIONS={
    '主营卫浴品牌':['九牧','箭牌','小牧','潜水艇','其他']
  };

  function selectOptsFor(label){
    if(tenantId==='tile'){
      if(label==='店面渠道')return ['瓷砖零售渠道','瓷砖家装渠道','瓷砖工程渠道','瓷砖整装渠道'];
      if(label==='客户渠道')return ['零售渠道','家装渠道','工程渠道','分销渠道'];
      if(label==='经营状态'&&kind==='business_district')return ['经营中','筹建中','已关闭'];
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
        ['其他信息',['创建人','创建时间','网点变更申请人','网点变更原因','网点变更日期','最后修改人','最后修改时间']]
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
        ['基本信息',['商圈名称','经营状态','门头照','市场等级','是否主城区','商圈业态','负责人','运营中心/子公司（SFA组织）','零售组（SFA组织）','线组（SFA组织）','SABC 客户等级']],
        ['经营信息',['商圈开始经营时间','商圈面积(㎡)','商圈平均租金','马可波罗','诺贝尔','蒙娜丽莎']],
        ['地区定位',['定位','国家','省','市','区','乡镇','详细地址']],
        ['系统信息',['商圈编码','操作类型','归档类型','OA 审批状态']]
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
        signPhoto:'门头照_中国陶瓷城.jpg',
        marketLevel:'二级市场',
        isMainUrban:'是',
        districtFormat:'专业建材市场',
        owner:'陈志强',
        opCenter:'总部运营中心',
        retailGroup:'广东省区',
        lineGroup:'粤海线组',
        sabc:'S 级',
        startDate:'2008-10-18',
        area:'125000',
        avgRent:'120-180',
        marcoPolo:'已进驻',
        nabel:'已进驻',
        monalisa:'已进驻',
        location:'113.0954,23.0126',
        country:'中国',
        province:'广东省',
        city:'佛山市',
        district:'禅城区',
        town:'石湾街道',
        addr:'广东省佛山市禅城区江湾三路 2 号',
        code:'SQ2026110001',
        opType:'新建',
        archiveType:'新建',
        oaStatus:'已通过',
        updated:'2026-11-10 10:15',
        updatedBy:'林文凯',
        competitors:[
          {seq:'JP-001',brand:'马可波罗瓷砖',status:'经营中',openDate:'2015-05-01',pos:'A 类',floor:'1F',isCore:'是'},
          {seq:'JP-002',brand:'诺贝尔瓷砖',status:'经营中',openDate:'2016-08-18',pos:'A 类',floor:'1F',isCore:'是'},
          {seq:'JP-003',brand:'蒙娜丽莎瓷砖',status:'装修中',openDate:'2026-10-01',pos:'B 类',floor:'2F',isCore:'是'}
        ],
        relatedStores:['东鹏瓷砖·佛山中国陶瓷城旗舰店']
      },
      {
        id:'BD-2611-0002',
        name:'南京卡子门红星美凯龙商圈',
        operate:'经营中',
        signPhoto:'门头照_南京卡子门.jpg',
        marketLevel:'一级市场',
        isMainUrban:'是',
        districtFormat:'连锁家居卖场',
        owner:'徐磊',
        opCenter:'华东大区',
        retailGroup:'江苏省区',
        lineGroup:'苏南线组',
        sabc:'A 级',
        startDate:'2012-09-20',
        area:'98000',
        avgRent:'180 元以上',
        marcoPolo:'已进驻',
        nabel:'已进驻',
        monalisa:'未进驻',
        location:'118.8032,31.9971',
        country:'中国',
        province:'江苏省',
        city:'南京市',
        district:'秦淮区',
        town:'双桥门街道',
        addr:'江苏省南京市秦淮区卡子门大街 29 号',
        code:'SQ2026110002',
        opType:'修改',
        archiveType:'变更',
        oaStatus:'审批中',
        updated:'2026-11-09 16:40',
        updatedBy:'林文凯',
        competitors:[
          {seq:'JP-001',brand:'马可波罗岩板馆',status:'经营中',openDate:'2019-04-12',pos:'A 类',floor:'1F',isCore:'是'},
          {seq:'JP-002',brand:'简一大理石瓷砖',status:'经营中',openDate:'2020-11-01',pos:'A 类',floor:'2F',isCore:'否'}
        ],
        relatedStores:['东鹏岩板·南京卡子门红星专卖店']
      },
      {
        id:'BD-2611-0003',
        name:'成都富森美高新南商圈',
        operate:'经营中',
        signPhoto:'门头照_成都富森美.jpg',
        marketLevel:'一级市场',
        isMainUrban:'是',
        districtFormat:'综合家居卖场',
        owner:'韩雪',
        opCenter:'西南大区',
        retailGroup:'四川省区',
        lineGroup:'川南线组',
        sabc:'A 级',
        startDate:'2016-11-11',
        area:'142000',
        avgRent:'120-180',
        marcoPolo:'已进驻',
        nabel:'未进驻',
        monalisa:'已进驻',
        location:'104.0581,30.5948',
        country:'中国',
        province:'四川省',
        city:'成都市',
        district:'武侯区',
        town:'桂溪街道',
        addr:'四川省成都市武侯区盛和二路 18 号',
        code:'SQ2026110003',
        opType:'新建',
        archiveType:'新建',
        oaStatus:'已通过',
        updated:'2026-11-08 14:22',
        updatedBy:'林文凯',
        competitors:[
          {seq:'JP-001',brand:'蒙娜丽莎旗舰店',status:'经营中',openDate:'2018-06-08',pos:'A 类',floor:'1F',isCore:'是'}
        ],
        relatedStores:['东鹏整装选材馆·成都富森美店']
      }
    ]
  };

  const STORAGE_KEY='dp-customer-assets-v3';
  function loadSavedRecords(){
    try{
      const raw=sessionStorage.getItem(STORAGE_KEY);
      if(!raw)return;
      const parsed=JSON.parse(raw);
      if(parsed&&typeof parsed==='object'){
        Object.keys(records).forEach(k=>{if(Array.isArray(parsed[k]))records[k]=parsed[k];});
      }
    }catch(e){}
  }
  function persistRecords(){
    try{sessionStorage.setItem(STORAGE_KEY,JSON.stringify(records));}catch(e){}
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

  function openNetworkApprovalFlow(rec,flowNo){
    const flows=networkFlowsFor(rec);
    const flow=flows.find(f=>f.flowNo===flowNo)||flows[0];
    if(!flow)return;
    $('#ca-ap-code').textContent=flow.flowNo;
    apDrawerMask.hidden=false;
    const host=$('#ca-ap-host');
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
        openNetworkApprovalFlow(rec,flow.flowNo);
        openDetail(rec.id,true);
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
        openNetworkApprovalFlow(rec,flow.flowNo);
        openDetail(rec.id,true);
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
        openNetworkApprovalFlow(rec,flow.flowNo);
        toast('已转办给 '+toName);
      },
      onRecall:()=>{
        const ts=nowStr();
        flow.status='已撤回';
        flow.updatedAt=ts;
        flow.endTime=ts;
        persistRecords();
        notifyHost('ds:data');
        openNetworkApprovalFlow(rec,flow.flowNo);
        openDetail(rec.id,true);
        toast('已撤回该审批流程');
      }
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
      districtFormat:SELECT_OPTIONS['商圈业态'].map(x=>[x,x]),
      oaStatus:[['已通过','已通过'],['审批中','审批中'],['已驳回','已驳回'],['待提交','待提交']]
    };
    const searchLabel=k==='network'?'网点名称':k==='business_district'?'商圈名称':'门店名称';
    const searchPh=k==='network'
      ?'搜索网点名称、编码、代理商或地址'
      :k==='business_district'
        ?'搜索商圈名称、编码、负责人或城市'
        :'搜索门店名称、编码或地址';
    const map={
      q:{type:'text',label:searchLabel,opts:[],placeholder:searchPh},
      storeType:{type:'enum',label:'店态',opts:opts.storeType},
      channel:{type:'enum',label:'客户渠道',opts:opts.channel},
      operate:{type:'enum',label:'经营状态',opts:opts.operate},
      state:{type:'enum',label:'状态',opts:opts.state},
      bathGrade:{type:'enum',label:'卫浴门店分级',opts:opts.bathGrade},
      tileGrade:{type:'enum',label:'瓷砖门店分级',opts:opts.tileGrade},
      networkType:{type:'enum',label:'网点类型',opts:opts.networkType},
      bizType:{type:'enum',label:'经营类型',opts:opts.bizType},
      attribute:{type:'enum',label:'区域属性',opts:opts.attribute},
      networkState:{type:'enum',label:'网点状态',opts:opts.networkState},
      districtFormat:{type:'enum',label:'商圈业态',opts:opts.districtFormat},
      oaStatus:{type:'enum',label:'OA 审批状态',opts:opts.oaStatus}
    };
    return d.filters.map(f=>({k:f==='q'?'name':f,flt:map[f]}));
  }

  function stateToneClass(val){
    if(val==='生效'||val==='已通过')return 'done';
    if(val==='待审批'||val==='待提交'||val==='审批中')return 'run';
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
        if(key==='name')return '<span style="font-weight:600">'+esc(r[key])+'</span>';
        if(key==='state'||key==='networkState'||key==='oaStatus')return '<span class="lk-st '+stateToneClass(r[key])+'"><i></i>'+esc(r[key]||'—')+'</span>';
        return esc(r[key]||'—');
      },
      text:r=>r[key]||'—'
    }));
    ListKit.auditCols({skip:['up'],editor:'updatedBy'}).forEach(c=>cols.push(c));
    cols.push({
      k:'ops',t:'操作',w:'116px',align:'right',pin:'last',
      cell:r=>'<div class="lk-acts"><button class="lk-a pri" type="button" data-ca-view="'+esc(r.id)+'">查看</button><button class="lk-a" type="button" data-ca-edit="'+esc(r.id)+'">编辑</button></div>'
    });
    const searchLabel=kind==='network'?'网点名称':kind==='business_district'?'商圈名称':'门店名称';
    const searchPh=kind==='network'
      ?'搜索网点名称、编码、代理商或地址'
      :kind==='business_district'
        ?'搜索商圈名称、编码、负责人或城市'
        :'搜索门店名称、编码或地址';
    const batchActs=[];
    if(tenantId==='bath'&&(kind==='retail'||kind==='home')){
      batchActs.push({label:'批量设置门店级别',onClick:rows=>openBathGradeModal(rows,false)});
    }
    if(tenantId==='bath'&&kind==='network'){
      batchActs.push({label:'批量网点转移',onClick:rows=>openAgentTransferPicker(rows,false)});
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
        '其他信息':{
          '创建人':r.creator,'创建时间':r.created,'网点变更申请人':r.changeBy,'网点变更原因':r.changeReason,
          '网点变更日期':r.changeDate,'最后修改人':r.updatedBy,'最后修改时间':r.updated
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
    /* business_district：商圈档案（28 主档字段） */
    return {
      '基本信息':{
        '商圈名称':r.name,'经营状态':r.operate,'门头照':r.signPhoto,'市场等级':r.marketLevel,'是否主城区':r.isMainUrban,
        '商圈业态':r.districtFormat,'负责人':r.owner,'运营中心/子公司（SFA组织）':r.opCenter,
        '零售组（SFA组织）':r.retailGroup,'线组（SFA组织）':r.lineGroup,'SABC 客户等级':r.sabc
      },
      '经营信息':{
        '商圈开始经营时间':r.startDate,'商圈面积(㎡)':r.area,'商圈平均租金':r.avgRent,
        '马可波罗':r.marcoPolo,'诺贝尔':r.nabel,'蒙娜丽莎':r.monalisa
      },
      '地区定位':{
        '定位':r.location,'国家':r.country,'省':r.province,'市':r.city,'区':r.district,'乡镇':r.town,'详细地址':r.addr
      },
      '系统信息':{
        '商圈编码':r.code,'操作类型':r.opType,'归档类型':r.archiveType,'OA 审批状态':r.oaStatus
      }
    };
  }

  function statusMeta(k,r){
    if(k==='retail'||k==='home'||k==='tile_store'){
      return {t:r.state||'—',tone:r.state==='生效'?'ok':'mute'};
    }
    if(k==='network'){
      return {t:r.networkState||'—',tone:r.networkState==='生效'?'ok':(r.networkState==='待审批'||r.networkState==='待提交')?'warn':'mute'};
    }
    return {t:r.oaStatus||'—',tone:r.oaStatus==='已通过'?'ok':r.oaStatus==='审批中'?'warn':'mute'};
  }

  function drawerSubFor(r){
    if(!r)return '';
    const m=statusMeta(kind,r);
    return '<span class="lk-mono">'+esc(r.code||r.id)+'</span>'+(window.DSDrawer&&DSDrawer.st?DSDrawer.st(m.t,m.tone):'');
  }
  function openDetailDrawer(id){
    const r=records[kind].find(x=>x.id===id);
    if(!r)return;
    if(!window.DSDrawer||isEmbed()){openDetail(id);return;}
    DSDrawer.open({
      title:r.name||types[kind].label,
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
  }

  function openDetail(id,keepTab){
    current=records[kind].find(r=>r.id===id);
    if(!current)return;
    if(!keepTab)detailTab=0;
    $('#list-view').style.display='none';
    $('#form-view').style.display='none';
    $('#detail-view').style.display='block';
    const title=current.name||types[kind].label;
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
  function openImageLightbox(src,title){
    let mask=document.getElementById('ca-img-lightbox');
    if(!mask){
      mask=document.createElement('div');
      mask.id='ca-img-lightbox';
      mask.className='ca-lightbox-mask';
      mask.hidden=true;
      mask.innerHTML='<div class="ca-lightbox-box"><div class="ca-lightbox-head"><span id="ca-lb-title">图片预览</span><button type="button" class="ca-lightbox-close" aria-label="关闭预览">×</button></div><div class="ca-lightbox-body"><img id="ca-lb-img" alt="图片预览"></div></div>';
      document.body.appendChild(mask);
      mask.addEventListener('click',e=>{if(e.target===mask||e.target.closest('.ca-lightbox-close'))mask.hidden=true;});
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mask.hidden)mask.hidden=true;});
    }
    const img=mask.querySelector('#ca-lb-img');
    const tit=mask.querySelector('#ca-lb-title');
    if(img)img.src=src||demoImageDataUrl('图片',title);
    if(tit)tit.textContent=title||'图片预览';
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
    {name:'章贡建材大市场',addr:'江西省赣州市章贡区文明大道219号兴隆建材广场',city:'赣州市章贡区',lng:114.9402,lat:25.8142,x:40,y:66}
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
          '<div class="ca-map-city"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 0 0 18M12 3a13 13 0 0 1 0 18"/></svg><span>'+esc(selected.city||regionHint)+'</span></div>'+
        '</div>'+
        '<div class="ca-map-canvas" id="ca-map-canvas">'+
          '<svg class="ca-map-svg" id="ca-map-svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice">'+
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
          '</svg>'+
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
      const detailAddr=document.querySelector('#form-body textarea');
      if(detailAddr&&!detailAddr.value.trim())detailAddr.value=selected.addr;
      toast('已定位至：'+selected.addr);
      close();
    };
  }

  function renderDetail(){
    const d=types[kind];
    $('#detail-tabs').innerHTML=d.tabs.map((t,i)=>'<button class="'+(i===detailTab?'on':'')+'" data-tab="'+i+'">'+esc(t)+'</button>').join('');
    $$('#detail-tabs button').forEach(b=>b.onclick=()=>{detailTab=+b.dataset.tab;renderDetail();});
    const host=$('#detail-content');
    const tabName=d.tabs[detailTab];
    if(detailTab===0){
      const groups=lookupFields(current);
      const linkLabels=['所属经销商','代理商','代理商名称','大区总','经销商业务员','渠道经理','线组业务','负责业务员','负责人','定位'];
      host.innerHTML=Object.entries(groups).map(([title,fields])=>'<section class="section"><div class="section-h" role="button" tabindex="0" aria-expanded="true"><span class="chev"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span>'+esc(title)+'</div><div class="kv-grid">'+Object.entries(fields).map(([label,value])=>{
        const wide=String(value||'').length>48||label==='详细地址'||label==='网点变更原因';
        const isImg=/(照片|门头照)$/.test(label)&&value&&value!=='—';
        const imgItems=isImg?String(value).split(/[、,，]+/).map(s=>s.trim()).filter(Boolean):[];
        const valHtml=isImg?'<div class="ca-img-thumbs">'+imgItems.map(fn=>'<button type="button" class="ca-img-thumb" data-ca-img-preview="'+esc(fn)+'" data-ca-img-label="'+esc(label)+'"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg><span>'+esc(fn)+'</span></button>').join('')+'</div>':esc(value==null||value===''?'—':value);
        return '<div class="kv '+(wide?'wide':'')+'"><span class="kv-label">'+esc(label)+'</span><span class="kv-value '+(linkLabels.includes(label)?'link':'')+'">'+valHtml+'</span></div>';
      }).join('')+'</div></section>').join('');
      host.querySelectorAll('[data-ca-img-preview]').forEach(btn=>{
        btn.onclick=()=>openImageLightbox(demoImageDataUrl(btn.dataset.caImgLabel,btn.dataset.caImgPreview),btn.dataset.caImgPreview);
      });
      host.querySelectorAll('.section-h').forEach(h=>{
        const toggle=()=>{
          const s=h.parentElement;
          s.classList.toggle('collapsed');
          h.setAttribute('aria-expanded',String(!s.classList.contains('collapsed')));
        };
        h.onclick=toggle;
        h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}};
      });
      return;
    }
    if(tabName==='审批流程'){
      const flows=networkFlowsFor(current);
      const stCls=s=>s==='已通过'?'done':(s==='已驳回'||s==='已撤回')?'reject':'doing';
      host.innerHTML='<div class="related-bar"><b>审批流程</b><span>共 '+flows.length+' 条</span></div>'+
        (flows.length
          ?'<table class="related-table"><thead><tr><th>流程编号</th><th>业务内容</th><th>状态</th><th>流程发起人</th><th>发起时间</th><th>最后更新时间</th><th>结束时间</th></tr></thead><tbody>'+
            flows.map(f=>'<tr class="clickable" data-ca-flow="'+esc(f.flowNo)+'"><td class="kv-value link lk-mono">'+esc(f.flowNo)+'</td><td>'+esc(f.content)+'</td><td><span class="ca-ap-st '+stCls(f.status)+'">'+esc(f.status)+'</span></td><td>'+esc(f.initiator)+'</td><td class="lk-mono">'+esc(f.startedAt||'—')+'</td><td class="lk-mono">'+esc(f.updatedAt||'—')+'</td><td class="lk-mono">'+esc(f.endTime||'—')+'</td></tr>').join('')+
          '</tbody></table>'
          :'<div class="relation-empty">暂无审批流程记录</div>');
      host.querySelectorAll('[data-ca-flow]').forEach(tr=>{
        tr.onclick=()=>openNetworkApprovalFlow(current,tr.dataset.caFlow);
      });
      return;
    }
    if(tabName==='商圈竞品'){
      const kids=current.competitors||[];
      host.innerHTML='<div class="related-bar"><b>商圈竞品明细</b><span>共 '+kids.length+' 条</span></div>'+
        (kids.length
          ?'<table class="related-table"><thead><tr><th>编号</th><th>竞品品牌</th><th>竞品状态</th><th>开业时间</th><th>竞品位置</th><th>楼层</th><th>主要竞对</th></tr></thead><tbody>'+kids.map(c=>'<tr><td class="lk-mono">'+esc(c.seq||'—')+'</td><td>'+esc(c.brand||'—')+'</td><td>'+esc(c.status||'—')+'</td><td>'+esc(c.openDate||'—')+'</td><td>'+esc(c.pos||'—')+'</td><td>'+esc(c.floor||'—')+'</td><td>'+esc(c.isCore||'—')+'</td></tr>').join('')+'</tbody></table>'
          :'<div class="relation-empty">暂无竞品明细记录</div>');
      return;
    }
    if(tabName==='零售门店'){
      const stores=records.tile_store.filter(s=>(current.relatedStores||[]).includes(s.name)||s.city===current.city);
      host.innerHTML='<div class="related-bar"><b>商圈关联门店</b><span>共 '+stores.length+' 家</span></div>'+
        (stores.length
          ?'<table class="related-table"><thead><tr><th>门店名称</th><th>店面编码</th><th>店态</th><th>瓷砖门店分级</th><th>状态</th></tr></thead><tbody>'+stores.map(s=>'<tr><td class="kv-value link">'+esc(s.name)+'</td><td>'+esc(s.code)+'</td><td>'+esc(s.storeType||'—')+'</td><td>'+esc(s.tileGrade||'—')+'</td><td>'+esc(s.state||'—')+'</td></tr>').join('')+'</tbody></table>'
          :'<div class="relation-empty">暂无关联门店</div>');
      return;
    }
    host.innerHTML='<div class="related-bar"><b>'+esc(tabName)+'</b><span>共 2 条</span></div><table class="related-table"><thead><tr><th>编号</th><th>业务内容</th><th>状态</th><th>更新时间</th></tr></thead><tbody><tr><td>'+esc(current.code||current.id)+'</td><td>'+esc(tabName)+'记录</td><td>正常</td><td>'+esc(current.updated||'2026-11-10 09:26')+'</td></tr><tr><td>'+esc(current.code||current.id)+'-02</td><td>最近业务变更</td><td>已完成</td><td>2026-11-08 16:20</td></tr></tbody></table>';
  }

  function genNetworkCode(){
    const seq=records.network.length+108+1;
    return 'WD2611'+String(seq).padStart(4,'0');
  }
  function genDistrictCode(){
    const seq=records.business_district.length+1;
    return 'SQ202611'+String(seq).padStart(4,'0');
  }

  function fieldsForForm(edit){
    const groups=lookupFields(edit&&current?current:{});
    const out={};
    Object.entries(groups).forEach(([g,fields])=>{
      if(g==='系统信息'||g==='其他信息')return;
      const obj={};
      Object.entries(fields).forEach(([l,v])=>{
        if(kind==='network'&&l==='网点状态')return;
        if(!edit){
          if(kind==='network'){
            if(l==='网点编码')obj[l]=genNetworkCode();
            else if(l==='经销商业务员')obj[l]='林文凯';
            else if(l==='国家')obj[l]='中国';
            else obj[l]='';
          }else if(kind==='business_district'){
            if(l==='国家')obj[l]='中国';
            else if(l==='负责人')obj[l]='林文凯';
            else if(l==='市场等级')obj[l]='一级市场';
            else if(l==='是否主城区')obj[l]='是';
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
    return out;
  }

  function requiredSetForKind(){
    if(kind==='retail'||kind==='home')return new Set(['门店名称','门店编码']);
    if(kind==='tile_store')return new Set(['门店名称','店面编码']);
    if(kind==='business_district'){
      return new Set([
        '商圈名称','经营状态','门头照','商圈业态','负责人','运营中心/子公司（SFA组织）','零售组（SFA组织）','线组（SFA组织）',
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

  /* 商圈竞品明细子表渲染 */
  function renderCompetitorSubRow(row,idx){
    row=row||{};
    const seq=row.seq||('JP-'+String(idx+1).padStart(3,'0'));
    const mkSel=(col,opts,val)=>'<select data-col="'+col+'">'+opts.map(o=>'<option value="'+o+'"'+(val===o?' selected':'')+'>'+o+'</option>').join('')+'</select>';
    return '<tr>'+
      '<td><input type="text" data-col="seq" readonly value="'+esc(seq)+'"></td>'+
      '<td><input type="text" data-col="brand" placeholder="请输入竞品品牌" value="'+esc(row.brand||'')+'"></td>'+
      '<td>'+mkSel('status',['经营中','装修中','已撤店'],row.status||'经营中')+'</td>'+
      '<td><input type="date" data-col="openDate" value="'+esc(row.openDate||'')+'"></td>'+
      '<td>'+mkSel('pos',['A 类','B 类'],row.pos||'A 类')+'</td>'+
      '<td><input type="text" data-col="floor" placeholder="如 1F" value="'+esc(row.floor||'')+'"></td>'+
      '<td>'+mkSel('isCore',['是','否'],row.isCore||'是')+'</td>'+
      '<td><button type="button" class="ca-subtbl-del">删除</button></td>'+
      '</tr>';
  }
  function renderCompetitorSection(rows){
    const list=Array.isArray(rows)?rows:[];
    return '<section class="form-section ca-subtbl-section"><h3 role="button" tabindex="0" aria-expanded="true"><span class="chev"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span>商圈竞品明细</h3>'+
      '<div class="form-grid"><div class="form-field wide"><div class="ca-subtbl-wrap"><table class="ca-subtbl"><thead><tr><th style="width:92px">编号</th><th>竞品品牌</th><th style="width:110px"><span class="req">*</span>竞品状态</th><th style="width:136px"><span class="req">*</span>开业时间</th><th style="width:94px"><span class="req">*</span>竞品位置</th><th style="width:92px"><span class="req">*</span>楼层</th><th style="width:92px"><span class="req">*</span>主要竞对</th><th style="width:60px">操作</th></tr></thead>'+
      '<tbody id="ca-comp-body">'+(list.length?list.map((r,i)=>renderCompetitorSubRow(r,i)).join(''):'')+'</tbody></table>'+
      '<div class="ca-subtbl-bar"><button type="button" class="ca-subtbl-add" id="ca-comp-add">+ 添加竞品明细</button></div>'+
      '</div></div></div></section>';
  }
  function collectCompetitorRows(){
    const body=$('#ca-comp-body');
    if(!body)return [];
    return Array.from(body.querySelectorAll('tr')).map(tr=>({
      seq:tr.querySelector('[data-col="seq"]').value.trim(),
      brand:tr.querySelector('[data-col="brand"]').value.trim(),
      status:tr.querySelector('[data-col="status"]').value,
      openDate:tr.querySelector('[data-col="openDate"]').value,
      pos:tr.querySelector('[data-col="pos"]').value,
      floor:tr.querySelector('[data-col="floor"]').value.trim(),
      isCore:tr.querySelector('[data-col="isCore"]').value
    }));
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

    let formHtml=Object.entries(groups).map(([g,fields])=>
      '<section class="form-section"><h3 role="button" tabindex="0" aria-expanded="true"><span class="chev"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span>'+esc(g)+'</h3><div class="form-grid">'+
      Object.entries(fields).map(([label,value])=>{
        const isTextarea=label==='详细地址';
        const isMulti=Boolean(MULTI_OPTIONS[label]);
        const isImg=/(照片|门头照)$/.test(label);
        const isLocation=label==='定位';
        const isWide=isTextarea||isMulti;
        const opts=selectOptsFor(label);
        const isSelect=opts.length>0;
        const isPerson=['大区总','经销商业务员','渠道经理','线组业务','负责业务员','负责人'].includes(label);
        const isDept=['大区','所属大区','运营中心/子公司（SFA组织）','零售组（SFA组织）','线组（SFA组织）'].includes(label);
        const isObject=['所属经销商','代理商','代理商名称'].includes(label);
        const isDate=/(时间|日期)$/.test(label)&&label!=='创建时间'&&label!=='最后修改时间';
        const isNumber=label==='设计面积（㎡）'||label==='商圈面积(㎡)'||(kind==='tile_store'&&label==='门店东鹏展示面积（㎡）');
        const isReadonly=(kind==='network'&&label==='网点编码')||(kind==='business_district'&&(label==='市场等级'||label==='是否主城区'));
        const reqMark=reqSet.has(label)?'<span class="req">*</span>':'';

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
          ctl='<div class="ca-multi-group" data-multi-field="'+esc(label)+'">'+MULTI_OPTIONS[label].map(opt=>{
            const on=chosen.includes(opt);
            return '<label class="ca-multi-opt '+(on?'on':'')+'"><input type="checkbox" value="'+esc(opt)+'"'+(on?' checked':'')+'><span>'+esc(opt)+'</span></label>';
          }).join('')+'</div>';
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
          ctl='<input'+(isReadonly?' readonly':'')+' value="'+esc(value||'')+'" placeholder="'+(isReadonly?'系统自动生成':'请输入'+esc(label))+'">';
        }
        return '<div class="form-field '+(isWide?'wide':'')+'"><label data-raw-label="'+esc(label)+'" title="'+esc(label)+'">'+reqMark+esc(label)+'</label>'+ctl+'</div>';
      }).join('')+
      '</div></section>'
    ).join('');

    if(kind==='business_district'){
      formHtml+=renderCompetitorSection(editMode&&current?current.competitors:[]);
    }
    $('#form-body').innerHTML=formHtml;

    $('#form-body').querySelectorAll('.form-section h3').forEach(h=>{
      const toggle=()=>{
        const s=h.parentElement;
        s.classList.toggle('collapsed');
        h.setAttribute('aria-expanded',String(!s.classList.contains('collapsed')));
      };
      h.onclick=toggle;
      h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}};
    });

    /* 多选框样式同步 */
    $('#form-body').querySelectorAll('[data-multi-field]').forEach(group=>{
      group.querySelectorAll('input[type="checkbox"]').forEach(cb=>{
        cb.onchange=()=>cb.closest('.ca-multi-opt').classList.toggle('on',cb.checked);
      });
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
            const f=files[+item.dataset.imgIdx];
            if(f)openImageLightbox(f.src||demoImageDataUrl(lbl,f.name),f.name);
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

    /* 商圈档案：城市带出市场等级/主城区 + 竞品子表增删及开业时间前置校验 */
    if(kind==='business_district'){
      const cityLbl=Array.from(document.querySelectorAll('#form-body .form-field label')).find(el=>el.dataset.rawLabel==='市');
      const mlLbl=Array.from(document.querySelectorAll('#form-body .form-field label')).find(el=>el.dataset.rawLabel==='市场等级');
      const muLbl=Array.from(document.querySelectorAll('#form-body .form-field label')).find(el=>el.dataset.rawLabel==='是否主城区');
      const cityInp=cityLbl&&cityLbl.parentElement?cityLbl.parentElement.querySelector('input'):null;
      const mlInp=mlLbl&&mlLbl.parentElement?mlLbl.parentElement.querySelector('input'):null;
      const muInp=muLbl&&muLbl.parentElement?muLbl.parentElement.querySelector('input'):null;
      if(cityInp&&mlInp&&muInp){
        cityInp.oninput=()=>{
          const v=cityInp.value.trim();
          const tier1=['北京市','上海市','广州市','深圳市','南京市','成都市','杭州市','武汉市','重庆市'];
          mlInp.value=tier1.some(c=>v.includes(c.replace('市','')))?'一级市场':(v?'二级市场':'');
          muInp.value=v?'是':'';
        };
      }
      const compBody=$('#ca-comp-body');
      const bindCompRowEvents=()=>{
        if(!compBody)return;
        compBody.querySelectorAll('.ca-subtbl-del').forEach(btn=>{
          btn.onclick=()=>btn.closest('tr').remove();
        });
      };
      bindCompRowEvents();
      const addCompBtn=$('#ca-comp-add');
      if(addCompBtn&&compBody){
        addCompBtn.onclick=()=>{
          const idx=compBody.querySelectorAll('tr').length;
          compBody.insertAdjacentHTML('beforeend',renderCompetitorSubRow({},idx));
          bindCompRowEvents();
        };
      }
    }

    /* 部门 / 人员选择器 */
    $('#form-body').querySelectorAll('[data-picker]').forEach(host=>{
      const pk=host.dataset.picker==='person'?'person':'department';
      const label=host.parentElement.querySelector('label')?.dataset.rawLabel||'';
      if(window.OrgPicker){
        OrgPicker.mount(host,{
          kind:pk,
          value:host.dataset.value||'',
          regionOnly:label==='大区'||label==='所属大区',
          title:pk==='person'?'选择人员':'选择部门',
          multi:false,
          onChange:id=>{
            const x=pk==='person'
              ?OrgPicker.persons({includeInactive:true}).find(p=>p.id===id)
              :OrgPicker.departments({includeInactive:true}).find(d=>d.id===id);
            if(x)host.dataset.value=x.name;
          }
        });
      }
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
        value=Array.from(multi.querySelectorAll('input:checked')).map(c=>c.value).join('、');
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

    let compRows=[];
    if(kind==='business_district'){
      compRows=collectCompetitorRows();
      if(compRows.some(r=>!r.status||!r.openDate||!r.pos||!r.floor||!r.isCore)){
        toast('请完整填写商圈竞品明细必填项（竞品状态/开业时间/位置/楼层/主要竞对）');
        return;
      }
    }

    const keyMap={
      /* 卫浴 零售/家装 & 瓷砖 门店共用 */
      '门店名称':'name','门店编码':'code','店面编码':'code','客户渠道':'channel','客户渠道编码':'channelCode',
      '店面性质':'nature','店态':'storeType','经营状态':'operate','状态':'state','店面渠道':'storeChannel',
      '卫浴门店分级':'bathGrade','瓷砖门店分级':'tileGrade','所属经销商':'dealer','客户编码':'custCode',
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
      /* 瓷砖 商圈档案 */
      '商圈名称':'name','门头照':'signPhoto','市场等级':'marketLevel','是否主城区':'isMainUrban',
      '商圈业态':'districtFormat','负责人':'owner','运营中心/子公司（SFA组织）':'opCenter',
      '零售组（SFA组织）':'retailGroup','线组（SFA组织）':'lineGroup','SABC 客户等级':'sabc',
      '商圈开始经营时间':'startDate','商圈面积(㎡)':'area','商圈平均租金':'avgRent',
      '马可波罗':'marcoPolo','诺贝尔':'nabel','蒙娜丽莎':'monalisa'
    };

    const target=editMode&&current?current:{};
    Object.entries(values).forEach(([label,val])=>{
      const key=keyMap[label];
      if(key)target[key]=val;
    });
    if(kind==='business_district')target.competitors=compRows;

    const ts=nowStr();
    target.updated=ts;
    target.updatedBy='林文凯';

    if(editMode&&current){
      if(kind==='business_district'){target.opType='修改';target.archiveType='变更';}
      persistRecords();
      notifyHost('ds:data');
      toast('已保存');
      if(isEmbed()&&openedDirectlyInEdit){closeLayer();return;}
      openDetail(current.id);
    }else{
      const n=records[kind].length+1;
      target.id=kind.toUpperCase()+'-2611-'+String(n).padStart(4,'0');
      target.creator='林文凯';
      target.created=ts;
      if(kind==='retail'||kind==='home'||kind==='tile_store'){
        target.state=target.state||'生效';
      }else if(kind==='network'){
        target.code=target.code||genNetworkCode();
        target.networkState='待审批';
        target.changeBy='—';
        target.changeReason='—';
        target.changeDate='—';
      }else if(kind==='business_district'){
        target.code=target.code||genDistrictCode();
        target.opType='新建';
        target.archiveType='新建';
        target.oaStatus='审批中';
        target.relatedStores=[];
      }
      records[kind].unshift(target);
      persistRecords();
      notifyHost('ds:data');
      current=null;
      toast('已新建');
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
  if(initialMode==='create'){setTimeout(()=>{current=null;openForm(false);},0);}
  else if(initialMode==='edit'&&initialRecord){openedDirectlyInEdit=true;setTimeout(()=>{current=records[kind].find(r=>r.id===initialRecord)||null;if(current)openForm(true);},0);}
  else if(initialRecord){setTimeout(()=>openDetail(initialRecord),0);}
})();
