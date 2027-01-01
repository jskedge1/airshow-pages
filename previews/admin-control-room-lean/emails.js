/* Emails and notices: every automatic email, with the ones that failed first, and the notices sent to the bell. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html;
  var ES = { failed: ['Did not send', 'bad'], stuck: ['May not have gone', 'bad'], held: ['Held for me', 'wait'], sent: ['Sent', 'ok'] };
  CR.area('emails', {
    title: 'Emails and notices',
    render: function () {
      var u = CR.ui.emails, tab = u.tab || 'emails', l = CR.db.emails, bad = l.filter(function (e) { return e.status !== 'sent'; }), f = u.f || 'all';
      var shown = l.filter(function (e) { return f === 'all' || (f === 'bad' ? e.status !== 'sent' : e.kind === f); }).sort(function (a, b) { return (a.status === 'sent' ? 1 : 0) - (b.status === 'sent' ? 1 : 0) || new Date(b.date) - new Date(a.date); });
      var kinds = l.map(function (e) { return e.kind; }).filter(function (k, i, a) { return a.indexOf(k) === i; });
      var body = tab === 'emails' ? html`<p class="lede">Emails the site sends by itself, such as welcomes and payment links. The ones that need me are at the top.</p>
        <div class="tools"><label class="fld"><span>Show</span><select class="in" data-change="emF"><option value="all">Every email</option><option value="bad" ${f === 'bad' ? CR.raw('selected') : ''}>Only the ones that need me</option>${kinds.map(function (k) { return html`<option value="${k}" ${f === k ? CR.raw('selected') : ''}>${k} emails</option>`; })}</select></label></div>
        <table class="tbl stack"><thead><tr><th>Email</th><th>To</th><th>Status</th><th>When</th><th></th></tr></thead><tbody>${shown.length ? shown.map(function (e) { return html`<tr><td><b>${e.title}</b>${e.error ? html`<br><span class="small bad">${e.error}</span>` : ''}</td><td data-l="To">${e.toJack ? 'Me' : html`<a href="mailto:${e.toEmail}">${e.toEmail}</a>`}</td><td data-l="Status"><span class="st ${ES[e.status][1]}">${ES[e.status][0]}</span>${e.tries > 1 ? html`<br><span class="small mute">Tried ${e.tries} times</span>` : ''}</td><td data-l="When">${CR.ago(e.date)}</td>
          <td class="acts">${e.status !== 'sent' ? html`<button type="button" class="btn sm" data-act="emAgain" data-id="${e.id}">Send again</button>` : ''}</td></tr>`; }) : html`<tr><td colspan="5" class="empty">No emails match.</td></tr>`}</tbody></table>`
        : html`<p class="lede">Notices I have sent to the bell in members' hubs. To send a new one, use the Airshow Hub.</p><p style="margin-bottom:14px"><button type="button" class="btn" data-act="emNew">Write a notice</button></p>
        <table class="tbl stack"><thead><tr><th>Notice</th><th>To</th><th>Read by</th><th>Sent</th></tr></thead><tbody>${CR.db.hub.notices.map(function (n) { return html`<tr><td><b>${n.heading}</b><br><span class="small">${n.body}</span></td><td data-l="To">${n.sent} ${CR.AUD[n.audience]}</td><td data-l="Read by" class="num">${n.read} of ${n.sent}</td><td data-l="Sent">${CR.ago(n.at)}${n.endsAt ? html`<br><span class="small mute">Comes off ${CR.day(n.endsAt)}</span>` : ''}</td></tr>`; })}</tbody></table>`;
      return html`${CR.tabs('emails', [['emails', 'Automatic emails', bad.length], ['notices', 'Notices sent']], tab)}${body}`;
    }
  });
  CR.acts.emF = function (d, el) { CR.ui.emails.f = el.value; CR.render(); };
  CR.acts.emAgain = function (d) { CR.run('resendEmail', { id: d.id }); };
  CR.acts.emNew = function () { CR.ui.hub.tab = 'notices'; CR.go('hub'); };
})();
