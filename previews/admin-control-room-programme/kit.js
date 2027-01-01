/* Shared parts for the larger tools: charts with hover and a table, one form dialog, files to save, and small date helpers. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$, $$ = CR.$$;
  CR.isoDay = function (d) { d = new Date(d); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  CR.num = function (n) { return Math.round(n).toLocaleString('en-GB'); };
  CR.gbp = function (n) { return '£' + (Math.round(n * 100) / 100).toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0 }); };
  CR.dueText = function (day) { /* a date with no time, in words */
    var t = new Date(day + 'T12:00:00'), n = Math.round((t - new Date(CR.isoDay(Date.now()) + 'T12:00:00')) / 864e5);
    return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n < 0 ? -n + ' days ago' : n < 8 ? 'in ' + n + ' days' : CR.day(t);
  };
  CR.sel = function (a, b) { return a === b ? CR.raw('selected') : ''; };
  CR.opts = function (l, cur) { return l.map(function (o) { return html`<option value="${o[0]}" ${CR.sel(String(o[0]), String(cur == null ? '' : cur))}>${o[1]}</option>`; }); };
  CR.team = function () { return CR.db.settings.admins; };
  CR.mate = function (id) { if (id === 'jack' || id === 'me') return 'Me'; var a = CR.team().filter(function (x) { return x.id === id; })[0]; return a ? a.name : CR.pname(id); };
  CR.listWords = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; };

  /* ---------- one form dialog for every tool ---------- */
  CR.formBox = function (o) {
    function field(f) {
      if (f.show === false) return '';
      var v = f.v == null ? '' : f.v, id = 'fb-' + f.n, c;
      if (f.t === 'check') return html`<label class="chk"><input type="checkbox" name="${f.n}" ${v ? CR.raw('checked') : ''}><span>${f.l}</span></label>`;
      if (f.t === 'checks') return html`<fieldset class="fset"><legend>${f.l}</legend>${f.o.map(function (x) { return html`<label class="chk"><input type="checkbox" name="${f.n}" value="${x[0]}" ${v.indexOf(x[0]) > -1 ? CR.raw('checked') : ''}><span>${x[1]}</span></label>`; })}</fieldset>`;
      if (f.t === 'area') c = html`<textarea class="in" name="${f.n}" id="${id}" rows="${f.rows || 3}" maxlength="${f.max || 500}">${v}</textarea>`;
      else if (f.t === 'select') c = html`<select class="in" name="${f.n}" id="${id}">${CR.opts(f.o, v)}</select>`;
      else if (f.t === 'when') return html`<div class="fld"><span>${f.l}</span>${CR.whenField(f.n, v)}</div>`;
      else c = html`<input class="in" name="${f.n}" id="${id}" type="${f.t || 'text'}" value="${v}" maxlength="${f.max || 120}" ${f.min != null ? CR.raw('min="' + f.min + '"') : ''} autocomplete="off">`;
      return html`<label class="fld"><span>${f.l}</span>${c}${f.h ? html`<small>${f.h}</small>` : ''}</label>`;
    }
    CR.acts.fbGo = function (d, form) {
      var f = Object.assign({}, o.base || {}, CR.form(form)), e = $('.err-msg', form), bad = Object.keys(f).filter(function (k) { return /Bad$/.test(k); })[0];
      if (bad) { e.hidden = false; e.textContent = f[bad]; return; }
      CR.api(o.action, f).then(function (r) {
        if (!r.ok) { e.hidden = false; e.textContent = r.error; e.scrollIntoView({ block: 'nearest' }); return; }
        CR.closeDialog(); CR.toast(r.data.msg || 'Saved', r.undo ? { undo: function () { CR.undo(r.logId); } } : null); if (o.done) o.done(r); CR.render();
      });
    };
    var kinds = o.kinds; /* fields that change with the first choice */
    if (kinds) CR.acts.fbKind = function (d, el) { var form = el.form, sofar = CR.form(form), slot = $('#fbSlot', form); slot.innerHTML = kinds(el.value).map(function (f) { if (sofar[f.n] != null) f.v = sofar[f.n]; return field(f); }).join(''); };
    CR.dialog({ title: o.title, cls: o.cls, body: html`<form data-submit="fbGo" novalidate>${o.intro ? html`<p style="margin-bottom:16px">${o.intro}</p>` : ''}
      ${o.pick ? html`<label class="fld"><span>${o.pick.l}</span><select class="in" name="${o.pick.n}" data-change="fbKind">${CR.opts(o.pick.o, o.pick.v)}</select></label><div id="fbSlot">${kinds(o.pick.v).map(field)}</div>` : ''}${(o.fields || []).map(field)}
      <p class="err-msg" role="alert" hidden></p><div class="btns" style="justify-content:flex-end;margin-top:10px"><button type="button" class="btn line" data-act="closeDialog">Cancel</button><button type="submit" class="btn">${o.ok || 'Save'}</button></div></form>` });
  };

  /* ---------- a file to save. If the browser blocks saving, the text can be copied instead ---------- */
  CR.csv = function (rows) { return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); if (/^[=+\-@]/.test(c) && isNaN(c)) c = "'" + c; return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n'); };
  CR.saveFile = function (name, text, about) {
    var type = /json$/.test(name) ? 'application/json' : 'text/csv', url = URL.createObjectURL(new Blob([(/csv$/.test(name) ? '\ufeff' : '') + text], { type: type }));
    CR.dialog({ title: 'Save ' + name, onClose: function () { setTimeout(function () { URL.revokeObjectURL(url); }, 4000); }, body: html`<p style="margin-bottom:14px">${about || 'It opens in Excel, Numbers or Google Sheets.'}</p>
      <div class="btns" style="margin-bottom:18px"><a class="btn" href="${url}" download="${name}" id="fileGo">Save the file</a><button type="button" class="btn line" data-act="copyBox">Copy the text instead</button></div>
      <label class="fld"><span>What is in it</span><textarea class="in num" id="fileText" rows="9" readonly>${text.length > 60000 ? text.slice(0, 60000) + '\n(cut short here, the file has all of it)' : text}</textarea></label>` });
    CR.fileText = text;
  };
  CR.acts.copyBox = function () {
    var el = $('#fileText'), hand = function () { el.focus(); el.select(); CR.toast('Press Ctrl C to copy it'); };
    try { navigator.clipboard.writeText(CR.fileText).then(function () { CR.toast('Copied'); }, hand); } catch (e) { hand(); }
  };
  CR.printPage = function () {
    var ok = false, on = function () { ok = true; }; window.addEventListener('beforeprint', on);
    try { window.print(); } catch (e) { ok = false; }
    setTimeout(function () { window.removeEventListener('beforeprint', on); if (!ok) CR.toast('Printing is blocked inside this preview. It works once the page is on my own site', { bad: true }); }, 700);
  };

  /* ---------- charts. Drawn at their real width after the page is in place, so words never shrink ---------- */
  var charts = {};
  CR.chart = function (id, cfg) {
    charts[id] = cfg;
    var many = cfg.series.length > 1;
    return html`<figure class="chart"><figcaption>${cfg.title}</figcaption>${many ? html`<p class="legend">${cfg.series.map(function (s) { return html`<span><i class="k ${cfg.kind} ${s.cls}"></i>${s.name}</span>`; })}</p>` : ''}
      <div class="ch" data-chart="${id}" style="height:${cfg.h || 260}px"></div>
      <details class="numbers"><summary>See the numbers as a table</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${cfg.xName || 'Date'}</th>${cfg.series.map(function (s) { return html`<th class="r">${s.name}</th>`; })}</tr></thead><tbody>${cfg.labels.map(function (l, i) { return html`<tr><td>${l}</td>${cfg.series.map(function (s) { return html`<td class="r num">${s.vals[i] == null ? '' : cfg.fmt(s.vals[i])}</td>`; })}</tr>`; })}</tbody></table></div></details></figure>`;
  };
  function nice(max) { var p = Math.pow(10, Math.floor(Math.log(max || 1) / Math.LN10)), m = [1, 2, 2.5, 5, 10].filter(function (x) { return x * p * 4 >= max; })[0] || 10; return Math.max(m * p, 1); }
  function draw(el) {
    var c = charts[el.dataset.chart], W = el.clientWidth, H = el.clientHeight; if (!c || !W) return;
    var n = c.labels.length, L = 52, R = 14, T = 16, B = 28, iw = W - L - R, ih = H - T - B, stack = c.kind === 'cols';
    var tot = c.labels.map(function (_, i) { return stack ? c.series.reduce(function (a, s) { return a + (s.vals[i] || 0); }, 0) : Math.max.apply(null, c.series.map(function (s) { return s.vals[i] || 0; })); });
    var max = Math.max.apply(null, tot.concat(c.target ? [c.target.v] : [])), step = nice(max), top = step * Math.max(1, Math.ceil(max / step));
    var band = iw / n, x = function (i) { return stack ? L + band * (i + .5) : L + (n > 1 ? iw * i / (n - 1) : iw / 2); }, y = function (v) { return T + ih - ih * v / top; };
    var out = '', g; for (g = 0; g <= top + .001; g += step) out += '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(g) + '" y2="' + y(g) + '"/><text class="ax" x="' + (L - 10) + '" y="' + (y(g) + 5) + '" text-anchor="end">' + CR.esc(c.fmt(g)) + '</text>';
    var every = Math.max(1, Math.ceil(n / (W < 520 ? 4 : stack ? 12 : 7)));
    c.labels.forEach(function (l, i) { if (i % every) return; out += '<text class="ax" x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="' + (stack || (i && i < n - 1) ? 'middle' : i ? 'end' : 'start') + '">' + CR.esc((c.short || c.labels)[i]) + '</text>'; });
    if (stack) {
      var bw = Math.min(24, band * .62);
      c.labels.forEach(function (_, i) { var base = 0; c.series.forEach(function (s, k) { var v = s.vals[i] || 0; if (!v) return; var y1 = y(base + v), h = y(base) - y1 - (base ? 2 : 0), last = !c.series.slice(k + 1).some(function (z) { return z.vals[i]; }), r = last ? Math.min(4, h) : 0, X = x(i) - bw / 2;
        out += '<path class="mk ' + s.cls + '" data-i="' + i + '" d="M' + X + ' ' + (y1 + h) + 'V' + (y1 + r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + (y1 + h) + 'z"/>'; base += v; }); });
    } else c.series.slice().reverse().forEach(function (s) {
      var d = s.vals.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v || 0).toFixed(1); }).join('');
      if (s.cls === 'now') out += '<path class="area" d="' + d + 'L' + x(n - 1) + ' ' + y(0) + 'L' + x(0) + ' ' + y(0) + 'z"/>'; out += '<path class="ln ' + s.cls + '" d="' + d + '"/>';
    });
    if (c.target) out += '<line class="tg" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(c.target.v) + '" y2="' + y(c.target.v) + '"/><text class="ax" x="' + (W - R) + '" y="' + (y(c.target.v) - 7) + '" text-anchor="end">' + CR.esc(c.target.name) + '</text>';
    out += '<line class="hair" y1="' + T + '" y2="' + (T + ih) + '" hidden/>' + (stack ? '' : c.series.map(function (s) { return '<circle class="dot ' + s.cls + '" r="5" hidden/>'; }).join(''));
    el.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" tabindex="0" aria-label="' + CR.esc(c.title + '. Use the left and right arrow keys to read each point.') + '">' + out + '</svg><div class="tip" hidden></div>';
    var svg = el.firstChild, tip = el.lastChild, cur = -1;
    function show(i) {
      cur = Math.max(0, Math.min(n - 1, i)); var X = x(cur), hair = $('.hair', svg); hair.removeAttribute('hidden'); hair.setAttribute('x1', X); hair.setAttribute('x2', X);
      $$('.mk', svg).forEach(function (m) { m.classList.toggle('dim', +m.dataset.i !== cur); });
      $$('.dot', svg).forEach(function (m, k) { m.removeAttribute('hidden'); m.setAttribute('cx', X); m.setAttribute('cy', y(c.series[k].vals[cur] || 0)); });
      tip.innerHTML = String(html`<span>${c.labels[cur]}</span>${c.series.map(function (s) { return html`<p><i class="k line ${s.cls}"></i><b>${c.fmt(s.vals[cur] || 0)}</b> ${s.name}</p>`; })}`); tip.hidden = false;
      var tw = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - tw, X > W / 2 ? X - tw - 14 : X + 14)) + 'px'; tip.style.top = T + 'px';
    }
    function hide() { tip.hidden = true; $$('.hair,.dot', svg).forEach(function (m) { m.setAttribute('hidden', ''); }); $$('.mk', svg).forEach(function (m) { m.classList.remove('dim'); }); }
    svg.addEventListener('pointermove', function (e) { var px = e.clientX - svg.getBoundingClientRect().left; show(stack ? Math.floor((px - L) / band) : Math.round((px - L) / (iw / Math.max(1, n - 1)))); });
    svg.addEventListener('pointerleave', hide); svg.addEventListener('blur', hide); svg.addEventListener('focus', function () { if (svg.matches(':focus-visible')) show(cur < 0 ? n - 1 : cur); });
    svg.addEventListener('keydown', function (e) { var m = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 0, End: n - 1 }[e.key]; if (m == null) return; e.preventDefault(); show(m); CR.say(c.labels[cur] + ', ' + c.series.map(function (s) { return s.name + ' ' + c.fmt(s.vals[cur] || 0); }).join(', ')); });
  }
  CR.drawCharts = function () { $$('[data-chart]').forEach(draw); };
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(CR.drawCharts, 120); });
  /* a bar with its number, for ranked lists. The bar is a picture of the number beside it. */
  CR.meter = function (v, max, cls) { return html`<span class="meter ${cls || ''}" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, max ? v / max * 100 : 0)).toFixed(1)}%"></i></span>`; };
  CR.change = function (now, was) { if (!was) return html`<span class="mute">no earlier figure</span>`; var p = Math.round((now - was) / was * 100); return p === 0 ? html`<span class="mute">no change</span>` : html`<span class="${p < 0 ? 'bad' : 'good'}">${p > 0 ? 'up' : 'down'} ${Math.abs(p)}%</span>`; };
})();
