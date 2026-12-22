/* ─────────────────────────────────────────────────────────
   右侧审批流组件 ApprovalPanel · 东鹏 SFA
   统一渲染「发起人信息 + 关联单据卡 + 纵向审批节点流 + 快捷操作(撤回/转办/讨论/回复) + 意见编辑器 + 同意/驳回」
   用法：
     ApprovalPanel.mount(containerEl, {
       initiator, dept, time, sourceLabel, status, subject, subjectShort, code,
       readonly: false,
       nodes: [{ role, name, dept, status:'done'|'doing'|'reject'|'wait', st, time, opinion, from, to }],
       transferCandidates: ['王敏', '陈仁开', '周海', '林文凯'],
       onApprove(note), onReject(note), onTransfer(toName), onRecall(), onUrge(node), onDiscuss()
     })
   ───────────────────────────────────────────────────────── */
window.ApprovalPanel = (function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var SVG = {
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5A5.5 5.5 0 0 1 20 14.5V15"/>',
    transfer: '<path d="M4 7h12"/><path d="M13 3l4 4-4 4"/><path d="M20 17H8"/><path d="M11 13l-4 4 4 4"/>',
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-3a8.5 8.5 0 1 1 15-5.5z"/>',
    reply: '<path d="M9 17l-6-6 6-6"/><path d="M3 11h11a7 7 0 0 1 7 7v3"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    at: '<circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.6 7.2"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
    clip: '<path d="M21 11.5l-8.5 8.5a5 5 0 0 1-7-7l8.5-8.5a3.5 3.5 0 0 1 5 5L10.5 18a2 2 0 0 1-3-3l7.5-7.5"/>'
  };
  function ic(k) {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (SVG[k] || '') + '</svg>';
  }

  function toast(msg) {
    if (window.DS && DS.toast) DS.toast(msg);
    else if (window.ListKit && ListKit.toast) ListKit.toast(msg);
  }

  function nodeHtml(n, ro, idx) {
    var isInit = n.role === '发起申请' || n.type === 'init';
    var isTransfer = n.role === '转办' || n.type === 'transfer';
    var pt = isInit ? 'init' : isTransfer ? 'transfer' : (n.status === 'doing' ? 'doing' : n.status === 'reject' ? 'reject' : n.status === 'wait' ? 'wait' : 'done');

    var head;
    if (isInit) {
      head = '<span class="ap-nm link">' + esc(n.name) + '</span>' +
        (ro ? '' : '<span class="ap-nact"><a data-ap-reply>回复</a></span>');
    } else if (isTransfer) {
      head = '<span class="ap-nm" style="color:#909399">转办</span>';
    } else {
      var acts = (n.status === 'doing' && !ro)
        ? '<span class="ap-nact"><button class="ap-urge" type="button" data-ap-urge="' + idx + '">催办</button><a data-ap-reply>回复</a></span>'
        : '';
      head = '<span class="ap-nm">' + esc(n.role) + '</span>' +
        '<span class="ap-st ' + esc(n.status || '') + '">' + esc(n.st || '') + '</span>' + acts;
    }

    var bar;
    if (isInit) {
      bar = '<div class="ap-bar">由 ' + esc(n.name) + ' 提交数据' + (n.time ? ' · ' + esc(n.time) : '') + '</div>';
    } else if (isTransfer) {
      bar = '<div class="ap-bar">' + esc(n.from) + ' 转办给 ' + esc(n.to) + (n.time ? ' · ' + esc(n.time) : '') + '</div>';
    } else {
      var line1 = '<span class="ap-mini ' + esc(n.status || 'wait') + '">' + esc((n.name || '?').charAt(0)) + '</span>' +
        esc(n.name || '待指定') +
        (n.st ? ' <span class="ap-st ' + esc(n.status || '') + '">' + esc(n.st) + '</span>' : '') +
        (n.time ? '<span>·</span><span>' + esc(n.time) + '</span>' : '');
      bar = '<div class="ap-bar"><div class="ap-bar-l">' + line1 + '</div>' +
        (n.opinion ? '<div class="ap-bar-op">“' + esc(n.opinion) + '”</div>' : '') + '</div>';
    }

    return '<div class="ap-n"><span class="ap-pt ' + pt + '"></span><div class="ap-nb"><div class="ap-nh">' + head + '</div>' + bar + '</div></div>';
  }

  function mount(host, opt) {
    if (!host) return;
    opt = opt || {};
    var ro = !!opt.readonly;
    var st = opt.status || (ro ? '已通过' : '审批中');
    var stCls = (st === '已通过' || st === '已归档' || st === '已提交') ? 'done' : (st === '已驳回' || st === '驳回') ? 'reject' : '';
    var candidates = opt.transferCandidates || ['王敏（华东大区总监）', '陈仁开（华南大区总监）', '周海（产品经理）', '陈文锋（业务运营）'];
    var phrases = ['同意，按申请执行', '情况属实，同意通过', '请补充现场全景照片后重新提交', '资料不完整，请核对后重报'];

    var head =
      '<div class="ap-head">' +
        '<div class="ap-avatar">' + esc((opt.initiator || '林').charAt(0)) + '</div>' +
        '<div class="ap-who">' +
          '<div class="ap-name">' + esc(opt.initiator || '申请人') + '<span class="ap-dept">' + esc(opt.dept || '卫浴事业部') + '</span></div>' +
          '<div class="ap-sub">提交于 ' + esc(opt.time || '—') + '</div>' +
        '</div>' +
        '<div class="ap-src">' + esc(opt.sourceLabel || '审批流程') + ' · <b class="' + stCls + '">' + esc(st) + '</b></div>' +
      '</div>';

    var formCard =
      '<div class="ap-form">' +
        '<div class="ap-form-t">' + esc(opt.subject || '业务审批') + '</div>' +
        '<div class="ap-form-s">' + esc(opt.initiator || '') + ' 提交 ' + esc(opt.subjectShort || '申请') + ' <a>' + esc(opt.code || '') + '</a></div>' +
      '</div>';

    var nodes = (opt.nodes || []).map(function (n, i) { return nodeHtml(n, ro, i); }).join('');
    var tl = '<div class="ap-sec"><div class="ap-sec-h">审批流程与意见</div>' + nodes + '</div>';

    var actionArea = '';
    if (!ro) {
      var quickActs =
        '<div class="ap-acts">' +
          '<button class="ap-act" type="button" data-ap-act="recall">' + ic('undo') + '撤回</button>' +
          '<button class="ap-act" type="button" data-ap-act="transfer">' + ic('transfer') + '转办</button>' +
          '<button class="ap-act" type="button" data-ap-act="discuss">' + ic('chat') + '讨论</button>' +
          '<button class="ap-act" type="button" data-ap-act="reply">' + ic('reply') + '回复</button>' +
        '</div>' +
        '<div class="ap-transfer-box" data-ap-transfer-box hidden>' +
          '<select data-ap-transfer-sel aria-label="选择转办接收人">' +
            candidates.map(function (c) { return '<option value="' + esc(c.split('（')[0]) + '">' + esc(c) + '</option>'; }).join('') +
          '</select>' +
          '<button type="button" class="btn btn-primary btn-sm" data-ap-transfer-ok>确定转办</button>' +
        '</div>';
      if (typeof opt.onReview === 'function') {
        actionArea = quickActs +
          '<div class="ap-btns" style="margin-top:12px">' +
            '<button class="btn btn-primary" type="button" style="width:100%" data-ap-review>' + esc(opt.reviewLabel || '审核') + '</button>' +
          '</div>';
      } else {
        actionArea = quickActs +
          '<div class="ap-editor" data-ap-editor>' +
            '<textarea data-ap-opinion placeholder="填写审批意见（驳回时必填）" aria-label="审批意见"></textarea>' +
            '<div class="ap-editor-bar">' +
              '<button type="button" title="常用审批语" data-ap-phrases-btn>' + ic('list') + '</button>' +
              '<button type="button" title="提醒相关人" data-ap-at>' + ic('at') + '</button>' +
              '<button type="button" title="插入图片说明" data-ap-img>' + ic('img') + '</button>' +
              '<button type="button" title="添加附件" data-ap-clip>' + ic('clip') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="ap-quick-phrases" data-ap-phrases hidden>' +
            phrases.map(function (p) { return '<button type="button" class="ap-phrase">' + esc(p) + '</button>'; }).join('') +
          '</div>' +
          '<div class="ap-err-msg" data-ap-err hidden></div>' +
          '<div class="ap-btns">' +
            '<button class="btn btn-tertiary" type="button" data-ap-reject>驳回</button>' +
            '<button class="btn btn-primary" type="button" data-ap-approve>同意</button>' +
          '</div>';
      }
    }

    host.innerHTML = head + formCard + tl + actionArea;

    var opinionEl = host.querySelector('[data-ap-opinion]');
    var editorEl = host.querySelector('[data-ap-editor]');
    var errEl = host.querySelector('[data-ap-err]');
    var transferBox = host.querySelector('[data-ap-transfer-box]');
    var phrasesBox = host.querySelector('[data-ap-phrases]');

    function clearErr() {
      if (editorEl) editorEl.classList.remove('err');
      if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    }
    if (opinionEl) opinionEl.addEventListener('input', clearErr);

    host.querySelectorAll('[data-ap-reply]').forEach(function (a) {
      a.addEventListener('click', function () { if (opinionEl) opinionEl.focus(); });
    });
    host.querySelectorAll('[data-ap-urge]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var n = (opt.nodes || [])[Number(btn.dataset.apUrge)];
        btn.disabled = true;
        btn.textContent = '已催办';
        if (typeof opt.onUrge === 'function') opt.onUrge(n);
        else toast('已向 ' + ((n && n.name) || '审批人') + ' 发送企微催办提醒');
      });
    });

    if (ro) return;

    var actRecall = host.querySelector('[data-ap-act="recall"]');
    if (actRecall) actRecall.addEventListener('click', function () {
      if (typeof opt.onRecall === 'function') opt.onRecall();
      else toast('已撤回审批申请，单据退回待提交');
    });
    var actTransfer = host.querySelector('[data-ap-act="transfer"]');
    if (actTransfer && transferBox) actTransfer.addEventListener('click', function () {
      transferBox.hidden = !transferBox.hidden;
    });
    var transferOk = host.querySelector('[data-ap-transfer-ok]');
    if (transferOk && transferBox) transferOk.addEventListener('click', function () {
      var sel = host.querySelector('[data-ap-transfer-sel]');
      var to = sel ? sel.value : '';
      if (!to) return;
      transferBox.hidden = true;
      if (typeof opt.onTransfer === 'function') opt.onTransfer(to);
      else toast('已转办给 ' + to + ' 继续审批');
    });
    var actDiscuss = host.querySelector('[data-ap-act="discuss"]');
    if (actDiscuss) actDiscuss.addEventListener('click', function () {
      if (typeof opt.onDiscuss === 'function') opt.onDiscuss();
      else toast('已发起审批讨论，参与人可在意见区直接回复');
      if (opinionEl) opinionEl.focus();
    });
    var actReply = host.querySelector('[data-ap-act="reply"]');
    if (actReply) actReply.addEventListener('click', function () { if (opinionEl) opinionEl.focus(); });

    var phraseBtn = host.querySelector('[data-ap-phrases-btn]');
    if (phraseBtn && phrasesBox) phraseBtn.addEventListener('click', function () {
      phrasesBox.hidden = !phrasesBox.hidden;
    });
    if (phrasesBox) phrasesBox.querySelectorAll('.ap-phrase').forEach(function (b) {
      b.addEventListener('click', function () {
        if (opinionEl) { opinionEl.value = b.textContent; clearErr(); opinionEl.focus(); }
        phrasesBox.hidden = true;
      });
    });
    var atBtn = host.querySelector('[data-ap-at]');
    if (atBtn && opinionEl) atBtn.addEventListener('click', function () {
      opinionEl.value += (opinionEl.value ? ' ' : '') + '@' + (opt.initiator || '申请人') + ' ';
      opinionEl.focus();
    });
    ['[data-ap-img]', '[data-ap-clip]'].forEach(function (sel) {
      var b = host.querySelector(sel);
      if (b) b.addEventListener('click', function () { toast('原型演示：已关联审批附件凭证'); });
    });

    var btnReview = host.querySelector('[data-ap-review]');
    if (btnReview) btnReview.addEventListener('click', function () {
      if (typeof opt.onReview === 'function') opt.onReview();
    });

    var btnApprove = host.querySelector('[data-ap-approve]');
    if (btnApprove) btnApprove.addEventListener('click', function () {
      clearErr();
      var note = (opinionEl ? opinionEl.value : '').trim() || '同意，按申请执行';
      if (typeof opt.onApprove === 'function') opt.onApprove(note);
    });
    var btnReject = host.querySelector('[data-ap-reject]');
    if (btnReject) btnReject.addEventListener('click', function () {
      clearErr();
      var note = (opinionEl ? opinionEl.value : '').trim();
      if (!note) {
        if (editorEl) editorEl.classList.add('err');
        if (errEl) { errEl.textContent = '驳回时请填写具体审批意见，便于申请人修改重提'; errEl.hidden = false; }
        if (opinionEl) opinionEl.focus();
        return;
      }
      if (typeof opt.onReject === 'function') opt.onReject(note);
    });
  }

  return { mount: mount };
})();
