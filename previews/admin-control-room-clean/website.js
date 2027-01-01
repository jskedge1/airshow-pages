/* Website: page checks, the site banner, the big switches, the menu order, and publishing or taking the site offline. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$;
  var SW = [['signups', 'New sign ups', 'People can make an account. Off: the join page says sign ups are paused.'], ['forumPosting', 'Forum posting', 'Members can post, reply and add photos. Off: the forum can be read but not written in.'], ['volunteerSignup', 'Volunteer sign up', 'The volunteer form is open. Off: it says the team is full for now.'], ['traderPayments', 'Trader payments', 'Payment links go out. Off: they are held for me, and nobody is charged.'], ['chat', 'Chat', 'Members can message each other and me. Off: every chat shows as paused, and I cannot send either.']];
  function local(iso) { if (!iso) return ''; var d = new Date(iso), p = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function pages() {
    var u = CR.ui.website, f = u.pf || 'live', q = (u.q || '').toLowerCase(), all = CR.db.site.pages, l = all.filter(function (p) { return (f === 'all' || (f === 'todo' ? p.state === 'live' && [p.desktop, p.mobile, p.tablet].some(function (x) { return x !== 'Clear'; }) : p.state === f)) && (!q || p.name.toLowerCase().indexOf(q) > -1); });
    var cell = function (p, k, lab) { var v = p[k]; return html`<button type="button" class="chk3 ${v === 'Clear' ? 'ok' : v === 'Check' ? 'bad' : ''}" data-act="pgCheck" data-id="${p.id}" data-f="${k}" id="pc-${p.id}-${k}" aria-label="${lab} for ${p.name}: ${v === 'Clear' ? 'Looks good' : v === 'Check' ? 'Needs a look' : 'Not checked'}. Press to change">${v === 'Clear' ? 'Looks good' : v === 'Check' ? 'Needs a look' : 'Not checked'}</button>`; };
    var opt = function (v, t) { return html`<option value="${v}" ${f === v ? CR.raw('selected') : ''}>${t}</option>`; };
    return html`<p class="lede">Every page, and whether I have looked at it on a computer, a phone and a tablet. Press a button to move it on: not checked, looks good, needs a look.</p>
      <div class="tools"><label class="fld grow"><span>Search pages</span><input class="in" type="search" id="pgQ" data-search data-safe data-input="pgQ" value="${u.q || ''}"></label><label class="fld"><span>Show</span><select class="in" data-change="pgF">${opt('live', 'Live pages')}${opt('todo', 'Live pages that need a look')}${opt('preview', 'Built, not on the site yet')}${opt('none', 'Ideas, not built')}${opt('all', 'Everything')}</select></label></div>
      <table class="tbl stack"><thead><tr><th>Page</th><th>State</th><th>Computer</th><th>Phone</th><th>Tablet</th><th>Last checked</th></tr></thead><tbody>${l.length ? l.map(function (p) { return html`<tr><td>${p.state === 'live' && p.slug ? html`<a class="pg-a" href="${CR.SITE + p.slug}" target="_blank" rel="noopener"><b>${p.name}</b><span class="small">${'ukairshowguide.co.uk/' + p.slug}</span></a>` : html`<b>${p.name}</b>`}<span class="small mute" style="display:block">${p.kind}</span></td><td data-l="State"><span class="st ${p.state === 'live' ? 'ok' : ''}">${{ live: 'Live', preview: 'Preview only', none: 'Not built' }[p.state]}</span></td>
        ${p.state === 'live' ? html`<td class="ck" data-l="Computer">${cell(p, 'desktop', 'Computer')}</td><td class="ck" data-l="Phone">${cell(p, 'mobile', 'Phone')}</td><td class="ck" data-l="Tablet">${cell(p, 'tablet', 'Tablet')}</td>` : html`<td colspan="3" class="mute small">Checks start when the page is live</td>`}<td data-l="Last checked" class="small">${p.lastChecked ? CR.ago(p.lastChecked) : 'Never'}</td></tr>`; }) : html`<tr><td colspan="6" class="empty">No pages match.</td></tr>`}</tbody></table>`;
  }
  function banner() {
    var b = CR.db.site.banner, u = CR.ui.website, d = u.banner || (u.banner = JSON.parse(JSON.stringify(b)));
    return html`<div class="split"><form data-submit="bnSave" data-input="bnLive" data-change="bnLive" novalidate><p class="lede">One line across the top of every page. Good for a late change that everyone should see.</p>
      <label class="fld"><span>Banner text</span><input class="in" name="text" maxlength="120" value="${d.text}" data-input="bnLive" data-safe id="bn-text"></label>
      <div class="row-in"><label class="fld"><span>Link text</span><input class="in" name="linkText" maxlength="40" value="${d.linkText}" data-input="bnLive" data-safe id="bn-lt"></label><div class="fld"><span>Page it opens</span>${CR.pageField('link', d.link, 'bn-l')}</div></div>
      <div class="row-in" style="margin-top:12px"><label class="fld"><span>Colour</span><select class="in" name="tone" data-change="bnLive"><option value="navy" ${d.tone === 'navy' ? CR.raw('selected') : ''}>Navy</option><option value="teal" ${d.tone === 'teal' ? CR.raw('selected') : ''}>Teal</option><option value="red" ${d.tone === 'red' ? CR.raw('selected') : ''}>Red, for something urgent</option></select></label>
        <div class="fld"><span>Take it down by itself on, if wanted</span>${CR.whenField('endsAt', d.endsAt)}</div></div>
      <label class="chk" style="margin-top:10px"><input type="checkbox" name="on" ${d.on ? CR.raw('checked') : ''} data-change="bnLive"><span>Show the banner on every page</span></label><p class="err-msg" role="alert" hidden></p><button class="btn" type="submit" style="margin-top:8px">Save the banner</button></form>
      <div><p class="lbl">How visitors will see it</p><div class="site-mock"><div class="site-banner t-${d.tone}" id="bnPrev" ${d.on ? '' : CR.raw('hidden')}><span id="bnPrevT">${d.text}</span> <u id="bnPrevL">${d.linkText}</u></div><div class="site-head"><img src="img/logo.webp" alt="" height="26"><span>Find a show</span><span>Plan your day</span></div><div class="site-body"><i></i><i></i><i style="width:60%"></i></div></div>
        <p class="small mute" style="margin-top:8px" id="bnState">${b.on ? 'The banner is showing now' + (b.endsAt ? ' and comes down ' + CR.day(b.endsAt) + ' at ' + CR.clock(b.endsAt) + '.' : '.') : 'The banner is off right now.'}</p></div></div>`;
  }
  function switches() {
    var s = CR.db.site.switches;
    return html`<p class="lede">Each switch closes one part of the site without touching the rest. While any are off, Today shows a line to remind me.</p><div style="max-width:760px">${SW.map(function (x) { return html`<div class="sw"><div><b>${x[1]}</b><p>${x[2]}</p></div><button type="button" class="sw-b" role="switch" id="sw-${x[0]}" aria-checked="${s[x[0]] ? 'true' : 'false'}" aria-label="${x[1]}" data-act="swSet" data-k="${x[0]}" data-l="${x[1]}">${s[x[0]] ? 'On' : 'Off'}</button></div>`; })}</div>`;
  }
  function menu() {
    var doors = CR.db.site.doors;
    return html`<p class="lede">The five headings in the main menu, in order. Move one up or down, or change the pages under it.</p><ol class="order">${doors.map(function (d, i) { return html`<li><b class="num">${i + 1}</b><form data-submit="mnSave" data-id="${d.id}" class="row-in" style="flex:1"><label class="fld" style="flex:0 1 220px"><span>Heading</span><input class="in" name="name" value="${d.name}" maxlength="30" data-keep id="mn-${d.id}-n"></label><label class="fld"><span>Pages under it</span><input class="in" name="items" value="${d.items}" maxlength="200" data-keep id="mn-${d.id}-i"></label><button class="btn line sm" type="submit">Save</button></form>
      <span class="btns" style="flex-wrap:nowrap"><button type="button" class="ib" id="mn-${d.id}-u" data-act="mnMove" data-id="${d.id}" data-by="-1" aria-label="Move ${d.name} up" ${i ? '' : CR.raw('disabled')}>&uarr;</button><button type="button" class="ib" id="mn-${d.id}-d" data-act="mnMove" data-id="${d.id}" data-by="1" aria-label="Move ${d.name} down" ${i < doors.length - 1 ? '' : CR.raw('disabled')}>&darr;</button></span></li>`; })}</ol>`;
  }
  function publish() {
    var s = CR.db.site, todo = s.pages.filter(function (p) { return p.state === 'live' && [p.desktop, p.mobile, p.tablet].some(function (x) { return x === 'Check'; }); });
    return html`<div style="max-width:760px"><div class="sec"><div class="sec-h"><h2>${s.live ? 'The site is live' : 'The site is offline'}</h2><p>Last published ${CR.ago(s.lastPublished)}</p></div>
      ${s.live ? html`<p style="margin:12px 0">Publishing pushes every saved change to visitors.${todo.length ? ' ' + CR.plural(todo.length, 'live page needs', 'live pages need') + ' a look first: ' + todo.map(function (p) { return p.name; }).join(', ') + '.' : ' Every live page is clear.'}</p><button type="button" class="btn" data-act="sitePublish">Publish the site</button>`
      : html`<p style="margin:12px 0">Visitors see: <b>${s.offline ? s.offline.message : ''}</b>${s.offline && s.offline.backAt ? ' It is set to come back ' + CR.day(s.offline.backAt) + ' at ' + CR.clock(s.offline.backAt) + '.' : ' There is no return time set, so it stays off until I put it back.'}</p><button type="button" class="btn" data-act="sitePublish">Put the site back live</button>`}</div>
      ${s.live ? html`<div class="sec danger"><div class="sec-h"><h2>Take the whole site offline</h2></div><p style="margin:12px 0">Every page is replaced by one holding message. Members cannot sign in. Use a switch instead if only one part needs closing.</p><button type="button" class="btn" data-act="siteOff">Take the site offline</button></div>` : ''}</div>`;
  }
  CR.area('website', {
    title: 'Website',
    render: function () {
      var tab = CR.ui.website.tab || 'pages', s = CR.db.site;
      return html`${CR.tabs('website', [['pages', 'Pages'], ['banner', 'Banner'], ['switches', 'Switches', Object.keys(s.switches).filter(function (k) { return !s.switches[k]; }).length], ['menu', 'Menu'], ['publish', s.live ? 'Publish' : 'Offline']], tab)}${{ pages: pages, banner: banner, switches: switches, menu: menu, publish: publish }[tab]()}`;
    }
  });
  CR.acts.pgQ = function (d, el) { CR.ui.website.q = el.value; CR.render(); };
  CR.acts.pgF = function (d, el) { CR.ui.website.pf = el.value; CR.render(); };
  CR.acts.pgCheck = function (d) { var p = CR.db.site.pages.filter(function (x) { return x.id === d.id; })[0], nx = { 'Not checked': 'Clear', Clear: 'Check', Check: 'Not checked' }[p[d.f]]; CR.api('check', { id: d.id, field: d.f, value: nx }).then(function (r) { if (!r.ok) CR.toast(r.error, { bad: true }); CR.render(); }); };
  CR.acts.bnLive = function (d, el) { var f = CR.form(el.form || el), u = CR.ui.website; u.banner = { on: !!f.on, text: f.text, linkText: f.linkText, link: f.link, tone: f.tone, endsAt: f.endsAt ? new Date(f.endsAt).toISOString() : '' };
    var p = $('#bnPrev'); p.hidden = !f.on; p.className = 'site-banner t-' + f.tone; $('#bnPrevT').textContent = f.text; $('#bnPrevL').textContent = f.linkText; };
  CR.acts.bnSave = function (d, form) { var f = CR.form(form); if (f.endsAtBad || (f.endsAt && new Date(f.endsAt).getTime() < Date.now())) { var e = $('.err-msg', form); e.hidden = false; e.textContent = f.endsAtBad || 'That end time has already passed.'; return; }
    f.endsAt = f.endsAt ? new Date(f.endsAt).toISOString() : ''; CR.api('saveBanner', f).then(function (r) { if (!r.ok) { var e2 = $('.err-msg', form); e2.hidden = false; e2.textContent = r.error; return; } CR.ui.website.banner = null; CR.toast(r.data.msg, { undo: function () { CR.ui.website.banner = null; CR.undo(r.logId); } }); CR.render(); }); };
  CR.acts.swSet = function (d) { var on = !CR.db.site.switches[d.k], go = function () { CR.run('setSwitch', { key: d.k, on: on, label: d.l }); };
    if (on) { go(); return; }
    CR.ask({ title: 'Switch off ' + d.l.toLowerCase() + '?', text: SW.filter(function (x) { return x[0] === d.k; })[0][2].split('Off: ')[1].replace(/^./, function (c) { return 'Visitors will find that ' + c; }), label: 'Switch it off' }).then(function (ok) { if (ok) go(); }); };
  CR.acts.mnMove = function (d) { var doors = JSON.parse(JSON.stringify(CR.db.site.doors)), a = doors.map(function (x) { return x.id; }).indexOf(d.id), b = a + +d.by; if (b < 0 || b >= doors.length) return; var it = doors.splice(a, 1)[0]; doors.splice(b, 0, it);
    CR.run('saveMenu', { doors: doors }).then(function () { var btn = document.getElementById('mn-' + d.id + (d.by === '1' ? '-d' : '-u')); if (btn && !btn.disabled) btn.focus(); }); };
  CR.acts.mnSave = function (d, form) { var f = CR.form(form); if (!f.name.trim()) { CR.toast('A heading needs a name', { bad: true }); return; } var doors = JSON.parse(JSON.stringify(CR.db.site.doors)); doors.forEach(function (x) { if (x.id === d.id) { x.name = f.name.trim(); x.items = f.items.trim(); } }); CR.run('saveMenu', { doors: doors }, 'Menu saved'); };
  CR.acts.sitePublish = function () { CR.run('publish', {}); };
  /* going offline: shows what visitors will see, an optional return time, and a typed word */
  CR.acts.siteOff = function () {
    CR.acts.offGo = function (x, form) { var f = CR.form(form), e = $('.err-msg', form), bad = String(f.typed || '').trim().toLowerCase() !== 'offline' ? 'Type the word offline exactly, then try again.' : f.backAtBad ? f.backAtBad : f.backAt && new Date(f.backAt).getTime() < Date.now() ? 'That return time has already passed.' : '';
      if (bad) { e.hidden = false; e.textContent = bad; return; } CR.closeDialog(); CR.ui.website.tab = 'publish'; CR.run('unpublish', { message: f.message, backAt: f.backAt ? new Date(f.backAt).toISOString() : '' }, 'The site is offline. A red line stays at the top until it is back'); };
    CR.acts.offMsg = function (x, el) { $('#offPrev').textContent = el.value || 'We are making some changes. Please come back soon.'; };
    CR.dialog({ title: 'Take the whole site offline', body: html`<form data-submit="offGo" novalidate><label class="fld"><span>What visitors will read</span><input class="in" name="message" maxlength="200" value="We are making some changes. Please come back soon." data-input="offMsg"></label>
      <p class="lbl">What every page will show</p><div class="site-mock" style="margin-bottom:14px"><div class="site-head"><img src="img/logo.webp" alt="" height="26"></div><div class="site-body" style="text-align:center;padding:26px 14px"><b id="offPrev">We are making some changes. Please come back soon.</b></div></div>
      <div class="fld"><span>Bring it back by itself at, if wanted</span>${CR.whenField('backAt', '')}<small>Leave empty and it stays off until I put it back.</small></div>
      <label class="fld"><span>Type offline to go ahead</span><input class="in" name="typed" autocomplete="off" autocapitalize="off"></label><p class="err-msg" role="alert" hidden></p>
      <div class="btns" style="justify-content:flex-end"><button type="button" class="btn line" data-act="closeDialog">Cancel</button><button type="submit" class="btn red">Take it offline</button></div></form>` });
  };
  CR.jumps.push({ label: 'Edit the site banner', hint: 'Action', fn: function () { CR.ui.website.tab = 'banner'; CR.go('website'); } }, { label: 'Open the site switches', hint: 'Action', fn: function () { CR.ui.website.tab = 'switches'; CR.go('website'); } });
})();
