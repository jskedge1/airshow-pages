/* Matching: what I have on one side, who suits it on the other. Volunteers to shows, members to news, and traders to shows. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html;
  /* which part of the country each made up town and each show is in. Used only to suggest who is close. */
  var AREA = { Telford: 'mid', Shifnal: 'mid', Wolverhampton: 'mid', Coventry: 'mid', Redditch: 'mid', Derby: 'mid', Preston: 'nw', Liverpool: 'nw', Southport: 'nw', Blackpool: 'nw', Leeds: 'nw', York: 'nw', Ayr: 'sco', Troon: 'sco', Glasgow: 'sco', Kilmarnock: 'sco',
    Swansea: 'wal', Cardiff: 'wal', Newport: 'wal', Brighton: 'se', Eastbourne: 'se', Maidstone: 'se', Ashford: 'se', Reading: 'sw', Oxford: 'sw', Swindon: 'sw', Fairford: 'sw', Cirencester: 'sw', Cambridge: 'ea', Bedford: 'ea', Luton: 'ea', Royston: 'ea', Huntingdon: 'ea', Biggleswade: 'ea', 'Milton Keynes': 'ea', Colchester: 'ea', Chelmsford: 'ea', 'Clacton-on-Sea': 'ea', Norwich: 'ea', Lincoln: 'ea' };
  var SHOW = { riat: 'sw', cosford: 'mid', duxford: 'ea', shuttleworth: 'ea', midlands: 'mid', southport: 'nw', headcorn: 'se', wales: 'wal', eastbourne: 'se', clacton: 'ea', gransden: 'ea', ayr: 'sco', blackpool: 'nw', hampshire: 'sw' };
  function has(l, x) { return l && l.indexOf(x) > -1; }
  CR.crew = function (key) { return CR.db.people.filter(function (p) { return p.vol && p.vol.status === 'active' && has(p.vol.shows, key); }); };
  /* every suggestion carries its reasons, so I can see why someone is on the list */
  CR.suits = function (key, kind) {
    return CR.db.people.map(function (p) {
      if (p.status !== 'active') return null; var why = [], n = 0, near = AREA[p.town] && AREA[p.town] === SHOW[key];
      if (kind === 'crew') {
        if (p.vol && has(p.vol.shows, key) && p.vol.status === 'active') return null; if (p.vol && p.vol.status === 'paused') return null;
        if (p.vol && p.vol.status === 'active') { n += 4; why.push('already volunteers, ' + p.vol.roles.join(' and ').toLowerCase()); }
        if (p.vol && p.vol.status === 'waiting') { n += has(p.vol.shows, key) ? 5 : 2; why.push(has(p.vol.shows, key) ? 'has asked to cover this show' : 'has asked to join the team'); }
        if (has(p.trips, key)) { n += 3; why.push('is going to this show'); } if (near) { n += 2; why.push('lives close, in ' + p.town); }
        if (n < 4) return null;
      }
      if (kind === 'news') { if (has(p.trips, key)) { n += 4; why.push('is going'); } if (near) { n += 2; why.push('lives close, in ' + p.town); } if (p.vol && has(p.vol.shows, key)) { n += 1; why.push('covers it as a volunteer'); } if (n < 2) return null; }
      return { p: p, n: n, why: why };
    }).filter(Boolean).sort(function (a, b) { return b.n - a.n || a.p.name.localeCompare(b.p.name); });
  };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function row(m, k, picked) { var no = CR.cantMessage(m.p);
    return html`<li class="mt-p"><label class="chk"><input type="checkbox" data-change="mtPick" data-id="${m.p.id}" ${picked[m.p.id] ? CR.raw('checked') : ''} ${no ? CR.raw('disabled') : ''}><span><b>${m.p.name}</b><span class="mute">${cap(m.why.join(', '))}.${no ? ' Cannot be messaged: ' + no + '.' : ''}</span></span></label><button type="button" class="btn line sm" data-act="openPerson" data-id="${m.p.id}">Profile</button></li>`; }
  function traders(key) {
    var s = CR.show(key), l = CR.db.traders.filter(function (t) { return t.status === 'live' || t.status === 'pending'; }), here = l.filter(function (t) { return has(t.shows, key); }), ads = CR.db.adverts.filter(function (a) { return has(a.guides, key) && a.stage !== 'declined' && a.stage !== 'ended'; });
    return html`<p class="say-line">${here.length ? CR.listWords(here.map(function (t) { return t.name; })) + (here.length === 1 ? ' is' : ' are') + ' listed for ' + s.short + '.' : 'No trader is listed for ' + s.short + ' yet.'} ${ads.length ? CR.listWords(ads.map(function (a) { return a.business; })) + (ads.length === 1 ? ' has' : ' have') + ' an advert or a booking on the guide.' : 'Nobody advertises on the guide yet, so there is room to sell.'}</p>`;
  }
  CR.area('matching', {
    title: 'Matching',
    render: function () {
      var u = CR.ui.matching, kind = u.tab || 'crew', shows = CR.db.shows, gaps = shows.map(function (s) { return { s: s, crew: CR.crew(s.key), fit: CR.suits(s.key, kind) }; });
      gaps.sort(function (a, b) { return kind === 'crew' ? a.crew.length - b.crew.length || b.fit.length - a.fit.length : b.fit.length - a.fit.length; });
      if (!u.key || !CR.show(u.key)) u.key = gaps[0].s.key; var g = gaps.filter(function (x) { return x.s.key === u.key; })[0], picked = u.picked = u.picked || {}, n = g.fit.filter(function (m) { return picked[m.p.id]; }).length, none = gaps.filter(function (x) { return !x.crew.length; }).length;
      return html`<p class="lede">${kind === 'crew' ? html`${none ? CR.plural(none, 'show has', 'shows have') + ' nobody covering ' + (none === 1 ? 'it' : 'them') + '.' : 'Every show has someone.'} Pick a show and I see who suits it, and why.` : 'When there is news about a show, these are the people it matters to.'}</p>
        ${CR.tabs('matching', [['crew', 'Find volunteers'], ['news', 'Who to tell']], kind)}
        <div class="sf mt"><div><label class="fld sf-select"><span>Show</span><select class="in" data-change="mtShow">${CR.opts(gaps.map(function (x) { return [x.s.key, x.s.name + (kind === 'crew' && !x.crew.length ? ', nobody yet' : '')]; }), u.key)}</select></label>
          <ul class="sf-list">${gaps.map(function (x) { return html`<li><button type="button" data-act="mtShow" data-k="${x.s.key}" aria-current="${x.s.key === u.key ? 'true' : 'false'}"><b>${x.s.short}</b><span class="${kind === 'crew' && !x.crew.length ? 'bad' : ''}">${kind === 'crew' ? x.crew.length ? CR.plural(x.crew.length, 'volunteer') : 'Nobody yet' : CR.plural(x.fit.length, 'person', 'people')}</span></button></li>`; })}</ul></div>
          <div><h2 class="mt-h">${g.s.name}</h2><p class="mute">${g.s.events[0] ? g.s.events[0].text + ', ' + g.s.venue : 'We are awaiting official confirmation of the date. As soon as it is available, this will be updated.'}</p>
            ${kind === 'crew' ? html`<p class="say-line">${g.crew.length ? html`Covered by ${g.crew.map(function (p, i) { return html`${i ? (i === g.crew.length - 1 ? ' and ' : ', ') : ''}<button type="button" class="link" data-act="openPerson" data-id="${p.id}">${p.name}</button>`; })}.` : 'Nobody is covering this one yet.'}</p>` : traders(u.key)}
            <div class="sec-h" style="margin-top:34px"><h3>${kind === 'crew' ? 'People who could cover it' : 'People to tell'}</h3><p>${CR.plural(g.fit.length, 'person', 'people')}</p></div>
            ${g.fit.length ? html`<ul class="mt-l">${g.fit.map(function (m) { return row(m, kind, picked); })}</ul><div class="btns" style="margin-top:22px"><button type="button" class="btn" data-act="mtAsk" ${n ? '' : CR.raw('disabled')}>${n ? 'Message ' + CR.plural(n, 'person', 'people') : 'Tick someone to message them'}</button><button type="button" class="btn line" data-act="mtAll">${n === g.fit.length ? 'Untick everyone' : 'Tick everyone'}</button></div>` : html`<p class="empty">Nobody fits yet. Put a request on the volunteer page and I can check again when more people join.</p>`}
          </div></div>`;
    }
  });
  CR.acts.mtShow = function (d, el) { CR.ui.matching.key = d.k || el.value; CR.ui.matching.picked = {}; CR.render(); };
  CR.acts.mtPick = function (d, el) { CR.ui.matching.picked[d.id] = el.checked; CR.render(); };
  CR.acts.mtAll = function () { var u = CR.ui.matching, f = CR.suits(u.key, u.tab || 'crew').filter(function (m) { return !CR.cantMessage(m.p); }), all = f.every(function (m) { return u.picked[m.p.id]; }); f.forEach(function (m) { u.picked[m.p.id] = !all; }); CR.render(); };
  CR.acts.mtAsk = function () {
    var u = CR.ui.matching, s = CR.show(u.key), ids = Object.keys(u.picked).filter(function (i) { return u.picked[i]; }), crew = (u.tab || 'crew') === 'crew';
    CR.acts.messageMany({ ids: ids.join(','), body: crew ? 'Hi [first name], would you like to help cover ' + s.name + ' next season? Photos, a review or a few tips would all be a big help. Jack' : 'Hi [first name], there is news about ' + s.name + '. ' });
  };
})();
