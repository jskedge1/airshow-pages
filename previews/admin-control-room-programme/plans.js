/* Plans: the jobs I have lined up, as a departures board, and the ideas waiting on standby. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html;
  var PS = { Scheduled: ['Lined up', ''], Boarding: ['Doing it now', 'wait'], Delayed: ['Held up', 'bad'], Departed: ['Finished', 'ok'] };
  var DUE = { JAN: 'January', FEB: 'February', MAR: 'March', APR: 'April', MAY: 'May', DEC: 'December', SPRING: 'Spring', SUMMER: 'Summer', AUTUMN: 'Autumn', WINTER: 'Winter', LATER: 'Later' };
  CR.area('plans', {
    title: 'Plans',
    render: function () {
      var o = { Boarding: 0, Delayed: 1, Scheduled: 2, Departed: 3 }, plans = CR.db.plans.slice().sort(function (a, b) { return o[a.status] - o[b.status]; }), ideas = CR.db.ideas.filter(function (i) { return i.status === 'standby'; }).sort(function (a, b) { return b.votes - a.votes; });
      var dueOpts = Object.keys(DUE).map(function (k) { return html`<option value="${k}">${DUE[k]}</option>`; });
      return html`<div class="sec"><div class="sec-h"><h2>What I am working on</h2><p>${plans.filter(function (p) { return p.status !== 'Departed'; }).length} to do</p></div>
        <table class="tbl stack"><thead><tr><th>Job</th><th>Part of the site</th><th>When</th><th>Status</th><th></th></tr></thead><tbody>${plans.map(function (p) { return html`<tr class="${p.status === 'Departed' ? 'done' : ''}"><td><b>${p.title}</b>${p.detail ? html`<br><span class="small mute">${p.detail}</span>` : ''}</td><td data-l="Part of the site">${p.gate}</td><td data-l="When">${DUE[p.due] || p.due}${p.doneOn ? html`<br><span class="small mute">Done ${CR.date(p.doneOn)}</span>` : ''}</td>
          <td data-l="Status"><select class="in" style="min-width:150px" aria-label="Status of ${p.title}" data-change="plSt" data-id="${p.id}">${Object.keys(PS).map(function (s) { return html`<option value="${s}" ${p.status === s ? CR.raw('selected') : ''}>${PS[s][0]}</option>`; })}</select></td><td class="acts"><button type="button" class="btn line sm" data-act="plEdit" data-id="${p.id}" data-kind="plan" aria-label="Edit ${p.title}">Edit</button><button type="button" class="btn line sm" data-act="plDel" data-id="${p.id}" data-kind="plan" aria-label="Remove ${p.title}">Remove</button></td></tr>`; })}</tbody></table>
        <form data-submit="plAdd" style="margin-top:16px"><h3 style="margin-bottom:8px">Add a job</h3><div class="row-in"><label class="fld"><span>Job</span><input class="in" name="title" maxlength="90" data-keep id="pl-t"></label><label class="fld" style="flex:0 1 200px"><span>Part of the site</span><input class="in" name="gate" maxlength="40" data-keep id="pl-g"></label><label class="fld" style="flex:0 0 150px"><span>When</span><select class="in" name="due">${dueOpts}</select></label><button class="btn" type="submit">Add</button></div></form></div>
      <div class="sec"><div class="sec-h"><h2>Ideas on standby</h2><p>Give one a vote each time someone asks for it</p></div><ul class="rows">${ideas.length ? ideas.map(function (i) { return html`<li class="rowx"><div><h3>${i.title}</h3><p>${i.area}. ${i.detail}</p></div><div class="btns"><button type="button" class="btn line sm" id="vote-${i.id}" data-act="plVote" data-id="${i.id}" aria-label="Add a vote to ${i.title}. It has ${i.votes}">${CR.plural(i.votes, 'vote')}, add one</button><button type="button" class="btn sm" data-act="plSched" data-id="${i.id}">Move to my plans</button><button type="button" class="btn line sm" data-act="plEdit" data-id="${i.id}" data-kind="idea" aria-label="Edit ${i.title}">Edit</button><button type="button" class="btn line sm" data-act="plDel" data-id="${i.id}" data-kind="idea" aria-label="Remove ${i.title}">Remove</button></div></li>`; }) : html`<li class="empty">No ideas waiting.</li>`}</ul>
        <form data-submit="plIdea" style="margin-top:10px"><h3 style="margin-bottom:8px">Add an idea</h3><div class="row-in"><label class="fld"><span>Idea</span><input class="in" name="title" maxlength="90" data-keep id="id-t"></label><label class="fld"><span>A line about it</span><input class="in" name="detail" maxlength="200" data-keep id="id-d"></label><label class="fld" style="flex:0 1 180px"><span>Part of the site</span><input class="in" name="area" maxlength="40" data-keep id="id-a"></label><button class="btn" type="submit">Add</button></div></form></div>`;
    }
  });
  function clear(ids) { ids.forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; }); }
  CR.acts.plSt = function (d, el) { CR.run('planStatus', { id: d.id, status: el.value }); };
  CR.acts.plAdd = function (d, form) { CR.api('addPlan', CR.form(form)).then(function (r) { if (!r.ok) { CR.toast(r.error, { bad: true }); return; } clear(['pl-t', 'pl-g']); CR.toast(r.data.msg, { undo: function () { CR.undo(r.logId); } }); CR.render(); }); };
  CR.acts.plIdea = function (d, form) { CR.api('addIdea', CR.form(form)).then(function (r) { if (!r.ok) { CR.toast(r.error, { bad: true }); return; } clear(['id-t', 'id-d', 'id-a']); CR.toast(r.data.msg, { undo: function () { CR.undo(r.logId); } }); CR.render(); }); };
  CR.acts.plDel = function (d) { CR.run('removePlan', { id: d.id, kind: d.kind }); };
  CR.acts.plEdit = function (d) {
    var it = CR.db[d.kind === 'idea' ? 'ideas' : 'plans'].filter(function (x) { return x.id === d.id; })[0]; if (!it) return;
    CR.acts.plEditGo = function (x, form) { var f = CR.form(form); CR.api('editPlan', { id: d.id, kind: d.kind, title: f.title, detail: f.detail }).then(function (r) { if (!r.ok) { var e = CR.$('.err-msg', form); e.hidden = false; e.textContent = r.error; return; } CR.closeDialog(); CR.toast('Saved', { undo: function () { CR.undo(r.logId); } }); CR.render(); }); };
    CR.dialog({ title: d.kind === 'idea' ? 'Edit this idea' : 'Edit this job', body: html`<form data-submit="plEditGo" novalidate><label class="fld"><span>${d.kind === 'idea' ? 'Idea' : 'Job'}</span><input class="in" name="title" maxlength="90" value="${it.title}" autofocus></label><label class="fld"><span>A line about it</span><input class="in" name="detail" maxlength="200" value="${it.detail || ''}"></label><p class="err-msg" role="alert" hidden></p>
      <div class="btns" style="justify-content:flex-end"><button type="button" class="btn line" data-act="closeDialog">Cancel</button><button type="submit" class="btn">Save</button></div></form>` });
  };
  CR.acts.plVote = function (d) { CR.run('vote', { id: d.id }, false); };
  CR.acts.plSched = function (d) { CR.run('schedule', { id: d.id, due: 'WINTER' }); };
})();
