/* ─────────────────────────────────────────────────────────
   审批流 · 共享数据（审批列表 / 审批编辑 同源）
   flow 数组描述主干：
     {type:'node', name, mode:'or'|'and'(或签/会签), who, role?, person?, backup?, h, to}
     {type:'cond', branches:[ {label, field, op, val, nodes:[node...]}, ..., {default:true,...} ]}
   条件字段 field：amount 审批金额 / obj 对象类别 / dept 所属部门 / type 任务类型
   ───────────────────────────────────────────────────────── */
window.AFData = (function () {
  'use strict';

  var FLOWS = [
    {
      id: 'af-store-mat', name: '门店材料审批', code: 'AF_STORE_MAT',
      desc: '门店材料类统一审批：业务员初审后按金额分流，金额大会签终审',
      triggerConfig: { objectCode: 'task_release', eventCodes: ['created', 'field_changed'], changedFields: ['task_type'], logic: 'all', conditions: [{ fieldCode: 'task_type', operator: 'eq', value: '门店材料核验' }] },
      flow: [
        { type: 'node', id: 'n1', name: '业务员审核', mode: 'or', who: '辖区业务员', h: 24, to: '提醒并转上级' },
        {
          type: 'cond', id: 'c1', branches: [
            { id: 'b1', label: '金额 ≥ 5000 元', field: 'amount', op: '≥', val: '5000',
              nodes: [{ type: 'node', id: 'n2', name: '总部审核', mode: 'and', who: '指定角色', role: '审批管理员', backup: '苏婷（总部运营中心）', h: 48, to: '提醒并转上级' }] },
            { id: 'b0', label: '默认分支', default: true, field: '', op: '', val: '',
              nodes: [{ type: 'node', id: 'n3', name: '大区经理复核', mode: 'or', who: '上级主管', h: 24, to: '仅提醒' }] }
          ]
        }
      ],
      status: 'on', up: '2026-11-05'
    },
    {
      id: 'af-store-inspect', name: '巡检结果审批', code: 'AF_STORE_INSPECT',
      desc: '巡检类只走业务员初审，快进快出',
      triggerConfig: { objectCode: 'task_result', eventCodes: ['created'], changedFields: [], logic: 'all', conditions: [] },
      flow: [
        { type: 'node', id: 'n1', name: '业务员审核', mode: 'or', who: '辖区业务员', h: 24, to: '仅提醒' }
      ],
      status: 'on', up: '2026-11-06'
    },
    {
      id: 'af-dealer', name: '经销商上报审批', code: 'AF_DEALER_REPORT',
      desc: '经销商上报材料按对象类别分流，经销商类型走会签',
      triggerConfig: { objectCode: 'dealer_report', eventCodes: ['created', 'field_changed'], changedFields: ['dealer_level'], logic: 'all', conditions: [{ fieldCode: 'dealer_level', operator: 'eq', value: '核心经销商' }] },
      flow: [
        { type: 'node', id: 'n1', name: '业务员审核', mode: 'or', who: '辖区业务员', h: 24, to: '提醒并转上级' },
        {
          type: 'cond', id: 'c1', branches: [
            { id: 'b1', label: '对象类别 = 经销商', field: 'obj', op: '=', val: '经销商',
              nodes: [{ type: 'node', id: 'n2', name: '渠道主管会签', mode: 'and', who: '指定角色', role: '渠道主管', backup: '郑阳（经销商管理部）', h: 72, to: '提醒并转上级' }] },
            { id: 'b0', label: '默认分支', default: true, field: '', op: '', val: '',
              nodes: [{ type: 'node', id: 'n4', name: '总部审核', mode: 'or', who: '总部指定人', person: '苏婷（总部运营中心）', backup: '刘畅（总部运营中心）', h: 72, to: '提醒并转上级' }] }
          ]
        }
      ],
      status: 'on', up: '2026-10-30'
    },
    {
      id: 'af-attend', name: '考勤抽查审批', code: 'AF_STAFF_ATTEND',
      desc: '抽查类：业务员初审后总部质检会签',
      triggerConfig: { objectCode: 'attendance_check', eventCodes: ['created'], changedFields: [], logic: 'all', conditions: [] },
      flow: [
        { type: 'node', id: 'n1', name: '业务员审核', mode: 'or', who: '辖区业务员', h: 24, to: '提醒并转上级' },
        { type: 'node', id: 'n2', name: '质检会签', mode: 'and', who: '指定角色', role: '质检专员', backup: '吴倩（总部质检部）', h: 48, to: '提醒并转上级' }
      ],
      status: 'on', up: '2026-11-07'
    },
    {
      id: 'af-none', name: '提交即通过', code: 'AF_NONE',
      desc: '没有审批节点的默认流，一线提交后直接归档',
      triggerConfig: { objectCode: 'task_result', eventCodes: ['created'], changedFields: [], logic: 'all', conditions: [] },
      flow: [],
      status: 'on', up: '2026-10-01'
    }
  ];

  /* 展开所有节点（含分支内），用于统计 */
  function allNodes(flow) {
    var out = [];
    (flow || []).forEach(function (it) {
      if (it.type === 'node') out.push(it);
      else if (it.type === 'cond') it.branches.forEach(function (b) { out = out.concat(allNodes(b.nodes)); });
    });
    return out;
  }
  function totalHours(flow) {
    return allNodes(flow).reduce(function (a, n) { return a + (Number(n.h) || 0); }, 0);
  }
  function hasCond(flow) { return (flow || []).some(function (it) { return it.type === 'cond'; }); }
  function hasAnd(flow) { return allNodes(flow).some(function (n) { return n.mode === 'and'; }); }

  return { FLOWS: FLOWS, allNodes: allNodes, totalHours: totalHours, hasCond: hasCond, hasAnd: hasAnd };
})();
