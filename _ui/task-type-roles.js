/* ─────────────────────────────────────────────────────────
   任务类型 · 目标执行角色配置
   任务类型编辑页写入，新建任务发布页读取（localStorage，跨标签页保持）。
   原型内置 5 个任务类型的默认配置，没配过的新类型先给全部角色，
   避免下拉一片空白；用户清空并保存后则明确显示「未配置」。
   ───────────────────────────────────────────────────────── */
(function (g) {
  'use strict';

  var KEY = 'sfa.taskTypeRoles.v1';
  var ALL = ['业务员', '经销商业务员', '零售经理', '流通经理', '家装经理', '市场经理', '产品经理'];
  var DEFAULT = {
    '产品上样-门店': ['业务员', '零售经理', '市场经理'],
    '门店巡检': ['业务员', '零售经理', '流通经理'],
    '竞品信息采集': ['业务员', '市场经理', '产品经理'],
    '集训活动': ['业务员', '经销商业务员', '市场经理'],
    '到店赋能': ['业务员', '零售经理', '家装经理', '产品经理']
  };

  function valid(arr) {
    return (arr || []).filter(function (v) { return ALL.indexOf(v) >= 0; });
  }

  function load() {
    var out = {};
    Object.keys(DEFAULT).forEach(function (k) { out[k] = DEFAULT[k].slice(); });
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') {
        Object.keys(saved).forEach(function (k) {
          if (Array.isArray(saved[k])) out[k] = valid(saved[k]);
        });
      }
    } catch (e) {}
    return out;
  }

  /* 返回该任务类型允许的执行角色；没有配置记录时返回全部 7 个 */
  function get(name) {
    var all = load();
    return Object.prototype.hasOwnProperty.call(all, name) ? all[name].slice() : ALL.slice();
  }

  function set(name, arr) {
    var all = load();
    all[name] = valid(arr);
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  g.TaskTypeRoles = { ALL: ALL, DEFAULT: DEFAULT, get: get, set: set, load: load, reset: reset };
})(window);
