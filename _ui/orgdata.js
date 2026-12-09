/* ─────────────────────────────────────────────────────────
   组织与权限 · 模拟数据（部门 / 人员 / 角色权限）
   供 部门管理 / 人员管理 / 角色权限 及审批编辑（审批人选项）共用
   ───────────────────────────────────────────────────────── */
window.OrgData = (function () {
  'use strict';

  /* 部门表：parent 指向上级部门名，'—' 为顶级（全局共享，不随租户拆分） */
  var DEPTS = [
    { id: 'd01', name: '总部运营中心', code: 'D-HQ-01', parent: '—',       leader: '刘畅', persons: 45, status: 'on',  up: '2026-09-01' },
    { id: 'd02', name: '总部质检部',   code: 'D-HQ-02', parent: '总部运营中心', leader: '吴倩', persons: 12, status: 'on',  up: '2026-09-12' },
    { id: 'd03', name: '经销商管理部', code: 'D-HQ-03', parent: '总部运营中心', leader: '郑阳', persons: 18, status: 'off', up: '2026-08-20' },
    { id: 'd04', name: '华南大区',     code: 'D-HN-01', parent: '—',       leader: '陈志强', persons: 86, status: 'on',  up: '2026-10-15' },
    { id: 'd05', name: '广东省区',     code: 'D-HN-GD', parent: '华南大区',   leader: '林文凯', persons: 34, status: 'on',  up: '2026-11-02' },
    { id: 'd06', name: '福建省区',     code: 'D-HN-FJ', parent: '华南大区',   leader: '黄海', persons: 22, status: 'on',  up: '2026-10-08' },
    { id: 'd07', name: '华东大区',     code: 'D-EC-01', parent: '—',       leader: '王敏', persons: 64, status: 'on',  up: '2026-09-28' },
    { id: 'd08', name: '浙江省区',     code: 'D-EC-ZJ', parent: '华东大区',   leader: '周涛', persons: 30, status: 'on',  up: '2026-11-05' },
    { id: 'd09', name: '西南大区',     code: 'D-SW-01', parent: '—',       leader: '赵磊', persons: 48, status: 'on',  up: '2026-10-22' },
    { id: 'd10', name: '华北大区',     code: 'D-NC-01', parent: '—',       leader: '周海', persons: 52, status: 'on',  up: '2026-10-25' },
    { id: 'd11', name: '华中大区',     code: 'D-CN-01', parent: '—',       leader: '孙丽', persons: 39, status: 'on',  up: '2026-10-28' },
    { id: 'd12', name: '西北大区',     code: 'D-NW-01', parent: '—',       leader: '何静', persons: 27, status: 'on',  up: '2026-11-01' }
  ];

  /* 人员表：dept 部门名 / roles 角色名数组 / wecom 企微激活状态 */
  var PERSONS = [
    { id: 'p01', name: '刘畅',   no: 'DP00077', dept: '总部运营中心', roles: ['运营总监'],   phone: '138****4521', wecom: '已激活', status: 'on',  entry: '2020-05-18' },
    { id: 'p02', name: '吴倩',   no: 'DP00089', dept: '总部质检部',   roles: ['质检专员'],   phone: '137****2288', wecom: '已激活', status: 'on',  entry: '2021-02-01' },
    { id: 'p03', name: '郑阳',   no: 'DP00093', dept: '经销商管理部', roles: ['渠道主管'],   phone: '139****5164', wecom: '未激活', status: 'off', entry: '2019-11-11' },
    { id: 'p04', name: '苏婷',   no: 'DP00602', dept: '总部运营中心', roles: ['审批管理员'], phone: '136****1178', wecom: '已激活', status: 'on',  entry: '2022-07-04' },
    { id: 'p05', name: '陈志强', no: 'DP00102', dept: '华南大区',     roles: ['大区经理'],   phone: '138****2231', wecom: '已激活', status: 'on',  entry: '2018-03-15' },
    { id: 'p06', name: '林文凯', no: 'DP00218', dept: '广东省区',     roles: ['区域经理'],   phone: '139****6672', wecom: '已激活', status: 'on',  entry: '2021-06-21' },
    { id: 'p07', name: '黄海',   no: 'DP00305', dept: '福建省区',     roles: ['区域经理'],   phone: '137****8190', wecom: '已激活', status: 'on',  entry: '2022-04-09' },
    { id: 'p08', name: '王敏',   no: 'DP00444', dept: '华东大区',     roles: ['大区经理'],   phone: '136****3355', wecom: '已激活', status: 'on',  entry: '2019-09-02' },
    { id: 'p09', name: '周涛',   no: 'DP00451', dept: '浙江省区',     roles: ['区域经理'],   phone: '135****9012', wecom: '未激活', status: 'on',  entry: '2023-02-13' },
    { id: 'p10', name: '徐磊',   no: 'DP00522', dept: '广东省区',     roles: ['业务员'],     phone: '136****7743', wecom: '已激活', status: 'on',  entry: '2024-03-01' },
    { id: 'p11', name: '韩雪',   no: 'DP00530', dept: '华南大区',     roles: ['业务员'],     phone: '135****3301', wecom: '已激活', status: 'on',  entry: '2024-05-20' },
    { id: 'p12', name: '沈梦',   no: 'DP00571', dept: '浙江省区',     roles: ['业务员'],     phone: '138****9987', wecom: '已激活', status: 'on',  entry: '2025-01-06' },
    { id: 'p13', name: '周海',   no: 'DP00618', dept: '华北大区',     roles: ['大区经理'],   phone: '137****6128', wecom: '已激活', status: 'on',  entry: '2019-04-12' },
    { id: 'p14', name: '郑凯',   no: 'DP00631', dept: '广东省区',     roles: ['业务员'],     phone: '136****2459', wecom: '已激活', status: 'on',  entry: '2023-08-10' },
    { id: 'p15', name: '李慧',   no: 'DP00640', dept: '广东省区',     roles: ['店长'],       phone: '135****7190', wecom: '已激活', status: 'on',  entry: '2022-12-06' },
    { id: 'p16', name: '吴明',   no: 'DP00652', dept: '广东省区',     roles: ['业务员'],     phone: '139****4056', wecom: '已激活', status: 'on',  entry: '2024-01-19' },
    { id: 'p17', name: '赵磊',   no: 'DP00676', dept: '西南大区',     roles: ['大区经理'],   phone: '138****6032', wecom: '已激活', status: 'on',  entry: '2018-11-22' },
    { id: 'p18', name: '张伟',   no: 'DP00701', dept: '广东省区',     roles: ['业务员'],     phone: '138****2601', wecom: '已激活', status: 'on',  entry: '2020-09-03' },
    { id: 'p19', name: '李娜',   no: 'DP00702', dept: '广东省区',     roles: ['业务员'],     phone: '138****2602', wecom: '已激活', status: 'on',  entry: '2021-01-11' },
    { id: 'p20', name: '王芳',   no: 'DP00703', dept: '福建省区',     roles: ['业务员'],     phone: '138****2603', wecom: '已激活', status: 'on',  entry: '2021-05-06' },
    { id: 'p21', name: '刘洋',   no: 'DP00704', dept: '广东省区',     roles: ['业务员'],     phone: '138****2604', wecom: '已激活', status: 'on',  entry: '2022-02-09' },
    { id: 'p22', name: '陈静',   no: 'DP00705', dept: '浙江省区',     roles: ['业务员'],     phone: '138****2605', wecom: '已激活', status: 'on',  entry: '2022-06-18' },
    { id: 'p23', name: '吴敏',   no: 'DP00706', dept: '西南大区',     roles: ['业务员'],     phone: '138****2606', wecom: '已激活', status: 'on',  entry: '2023-01-05' },
    { id: 'p24', name: '徐强',   no: 'DP00707', dept: '华北大区',     roles: ['业务员'],     phone: '138****2607', wecom: '已激活', status: 'on',  entry: '2023-03-21' },
    { id: 'p25', name: '孙丽',   no: 'DP00708', dept: '华东大区',     roles: ['业务员'],     phone: '138****2608', wecom: '已激活', status: 'on',  entry: '2023-07-16' },
    { id: 'p26', name: '马超',   no: 'DP00709', dept: '华北大区',     roles: ['业务员'],     phone: '138****2609', wecom: '已激活', status: 'on',  entry: '2024-01-09' },
    { id: 'p27', name: '朱琳',   no: 'DP00710', dept: '浙江省区',     roles: ['业务员'],     phone: '138****2610', wecom: '已激活', status: 'on',  entry: '2024-04-02' },
    { id: 'p28', name: '何静',   no: 'DP00711', dept: '福建省区',     roles: ['业务员'],     phone: '138****2611', wecom: '已激活', status: 'on',  entry: '2024-07-25' },
    { id: 'p29', name: '高峰',   no: 'DP00712', dept: '西南大区',     roles: ['业务员'],     phone: '138****2612', wecom: '已激活', status: 'on',  entry: '2024-09-10' },
    { id: 'p30', name: '邱敏',   no: 'DP00713', dept: '华北大区',     roles: ['业务员'],     phone: '138****2613', wecom: '已激活', status: 'on',  entry: '2024-10-11' },
    { id: 'p31', name: '雷鸣',   no: 'DP00714', dept: '广东省区',     roles: ['业务员'],     phone: '138****2614', wecom: '已激活', status: 'on',  entry: '2025-01-15' },
    { id: 'p32', name: '顾晨',   no: 'DP00715', dept: '华中大区',     roles: ['区域经理'],   phone: '138****2615', wecom: '已激活', status: 'on',  entry: '2023-03-12' },
    { id: 'p33', name: '邓凯',   no: 'DP00716', dept: '西北大区',     roles: ['区域经理'],   phone: '138****2616', wecom: '已激活', status: 'on',  entry: '2022-08-21' }
  ];

  /* 菜单对象 × 功能点：权限细化到「某个角色能否查看/新建/编辑/删除/导出某个菜单对象」 */
  var MENUS = [
    { key: 'publish',    name: '任务发布', acts: ['查看', '新建', '编辑', '删除', '导出'] },
    { key: 'tasktype',   name: '任务类型', acts: ['查看', '新建', '编辑', '删除', '导出'] },
    { key: 'taskitem',   name: '任务项',   acts: ['查看', '新建', '编辑', '删除', '导出'] },
    { key: 'approval',   name: '审批流',   acts: ['查看', '新建', '编辑', '删除', '导出'] },
    { key: 'attendance', name: '考勤抽查', acts: ['查看', '编辑', '导出'] },
    { key: 'dept',       name: '部门管理', acts: ['查看', '新建', '编辑', '删除'] },
    { key: 'person',     name: '人员管理', acts: ['查看', '新建', '编辑', '删除'] },
    { key: 'role',       name: '角色权限', acts: ['查看', '新建', '编辑', '删除'] }
  ];

  function allPerms() {
    var o = {};
    MENUS.forEach(function (m) { o[m.name] = m.acts.slice(); });
    return o;
  }

  /* 角色权限表：perms {菜单对象名: [功能点...]}（全局共享，不随租户拆分） */
  var ROLES = [
    { id: 'r1', name: '系统管理员', code: 'R_ADMIN', members: 2,
      perms: allPerms(),
      desc: '全部菜单的全部功能点，仅 IT 部门持有', status: 'on', up: '2026-01-15' },
    { id: 'r2', name: '大区经理', code: 'R_REGION_MGR', members: 2,
      perms: {
        '任务发布': ['查看', '新建', '编辑', '导出'],
        '任务类型': ['查看', '导出'],
        '任务项': ['查看', '导出'],
        '审批流': ['查看', '新建', '编辑'],
        '考勤抽查': ['查看', '编辑', '导出'],
        '部门管理': ['查看'],
        '人员管理': ['查看']
      },
      desc: '管辖大区内任务发布与审批处理', status: 'on', up: '2026-06-20' },
    { id: 'r3', name: '区域经理', code: 'R_AREA_MGR', members: 3,
      perms: {
        '任务发布': ['查看', '新建', '编辑', '导出'],
        '任务类型': ['查看'],
        '任务项': ['查看'],
        '审批流': ['查看'],
        '考勤抽查': ['查看', '导出']
      },
      desc: '省区范围内的任务管理与审批', status: 'on', up: '2026-06-20' },
    { id: 'r4', name: '业务员', code: 'R_SALES', members: 34,
      perms: {
        '任务发布': ['查看'],
        '审批流': ['查看']
      },
      desc: '一线执行角色：领任务、交材料、被审批', status: 'on', up: '2026-09-10' },
    { id: 'r5', name: '质检专员', code: 'R_QC', members: 3,
      perms: {
        '考勤抽查': ['查看', '编辑', '导出'],
        '审批流': ['查看', '编辑'],
        '任务发布': ['查看']
      },
      desc: '考勤抽查与质量判定，判定不合格需人工复核', status: 'on', up: '2026-10-02' },
    { id: 'r6', name: '审批管理员', code: 'R_APPROVAL', members: 1,
      perms: {
        '审批流': ['查看', '新建', '编辑', '删除', '导出'],
        '任务发布': ['查看', '导出']
      },
      desc: '审批流配置与超时干预，总部指定审批人常挂这个角色', status: 'on', up: '2026-11-07' }
  ];

  /* 审批人规则可选的角色 / 人员（在职） */
  function activeRoles() { return ROLES.filter(function (r) { return r.status === 'on'; }).map(function (r) { return r.name; }); }
  function activePersons() { return PERSONS.filter(function (p) { return p.status === 'on'; }).map(function (p) { return p.name + '（' + p.dept + '）'; }); }

  return {
    DEPTS: DEPTS, PERSONS: PERSONS, ROLES: ROLES, MENUS: MENUS,
    activeRoles: activeRoles, activePersons: activePersons
  };
})();
