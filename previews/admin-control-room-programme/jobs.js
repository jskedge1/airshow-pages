/* Team jobs: who is doing what and by when, and the bigger decisions helpers have asked me to agree to. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html;
  var ST = [['todo', 'To do'], ['doing', 'Being done'], ['check', 'Ready for a second look'], ['done', 'Finished']];
  var AREAS = ['Anything', 'Forum', 'Airshow Hub', 'Volunteers', 'Shows and facts', 'Show Day', 'Traders and adverts', 'Website', 'Emails'];
  CR.jobLate = function (j) { return j.status !== 'done' && j.due && j.due < CR.isoDay(Date.now()); };
  function sort(l) { return l.sort(function (a, b) { return (CR.jobLate(b) ? 1 : 0) - (CR.jobLate(a) ? 1 : 0) || (b.prio ? 1 : 0) - (a.prio ? 1 : 0) || (a.due || '9').localeCompare(b.due || '9'); }); }
  function due(j) { return j.status === 'done' ? 'Finished ' + CR.ago(j.doneAt || j.at) : !j.due ? 'No date' : CR.jobLate(j) ? html`<span class="bad">Was due ${CR.dueText(j.due)}</span>` : 'Due ' + CR.dueText(j.due); }
  function item(j) { var d = j.checks.filter(function (c) { return c.done; }).length;
    return html`<li class="jb" draggable="true" data-job="${j.id}"><h4><button type="button" class="link plain" data-act="jbOpen" data-id="${j.id}">${j.title}</button></h4><p>${CR.mate(j.who)}. ${due(j)}${j.prio && j.status !== 'done' ? '. Important' : ''}${j.checks.length ? '. ' + d + ' of ' + j.checks.length + ' steps done' : ''}</p>
      <label class="sr" for="js-${j.id}">Where ${j.title} is</label><select class="in sm" id="js-${j.id}" data-change="jbMove" data-id="${j.id}">${CR.opts(ST, j.status)}</select></li>`; }
  function board(l) { return html`<div class="jb-board">${ST.map(function (s) { var x = sort(l.filter(function (j) { return j.status === s[0]; })); if (s[0] === 'done') x = x.slice(0, 6); return html`<section data-drop="${s[0]}" aria-label="${s[1]}"><h3>${s[1]} <span class="n">${x.length || ''}</span></h3>${x.length ? html`<ul>${x.map(item)}</ul>` : html`<p class="mute small">Nothing here.</p>`}</section>`; })}</div>`; }
  function load() { var team = CR.team(), open = CR.db.x.jobs.filter(function (j) { return j.status !== 'done'; }), max = Math.max.apply(null, team.map(function (a) { return open.filter(function (j) { return j.who === a.id; }).length; }).concat([1]));
    return html`<div class="sec" style="margin-top:56px"><div class="sec-h"><h2>Who has what</h2></div><table class="tbl stack"><thead><tr><th>Person</th><th>Role</th><th>Open jobs</th><th></th><th>Late</th></tr></thead><tbody>${team.map(function (a) { var m = open.filter(function (j) { return j.who === a.id; }), late = m.filter(CR.jobLate).length; return html`<tr><td><b>${CR.mate(a.id)}</b></td><td data-l="Role">${a.role}</td><td data-l="Open jobs" class="num">${m.length}</td><td class="wide">${CR.meter(m.length, max)}</td><td data-l="Late" class="${late ? 'bad' : ''}">${late || 'None'}</td></tr>`; })}</tbody></table></div>`; }
  function asks() { var l = CR.db.x.approvals.slice().sort(function (a, b) { return (a.status === 'waiting' ? 0 : 1) - (b.status === 'waiting' ? 0 : 1) || new Date(b.at) - new Date(a.at); });
    return html`<p class="lede">Some things need my agreement before a helper can do them. When I agree, it happens straight away and can still be undone.</p><ul class="rows">${l.map(function (a) { return html`<li class="rowx"><div><h3>${a.title}</h3><p>${CR.mate(a.by)} asked ${CR.ago(a.at)}</p><p class="say">${a.why}</p>${a.payload.text ? html`<p>The banner would read: ${a.payload.text}</p>` : ''}${a.status !== 'waiting' ? html`<p class="small">${a.status === 'yes' ? 'I agreed ' + CR.ago(a.at2) : 'I turned it down. ' + a.note}</p>` : ''}</div><div class="btns">${a.status === 'waiting' ? html`<button type="button" class="btn" data-act="apYes" data-id="${a.id}">Agree and do it</button><button type="button" class="btn line" data-act="apNo" data-id="${a.id}">Turn down</button>` : ''}</div></li>`; })}</ul>`; }
  CR.area('jobs', {
    title: 'Team jobs',
    render: function () {
      var u = CR.ui.jobs, tab = u.tab || 'board', who = u.who || 'all', all = CR.db.x.jobs, l = all.filter(function (j) { return who === 'all' || j.who === who; }), late = all.filter(CR.jobLate).length, wait = CR.db.x.approvals.filter(function (a) { return a.status === 'waiting'; }).length;
      return html`<p class="lede">${CR.plural(all.filter(function (j) { return j.status !== 'done'; }).length, 'job')} open across the team${late ? html`, and <b class="bad">${late} ${late === 1 ? 'is' : 'are'} late</b>` : ', and none are late'}. Drag a job along, or pick where it is from its list.</p>
        ${CR.tabs('jobs', [['board', 'Jobs'], ['asks', 'Needs my agreement', wait]], tab)}
        ${tab === 'asks' ? asks() : html`<div class="tools"><label class="fld"><span>Whose jobs</span><select class="in" data-change="jbWho">${CR.opts([['all', 'Everyone']].concat(CR.team().map(function (a) { return [a.id, CR.mate(a.id)]; })), who)}</select></label><button type="button" class="btn" data-act="jbNew">Add a job</button></div>${board(l)}${load()}`}`;
    },
    after: function (main) { /* drag from one list to another. The menu on each job does the same thing without dragging. */
      var id = ''; CR.$$('[data-job]', main).forEach(function (el) { el.addEventListener('dragstart', function (e) { id = el.dataset.job; e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; }); });
      CR.$$('[data-drop]', main).forEach(function (el) { el.addEventListener('dragover', function (e) { if (id) { e.preventDefault(); el.classList.add('over'); } }); el.addEventListener('dragleave', function () { el.classList.remove('over'); }); el.addEventListener('drop', function (e) { e.preventDefault(); el.classList.remove('over'); if (id) CR.run('jobStatus', { id: id, status: el.dataset.drop }); id = ''; }); });
    }
  });
  function get(id) { return CR.db.x.jobs.filter(function (j) { return j.id === id; })[0]; }
  CR.jobForm = function (j) { j = j || {}; CR.formBox({ title: j.id ? 'Change this job' : 'Add a job', ok: j.id ? 'Save' : 'Add the job', action: 'saveJob', base: { id: j.id || '', from: j.from || '' }, done: j.done, fields: [
    { n: 'title', l: 'What needs doing', v: j.title }, { n: 'detail', l: 'Anything they need to know', t: 'area', v: j.detail }, { n: 'who', l: 'Who is doing it', t: 'select', o: CR.team().map(function (a) { return [a.id, CR.mate(a.id) + ', ' + a.role.toLowerCase()]; }), v: j.who || 'jack' },
    { n: 'due', l: 'By when', t: 'date', v: j.due || CR.isoDay(Date.now() + 3 * 864e5) }, { n: 'area', l: 'Part of the site', t: 'select', o: AREAS.map(function (a) { return [a, a]; }), v: j.area || 'Anything' }, { n: 'prio', l: 'How important', t: 'select', o: [['', 'Normal'], ['high', 'Important']], v: j.prio || '' },
    { n: 'checks', l: 'Steps to tick off, one on each line', t: 'area', max: 1200, v: (j.checks || []).map(function (c) { return c.t; }).join('\n') }] }); };
  function body(j) { return html`<p class="mute">${CR.mate(j.who)}. ${due(j)}. ${j.area}</p>${j.detail ? html`<p style="margin-top:12px">${j.detail}</p>` : ''}
    ${j.checks.length ? html`<h3 style="margin:22px 0 6px">Steps</h3>${j.checks.map(function (c, i) { return html`<label class="chk"><input type="checkbox" data-change="jbTick" data-id="${j.id}" data-i="${i}" ${c.done ? CR.raw('checked') : ''}><span>${c.t}</span></label>`; })}` : ''}
    <h3 style="margin:22px 0 6px">Notes</h3>${j.notes.length ? html`<ul class="jb-notes">${j.notes.map(function (n) { return html`<li><b>${CR.mate(n.by)}</b> <span class="mute small">${CR.ago(n.at)}</span><p>${n.text}</p></li>`; })}</ul>` : html`<p class="mute small">No notes yet.</p>`}
    <form data-submit="jbNote" data-id="${j.id}" style="margin-top:12px"><label class="fld"><span>Add a note for the team</span><textarea class="in" name="text" rows="2" maxlength="500"></textarea></label><p class="err-msg" role="alert" hidden></p><button type="submit" class="btn">Add the note</button></form>
    <div class="btns" style="margin-top:26px"><button type="button" class="btn line" data-act="jbEdit" data-id="${j.id}">Change this job</button><button type="button" class="btn line" data-act="jbDel" data-id="${j.id}">Remove it</button></div>`; }
  CR.acts.jbOpen = function (d) { var j = get(d.id); if (j) CR.dialog({ title: j.title, cls: 'panel', body: body(j) }); };
  CR.acts.jbTick = function (d, el) { CR.api('jobTick', { id: d.id, i: +d.i }).then(function () { CR.render(); }); };
  CR.acts.jbNote = function (d, form) { CR.api('jobNote', { id: d.id, text: CR.form(form).text }).then(function (r) { if (!r.ok) { var e = CR.$('.err-msg', form); e.hidden = false; e.textContent = r.error; return; } CR.dialogBody(body(get(d.id))); CR.toast('Note added'); CR.render(); }); };
  CR.acts.jbNew = function () { CR.jobForm(); };
  CR.acts.jbEdit = function (d) { var j = get(d.id); CR.closeDialog(); CR.jobForm(j); };
  CR.acts.jbDel = function (d) { CR.closeDialog(); CR.run('removeJob', { id: d.id }); };
  CR.acts.jbMove = function (d, el) { CR.run('jobStatus', { id: d.id, status: el.value }).then(function (r) { if (!r.ok) CR.render(); }); };
  CR.acts.jbWho = function (d, el) { CR.ui.jobs.who = el.value; CR.render(); };
  CR.acts.apYes = function (d) { CR.run('decideApproval', { id: d.id, ok: true }); };
  CR.acts.apNo = function (d) { CR.ask({ title: 'Turn this down?', field: 'Why, in a few words. They see this.', label: 'Turn it down', danger: false }).then(function (v) { if (v) CR.run('decideApproval', { id: d.id, ok: false, note: v }); }); };
  CR.jumps.push({ label: 'Add a job for the team', hint: 'Action', fn: function () { CR.jobForm(); } });
})();
