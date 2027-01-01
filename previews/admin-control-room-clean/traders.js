/* Traders and adverts: directory applications, advert bookings with their stage, and payments. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html;
  var TS = { pending: ['Application waiting', 'wait'], live: ['Live', 'ok'], paused: ['Paused', ''], sentBack: ['Sent back', ''] };
  var STAGE = { new: 'New request', accepted: 'Accepted, agreement sent', agreed: 'Agreed, waiting for payment', paid: 'Paid, waiting for artwork', artwork: 'Artwork to check', changes: 'Changes asked', approved: 'Live', declined: 'Declined', ended: 'Ended' };
  var ORDER = ['new', 'artwork', 'agreed', 'accepted', 'paid', 'changes', 'approved', 'declined', 'ended'];
  function daysLeft(a) { return a.endsOn ? Math.ceil((new Date(a.endsOn).getTime() - Date.now()) / 864e5) : null; }
  function traders() {
    var l = CR.db.traders.slice().sort(function (a, b) { var o = { pending: 0, live: 1, sentBack: 2, paused: 3 }; return (b.changes.length ? 1 : 0) - (a.changes.length ? 1 : 0) || o[a.status] - o[b.status]; });
    return html`<p class="lede">Stalls and small businesses in the trader directory. A new one shows only after I approve it, and so do changes to a live one.</p><ul class="rows">${l.map(function (t) { var st = TS[t.status];
      return html`<li class="rowx"><div><h3>${t.name}</h3><p>${t.cat}, ${t.town}. At ${t.shows.map(function (k) { return CR.show(k).short; }).join(', ')}. ${t.memberId ? html`Run by <button type="button" class="link" data-act="openPerson" data-id="${t.memberId}">${CR.pname(t.memberId)}</button>.` : 'No member account.'}</p><p class="say">${t.about}</p>
        ${t.changes.length ? t.changes.map(function (c) { return html`<p class="small"><b>Wants to change ${c.field}:</b> <s class="mute">${c.was}</s><br>${c.now}</p>`; }) : ''}${t.adminNote ? html`<p class="small mute">My note: ${t.adminNote}</p>` : ''}
        <p style="margin-top:4px"><span class="st ${st[1]}">${st[0]}</span>${t.changes.length ? html` <span class="st wait">Changes waiting</span>` : ''}${t.requestedPlan ? html` <span class="small mute">Asked for the ${t.requestedPlan} plan</span>` : ''} <span class="small mute">${t.lastChecked ? 'Checked ' + CR.ago(t.lastChecked) : 'Never checked'}</span></p></div>
        <div class="btns">${t.status === 'pending' || t.changes.length ? html`<button type="button" class="btn" data-act="trDo" data-a="approveTrader" data-id="${t.id}">${t.status === 'pending' ? 'Approve' : 'Approve changes'}</button><button type="button" class="btn" data-act="trBack" data-id="${t.id}">Send back</button>` : ''}
          ${t.status === 'live' ? html`<button type="button" class="btn line sm" data-act="trDo" data-a="traderChecked" data-id="${t.id}">Checked today</button><button type="button" class="btn line sm" data-act="trSt" data-id="${t.id}" data-to="paused">Pause</button>` : ''}${t.status === 'paused' ? html`<button type="button" class="btn sm" data-act="trSt" data-id="${t.id}" data-to="live">Set live</button>` : ''}
          ${t.memberId ? html`<button type="button" class="btn line sm" data-act="chatWith" data-id="${t.memberId}">Message</button>` : ''}</div></li>`; })}</ul>`;
  }
  function adverts() {
    var l = CR.db.adverts.slice().sort(function (a, b) { return ORDER.indexOf(a.stage) - ORDER.indexOf(b.stage); });
    return html`<p class="lede">Businesses that asked to advertise on a guide. Each one moves through the same steps: request, agreement, payment, artwork, live.</p><ul class="rows">${l.map(function (a) { var left = daysLeft(a);
      return html`<li class="rowx"><div style="display:flex;gap:14px">${a.artwork ? html`<img class="thumb" src="${a.artwork}" alt="Artwork sent by ${a.business}">` : ''}<div><h3>${a.business}</h3><p>${a.package} on ${a.guides.map(CR.sname).join(', ')}${a.amount ? ', £' + a.amount : ''}. ${a.contact}, <a href="mailto:${a.email}">${a.email}</a></p>${a.note ? html`<p class="say">${a.note}</p>` : ''}
        <p style="margin-top:4px"><span class="st ${a.stage === 'approved' ? 'ok' : a.stage === 'new' || a.stage === 'artwork' ? 'wait' : ''}">${STAGE[a.stage]}</span>${left != null && a.stage === 'approved' ? html` <b class="${left <= 14 ? 'bad' : ''}">${left > 0 ? CR.plural(left, 'day') + ' left' : 'Ends today'}</b> <span class="small mute">ends ${CR.date(a.endsOn)}${a.renewAsked ? ', renewal asked ' + CR.ago(a.renewAsked) : ''}</span>` : ''}</p></div></div>
        <div class="btns">${a.stage === 'new' ? html`<button type="button" class="btn" data-act="adAccept" data-id="${a.id}">Accept and set the price</button><button type="button" class="btn line" data-act="adDecline" data-id="${a.id}">Decline</button>` : ''}
          ${a.stage === 'agreed' ? html`<button type="button" class="btn" data-act="adPay" data-id="${a.id}">Send payment link</button><button type="button" class="btn line" data-act="adPaid" data-id="${a.id}">Mark as paid by hand</button>` : ''}
          ${a.stage === 'artwork' ? html`<button type="button" class="btn" data-act="trDo" data-a="approveArtwork" data-id="${a.id}">Approve artwork</button><button type="button" class="btn" data-act="adChanges" data-id="${a.id}">Ask for changes</button>` : ''}
          ${a.stage === 'approved' && left != null && left <= 14 && !a.renewAsked ? html`<button type="button" class="btn" data-act="trDo" data-a="renewAdvert" data-id="${a.id}">Ask about renewing</button>` : ''}</div></li>`; })}</ul>`;
  }
  function payments() {
    var l = CR.db.payments, sum = function (s) { return l.filter(function (p) { return p.status === s; }).reduce(function (n, p) { return n + p.amount; }, 0); };
    return html`<div class="facts"><div><b class="num">£${sum('paid')}</b><span>paid</span></div><div><b class="num">£${sum('open')}</b><span>waiting</span></div><div><b class="num">${l.filter(function (p) { return p.status === 'expired'; }).length}</b><span>link expired</span></div></div>
      ${CR.db.site.switches.traderPayments ? '' : html`<p class="note-box warn" style="margin-bottom:14px">Trader payments are switched off, so payment links are held and not sent. <button type="button" class="link" data-act="goWebsite">Open the switches</button></p>`}
      <table class="tbl stack"><thead><tr><th>Payment</th><th>Amount</th><th>Status</th><th>Raised</th><th></th></tr></thead><tbody>${l.map(function (p) { return html`<tr><td><b>${p.title}</b></td><td data-l="Amount" class="num">£${p.amount}</td><td data-l="Status"><span class="st ${p.status === 'paid' ? 'ok' : p.status === 'open' ? 'wait' : 'bad'}">${{ paid: 'Paid', open: 'Waiting', expired: 'Link expired' }[p.status]}</span></td><td data-l="Raised">${CR.date(p.at)}</td><td class="acts">${p.status === 'expired' ? html`<button type="button" class="btn sm" data-act="payAgain" data-id="${p.id}" aria-label="Send a new link for ${p.title}">Send new link</button>` : ''}</td></tr>`; })}</tbody></table>`;
  }
  CR.acts.payAgain = function (d) { CR.run('newPaymentLink', { id: d.id }); };
  CR.area('traders', {
    title: 'Traders and adverts',
    render: function () {
      var tab = CR.ui.traders.tab || 'traders', t = CR.db.traders, a = CR.db.adverts;
      return html`${CR.tabs('traders', [['traders', 'Traders', t.filter(function (x) { return x.status === 'pending' || x.changes.length; }).length], ['adverts', 'Adverts', a.filter(function (x) { return x.stage === 'new' || x.stage === 'artwork'; }).length], ['payments', 'Payments']], tab)}${{ traders: traders, adverts: adverts, payments: payments }[tab]()}`;
    }
  });
  CR.acts.trDo = function (d) { CR.run(d.a, { id: d.id }); };
  CR.acts.trSt = function (d) { CR.run('traderStatus', { id: d.id, status: d.to }); };
  CR.acts.trBack = function (d) { CR.ask({ title: 'Send it back', field: 'What should they change? They see this note.', label: 'Send back' }).then(function (n) { if (n) CR.run('sendBackTrader', { id: d.id, note: n }); }); };
  CR.acts.adAccept = function (d) { CR.ask({ title: 'Accept this advert', text: 'Accepting emails the agreement to the business. Nothing is charged yet.', field: 'Price for the year, in pounds', multiline: false, value: '120', label: 'Accept and send the agreement', required: false }).then(function (v) { if (v !== null) CR.run('acceptAdvert', { id: d.id, amount: String(v).replace(/[^\d.]/g, '') }); }); };
  CR.acts.adDecline = function (d) { CR.ask({ title: 'Decline this advert', field: 'A short note to say why. They see this.', label: 'Decline' }).then(function (n) { if (n) CR.run('declineAdvert', { id: d.id, note: n }); }); };
  CR.acts.adChanges = function (d) { CR.ask({ title: 'Ask for new artwork', field: 'What should change? They see this note.', label: 'Send the note' }).then(function (n) { if (n) CR.run('askForChanges', { id: d.id, note: n }); }); };
  CR.acts.adPay = function (d) { CR.run('sendPaymentLink', { recordId: d.id, recordType: 'advert' }); };
  CR.acts.adPaid = function (d) { CR.ask({ title: 'Mark as paid by hand?', text: 'Only do this when the money has really arrived, for example by bank transfer.', label: 'Yes, it is paid' }).then(function (ok) { if (ok) CR.run('markPaidByHand', { id: d.id }); }); };
})();
