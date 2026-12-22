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

  var WIDTH_KEY = 'sfa.ap.width';
  var DEF_WIDTH = 380;

  function applySavedWidth(target) {
    try {
      var saved = Number(sessionStorage.getItem(WIDTH_KEY));
      if (saved >= 300 && saved <= 680) {
        target.style.width = saved + 'px';
      }
    } catch (e) {}
  }

  function bindResizer(host) {
    var drawer = host.closest('.ca-ap-drawer');
    var side = host.closest('.ca-ap-split-side');
    var target = drawer || side || host;
    var oldInside = host.querySelector(':scope > .ap-resizer');
    if (oldInside && !drawer) oldInside.remove();

    var handle;
    if (drawer) {
      handle = drawer.querySelector(':scope > .ap-resizer');
      if (!handle) {
        handle = document.createElement('div');
        handle.className = 'ap-resizer';
        drawer.insertBefore(handle, drawer.firstChild);
      }
    } else {
      var parent = target.parentNode;
      if (!parent) return;
      var prev = target.previousElementSibling;
      if (prev && prev.classList && prev.classList.contains('ap-resizer')) {
        handle = prev;
      } else {
        handle = document.createElement('div');
        handle.className = 'ap-resizer';
        parent.insertBefore(handle, target);
      }
    }
    if (handle.dataset.apBound) return;
    handle.dataset.apBound = '1';
    handle.setAttribute('role', 'separator');
    handle.setAttribute('aria-orientation', 'vertical');
    handle.title = '拖动调整审批栏宽度，双击恢复默认';
    applySavedWidth(target);

    handle.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      e.preventDefault();
      var startX = e.clientX;
      var startW = target.getBoundingClientRect().width || DEF_WIDTH;
      var maxW = Math.max(360, Math.min(drawer ? 720 : 680, window.innerWidth - 320));
      document.body.classList.add('ap-resizing');
      function onMove(ev) {
        var nextW = Math.round(Math.max(300, Math.min(maxW, startW + (startX - ev.clientX))));
        target.style.width = nextW + 'px';
        try { sessionStorage.setItem(WIDTH_KEY, String(nextW)); } catch (err) {}
      }
      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        document.body.classList.remove('ap-resizing');
      }
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
    handle.addEventListener('dblclick', function (e) {
      e.preventDefault();
      target.style.width = DEF_WIDTH + 'px';
      try { sessionStorage.removeItem(WIDTH_KEY); } catch (err) {}
    });
  }

  function nowStamp() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function nodeHtml(n, ro, idx) {
    var isInit = n.role === '发起申请' || n.role === '门店执行提交' || n.type === 'init';
    var isTransfer = n.role === '转办' || n.type === 'transfer';
    var pt = isInit ? 'init' : isTransfer ? 'transfer' : (n.status === 'doing' ? 'doing' : n.status === 'reject' ? 'reject' : n.status === 'wait' ? 'wait' : 'done');
    var replyTarget = esc(n.name || n.role || '发起人');

    var head;
    if (isInit) {
      head = '<span class="ap-nm link">' + esc(n.name) + '</span>' +
        (ro ? '' : '<span class="ap-nact"><a data-ap-reply data-ap-target="' + replyTarget + '">回复</a></span>');
    } else if (isTransfer) {
      head = '<span class="ap-nm" style="color:#909399">转办</span>';
    } else {
      var acts = (n.status === 'doing' && !ro)
        ? '<span class="ap-nact"><button class="ap-urge" type="button" data-ap-urge="' + idx + '">催办</button><a data-ap-reply data-ap-target="' + replyTarget + '">回复</a></span>'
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
    var replies = Array.isArray(opt.replies) ? opt.replies : [];
    var repliesHtml = '<div class="ap-reply-list" data-ap-reply-list' + (replies.length ? '' : ' hidden') + '>' +
      replies.map(function (rp) {
        return '<div class="ap-reply-item">' +
          '<div class="ap-reply-meta"><b>' + esc(rp.author || '林文凯') + '</b>' +
          (rp.target ? '<span>回复 ' + esc(rp.target) + '</span>' : '') +
          '<span>· ' + esc(rp.time || '') + '</span></div>' +
          '<div class="ap-reply-content">' + (rp.html || esc(rp.text || '')) + '</div></div>';
      }).join('') + '</div>';
    var tl = '<div class="ap-sec"><div class="ap-sec-h">审批流程与意见</div>' + nodes + repliesHtml + '</div>';

    var actionArea = '';
    if (!ro) {
      var quickActs =
        '<div class="ap-acts">' +
          '<button class="ap-act" type="button" data-ap-act="recall">' + ic('undo') + '撤回</button>' +
          '<button class="ap-act" type="button" data-ap-act="transfer">' + ic('transfer') + '转办</button>' +
          '<button class="ap-act" type="button" data-ap-act="reply">' + ic('reply') + '回复</button>' +
        '</div>' +
        '<div class="ap-reply-box" data-ap-reply-box hidden>' +
          '<div class="ap-rt-head"><span>回复 <b data-ap-reply-to>' + esc(opt.initiator || '发起人') + '</b></span><button type="button" class="ap-rt-close" data-ap-rt-close aria-label="关闭">×</button></div>' +
          '<div class="ap-rt-toolbar">' +
            '<button type="button" title="加粗" data-rt-cmd="bold"><b>B</b></button>' +
            '<button type="button" title="斜体" data-rt-cmd="italic"><i>I</i></button>' +
            '<button type="button" title="下划线" data-rt-cmd="underline"><u>U</u></button>' +
            '<span class="ap-rt-sep"></span>' +
            '<button type="button" title="无序列表" data-rt-cmd="insertUnorderedList">' + ic('list') + '</button>' +
            '<button type="button" title="提醒相关人" data-rt-at>' + ic('at') + '</button>' +
            '<button type="button" title="插入图片" data-rt-img>' + ic('img') + '</button>' +
            '<button type="button" title="添加附件" data-rt-clip>' + ic('clip') + '</button>' +
          '</div>' +
          '<div class="ap-rt-body" contenteditable="true" data-ap-rt-body data-ph="输入回复内容..."></div>' +
          '<div class="ap-rt-foot">' +
            '<button type="button" class="btn btn-tertiary" data-ap-rt-cancel>取消</button>' +
            '<button type="button" class="btn btn-primary" data-ap-rt-send>发送回复</button>' +
          '</div>' +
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
    applySavedWidth(host);
    bindResizer(host);

    var opinionEl = host.querySelector('[data-ap-opinion]');
    var editorEl = host.querySelector('[data-ap-editor]');
    var errEl = host.querySelector('[data-ap-err]');
    var phrasesBox = host.querySelector('[data-ap-phrases]');
    var replyBox = host.querySelector('[data-ap-reply-box]');
    var replyToEl = host.querySelector('[data-ap-reply-to]');
    var rtBody = host.querySelector('[data-ap-rt-body]');
    var replyListEl = host.querySelector('[data-ap-reply-list]');
    var curReplyTarget = opt.initiator || '发起人';

    function openReplyBox(target) {
      if (!replyBox || !rtBody) return;
      curReplyTarget = target || opt.initiator || '发起人';
      if (replyToEl) replyToEl.textContent = curReplyTarget;
      replyBox.hidden = false;
      setTimeout(function () {
        rtBody.focus();
        try { replyBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      }, 20);
    }

    function closeReplyBox() {
      if (!replyBox) return;
      replyBox.hidden = true;
      if (rtBody) rtBody.innerHTML = '';
    }

    function clearErr() {
      if (editorEl) editorEl.classList.remove('err');
      if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    }
    if (opinionEl) opinionEl.addEventListener('input', clearErr);

    host.querySelectorAll('[data-ap-reply]').forEach(function (a) {
      a.addEventListener('click', function () {
        openReplyBox(a.getAttribute('data-ap-target') || opt.initiator || '发起人');
      });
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
    if (actTransfer) actTransfer.addEventListener('click', function () {
      if (window.OrgPicker && typeof OrgPicker.open === 'function') {
        OrgPicker.open({
          kind: 'person',
          multi: false,
          title: '选择转办接收人',
          onConfirm: function (personId) {
            if (!personId) return;
            var staff = OrgPicker.persons ? OrgPicker.persons({ includeInactive: false }) : [];
            var p = staff.find(function (x) { return x.id === personId; });
            var toName = p ? p.name : String(personId);
            if (typeof opt.onTransfer === 'function') opt.onTransfer(toName, nowStamp());
            else toast('已转办给 ' + toName + ' 继续审批');
          }
        });
        return;
      }
      var fallback = (candidates[0] || '').split('（')[0];
      if (!fallback) return;
      if (typeof opt.onTransfer === 'function') opt.onTransfer(fallback, nowStamp());
      else toast('已转办给 ' + fallback + ' 继续审批');
    });
    var actReply = host.querySelector('[data-ap-act="reply"]');
    if (actReply) actReply.addEventListener('click', function () {
      openReplyBox(opt.initiator || '发起人');
    });

    if (replyBox && rtBody) {
      var rtClose = replyBox.querySelector('[data-ap-rt-close]');
      var rtCancel = replyBox.querySelector('[data-ap-rt-cancel]');
      var rtSend = replyBox.querySelector('[data-ap-rt-send]');
      if (rtClose) rtClose.addEventListener('click', closeReplyBox);
      if (rtCancel) rtCancel.addEventListener('click', closeReplyBox);
      replyBox.querySelectorAll('[data-rt-cmd]').forEach(function (btn) {
        btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
        btn.addEventListener('click', function () {
          rtBody.focus();
          try { document.execCommand(btn.getAttribute('data-rt-cmd'), false, null); } catch (e) {}
        });
      });
      var rtAt = replyBox.querySelector('[data-rt-at]');
      if (rtAt) rtAt.addEventListener('click', function () {
        rtBody.focus();
        try { document.execCommand('insertText', false, '@' + curReplyTarget + ' '); }
        catch (e) { rtBody.textContent += '@' + curReplyTarget + ' '; }
      });
      ['[data-rt-img]', '[data-rt-clip]'].forEach(function (sel) {
        var b = replyBox.querySelector(sel);
        if (b) b.addEventListener('click', function () { toast('原型演示：已插入回复附件'); });
      });
      if (rtSend) rtSend.addEventListener('click', function () {
        var txt = (rtBody.innerText || rtBody.textContent || '').trim();
        var html = rtBody.innerHTML.trim();
        if (!txt) { toast('请输入回复内容'); rtBody.focus(); return; }
        var curAcc = (window.Tenant && Tenant.currentAccount) ? Tenant.currentAccount() : null;
        var author = (curAcc && curAcc.name) || '林文凯';
        var item = { author: author, target: curReplyTarget, time: nowStamp(), text: txt, html: html };
        if (Array.isArray(opt.replies)) opt.replies.push(item);
        if (replyListEl) {
          replyListEl.hidden = false;
          var div = document.createElement('div');
          div.className = 'ap-reply-item';
          div.innerHTML = '<div class="ap-reply-meta"><b>' + esc(item.author) + '</b><span>回复 ' + esc(item.target) + '</span><span>· ' + esc(item.time) + '</span></div>' +
            '<div class="ap-reply-content">' + item.html + '</div>';
          replyListEl.appendChild(div);
        }
        closeReplyBox();
        toast('回复已发送');
        if (typeof opt.onReply === 'function') opt.onReply(item);
      });
    }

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
      else if (typeof opt.onDecision === 'function') opt.onDecision('approve', note, nowStamp());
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
      else if (typeof opt.onDecision === 'function') opt.onDecision('reject', note, nowStamp());
    });
  }

  return { mount: mount };
})();
