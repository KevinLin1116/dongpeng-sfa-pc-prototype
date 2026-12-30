/* RTM 四级行政区划（省 / 市 / 区县 / 镇街道）包含/排除辖区规则选择器 */
(function () {
  if (window.RegionRulePicker) return;

  /* ── RTM 四级行政区划树（核心业务覆盖省市示例数据） ─────────────── */
  var TREE = [
    {
      code: '440000', name: '广东省', level: 1, children: [
        {
          code: '440100', name: '广州市', level: 2, children: [
            { code: '440106', name: '天河区', level: 3, children: [
              { code: '440106001', name: '珠江新城街道', level: 4 },
              { code: '440106002', name: '天河南街道', level: 4 },
              { code: '440106003', name: '林和街道', level: 4 }
            ]},
            { code: '440104', name: '越秀区', level: 3, children: [
              { code: '440104001', name: '北京街道', level: 4 },
              { code: '440104002', name: '农林街道', level: 4 }
            ]},
            { code: '440105', name: '海珠区', level: 3, children: [
              { code: '440105001', name: '琶洲街道', level: 4 },
              { code: '440105002', name: '江南中街道', level: 4 }
            ]},
            { code: '440111', name: '白云区', level: 3, children: [
              { code: '440111001', name: '嘉禾街道', level: 4 },
              { code: '440111002', name: '永平街道', level: 4 }
            ]},
            { code: '440113', name: '番禺区', level: 3, children: [
              { code: '440113001', name: '市桥街道', level: 4 },
              { code: '440113101', name: '南村镇', level: 4 }
            ]}
          ]
        },
        {
          code: '440600', name: '佛山市', level: 2, children: [
            { code: '440604', name: '禅城区', level: 3, children: [
              { code: '440604001', name: '祖庙街道', level: 4 },
              { code: '440604002', name: '石湾镇街道', level: 4 },
              { code: '440604101', name: '南庄镇', level: 4 }
            ]},
            { code: '440605', name: '南海区', level: 3, children: [
              { code: '440605001', name: '桂城街道', level: 4 },
              { code: '440605101', name: '大沥镇', level: 4 },
              { code: '440605102', name: '狮山镇', level: 4 }
            ]},
            { code: '440606', name: '顺德区', level: 3, children: [
              { code: '440606001', name: '大良街道', level: 4 },
              { code: '440606002', name: '容桂街道', level: 4 },
              { code: '440606101', name: '乐从镇', level: 4 }
            ]},
            { code: '440607', name: '三水区', level: 3, children: [
              { code: '440607001', name: '西南街道', level: 4 },
              { code: '440607101', name: '乐平镇', level: 4 }
            ]},
            { code: '440608', name: '高明区', level: 3, children: [
              { code: '440608001', name: '荷城街道', level: 4 }
            ]}
          ]
        },
        {
          code: '441300', name: '惠州市', level: 2, children: [
            { code: '441302', name: '惠城区', level: 3, children: [
              { code: '441302001', name: '江北街道', level: 4 },
              { code: '441302002', name: '桥东街道', level: 4 },
              { code: '441302003', name: '水口街道', level: 4 }
            ]},
            { code: '441303', name: '惠阳区', level: 3, children: [
              { code: '441303001', name: '淡水街道', level: 4 },
              { code: '441303002', name: '秋长街道', level: 4 }
            ]},
            { code: '441322', name: '博罗县', level: 3, children: [
              { code: '441322001', name: '罗阳街道', level: 4 },
              { code: '441322101', name: '园洲镇', level: 4 }
            ]},
            { code: '441323', name: '惠东县', level: 3, children: [
              { code: '441323001', name: '平山街道', level: 4 }
            ]}
          ]
        },
        {
          code: '441900', name: '东莞市', level: 2, children: [
            { code: '441900001', name: '南城街道', level: 4 },
            { code: '441900002', name: '东城街道', level: 4 },
            { code: '441900101', name: '虎门镇', level: 4 },
            { code: '441900102', name: '长安镇', level: 4 },
            { code: '441900103', name: '厚街镇', level: 4 }
          ]
        },
        {
          code: '440300', name: '深圳市', level: 2, children: [
            { code: '440305', name: '南山区', level: 3, children: [
              { code: '440305001', name: '粤海街道', level: 4 },
              { code: '440305002', name: '西丽街道', level: 4 }
            ]},
            { code: '440304', name: '福田区', level: 3, children: [
              { code: '440304001', name: '福田街道', level: 4 }
            ]},
            { code: '440306', name: '宝安区', level: 3, children: [
              { code: '440306001', name: '新安街道', level: 4 },
              { code: '440306002', name: '西乡街道', level: 4 }
            ]},
            { code: '440307', name: '龙岗区', level: 3, children: [
              { code: '440307001', name: '龙城街道', level: 4 }
            ]}
          ]
        },
        {
          code: '440500', name: '汕头市', level: 2, children: [
            { code: '440507', name: '龙湖区', level: 3, children: [
              { code: '440507001', name: '珠池街道', level: 4 }
            ]},
            { code: '440511', name: '金平区', level: 3, children: [
              { code: '440511001', name: '石炮台街道', level: 4 }
            ]},
            { code: '440513', name: '潮阳区', level: 3, children: [
              { code: '440513001', name: '文光街道', level: 4 }
            ]}
          ]
        }
      ]
    },
    {
      code: '430000', name: '湖南省', level: 1, children: [
        {
          code: '430100', name: '长沙市', level: 2, children: [
            { code: '430104', name: '岳麓区', level: 3, children: [
              { code: '430104001', name: '岳麓街道', level: 4 },
              { code: '430104002', name: '梅溪湖街道', level: 4 }
            ]},
            { code: '430102', name: '芙蓉区', level: 3, children: [
              { code: '430102001', name: '文艺路街道', level: 4 }
            ]},
            { code: '430105', name: '开福区', level: 3, children: [
              { code: '430105001', name: '湘雅路街道', level: 4 }
            ]},
            { code: '430111', name: '雨花区', level: 3, children: [
              { code: '430111001', name: '侯家塘街道', level: 4 }
            ]},
            { code: '430121', name: '长沙县', level: 3, children: [
              { code: '430121001', name: '星沙街道', level: 4 }
            ]}
          ]
        },
        {
          code: '430200', name: '株洲市', level: 2, children: [
            { code: '430211', name: '天元区', level: 3, children: [
              { code: '430211001', name: '嵩山路街道', level: 4 }
            ]},
            { code: '430202', name: '荷塘区', level: 3, children: [
              { code: '430202001', name: '月塘街道', level: 4 }
            ]}
          ]
        },
        {
          code: '430400', name: '衡阳市', level: 2, children: [
            { code: '430408', name: '蒸湘区', level: 3 },
            { code: '430406', name: '雁峰区', level: 3 }
          ]
        },
        {
          code: '430600', name: '岳阳市', level: 2, children: [
            { code: '430602', name: '岳阳楼区', level: 3 },
            { code: '430603', name: '云溪区', level: 3 }
          ]
        }
      ]
    },
    {
      code: '360000', name: '江西省', level: 1, children: [
        {
          code: '360100', name: '南昌市', level: 2, children: [
            { code: '360102', name: '东湖区', level: 3 },
            { code: '360103', name: '西湖区', level: 3 },
            { code: '360113', name: '红谷滩区', level: 3 },
            { code: '360121', name: '南昌县', level: 3, children: [
              { code: '360121100', name: '莲塘镇', level: 4 }
            ]}
          ]
        },
        {
          code: '360700', name: '赣州市', level: 2, children: [
            { code: '360702', name: '章贡区', level: 3, children: [
              { code: '360702001', name: '解放街道', level: 4 }
            ]},
            { code: '360703', name: '南康区', level: 3, children: [
              { code: '360703001', name: '蓉江街道', level: 4 }
            ]},
            { code: '360704', name: '赣县区', level: 3, children: [
              { code: '360704100', name: '梅林镇', level: 4 }
            ]}
          ]
        },
        {
          code: '360400', name: '九江市', level: 2, children: [
            { code: '360403', name: '浔阳区', level: 3 },
            { code: '360402', name: '濂溪区', level: 3 }
          ]
        }
      ]
    },
    {
      code: '330000', name: '浙江省', level: 1, children: [
        {
          code: '330100', name: '杭州市', level: 2, children: [
            { code: '330106', name: '西湖区', level: 3, children: [
              { code: '330106001', name: '北山街道', level: 4 },
              { code: '330106002', name: '文新街道', level: 4 }
            ]},
            { code: '330108', name: '滨江区', level: 3, children: [
              { code: '330108001', name: '西兴街道', level: 4 }
            ]},
            { code: '330110', name: '余杭区', level: 3, children: [
              { code: '330110001', name: '仓前街道', level: 4 }
            ]},
            { code: '330109', name: '萧山区', level: 3, children: [
              { code: '330109001', name: '北干街道', level: 4 }
            ]}
          ]
        },
        {
          code: '330200', name: '宁波市', level: 2, children: [
            { code: '330212', name: '鄞州区', level: 3 },
            { code: '330203', name: '海曙区', level: 3 },
            { code: '330282', name: '慈溪市', level: 3 }
          ]
        },
        {
          code: '330300', name: '温州市', level: 2, children: [
            { code: '330302', name: '鹿城区', level: 3 },
            { code: '330303', name: '龙湾区', level: 3 }
          ]
        }
      ]
    },
    {
      code: '320000', name: '江苏省', level: 1, children: [
        {
          code: '320100', name: '南京市', level: 2, children: [
            { code: '320106', name: '鼓楼区', level: 3 },
            { code: '320102', name: '玄武区', level: 3 },
            { code: '320115', name: '江宁区', level: 3, children: [
              { code: '320115001', name: '东山街道', level: 4 }
            ]}
          ]
        },
        {
          code: '320500', name: '苏州市', level: 2, children: [
            { code: '320508', name: '姑苏区', level: 3 },
            { code: '320594', name: '工业园区', level: 3 },
            { code: '320583', name: '昆山市', level: 3, children: [
              { code: '320583100', name: '玉山镇', level: 4 }
            ]}
          ]
        },
        {
          code: '320200', name: '无锡市', level: 2, children: [
            { code: '320213', name: '梁溪区', level: 3 },
            { code: '320211', name: '滨湖区', level: 3 }
          ]
        }
      ]
    },
    {
      code: '510000', name: '四川省', level: 1, children: [
        {
          code: '510100', name: '成都市', level: 2, children: [
            { code: '510107', name: '武侯区', level: 3, children: [
              { code: '510107001', name: '玉林街道', level: 4 }
            ]},
            { code: '510104', name: '锦江区', level: 3 },
            { code: '510191', name: '高新区', level: 3, children: [
              { code: '510191001', name: '桂溪街道', level: 4 }
            ]},
            { code: '510116', name: '双流区', level: 3, children: [
              { code: '510116001', name: '东升街道', level: 4 }
            ]}
          ]
        },
        {
          code: '510700', name: '绵阳市', level: 2, children: [
            { code: '510703', name: '涪城区', level: 3 },
            { code: '510704', name: '游仙区', level: 3 }
          ]
        }
      ]
    },
    {
      code: '350000', name: '福建省', level: 1, children: [
        {
          code: '350100', name: '福州市', level: 2, children: [
            { code: '350102', name: '鼓楼区', level: 3 },
            { code: '350104', name: '仓山区', level: 3 }
          ]
        },
        {
          code: '350200', name: '厦门市', level: 2, children: [
            { code: '350203', name: '思明区', level: 3 },
            { code: '350206', name: '湖里区', level: 3 },
            { code: '350211', name: '集美区', level: 3 }
          ]
        }
      ]
    },
    {
      code: '420000', name: '湖北省', level: 1, children: [
        {
          code: '420100', name: '武汉市', level: 2, children: [
            { code: '420106', name: '武昌区', level: 3 },
            { code: '420103', name: '江汉区', level: 3 },
            { code: '420111', name: '洪山区', level: 3 }
          ]
        },
        {
          code: '420500', name: '宜昌市', level: 2, children: [
            { code: '420502', name: '西陵区', level: 3 },
            { code: '420506', name: '夷陵区', level: 3 }
          ]
        }
      ]
    },
    {
      code: '650000', name: '新疆维吾尔自治区', level: 1, children: [
        { code: '650100', name: '乌鲁木齐市', level: 2 },
        { code: '653100', name: '喀什地区', level: 2 },
        { code: '654000', name: '伊犁哈萨克自治州', level: 2 }
      ]
    },
    {
      code: '540000', name: '西藏自治区', level: 1, children: [
        { code: '540100', name: '拉萨市', level: 2 },
        { code: '540400', name: '林芝市', level: 2 }
      ]
    },
    {
      code: '630000', name: '青海省', level: 1, children: [
        { code: '630100', name: '西宁市', level: 2 }
      ]
    },
    {
      code: '620000', name: '甘肃省', level: 1, children: [
        { code: '620100', name: '兰州市', level: 2 }
      ]
    },
    {
      code: '640000', name: '宁夏回族自治区', level: 1, children: [
        { code: '640100', name: '银川市', level: 2 }
      ]
    },
    {
      code: '150000', name: '内蒙古自治区', level: 1, children: [
        { code: '150100', name: '呼和浩特市', level: 2 },
        { code: '150200', name: '包头市', level: 2 }
      ]
    },
    {
      code: '230000', name: '黑龙江省', level: 1, children: [
        { code: '230100', name: '哈尔滨市', level: 2 }
      ]
    },
    {
      code: '220000', name: '吉林省', level: 1, children: [
        { code: '220100', name: '长春市', level: 2 }
      ]
    },
    {
      code: '210000', name: '辽宁省', level: 1, children: [
        { code: '210100', name: '沈阳市', level: 2 }
      ]
    }
  ];

  /* ── 索引构建 ────────────────────────────────────────────────── */
  var byCode = {};
  var orderMap = {};
  var allNodes = [];
  var seq = 0;
  function indexNodes(nodes, ancestors) {
    (nodes || []).forEach(function (n) {
      var chain = ancestors.concat([n]);
      var meta = {
        code: n.code,
        name: n.name,
        level: n.level,
        node: n,
        ancestors: ancestors.map(function (a) { return a.code; }),
        names: chain.map(function (a) { return a.name; }),
        path: chain.map(function (a) { return a.name; }).join(' / '),
        parentCode: ancestors.length ? ancestors[ancestors.length - 1].code : null
      };
      byCode[n.code] = meta;
      orderMap[n.code] = seq++;
      allNodes.push(meta);
      if (n.children && n.children.length) indexNodes(n.children, chain);
    });
  }
  indexNodes(TREE, []);

  var LEVEL_TEXT = { 1: '省', 2: '市', 3: '区县', 4: '镇街' };
  var SCOPE_TEXT = { 1: '全省', 2: '全市', 3: '全区', 4: '' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isDescendant(code, ancestorCode) {
    var m = byCode[code];
    return !!(m && m.ancestors.indexOf(ancestorCode) >= 0);
  }
  function collapseSet(codes) {
    var valid = [];
    var seen = {};
    (codes || []).forEach(function (c) {
      var s = String(c || '').trim();
      if (!s || !byCode[s] || seen[s]) return;
      seen[s] = true;
      valid.push(s);
    });
    valid.sort(function (a, b) { return orderMap[a] - orderMap[b]; });
    var out = [];
    valid.forEach(function (c) {
      var covered = out.some(function (p) { return isDescendant(c, p); });
      if (!covered) out.push(c);
    });
    return out;
  }
  function parseInput(rule) {
    if (!rule) return { include: [], exclude: [] };
    if (typeof rule === 'string') {
      try {
        var parsed = JSON.parse(rule);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {
        return fromLegacyText(rule);
      }
    }
    return {
      include: Array.isArray(rule.include) ? rule.include : [],
      exclude: Array.isArray(rule.exclude) ? rule.exclude : []
    };
  }
  function normalize(rule) {
    var raw = parseInput(rule);
    var include = collapseSet(raw.include);
    var rawExclude = collapseSet(raw.exclude);
    var exclude = rawExclude.filter(function (ex) {
      return include.some(function (inc) { return ex !== inc && isDescendant(ex, inc); });
    });
    return { include: include, exclude: exclude };
  }
  function buildRuleItems(rule) {
    var norm = normalize(rule);
    return norm.include.map(function (incCode) {
      var meta = byCode[incCode];
      var excludes = norm.exclude
        .filter(function (ex) { return isDescendant(ex, incCode); })
        .map(function (ex) {
          var em = byCode[ex];
          var rel = em.names.slice(meta.names.length).join(' / ');
          return { code: ex, relPath: rel || em.name, fullPath: em.path };
        });
      return {
        includeCode: incCode,
        includePath: meta.path,
        includeLevel: meta.level,
        scopeWord: SCOPE_TEXT[meta.level] || '',
        excludes: excludes
      };
    });
  }
  function formatSummary(rule) {
    var items = buildRuleItems(rule);
    if (!items.length) return '';
    return items.map(function (it) {
      if (it.excludes.length) {
        return it.includePath + '（不含：' + it.excludes.map(function (e) { return e.relPath; }).join('、') + '）';
      }
      return it.scopeWord ? (it.includePath + '（' + it.scopeWord + '）') : it.includePath;
    }).join('；');
  }
  function renderRuleListHtml(rule) {
    injectStyle();
    var items = buildRuleItems(rule);
    if (!items.length) {
      return '<div class="rrp-empty">暂未设置考勤辖区，请先选择包含的省 / 市 / 区县 / 镇街道</div>';
    }
    return '<div class="rrp-text-rules">' + items.map(function (it) {
      var suffix = it.excludes.length
        ? '<span class="rrp-text-exc">（排除：' + esc(it.excludes.map(function (e) { return e.relPath; }).join('、')) + '）</span>'
        : (it.scopeWord ? '<span class="rrp-text-all">（' + esc(it.scopeWord) + '）</span>' : '');
      return '<span class="rrp-text-item">' +
        '<span class="rrp-text-dot" aria-hidden="true">•</span>' +
        '<span class="rrp-text-inc">' + esc(it.includePath) + '</span>' +
        suffix +
      '</span>';
    }).join('') + '</div>';
  }
  function renderDetailHtml(rule) {
    injectStyle();
    var items = buildRuleItems(rule);
    if (!items.length) return '—';
    return renderRuleListHtml(rule);
  }
  function fromLegacyText(text) {
    var parts = String(text || '').split(/[、,，;；\s]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var include = [];
    parts.forEach(function (part) {
      var exact = allNodes.find(function (m) { return m.name === part; });
      if (exact) { include.push(exact.code); return; }
      var fuzzy = allNodes.find(function (m) { return m.name.indexOf(part) >= 0 || part.indexOf(m.name) >= 0; });
      if (fuzzy) include.push(fuzzy.code);
    });
    return normalize({ include: include, exclude: [] });
  }

  /* ── 注入样式（与全站视觉规范一致） ──────────────────────────── */
  var STYLE_ID = 'rrp-style';
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      '.rrp-host{width:100%;min-width:0}' +
      '.rrp-editor{display:flex;flex-direction:column;gap:10px;width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #E5E6EB;border-radius:6px;background:#fff}' +
      '.rrp-row{display:flex;align-items:flex-start;gap:10px;min-height:32px}' +
      '.rrp-mode{flex:none;display:inline-flex;align-items:center;justify-content:center;width:44px;height:26px;margin-top:3px;border-radius:4px;font-size:12px;font-weight:500}' +
      '.rrp-mode.inc{background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0}' +
      '.rrp-mode.exc{background:#FFF1F1;color:#E21413;border:1px solid #FECACA}' +
      '.rrp-chips{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:32px}' +
      '.rrp-chip{display:inline-flex;align-items:center;gap:5px;max-width:100%;min-height:26px;padding:2px 8px;border-radius:4px;font-size:12.5px;line-height:18px;box-sizing:border-box}' +
      '.rrp-chip.inc{background:#F5F7FA;border:1px solid #DCDFE6;color:#303133}' +
      '.rrp-chip.exc{background:#FFF5F5;border:1px solid #F5C2C2;color:#C41212}' +
      '.rrp-chip-lv{font-size:11px;padding:0 4px;border-radius:3px;background:rgba(0,0,0,.05);color:#606266;flex:none}' +
      '.rrp-chip.exc .rrp-chip-lv{background:rgba(226,20,19,.08);color:#C41212}' +
      '.rrp-chip-txt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.rrp-chip-x{border:0;background:transparent;color:#909399;cursor:pointer;padding:0 2px;font-size:14px;line-height:1;flex:none}' +
      '.rrp-chip-x:hover{color:#E21413}' +
      '.rrp-ph{color:#909399;font-size:12.5px;line-height:32px}' +
      '.rrp-pick-btn{flex:none;height:30px;padding:0 10px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#303133;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:4px;margin-top:1px}' +
      '.rrp-pick-btn:hover:not(:disabled){border-color:#E21413;color:#E21413;background:#FFF8F8}' +
      '.rrp-pick-btn:disabled{background:#F5F7FA;color:#C0C4CC;border-color:#E5E6EB;cursor:not-allowed}' +
      '.rrp-preview{margin-top:2px;padding:10px 12px;border:1px solid #EBEEF5;border-radius:6px;background:#FAFAFC}' +
      '.rrp-preview-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:12.5px;font-weight:600;color:#303133}' +
      '.rrp-preview-cnt{font-size:12px;font-weight:400;color:#909399}' +
      '.rrp-rules{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}' +
      '.rrp-rule-item{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:13px;line-height:22px;color:#303133}' +
      '.rrp-rule-lv{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:3px;background:#EEF2F7;color:#606266;font-size:11px;font-weight:500;flex:none}' +
      '.rrp-rule-path{font-weight:500;color:#303133}' +
      '.rrp-rule-scope{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:3px;background:#F0FDF4;color:#16A34A;font-size:11.5px}' +
      '.rrp-rule-ex{display:inline-flex;align-items:center;min-height:20px;padding:0 7px;border-radius:3px;background:#FFF1F1;color:#E21413;font-size:12px}' +
      '.rrp-empty{font-size:12.5px;color:#909399;line-height:22px}' +
      /* 流式文字规则展示（详情页 & 编辑预览通用） */
      '.rrp-text-rules{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;line-height:22px;font-size:13.5px;color:#303133;margin:0;padding:0}' +
      '.rrp-text-item{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:0;line-height:22px}' +
      '.rrp-text-dot{color:#C0C4CC;margin-right:6px;font-weight:700;user-select:none}' +
      '.rrp-text-inc{color:#303133;font-weight:500}' +
      '.rrp-text-exc{color:#D91B1A;font-size:13px;font-weight:400}' +
      '.rrp-text-all{color:#909399;font-size:12.5px;font-weight:400}' +
      /* 弹窗 */
      '.rrp-mask{position:fixed;inset:0;z-index:2900;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(32,36,42,.42);backdrop-filter:blur(1px)}' +
      '.rrp-dialog{display:flex;flex-direction:column;width:min(820px,calc(100vw - 32px));height:min(620px,calc(100vh - 40px));border:1px solid #EBEEF5;border-radius:8px;background:#fff;box-shadow:0 12px 36px rgba(16,24,40,.18);overflow:hidden;font-family:inherit}' +
      '.rrp-d-head{display:flex;align-items:center;justify-content:space-between;min-height:54px;padding:0 20px;border-bottom:1px solid #EBEEF5;flex:none}' +
      '.rrp-d-head h3{margin:0;font-size:16px;font-weight:600;color:#303133;display:flex;align-items:center;gap:8px}' +
      '.rrp-d-tag{font-size:11.5px;font-weight:500;padding:2px 7px;border-radius:4px;background:#F5F7FA;color:#606266}' +
      '.rrp-d-close{width:30px;height:30px;border:0;border-radius:4px;background:transparent;color:#909399;font-size:20px;line-height:1;cursor:pointer;display:grid;place-items:center}' +
      '.rrp-d-close:hover{background:#F5F7FA;color:#303133}' +
      '.rrp-d-bar{display:flex;align-items:center;gap:10px;padding:12px 20px;border-bottom:1px solid #F2F4F7;flex:none}' +
      '.rrp-d-search{flex:1;min-width:0;height:34px;padding:0 10px 0 32px;border:1px solid #DCDFE6;border-radius:4px;font:inherit;font-size:13px;color:#303133;outline:0;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'14\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23909399\' stroke-width=\'2\'%3E%3Ccircle cx=\'11\' cy=\'11\' r=\'7\'/%3E%3Cpath d=\'m20 20-4-4\'/%3E%3C/svg%3E") no-repeat 10px center}' +
      '.rrp-d-search:focus{border-color:#E21413;box-shadow:0 0 0 2px rgba(226,20,19,.08)}' +
      '.rrp-d-tool{height:32px;padding:0 10px;border:1px solid #DCDFE6;border-radius:4px;background:#fff;color:#606266;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}' +
      '.rrp-d-tool:hover{border-color:#C0C4CC;color:#303133}' +
      '.rrp-d-body{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.45fr) minmax(220px,1fr)}' +
      '.rrp-tree-pane{overflow:auto;padding:10px 14px;border-right:1px solid #EBEEF5}' +
      '.rrp-sel-pane{display:flex;flex-direction:column;min-height:0;background:#FAFAFC}' +
      '.rrp-sel-head{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #EBEEF5;font-size:13px;font-weight:600;color:#303133;flex:none}' +
      '.rrp-sel-clear{border:0;background:transparent;color:#909399;font-size:12px;font-weight:400;cursor:pointer;padding:2px 4px}' +
      '.rrp-sel-clear:hover{color:#E21413}' +
      '.rrp-sel-list{flex:1;overflow:auto;padding:8px 12px;display:flex;flex-direction:column;gap:6px}' +
      '.rrp-sel-item{display:flex;align-items:center;gap:6px;padding:6px 8px;border:1px solid #EBEEF5;border-radius:4px;background:#fff;font-size:12.5px;color:#303133}' +
      '.rrp-sel-item-txt{flex:1;min-width:0;line-height:1.4;word-break:break-word}' +
      '.rrp-sel-empty{padding:28px 12px;text-align:center;font-size:12.5px;color:#909399}' +
      '.rrp-t-row{display:flex;align-items:center;gap:6px;min-height:32px;padding:2px 6px;border-radius:4px;cursor:default}' +
      '.rrp-t-row:hover{background:#F5F7FA}' +
      '.rrp-t-row.disabled{opacity:.68}' +
      '.rrp-t-exp{width:18px;height:18px;border:0;background:transparent;color:#909399;cursor:pointer;display:grid;place-items:center;padding:0;flex:none}' +
      '.rrp-t-exp.leaf{visibility:hidden;pointer-events:none}' +
      '.rrp-t-exp svg{width:12px;height:12px;stroke:currentColor;stroke-width:2;fill:none;transition:transform .14s}' +
      '.rrp-t-exp[aria-expanded=false] svg{transform:rotate(-90deg)}' +
      '.rrp-t-chk{width:15px;height:15px;accent-color:#E21413;margin:0;cursor:pointer;flex:none}' +
      '.rrp-t-chk:disabled{cursor:not-allowed}' +
      '.rrp-t-name{font-size:13px;color:#303133;cursor:pointer;user-select:none}' +
      '.rrp-t-lv{font-size:10.5px;padding:0 5px;height:18px;line-height:18px;border-radius:3px;background:#F0F2F5;color:#606266;flex:none}' +
      '.rrp-t-lv.l1{background:#EEF2FF;color:#4F46E5}' +
      '.rrp-t-lv.l2{background:#ECFDF5;color:#059669}' +
      '.rrp-t-lv.l3{background:#FFF7ED;color:#C2410C}' +
      '.rrp-t-lv.l4{background:#F5F3FF;color:#7C3AED}' +
      '.rrp-t-code{font-size:11px;color:#AEB5C0;font-variant-numeric:tabular-nums;margin-left:auto;flex:none}' +
      '.rrp-t-ctx{font-size:11px;padding:1px 6px;border-radius:3px;background:#F0FDF4;color:#16A34A;flex:none}' +
      '.rrp-t-inh{font-size:11px;color:#909399;flex:none}' +
      '.rrp-d-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 20px;border-top:1px solid #EBEEF5;background:#fff;flex:none}' +
      '.rrp-d-tip{margin-right:auto;font-size:12px;color:#909399}' +
      '.rrp-btn{display:inline-flex;align-items:center;justify-content:center;height:34px;padding:0 16px;border-radius:4px;font:inherit;font-size:13px;font-weight:500;cursor:pointer;border:1px solid #DCDFE6;background:#fff;color:#303133}' +
      '.rrp-btn:hover{border-color:#C0C4CC}' +
      '.rrp-btn.primary{border:0;background:linear-gradient(148.66deg,#F96766 0%,#E21413 100%);color:#fff}' +
      '.rrp-btn.primary:hover{filter:brightness(.96)}' +
      '@media(max-width:680px){.rrp-d-body{grid-template-columns:1fr}.rrp-tree-pane{border-right:0;border-bottom:1px solid #EBEEF5;max-height:55%}}';
    document.head.appendChild(st);
  }

  /* ── 行政区划树形选择弹窗 ────────────────────────────────────── */
  function openDialog(opts) {
    injectStyle();
    opts = opts || {};
    var mode = opts.mode === 'exclude' ? 'exclude' : 'include';
    var includeCodes = collapseSet(opts.include || []);
    var selected = collapseSet(opts.selected || []);
    if (mode === 'exclude') {
      selected = selected.filter(function (ex) {
        return includeCodes.some(function (inc) { return ex !== inc && isDescendant(ex, inc); });
      });
    }

    var expanded = {};
    /* 默认展开省级节点；排除模式展开已包含根节点 */
    if (mode === 'include') {
      TREE.forEach(function (p) { expanded[p.code] = true; });
    } else {
      includeCodes.forEach(function (c) { expanded[c] = true; });
    }
    var keyword = '';

    var mask = document.createElement('div');
    mask.className = 'rrp-mask';
    mask.innerHTML =
      '<div class="rrp-dialog" role="dialog" aria-modal="true">' +
        '<header class="rrp-d-head">' +
          '<h3>' + esc(opts.title || (mode === 'exclude' ? '选择排除行政区划' : '选择包含行政区划')) + '<span class="rrp-d-tag">RTM 行政区划</span></h3>' +
          '<button class="rrp-d-close" type="button" aria-label="关闭">×</button>' +
        '</header>' +
        '<div class="rrp-d-bar">' +
          '<input class="rrp-d-search" type="text" placeholder="搜索省、市、区县、镇街道名称或编码">' +
          '<button class="rrp-d-tool" type="button" data-act="expand">展开全部</button>' +
          '<button class="rrp-d-tool" type="button" data-act="collapse">收起全部</button>' +
        '</div>' +
        '<div class="rrp-d-body">' +
          '<div class="rrp-tree-pane"></div>' +
          '<div class="rrp-sel-pane">' +
            '<div class="rrp-sel-head"><span data-sel-title>已选（0）</span><button class="rrp-sel-clear" type="button">清空</button></div>' +
            '<div class="rrp-sel-list"></div>' +
          '</div>' +
        '</div>' +
        '<footer class="rrp-d-foot">' +
          '<span class="rrp-d-tip">' + (mode === 'exclude' ? '仅可排除已包含区划下的下级市、区县或镇街道' : '勾选上级将自动覆盖其全部下级行政区划') + '</span>' +
          '<button class="rrp-btn" type="button" data-act="cancel">取消</button>' +
          '<button class="rrp-btn primary" type="button" data-act="ok">确定</button>' +
        '</footer>' +
      '</div>';

    var treePane = mask.querySelector('.rrp-tree-pane');
    var selList = mask.querySelector('.rrp-sel-list');
    var selTitle = mask.querySelector('[data-sel-title]');
    var searchInp = mask.querySelector('.rrp-d-search');

    function getRootNodes() {
      if (mode === 'include') return TREE;
      return includeCodes.map(function (c) { return byCode[c] && byCode[c].node; }).filter(Boolean);
    }
    function nodeMatches(node, kw) {
      if (!kw) return true;
      var self = node.name.indexOf(kw) >= 0 || node.code.indexOf(kw) >= 0;
      if (self) return true;
      return (node.children || []).some(function (ch) { return nodeMatches(ch, kw); });
    }
    function toggleSelect(code, checked) {
      if (checked) {
        selected = collapseSet(selected.concat([code]));
      } else {
        selected = selected.filter(function (c) { return c !== code; });
      }
      renderTree();
      renderSelected();
    }
    function renderNode(node, depth, inherited) {
      var kw = keyword.trim();
      if (!nodeMatches(node, kw)) return '';
      var hasKids = !!(node.children && node.children.length);
      var isRootCtx = (mode === 'exclude' && includeCodes.indexOf(node.code) >= 0);
      var isChecked = selected.indexOf(node.code) >= 0;
      var isDisabled = inherited || isRootCtx;
      var isOpen = kw ? true : !!expanded[node.code];
      var meta = byCode[node.code];
      var label = (mode === 'exclude' && isRootCtx) ? meta.path : node.name;

      var html = '<div class="rrp-t-row' + (isDisabled ? ' disabled' : '') + '" style="padding-left:' + (6 + depth * 18) + 'px">' +
        '<button class="rrp-t-exp' + (hasKids ? '' : ' leaf') + '" type="button" data-exp="' + esc(node.code) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-label="展开或收起">' +
          '<svg viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg>' +
        '</button>' +
        '<input class="rrp-t-chk" type="checkbox" data-chk="' + esc(node.code) + '"' +
          ((isChecked || inherited) ? ' checked' : '') +
          (isDisabled ? ' disabled' : '') + '>' +
        '<span class="rrp-t-name" data-lbl="' + esc(node.code) + '">' + esc(label) + '</span>' +
        '<span class="rrp-t-lv l' + node.level + '">' + esc(LEVEL_TEXT[node.level] || '') + '</span>' +
        (isRootCtx ? '<span class="rrp-t-ctx">已包含</span>' : '') +
        (inherited ? '<span class="rrp-t-inh">' + (mode === 'exclude' ? '已随上级排除' : '已随上级包含') + '</span>' : '') +
        '<span class="rrp-t-code">' + esc(node.code) + '</span>' +
      '</div>';

      if (hasKids && isOpen) {
        var childInherited = inherited || isChecked;
        html += node.children.map(function (ch) {
          return renderNode(ch, depth + 1, childInherited);
        }).join('');
      }
      return html;
    }
    function renderTree() {
      var roots = getRootNodes();
      var html = roots.map(function (n) { return renderNode(n, 0, false); }).join('');
      treePane.innerHTML = html || '<div class="rrp-sel-empty">未找到匹配的行政区划</div>';
      treePane.querySelectorAll('[data-exp]').forEach(function (btn) {
        btn.onclick = function () {
          var c = btn.getAttribute('data-exp');
          expanded[c] = !expanded[c];
          renderTree();
        };
      });
      treePane.querySelectorAll('[data-chk]').forEach(function (chk) {
        chk.onchange = function () {
          toggleSelect(chk.getAttribute('data-chk'), chk.checked);
        };
      });
      treePane.querySelectorAll('[data-lbl]').forEach(function (lbl) {
        lbl.onclick = function () {
          var c = lbl.getAttribute('data-lbl');
          var chk = treePane.querySelector('[data-chk="' + c + '"]');
          if (!chk || chk.disabled) return;
          toggleSelect(c, !chk.checked);
        };
      });
    }
    function renderSelected() {
      selTitle.textContent = '已选（' + selected.length + '）';
      if (!selected.length) {
        selList.innerHTML = '<div class="rrp-sel-empty">暂未选择任何行政区划</div>';
        return;
      }
      selList.innerHTML = selected.map(function (c) {
        var m = byCode[c];
        return '<div class="rrp-sel-item">' +
          '<span class="rrp-t-lv l' + m.level + '">' + esc(LEVEL_TEXT[m.level] || '') + '</span>' +
          '<span class="rrp-sel-item-txt">' + esc(m.path) + '</span>' +
          '<button class="rrp-chip-x" type="button" data-rm="' + esc(c) + '" aria-label="移除">×</button>' +
        '</div>';
      }).join('');
      selList.querySelectorAll('[data-rm]').forEach(function (btn) {
        btn.onclick = function () {
          toggleSelect(btn.getAttribute('data-rm'), false);
        };
      });
    }

    function setAllExpanded(flag) {
      allNodes.forEach(function (m) {
        if (m.node.children && m.node.children.length) expanded[m.code] = flag;
      });
      if (mode === 'exclude' && !flag) {
        includeCodes.forEach(function (c) { expanded[c] = true; });
      }
      renderTree();
    }
    function close() {
      document.removeEventListener('keydown', onKey);
      mask.remove();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
    }

    searchInp.oninput = function () { keyword = searchInp.value; renderTree(); };
    mask.querySelector('[data-act="expand"]').onclick = function () { setAllExpanded(true); };
    mask.querySelector('[data-act="collapse"]').onclick = function () { setAllExpanded(false); };
    mask.querySelector('.rrp-sel-clear').onclick = function () { selected = []; renderTree(); renderSelected(); };
    mask.querySelector('.rrp-d-close').onclick = close;
    mask.querySelector('[data-act="cancel"]').onclick = close;
    mask.querySelector('[data-act="ok"]').onclick = function () {
      var res = selected.slice();
      close();
      if (typeof opts.onConfirm === 'function') opts.onConfirm(res);
    };
    mask.addEventListener('click', function (e) { if (e.target === mask) close(); });
    document.addEventListener('keydown', onKey);

    document.body.appendChild(mask);
    renderTree();
    renderSelected();
  }

  /* ── 表单内联挂载 ────────────────────────────────────────────── */
  function mount(host, opts) {
    if (!host) return null;
    injectStyle();
    opts = opts || {};
    var ruleName = opts.ruleName || 'regionRule';
    var summaryName = opts.summaryName || 'region';
    var state = normalize(opts.value);

    function syncHidden() {
      var rInp = host.querySelector('input[name="' + ruleName + '"]');
      var sInp = host.querySelector('input[name="' + summaryName + '"]');
      if (rInp) rInp.value = JSON.stringify(state);
      if (sInp) sInp.value = formatSummary(state);
    }
    function notify() {
      syncHidden();
      if (typeof opts.onChange === 'function') opts.onChange(state, formatSummary(state));
    }
    function render() {
      var incChips = state.include.length
        ? state.include.map(function (c) {
            var m = byCode[c];
            return '<span class="rrp-chip inc" title="' + esc(m.path) + '">' +
              '<span class="rrp-chip-lv">' + esc(LEVEL_TEXT[m.level] || '') + '</span>' +
              '<span class="rrp-chip-txt">' + esc(m.path) + '</span>' +
              '<button class="rrp-chip-x" type="button" data-rm-inc="' + esc(c) + '" aria-label="移除包含">×</button>' +
            '</span>';
          }).join('')
        : '<span class="rrp-ph">请点击右侧按钮从 RTM 行政区划中选择包含范围</span>';

      var excChips = state.exclude.length
        ? state.exclude.map(function (c) {
            var m = byCode[c];
            return '<span class="rrp-chip exc" title="' + esc(m.path) + '">' +
              '<span class="rrp-chip-lv">' + esc(LEVEL_TEXT[m.level] || '') + '</span>' +
              '<span class="rrp-chip-txt">' + esc(m.path) + '</span>' +
              '<button class="rrp-chip-x" type="button" data-rm-exc="' + esc(c) + '" aria-label="移除排除">×</button>' +
            '</span>';
          }).join('')
        : '<span class="rrp-ph">' + (state.include.length ? '无排除项（可选）' : '请先选择包含区划后再设置排除范围') + '</span>';

      var items = buildRuleItems(state);
      host.innerHTML =
        '<input type="hidden" name="' + esc(ruleName) + '">' +
        '<input type="hidden" name="' + esc(summaryName) + '">' +
        '<div class="rrp-editor">' +
          '<div class="rrp-row">' +
            '<span class="rrp-mode inc">包含</span>' +
            '<div class="rrp-chips">' + incChips + '</div>' +
            '<button class="rrp-pick-btn" type="button" data-open="include">+ 选择包含区划</button>' +
          '</div>' +
          '<div class="rrp-row">' +
            '<span class="rrp-mode exc">排除</span>' +
            '<div class="rrp-chips">' + excChips + '</div>' +
            '<button class="rrp-pick-btn" type="button" data-open="exclude"' + (state.include.length ? '' : ' disabled title="请先选择包含区划"') + '>+ 选择排除区划</button>' +
          '</div>' +
          '<div class="rrp-preview">' +
            '<div class="rrp-preview-head"><span>生效考勤辖区规则</span><span class="rrp-preview-cnt">共 ' + items.length + ' 条</span></div>' +
            renderRuleListHtml(state) +
          '</div>' +
        '</div>';

      syncHidden();

      host.querySelectorAll('[data-rm-inc]').forEach(function (btn) {
        btn.onclick = function () {
          var c = btn.getAttribute('data-rm-inc');
          state = normalize({ include: state.include.filter(function (x) { return x !== c; }), exclude: state.exclude });
          render();
          notify();
        };
      });
      host.querySelectorAll('[data-rm-exc]').forEach(function (btn) {
        btn.onclick = function () {
          var c = btn.getAttribute('data-rm-exc');
          state = normalize({ include: state.include, exclude: state.exclude.filter(function (x) { return x !== c; }) });
          render();
          notify();
        };
      });
      host.querySelector('[data-open="include"]').onclick = function () {
        openDialog({
          mode: 'include',
          selected: state.include,
          onConfirm: function (picked) {
            state = normalize({ include: picked, exclude: state.exclude });
            render();
            notify();
          }
        });
      };
      var excBtn = host.querySelector('[data-open="exclude"]');
      if (excBtn) {
        excBtn.onclick = function () {
          if (!state.include.length) return;
          openDialog({
            mode: 'exclude',
            include: state.include,
            selected: state.exclude,
            onConfirm: function (picked) {
              state = normalize({ include: state.include, exclude: picked });
              render();
              notify();
            }
          });
        };
      }
    }

    render();
    return {
      getValue: function () { return normalize(state); },
      getSummary: function () { return formatSummary(state); },
      setValue: function (next) { state = normalize(next); render(); syncHidden(); }
    };
  }

  function namesForCodes(codes) {
    return (Array.isArray(codes) ? codes : []).map(function (c) {
      return byCode[c] ? byCode[c].path : String(c || '');
    }).filter(Boolean);
  }
  function codesFromNames(names) {
    var arr = Array.isArray(names) ? names : String(names || '').split(/[、,，;；]+/);
    var out = [];
    arr.forEach(function (raw) {
      var part = String(raw || '').trim();
      if (!part) return;
      var exact = allNodes.find(function (m) { return m.name === part || m.path === part; });
      if (exact) { out.push(exact.code); return; }
      var fuzzy = allNodes.find(function (m) { return m.name.indexOf(part) >= 0 || part.indexOf(m.name) >= 0; });
      if (fuzzy) out.push(fuzzy.code);
    });
    return collapseSet(out);
  }
  injectStyle();
  window.RegionRulePicker = {
    TREE: TREE,
    normalize: normalize,
    buildRuleItems: buildRuleItems,
    formatSummary: formatSummary,
    renderDetailHtml: renderDetailHtml,
    fromLegacyText: fromLegacyText,
    namesForCodes: namesForCodes,
    codesFromNames: codesFromNames,
    openDialog: openDialog,
    mount: mount
  };
})();
