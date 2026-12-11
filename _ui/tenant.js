/* ─────────────────────────────────────────────────────────
   Tenant · 多账号与事业部权限隔离（东鹏 SFA）
   - 不同事业部（卫浴事业部 / 瓷砖事业部）在系统中通过登录账号权限区分；
   - 左侧菜单栏顶部不再放置租户切换器（renderSwitcher 仅隐藏占位元素）；
   - 右上角账号区域提供多账号切换（林文凯：卫浴事业部；陈志强：瓷砖事业部）。
   ───────────────────────────────────────────────────────── */
window.Tenant = (function () {
  'use strict';

  var TENANTS = [
    { id: 'bath', name: '卫浴事业部', tag: '卫浴', label: '东鹏卫浴SFA' },
    { id: 'tile', name: '瓷砖事业部', tag: '瓷砖', label: '东鹏瓷砖SFA' }
  ];

  var ACCOUNTS = [
    { id: 'lin', name: '林文凯', avatar: '林', role: '卫浴总部运营', no: 'DP01028', tenant: 'bath', dept: '卫浴事业部' },
    { id: 'chen', name: '陈志强', avatar: '陈', role: '瓷砖大区运营', no: 'DP02066', tenant: 'tile', dept: '瓷砖事业部' }
  ];

  var KEY = 'sfa.tenant';
  var ACC_KEY = 'sfa.account';
  var DEF = 'bath';

  function current() {
    var id = DEF;
    try {
      var accId = localStorage.getItem(ACC_KEY);
      if (accId) {
        for (var a = 0; a < ACCOUNTS.length; a++) {
          if (ACCOUNTS[a].id === accId) { id = ACCOUNTS[a].tenant; break; }
        }
      }
      var s = localStorage.getItem(KEY);
      if (s && !accId) id = s;
    } catch (e) {}
    var m = (location.search.match(/[?&]tenant=([^&]+)/) || [])[1];
    if (m) id = m;
    for (var i = 0; i < TENANTS.length; i++) if (TENANTS[i].id === id) return TENANTS[i];
    return TENANTS[0];
  }

  function currentAccount() {
    var curTenant = current().id;
    var accId = '';
    try { accId = localStorage.getItem(ACC_KEY) || ''; } catch (e) {}
    if (accId) {
      for (var i = 0; i < ACCOUNTS.length; i++) {
        if (ACCOUNTS[i].id === accId && ACCOUNTS[i].tenant === curTenant) return ACCOUNTS[i];
      }
    }
    for (var j = 0; j < ACCOUNTS.length; j++) {
      if (ACCOUNTS[j].tenant === curTenant) return ACCOUNTS[j];
    }
    return ACCOUNTS[0];
  }

  function switchAccount(accountId) {
    var hit = null;
    for (var i = 0; i < ACCOUNTS.length; i++) {
      if (ACCOUNTS[i].id === accountId) { hit = ACCOUNTS[i]; break; }
    }
    if (!hit) hit = ACCOUNTS[0];
    try {
      localStorage.setItem(ACC_KEY, hit.id);
      localStorage.setItem(KEY, hit.tenant);
    } catch (e) {}
    location.reload();
  }

  /* 业务数据按当前账号所属事业部权限隔离 */
  function scoped(rows) {
    if (!Array.isArray(rows)) return [];
    var curId = current().id;
    return rows.filter(function (r) { return ((r && r.tenant) || DEF) === curId; });
  }

  /* 左侧菜单不再展示租户切换器，保留空实现避免已有页面调用报错 */
  function renderSwitcher(host) {
    if (!host) return;
    host.innerHTML = '';
    host.style.display = 'none';
  }

  return {
    TENANTS: TENANTS,
    ACCOUNTS: ACCOUNTS,
    current: current,
    currentAccount: currentAccount,
    switchAccount: switchAccount,
    scoped: scoped,
    renderSwitcher: renderSwitcher
  };
})();
