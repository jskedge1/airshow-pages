/* Site control room: the shell. Routing, drawing, dialogs, menus, toasts, the command palette and keyboard shortcuts.
   Each area lives in its own file and registers itself with CR.area(). All data goes through CR.api() (api.js). */
(function () {
  'use strict';
  var CR = window.CR = { areas: {}, acts: {}, ui: {}, order: [], route: 'today', db: null };
  var KEY = 'ukagControlRoomProgramme2';

  /* ---------- safe markup: everything put into html`` is escaped unless it is already html`` or raw() ---------- */
  function Raw(s) { this.s = s; }
  Raw.prototype.toString = function () { return this.s; };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function val(v) { if (v == null || v === false) return ''; if (v === true) return 'true'; if (v instanceof Raw) return v.s; if (Array.isArray(v)) return v.map(val).join(''); return esc(v); }
  function html(strings) { var out = ''; for (var i = 0; i < strings.length; i++) { out += strings[i]; if (i + 1 < arguments.length) out += val(arguments[i + 1]); } return new Raw(out); }
  CR.html = html; CR.raw = function (s) { return new Raw(s); }; CR.esc = esc;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  CR.$ = $; CR.$$ = $$;

  /* ---------- dates, in plain words ---------- */
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function two(n) { return (n < 10 ? '0' : '') + n; }
  CR.clock = function (iso) { var d = new Date(iso); return two(d.getHours()) + ':' + two(d.getMinutes()); };
  CR.sameDay = function (a, b) { return new Date(a).toDateString() === new Date(b).toDateString(); };
  CR.day = function (iso) {
    var d = new Date(iso), now = new Date();
    if (CR.sameDay(d, now)) return 'Today';
    if (CR.sameDay(d, new Date(now.getTime() - 864e5))) return 'Yesterday';
    return DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== now.getFullYear() ? ' ' + d.getFullYear() : '');
  };
  CR.date = function (iso) { if (!iso) return ''; var d = new Date(iso); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); };
  CR.when = function (iso) { return CR.sameDay(iso, new Date()) ? CR.clock(iso) : CR.day(iso); };
  CR.ago = function (iso) {
    var m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 6e4));
    if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; if (m < 1440) { var h = Math.round(m / 60); return h + (h === 1 ? ' hour ago' : ' hours ago'); }
    var d = Math.round(m / 1440); return d === 1 ? 'yesterday' : d < 60 ? d + ' days ago' : CR.date(iso);
  };
  CR.wait = function (iso) { /* short form for the strips: [number, unit] */
    var m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 6e4));
    if (m < 60) return [m, 'min']; if (m < 1440) return [Math.round(m / 60), Math.round(m / 60) === 1 ? 'hour' : 'hours']; return [Math.round(m / 1440), Math.round(m / 1440) === 1 ? 'day' : 'days'];
  };
  CR.initials = function (name) { return String(name || '?').split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join(''); };
  CR.plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); };

  /* ---------- the store ---------- */
  CR.load = function () {
    var db = null;
    try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { db = null; }
    if (!db || db.v !== 5) db = window.CR_SEED();
    CR.db = window.YG.fill(db);
  };
  CR.save = function () { try { localStorage.setItem(KEY, JSON.stringify(CR.db)); } catch (e) { /* storage full or blocked: the page still works for this visit */ } };
  CR.person = function (id) { var l = CR.db.people; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };
  CR.pname = function (id) { if (id === 'me') return 'Me'; var p = CR.person(id); return p ? p.name : 'A member'; };
  CR.show = function (key) { var l = CR.db.shows; for (var i = 0; i < l.length; i++) if (l[i].key === key) return l[i]; return null; };
  CR.sname = function (key) { var s = CR.show(key); return s ? s.name : key; };
  var USES = { volunteer: 'Volunteer', forum: 'Forum', hub: 'Airshow Hub', trader: 'Trader', advert: 'Advertiser' };
  CR.USES = USES;
  CR.usesText = function (p) { return p.uses.length ? p.uses.map(function (u) { return USES[u]; }).join(', ') : 'Account only'; };
  CR.avatar = function () { return ''; }; /* names are set in type, no initials in boxes */

  /* ---------- counts, worked out from the data every time so they cannot drift ---------- */
  CR.counts = function () {
    var db = CR.db, now = Date.now(), c = {};
    c.chat = db.threads.reduce(function (n, t) { return n + (!t.closed && !(t.snoozedUntil && new Date(t.snoozedUntil).getTime() > now) && t.unread > 0 ? 1 : 0); }, 0) + db.chatReports.length;
    c.volunteers = db.people.filter(function (p) { return p.vol && p.vol.status === 'waiting'; }).length + db.team.work.filter(function (w) { return w.status === 'sent' || w.status === 'removal'; }).length;
    var f = db.forum;
    c.forum = f.threads.concat(f.photos, f.comments).filter(function (x) { return x.reports > 0 && !x.hidden; }).length + f.pendingPosts.length + f.pendingGroups.length;
    c.hub = db.hub.uploads.length;
    c.traders = db.traders.filter(function (t) { return t.status === 'pending' || t.changes.length; }).length + db.adverts.filter(function (a) { return a.stage === 'new' || a.stage === 'artwork'; }).length;
    c.emails = db.emails.filter(function (e) { return e.status !== 'sent'; }).length;
    c.today = CR.queue ? CR.queue().length : 0;
    return c;
  };

  /* ---------- areas and navigation ---------- */
  CR.area = function (key, def) { def.key = key; CR.areas[key] = def; CR.order.push(key); CR.ui[key] = CR.ui[key] || {}; };
  var GROUPS = [['today', 'chat', 'people', 'matching', 'jobs', 'calendar'], ['volunteers', 'forum', 'hub', 'show-day', 'shows', 'traders'], ['reports', 'money', 'health', 'automations'], ['website', 'emails', 'plans', 'log', 'access', 'site-settings']];
  var GNAME = ['Every day', 'The guide', 'How it is doing', 'Running the site'];
  /* what the person looking may open. Everything for me, less when I look through a helper's eyes. */
  CR.can = function (key) { if (!CR.viewRole) return 2; var p = CR.db.x.perms[CR.viewRole]; return p && p[key] != null ? p[key] : 0; };
  function groups() { return GROUPS.map(function (g) { return g.filter(function (k) { return CR.areas[k] && CR.can(k) > 0; }); }); }
  var BAR = ['today', 'chat', 'people', 'volunteers'];
  CR.showLive = function () { var o = CR.db.showday.orders; return Object.keys(o).filter(function (k) { return o[k].live && o[k].live.items.some(function (i) { return i.status === 'flying'; }); })[0] || ''; };
  /* the phone bar: Show Day takes the fourth slot while a running order is live */
  CR.barKeys = function () { return CR.showLive() ? ['today', 'chat', 'people', 'show-day'] : BAR; };
  CR.nav = function () {
    var c = CR.counts();
    $('#nav').innerHTML = groups().map(function (g, gi) {
      return !g.length ? '' : html`<p class="nav-h" id="nav-h${gi}">${GNAME[gi]}</p><ul aria-labelledby="nav-h${gi}">${g.map(function (k) { var a = CR.areas[k]; return html`<li><a href="#${k}" ${k === CR.route ? CR.raw('aria-current="page"') : ''}><span>${a.title}</span>${c[k] ? html`<span class="n" aria-label="${c[k]} waiting">${c[k]}</span>` : ''}</a></li>`; })}</ul>`;
    }).join('');
    var bar = CR.barKeys().filter(CR.can), more = [].concat.apply([], groups()).filter(function (k) { return bar.indexOf(k) < 0; }), moreN = more.reduce(function (n, k) { return n + (c[k] || 0); }, 0);
    document.body.setAttribute('data-route', CR.route);
    $('#bar').innerHTML = bar.map(function (k) {
      return html`<a href="#${k}" ${k === CR.route ? CR.raw('aria-current="page"') : ''}>${CR.areas[k].title}${c[k] ? html`<span class="n" aria-label="${c[k]} waiting">${c[k]}</span>` : ''}</a>`;
    }).join('') + html`<button type="button" data-act="more" ${bar.indexOf(CR.route) < 0 ? CR.raw('aria-current="page"') : ''}>More${moreN ? html`<span class="n" aria-label="${moreN} waiting">${moreN}</span>` : ''}</button>`;
    var st = CR.db.site;
    var seen = CR.viewRole ? val(html`<div class="alert-line view-line" role="status"><span>I am seeing the control room as ${/^[AEIOU]/.test(CR.viewRole) ? 'an' : 'a'} ${CR.viewRole.toLowerCase()} would</span><button type="button" class="link" data-act="viewBack">Back to my own view</button></div>`) : '';
    if (CR.alertCount) { var an = CR.alertCount(), ab = $('#alertBtn'); ab.innerHTML = val(html`Alerts${an ? html` <span class="n">${an}</span>` : ''}`); ab.setAttribute('aria-label', an ? 'Alerts, ' + an + ' new' : 'Alerts, nothing new'); }
    $('#alert').innerHTML = seen + (st.live ? '' : val(html`<div class="alert-line" role="status"><span>The whole site is offline${st.offline && st.offline.backAt ? ', due back ' + CR.day(st.offline.backAt) + ' at ' + CR.clock(st.offline.backAt) : ''}. Visitors see: ${st.offline ? st.offline.message : ''}</span><button type="button" class="link" data-act="stateGo" data-to="publish">Put it back live</button></div>`));
    document.body.classList.toggle('filling', !!CR.areas[CR.route].fill);
    document.title = (c.today ? '(' + c.today + ') ' : '') + 'Site control room';
  };
  CR.acts.more = function () {
    var c = CR.counts();
    var bar = CR.barKeys();
    CR.dialog({ title: 'More areas', body: html`${groups().map(function (g, gi) { g = g.filter(function (k) { return bar.indexOf(k) < 0; }); return g.length ? html`<section class="more-g"><h3>${GNAME[gi]}</h3><ul>${g.map(function (k) {
      return html`<li><a href="#${k}" data-act="closeDialog">${CR.areas[k].title}${c[k] ? html` <span class="n">${c[k]}</span>` : ''}</a></li>`; })}</ul></section>` : ''; })}
      <p class="small mute" style="margin-top:16px">This is a preview with example data. Every person and message here is made up.</p>
      <p style="margin-top:8px"><button type="button" class="link" data-act="theme">Switch between light and dark</button></p><p style="margin-top:8px"><button type="button" class="link" data-act="help">Keyboard shortcuts</button></p>
      <p style="margin-top:8px"><button type="button" class="link" data-act="restart">Start the example again</button></p>` });
  };
  CR.go = function (key) { if (location.hash !== '#' + key) location.hash = key; else onRoute(); };
  function onRoute() {
    var key = (location.hash || '#today').slice(1);
    if (!CR.areas[key] || !CR.can(key)) key = CR.can('today') ? 'today' : 'reports';
    var changed = key !== CR.route; CR.route = key;
    closeMenu(); if (changed) while (stack.length) CR.closeDialog();
    CR.render();
    if (changed) { window.scrollTo(0, 0); }
  }
  CR.render = function () {
    var a = CR.areas[CR.route], main = $('#main');
    var act = document.activeElement, inMain = act && main.contains(act), keepId = inMain && act.id ? act.id : '', s0 = null, s1 = null;
    var sig = function (el) { var d = el.dataset; return [el.tagName, d.act, d.change, d.id, d.tab, d.k, d.kind, d.a, d.f, d.to, d.v, el.name, el.type === 'checkbox' || el.type === 'radio' ? el.value : ''].join('|'); };
    var keepSig = inMain && !keepId ? sig(act) : '', keepAct = keepSig ? act.dataset.act || act.dataset.change || '' : '';
    if (keepId) { try { s0 = act.selectionStart; s1 = act.selectionEnd; } catch (e) { s0 = null; } }
    var kept = {}; $$('[data-keep][id]', main).forEach(function (el) { kept[el.id] = el.value; });
    var scrolls = {}; $$('[data-scroll][id]', main).forEach(function (el) { scrolls[el.id] = el.scrollTop; });
    main.className = a.fill ? 'fill' : '';
    $('#pageTitle').textContent = a.title;
    main.innerHTML = val(a.render());
    Object.keys(kept).forEach(function (id) { var el = document.getElementById(id); if (el && el.hasAttribute('data-keep')) el.value = kept[id]; });
    Object.keys(scrolls).forEach(function (id) { var el = document.getElementById(id); if (el) el.scrollTop = scrolls[id]; });
    if (a.after) a.after(main); if (CR.drawCharts) CR.drawCharts();
    var moved = main.contains(document.activeElement) && document.activeElement !== main; /* the area put focus somewhere itself */
    if (keepSig && !moved) { var cands = $$('button,a[href],input,select,textarea', main), hit = cands.filter(function (x) { return sig(x) === keepSig; })[0] || (keepAct ? cands.filter(function (x) { return (x.dataset.act || x.dataset.change) === keepAct; })[0] : null);
      if (hit) hit.focus({ preventScroll: true }); else main.focus({ preventScroll: true }); }
    if (keepId && !moved) { var el = document.getElementById(keepId); if (el && el !== document.activeElement) { el.focus({ preventScroll: true }); if (s0 != null) { try { el.setSelectionRange(s0, s1); } catch (e) { /* not a text field */ } } } }
    CR.nav();
  };
  /* something changed in the background (a reply arrived): redraw unless that would wipe what is being typed */
  CR.soft = function () {
    var a = document.activeElement, typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && $('#main').contains(a) && !a.hasAttribute('data-safe');
    var quiet = CR.route === 'chat' || (CR.route === 'today' && !CR.ui.today.open);
    if (stack.length || typing || !quiet) CR.nav(); else CR.render();
  };
  CR.refresh = CR.render;
  CR.say = function (text) { var l = $('#live'); l.textContent = ''; setTimeout(function () { l.textContent = text; }, 30); };
  CR.tabs = function (area, tabs, cur) {
    return html`<div class="tabs" role="tablist">${tabs.map(function (t) {
      return html`<button type="button" role="tab" aria-selected="${t[0] === cur ? 'true' : 'false'}" data-act="tab" data-area="${area}" data-tab="${t[0]}">${t[1]}${t[2] ? html`<span class="n">${t[2]}</span>` : ''}</button>`; })}</div>`;
  };
  CR.acts.tab = function (d) { CR.ui[d.area].tab = d.tab; CR.render(); };

  /* ---------- run an action: call the data layer, show the result, offer Undo ---------- */
  CR.run = function (action, payload, msg) {
    return CR.api(action, payload).then(function (r) {
      if (!r.ok) { CR.toast(r.error, { bad: true }); return r; }
      if (msg !== false) CR.toast(msg || r.data.msg || 'Done', r.undo ? { undo: function () { CR.undo(r.logId); } } : null);
      CR.render();
      return r;
    });
  };
  CR.undo = function (logId) {
    return CR.api('undo', { id: logId }).then(function (r) { CR.toast(r.ok ? 'Undone' : r.error, r.ok ? null : { bad: true }); CR.render(); return r; });
  };

  /* ---------- sends that are counting down: their own bar, never pushed out by toasts, always with Cancel ---------- */
  var pending = [];
  CR.countdown = function (label, secs, fn) {
    var box = $('#pending'), row = document.createElement('div'), left = secs, job = { off: false };
    row.className = 'pend'; row.innerHTML = val(html`<span>${label} in <b class="num">${left}</b> seconds</span><button type="button" class="btn sm">Cancel</button>`); box.appendChild(row);
    job.stop = function (quiet) { if (job.off) return; job.off = true; clearInterval(job.iv); box.removeChild(row); pending.splice(pending.indexOf(job), 1); if (!quiet) CR.toast('Cancelled. Nothing was sent'); };
    job.iv = setInterval(function () { left--; if (left <= 0) { job.stop(true); fn(); } else $('b', row).textContent = left; }, 1000);
    $('button', row).addEventListener('click', function () { job.stop(); });
    pending.push(job); CR.say(label + ' in ' + secs + ' seconds. Cancel is available.');
  };
  CR.cancelPending = function () { pending.slice().forEach(function (j) { j.stop(true); }); };
  /* hh:mm in 24 hour, the same in every browser */
  CR.time = function (v) { var m = /^\s*(\d{1,2})[:. ]?(\d\d)\s*$/.exec(String(v || '')); if (!m || +m[1] > 23 || +m[2] > 59) return ''; return ('0' + m[1]).slice(-2) + ':' + m[2]; };

  /* ---------- toasts ---------- */
  CR.toast = function (text, o) {
    o = o || {};
    var box = $('#toasts'), t = document.createElement('div');
    t.className = 'toast' + (o.bad ? ' bad' : '');
    t.innerHTML = val(html`<span>${text}</span>${o.undo ? html`<button type="button">Undo</button>` : ''}`);
    while (box.children.length > 2) box.removeChild(box.firstChild);
    box.appendChild(t);
    var gone = false, kill = function () { if (!gone) { gone = true; if (t.parentNode) t.parentNode.removeChild(t); } };
    if (o.undo) $('button', t).addEventListener('click', function () { kill(); o.undo(); });
    setTimeout(kill, o.undo ? 9000 : 4500);
  };

  /* ---------- dialogs: focus is trapped inside and handed back on close ---------- */
  var stack = [];
  var FOCUS = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  CR.dialog = function (o) {
    closeMenu();
    var scrim = document.createElement('div'), id = 'dlg' + Date.now();
    scrim.className = 'scrim' + (o.scrim ? ' ' + o.scrim : '');
    scrim.innerHTML = val(html`<div class="dlg ${o.cls || ''}" role="dialog" aria-modal="true" aria-labelledby="${id}">
      ${o.bare ? html`<h2 id="${id}" class="sr">${o.title}</h2>` : html`<div class="dlg-h"><h2 id="${id}">${o.title}</h2><button type="button" class="x" data-act="closeDialog" aria-label="Close">Close</button></div>`}
      <div class="dlg-body">${o.bare ? o.body : html`<div class="dlg-b">${o.body}</div>`}</div></div>`);
    var entry = { el: scrim, opener: document.activeElement, onClose: o.onClose };
    scrim.addEventListener('mousedown', function (e) { if (e.target === scrim) CR.closeDialog(); });
    $('#layer').appendChild(scrim); stack.push(entry);
    document.body.style.overflow = 'hidden';
    var first = $('[autofocus]', scrim) || $$(FOCUS, $('.dlg-body', scrim))[0] || $('.x', scrim);
    if (first) first.focus();
    return scrim;
  };
  CR.dialogBody = function (body) { var top = stack[stack.length - 1]; if (!top) return; var b = $('.dlg-b', top.el) || $('.dlg-body', top.el); b.innerHTML = val(body); var f = $('[autofocus]', b); if (f) f.focus(); };
  CR.closeDialog = function (result) {
    var top = stack.pop(); if (!top) return;
    top.el.parentNode.removeChild(top.el);
    if (!stack.length) document.body.style.overflow = '';
    if (top.onClose) top.onClose(result);
    if (top.opener && document.contains(top.opener)) top.opener.focus(); else $('#pageTitle').focus();
  };
  CR.acts.closeDialog = function () { CR.closeDialog(); };
  CR.dialogOpen = function () { return stack.length > 0; };

  /* a small question: optional text field, optional word to type. Resolves with the text (or true), or null if closed. */
  CR.ask = function (o) {
    return new Promise(function (resolve) {
      var done = false;
      var body = html`<form data-submit="askOk" novalidate>
        ${o.text ? html`<p style="margin-bottom:14px">${o.text}</p>` : ''}
        ${o.field ? html`<label class="fld"><span>${o.field}</span>${o.multiline === false ? html`<input class="in" name="v" value="${o.value || ''}" autofocus autocomplete="off">` : html`<textarea class="in" name="v" rows="3" autofocus>${o.value || ''}</textarea>`}${o.hint ? html`<small>${o.hint}</small>` : ''}</label>` : ''}
        ${o.typed ? html`<label class="fld"><span>Type ${o.typed} to go ahead</span><input class="in" name="t" autocomplete="off" autocapitalize="off" autofocus></label>` : ''}
        <p class="err-msg" id="askErr" role="alert" hidden></p>
        <div class="btns" style="justify-content:flex-end;margin-top:6px"><button type="button" class="btn line" data-act="closeDialog">Cancel</button><button type="submit" class="btn ${o.danger === false ? '' : 'red'}" ${o.field || o.typed ? '' : CR.raw('autofocus')}>${o.label || 'OK'}</button></div></form>`;
      CR.acts.askOk = function (d, form) {
        var f = CR.form(form), err = $('#askErr', form);
        if (o.typed && String(f.t || '').trim().toLowerCase() !== o.typed) { err.hidden = false; err.textContent = 'Type the word ' + o.typed + ' exactly, then try again.'; return; }
        if (o.field && o.required !== false && String(f.v || '').trim().length < 3) { err.hidden = false; err.textContent = o.need || 'Please write a few words first.'; return; }
        done = true; CR.closeDialog(); resolve(o.field ? String(f.v || '').trim() : true);
      };
      CR.dialog({ title: o.title, body: body, onClose: function () { if (!done) resolve(null); } });
    });
  };
  CR.form = function (form) { var o = {}; $$('[name]', form).forEach(function (el) { if (el.type === 'checkbox') { if (el.value && el.value !== 'on') { o[el.name] = o[el.name] || []; if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.checked; } else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; } else o[el.name] = el.value; });
    /* a date box and a 24 hour time box named x__d and x__t come back as one value, x */
    Object.keys(o).forEach(function (k) { if (!/__d$/.test(k)) return; var n = k.slice(0, -3), t = String(o[n + '__t'] || '').trim(), tt = CR.time(t || '09:00'); o[n] = o[k] && tt ? o[k] + 'T' + tt : ''; if ((o[k] && !tt) || (!o[k] && t)) o[n + 'Bad'] = o[k] ? 'Write the time on the 24 hour clock, like 14:05.' : 'Pick the date as well as the time.'; });
    return o; };
  CR.whenField = function (name, iso, attrs) { var d = iso ? new Date(iso) : null, p = function (n) { return ('0' + n).slice(-2); };
    return html`<span class="when"><input class="in" type="date" name="${name}__d" aria-label="Date" value="${d ? d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) : ''}" ${CR.raw(attrs || '')}><input class="in t24" type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="14:05" name="${name}__t" aria-label="Time, 24 hour clock" value="${d ? p(d.getHours()) + ':' + p(d.getMinutes()) : ''}" ${CR.raw(attrs || '')}></span>`; };
  /* choose one of my live pages for a link, or type another address */
  CR.SITE = 'https://www.ukairshowguide.co.uk/';
  CR.pageField = function (name, value, id) {
    var pages = CR.db.site.pages.filter(function (p) { return p.state === 'live' && p.slug; }), known = pages.some(function (p) { return p.slug === value; }), custom = !!value && !known;
    return html`<select class="in" id="${id}-pick" aria-label="Page" data-change="pagePick" data-into="${id}"><option value="">No link</option>${pages.map(function (p) { return html`<option value="${p.slug}" ${p.slug === value ? CR.raw('selected') : ''}>${p.name}</option>`; })}<option value="__other" ${custom ? CR.raw('selected') : ''}>Another address</option></select>
      <input class="in" style="margin-top:6px" name="${name}" id="${id}" value="${value || ''}" aria-label="The address" placeholder="Page address" data-keep data-safe ${custom ? '' : CR.raw('hidden')}>`; };
  CR.acts.pagePick = function (d, el) { var box = document.getElementById(d.into); box.hidden = el.value !== '__other'; box.value = el.value === '__other' ? '' : el.value; if (!box.hidden) box.focus(); box.dispatchEvent(new Event('input', { bubbles: true })); };

  /* ---------- menus ---------- */
  var menuEl = null, menuOpener = null;
  function closeMenu(refocus) { if (menuEl) { menuEl.parentNode.removeChild(menuEl); menuEl = null; if (refocus && menuOpener && document.contains(menuOpener)) menuOpener.focus(); } }
  CR.menu = function (anchor, items) {
    if (menuEl && menuOpener === anchor) { closeMenu(true); return; }
    closeMenu(); menuOpener = anchor;
    var m = menuEl = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu');
    items.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem');
      b.innerHTML = val(html`${it.label}${it.sub ? html`<small>${it.sub}</small>` : ''}`);
      b.addEventListener('click', function () { closeMenu(true); it.fn(); });
      m.appendChild(b);
    });
    $('#layer').appendChild(m);
    var r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
    var left = Math.min(Math.max(8, r.left), window.innerWidth - mw - 8), top = r.bottom + 4;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 4);
    m.style.left = left + 'px'; m.style.top = top + 'px';
    m.firstChild.focus();
    m.addEventListener('keydown', function (e) {
      var bs = $$('button', m), i = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
      else if (e.key === 'Escape') { e.stopPropagation(); closeMenu(true); }
      else if (e.key === 'Tab') { closeMenu(true); }
    });
  };

  /* ---------- theme ---------- */
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  CR.theme = function () {
    var t = CR.db.settings.theme, dark = t === 'dark';
    document.documentElement.setAttribute('data-look', dark ? 'dark' : 'light');
  };
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (CR.db) CR.theme(); });
  CR.acts.theme = function () {
    var dark = document.documentElement.getAttribute('data-look') === 'dark';
    CR.db.settings.theme = dark ? 'light' : 'dark'; CR.save(); CR.theme();
    CR.say(dark ? 'Light look on' : 'Dark look on');
    if (CR.route === 'site-settings') CR.render();
  };
  CR.setTheme = function (v) { CR.db.settings.theme = v; CR.save(); CR.theme(); CR.render(); };
  CR.acts.restart = function () {
    CR.ask({ title: 'Start the example again?', text: 'This puts every example person, message and setting back to how it was when the page first opened. Anything I changed in this preview is forgotten.', label: 'Start again' }).then(function (ok) {
      if (!ok) return;
      try { localStorage.removeItem(KEY); } catch (e) { /* nothing stored */ }
      while (stack.length) CR.closeDialog();
      CR.viewRole = ''; CR.ui = {}; CR.order.forEach(function (k) { CR.ui[k] = {}; });
      if (CR.resetTimers) CR.resetTimers(); CR.cancelPending();
      CR.load(); CR.theme(); CR.render(); CR.toast('The example is back to the start');
    });
  };

  /* ---------- command palette ---------- */
  CR.jumps = []; /* areas add their own actions: {label, hint, fn} */
  function paletteItems() {
    var items = [];
    CR.order.filter(CR.can).forEach(function (k) { items.push({ label: CR.areas[k].title, hint: 'Area', fn: function () { CR.go(k); } }); });
    CR.jumps.forEach(function (j) { items.push(j); });
    items.push({ label: 'Switch between light and dark', hint: 'Action', fn: CR.acts.theme });
    items.push({ label: 'Keyboard shortcuts', hint: 'Action', fn: CR.acts.help });
    items.push({ label: 'Start the example again', hint: 'Action', fn: CR.acts.restart });
    CR.db.people.forEach(function (p) { items.push({ label: p.name, hint: 'Person, ' + CR.usesText(p), key: p.email + ' ' + p.town, fn: function () { CR.openPerson(p.id); } }); });
    CR.db.threads.forEach(function (t) { var n = CR.threadName(t); items.push({ label: 'Chat with ' + n, hint: t.kind === 'room' ? 'Room' : t.kind === 'contact' ? 'Contact message' : 'Chat', key: t.topic || '', fn: function () { CR.openThread(t.id); } }); });
    CR.db.shows.forEach(function (s) {
      items.push({ label: s.name, hint: 'Show facts', key: s.short + ' ' + s.county, fn: function () { CR.ui.shows.key = s.key; CR.go('shows'); } });
      items.push({ label: 'Show Day: ' + s.name, hint: 'Running order', key: s.short, fn: function () { CR.ui['show-day'].key = s.key; CR.go('show-day'); } });
    });
    CR.db.site.pages.forEach(function (p) { items.push({ label: p.name, hint: 'Page, ' + ({ live: 'live', preview: 'preview', none: 'not made' })[p.state], fn: function () { CR.ui.website.tab = 'pages'; CR.ui.website.q = p.name; CR.go('website'); } }); });
    return items;
  }
  CR.acts.palette = function () {
    if ($('.pal')) return;
    var all = paletteItems(), shown = [], sel = 0;
    CR.dialog({ title: 'Search, jump or ask', bare: true, cls: 'pal', scrim: 'pal-s', body: html`<input type="text" id="palIn" role="combobox" aria-expanded="true" aria-controls="palList" aria-autocomplete="list" aria-label="Search for anything, or ask a question" placeholder="Search, or ask: who covers RIAT?" autocomplete="off" autofocus>
      <ul id="palList" role="listbox" aria-label="Results"></ul><p>Up and down to move, Enter to open, Esc to close.</p>` });
    var input = $('#palIn'), list = $('#palList');
    function draw() {
      var q = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      shown = all.filter(function (it) { var hay = (it.label + ' ' + it.hint + ' ' + (it.key || '')).toLowerCase(); return q.every(function (w) { return hay.indexOf(w) > -1; }); });
      if (q.length) shown.sort(function (a, b) { return (a.label.toLowerCase().indexOf(q[0]) === 0 ? 0 : 1) - (b.label.toLowerCase().indexOf(q[0]) === 0 ? 0 : 1); });
      else shown = shown.filter(function (it) { return it.hint === 'Area' || it.hint === 'Action'; });
      shown = shown.slice(0, 40); var said = CR.answer && CR.answer(input.value.trim()); if (said) shown.unshift({ label: said.text, hint: 'Answer', fn: said.fn }); sel = Math.min(sel, Math.max(0, shown.length - 1));
      list.innerHTML = shown.length ? shown.map(function (it, i) { return html`<li role="option" id="pal${i}" aria-selected="${i === sel ? 'true' : 'false'}" data-i="${i}" class="${it.hint === 'Answer' ? 'ans' : ''}"><b>${it.label}</b><span>${it.hint}</span></li>`; }).join('') : val(html`<li class="mute">Nothing matches that. Try a name, a show or a page, or ask how many volunteers I have.</li>`);
      input.setAttribute('aria-activedescendant', shown.length ? 'pal' + sel : '');
      var cur = $('[aria-selected="true"]', list); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
    }
    function pick(i) { var it = shown[i]; if (!it) return; CR.closeDialog(); it.fn(); }
    input.addEventListener('input', function () { sel = 0; draw(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(sel); }
    });
    list.addEventListener('click', function (e) { var li = e.target.closest('li[data-i]'); if (li) pick(+li.dataset.i); });
    draw();
  };

  /* ---------- keyboard ---------- */
  var GO = { t: 'today', c: 'chat', p: 'people', v: 'volunteers', f: 'forum', h: 'hub', d: 'show-day', s: 'shows', r: 'traders', w: 'website', e: 'emails', l: 'plans', a: 'log', m: 'matching', j: 'jobs', k: 'calendar', i: 'reports', o: 'money', y: 'health', u: 'automations', x: 'access' };
  CR.acts.help = function () {
    var rows = [['Ctrl K or Cmd K', 'Search or jump to anything'], ['?', 'Show this list'], ['/', 'Go to the search box on the page'], ['N', 'Start a new chat'], ['M', 'Message several people'],
      ['G then T', 'Today'], ['G then C', 'Chat'], ['G then P', 'People'], ['G then V', 'Volunteers'], ['G then F', 'Forum'], ['G then H', 'Airshow Hub'], ['G then D', 'Show Day'], ['G then S', 'Shows and facts'],
      ['G then R', 'Traders and adverts'], ['G then W', 'Website'], ['G then E', 'Emails and notices'], ['G then L', 'Plans'], ['G then A', 'Activity log'], ['G then M', 'Matching'], ['G then J', 'Team jobs'], ['G then K', 'Calendar'], ['G then I', 'Reports'], ['G then O', 'Money'], ['G then Y', 'Site health'], ['G then U', 'Automations'], ['G then X', 'Access and safety'],
      ['J and K', 'In Chat, next and previous conversation'], ['R', 'In Chat, write a reply'], ['E', 'In Chat, close or reopen the conversation'], ['U', 'In Chat, mark as unread'], ['P', 'In Chat, pin or unpin'],
      ['Enter', 'In Chat, send. Shift and Enter makes a new line'], ['Esc', 'Close a dialog or menu']];
    CR.dialog({ title: 'Keyboard shortcuts', body: html`<div class="keys">${rows.map(function (r) { return html`<div><kbd>${r[0]}</kbd></div><div>${r[1]}</div>`; })}</div>` });
  };
  var gAt = 0;
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); CR.acts.palette(); return; }
    if (e.key === 'Escape') { if (menuEl) { closeMenu(true); return; } if (stack.length) { e.preventDefault(); CR.closeDialog(); return; } if (CR.areas[CR.route].esc) CR.areas[CR.route].esc(); return; }
    if (e.key === 'Tab' && stack.length) {
      var top = stack[stack.length - 1].el, f = $$(FOCUS, top).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      else if (!top.contains(document.activeElement)) { e.preventDefault(); f[0].focus(); }
      return;
    }
    var t = e.target, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
    if (typing || e.ctrlKey || e.metaKey || e.altKey || stack.length) return;
    var k = e.key.toLowerCase();
    if (Date.now() - gAt < 1200 && GO[k]) { gAt = 0; e.preventDefault(); CR.go(GO[k]); return; }
    if (k === 'g') { gAt = Date.now(); return; }
    if (e.key === '?') { e.preventDefault(); CR.acts.help(); return; }
    if (e.key === '/') { var s = $('[data-search]', $('#main')); if (s) { e.preventDefault(); s.focus(); } return; }
    if (k === 'n') { e.preventDefault(); CR.acts.newChat(); return; }
    if (k === 'm') { e.preventDefault(); CR.acts.messageMany({}); return; }
    var a = CR.areas[CR.route]; if (a.keys && a.keys[k]) { e.preventDefault(); a.keys[k](); }
  });

  /* ---------- one listener each for clicks, typing, changes and forms ---------- */
  document.addEventListener('click', function (e) {
    if (menuEl && !menuEl.contains(e.target) && !(menuOpener && menuOpener.contains(e.target))) closeMenu();
    var el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    var fn = CR.acts[el.dataset.act]; if (!fn) return;
    if (el.tagName === 'A' && el.getAttribute('href') && el.dataset.act !== 'closeDialog') e.preventDefault();
    fn(el.dataset, el, e);
  });
  document.addEventListener('input', function (e) { var el = e.target.closest('[data-input]'); if (el && CR.acts[el.dataset.input]) CR.acts[el.dataset.input](el.dataset, el, e); });
  document.addEventListener('change', function (e) { var el = e.target.closest('[data-change]'); if (el && CR.acts[el.dataset.change]) CR.acts[el.dataset.change](el.dataset, el, e); });
  document.addEventListener('submit', function (e) { var el = e.target.closest('[data-submit]'); if (!el) return; e.preventDefault(); if (CR.acts[el.dataset.submit]) CR.acts[el.dataset.submit](el.dataset, el, e); });

  window.addEventListener('hashchange', onRoute);
  document.addEventListener('click', function (e) { var s = e.target.closest && e.target.closest('a.skip'); if (s) { e.preventDefault(); $('#main').focus(); } });
  document.addEventListener('DOMContentLoaded', function () {
    CR.load(); CR.theme();
    if (/Mac|iPhone|iPad/.test(navigator.platform || '')) $('#kHint').textContent = 'Cmd K';
    onRoute();
    if (CR.boot) CR.boot();
  });
})();
