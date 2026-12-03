/* Teleprompter app: script editor, prompter, camera and recording, takes library,
   voice follow, phone remote (PeerJS) and Apple Watch / Shortcuts remote (ntfy.sh). */
(() => {
'use strict';

/* ================= Helpers ================= */
const $ = s => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtTime = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const fmtSize = b => b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? Math.round(b / 1e6) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const fmtDate = t => new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const PREVIEW = !!window.TP_PREVIEW;

const store = {
  load(k, d) { try { const v = localStorage.getItem('tp.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  save(k, v) { try { localStorage.setItem('tp.' + k, JSON.stringify(v)); } catch (e) {} }
};

let toastT;
function toast(msg, ms = 3200) {
  const t = $('#toast'); t.innerHTML = msg; t.classList.remove('hidden'); t.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.classList.add('hidden'), 300); }, ms);
}

/* Modal */
let modalClose = null, modalAction = null;
function openModal(html, { onClose, onAction } = {}) {
  closeModal();
  $('#modalCard').innerHTML = html; $('#modal').classList.remove('hidden');
  modalClose = onClose || null; modalAction = onAction || null;
  return $('#modalCard');
}
function closeModal() {
  if ($('#modal').classList.contains('hidden')) return;
  $$('video', $('#modalCard')).forEach(v => { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (_) {} });
  $('#modal').classList.add('hidden'); $('#modalCard').innerHTML = '';
  const f = modalClose; modalClose = modalAction = null; if (f) f();
}
const modalOpen = () => !$('#modal').classList.contains('hidden');
$('#modal').addEventListener('click', e => {
  if (e.target.id === 'modal') return closeModal();
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.a === 'close') return closeModal();
  if (modalAction) modalAction(b.dataset.a, b);
});

async function shareFile(blob, name) {
  const file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
}
const safeName = s => (s || 'script').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'script';

function loadLib(src) {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[data-lib="${src}"]`)) return res();
    const s = document.createElement('script'); s.src = src; s.dataset.lib = src;
    s.onload = res; s.onerror = () => { s.remove(); rej(new Error('Could not load ' + src)); };
    document.head.appendChild(s);
  });
}

/* ================= Settings ================= */
const small = Math.min(screen.width, screen.height) < 600;
const DEFAULTS = {
  speed: 8, size: small ? 40 : 60, width: small ? 100 : 80, line: 28, camera: 'full', dim: 45, align: 'left',
  countdown: true, mirror: false, voice: false, facing: 'user', shape: 'camera', quality: '1080',
  grid: false, look: true, lookAt: 'top', keep: true, watch: false
};
const S = Object.assign({}, DEFAULTS, store.load('settings', {}));
if (PREVIEW) { S.camera = 'off'; $('#previewNote').classList.remove('hidden'); }
const saveSettings = () => store.save('settings', S);

/* ================= Scripts ================= */
const SAMPLE = `Welcome to your teleprompter.

Press Start and the words roll up the screen while the camera shows you behind them. Keep your eyes on the yellow reading line, close to the camera, and you will look straight at your viewer.

[SMILE] Cues in square brackets show as coloured labels. **Bold words** stand out, and ==highlighted words== are hard to miss.

[SLOW] This part scrolls more slowly, for the bit that really matters. [NORMAL] Then it goes back to normal speed.

Here is a pause. [PAUSE] The words stop here until you tap the screen.

JACK: Lines that start with a name in capitals get their own colour.

SAM: Handy for interviews and scripts with two people.

Pinch to change the size of the words, swipe left or right to change the speed, and drag up or down to move around.

Press Record to film yourself. Every take is kept in Takes, where you can watch them back, compare two side by side and save the best one to your Photos.

Now replace this with your own script. Good luck!`;

let scripts = store.load('scripts', null);
if (!Array.isArray(scripts) || !scripts.length) scripts = [{ id: uid(), text: SAMPLE }];
let currentId = store.load('current', scripts[0].id);
if (!scripts.some(s => s.id === currentId)) currentId = scripts[0].id;
const current = () => scripts.find(s => s.id === currentId) || scripts[0];
const titleOf = s => (s.text.split('\n').find(l => l.trim()) || 'Untitled script').replace(/\[[^\]]*\]|\*\*|==/g, '').trim().slice(0, 48) || 'Untitled script';
const saveScripts = () => store.save('scripts', scripts);
const tgt = () => +(current().target || 0);

/* ================= Stats ================= */
let stats = store.load('stats', {});
const st = id => stats[id] || (stats[id] = { runs: 0, takes: 0, wpm: [], last: 0, tricky: {} });
const saveStats = () => store.save('stats', stats);

function renderStats() {
  const el = $('#stats'), s = stats[currentId];
  const tr = s ? Object.values(s.tricky || {}).sort((a, b) => b.n - a.n).slice(0, 5) : [];
  if (!s || (!s.runs && !s.takes && !tr.length)) {
    el.innerHTML = '<span class="muted">Rehearsal stats show here after your first run: your pace, run times, takes and the lines you trip over.</span>';
    return;
  }
  const last = s.wpm.length ? s.wpm[s.wpm.length - 1] : 0;
  const avg = s.wpm.length ? Math.round(s.wpm.reduce((a, b) => a + b, 0) / s.wpm.length) : 0;
  const paceNote = last ? (last < 120 ? 'a little slow' : last > 170 ? 'quite fast' : 'a natural pace') : '';
  el.innerHTML = `<div class="stat-row">
      <div><b>${s.runs}</b><span>rehearsals</span></div>
      <div><b>${s.takes}</b><span>takes recorded</span></div>
      <div><b>${last || '–'}</b><span>words a minute last time${paceNote ? ' (' + paceNote + ')' : ''}</span></div>
      <div><b>${avg || '–'}</b><span>average words a minute</span></div>
      <div><b>${s.last ? fmtTime(s.last) : '–'}</b><span>last full run</span></div>
    </div>` +
    (tr.length ? `<div class="tricky"><b>Lines you stumble on</b>${tr.map(t => `<div><span>“${esc(t.text)}”</span><em>${t.n}×</em></div>`).join('')}</div>` : '') +
    `<button class="link" id="clearStats">Clear stats for this script</button>`;
}
$('#stats').addEventListener('click', e => {
  if (e.target.id !== 'clearStats') return;
  if (!confirm('Clear the rehearsal stats for this script?')) return;
  delete stats[currentId]; saveStats(); renderStats();
});

/* ================= Editor ================= */
const ta = $('#script'), sel = $('#scriptSel');
function renderPicker() {
  sel.innerHTML = scripts.map(s => `<option value="${esc(s.id)}"${s.id === currentId ? ' selected' : ''}>${esc(titleOf(s))}</option>`).join('');
}
function loadScript() { ta.value = current().text; updateCount(); renderTarget(); renderStats(); refreshTakesCount(); }
const wordCount = () => (ta.value.replace(/\[[^\]\n]*\]/g, ' ').match(/[\p{L}\p{N}]\S*/gu) || []).length;
function updateCount() {
  const n = wordCount(), mins = n / 150;
  $('#count').textContent = n ? `${n} words · about ${mins < 1 ? Math.max(1, Math.round(mins * 60)) + ' seconds' : (Math.round(mins * 10) / 10) + ' minutes'} at a normal speaking pace` : '';
}
let saveT;
ta.addEventListener('input', () => {
  current().text = ta.value; updateCount(); renderTarget(true);
  clearTimeout(saveT);
  saveT = setTimeout(() => { saveScripts(); const o = sel.selectedOptions[0]; if (o) o.textContent = titleOf(current()); }, 300);
});
sel.addEventListener('change', () => { currentId = sel.value; store.save('current', currentId); loadScript(); });
function addScript(text, select = true) {
  const s = { id: uid(), text: String(text || '').replace(/\r\n?/g, '\n').trim() };
  scripts.unshift(s); if (select) currentId = s.id;
  saveScripts(); store.save('current', currentId); renderPicker(); loadScript();
  return s;
}
$('#newBtn').addEventListener('click', () => { addScript(''); ta.focus(); });
$('#delBtn').addEventListener('click', () => {
  if (!confirm(`Delete "${titleOf(current())}"? Its takes stay in Takes.`)) return;
  scripts = scripts.filter(s => s.id !== currentId);
  if (!scripts.length) scripts = [{ id: uid(), text: '' }];
  currentId = scripts[0].id; saveScripts(); store.save('current', currentId); renderPicker(); loadScript();
});

/* Formatting toolbar */
$('#fmt').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('help' in b.dataset) return showHelp();
  const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value, picked = v.slice(s, en);
  if (b.dataset.wrap) {
    const m = b.dataset.wrap, inner = picked || 'text';
    ta.setRangeText(m + inner + m, s, en, 'select');
    if (!picked) ta.setSelectionRange(s + m.length, s + m.length + inner.length);
  } else if ('speaker' in b.dataset) {
    const lineStart = v.lastIndexOf('\n', s - 1) + 1;
    const before = lineStart > 0 && v[lineStart - 1] === '\n' && lineStart > 1 && v[lineStart - 2] !== '\n' ? '\n' : '';
    ta.setRangeText(before + 'NAME: ', lineStart, lineStart, 'end');
    const at = lineStart + before.length; ta.setSelectionRange(at, at + 4);
  } else {
    const pre = s > 0 && !/\s$/.test(v.slice(0, s)) ? ' ' : '';
    ta.setRangeText(pre + b.dataset.ins + ' ', s, en, 'end');
  }
  ta.focus(); ta.dispatchEvent(new Event('input'));
});

/* Settings controls */
function bindRange(id, out, key, fmt) {
  const r = $(id), o = $(out);
  r.value = S[key]; o.textContent = fmt(S[key]);
  r.addEventListener('input', () => { S[key] = +r.value; o.textContent = fmt(S[key]); saveSettings(); });
}
bindRange('#sSpeed', '#oSpeed', 'speed', v => v);
bindRange('#sSize', '#oSize', 'size', v => v);
bindRange('#sWidth', '#oWidth', 'width', v => v + '%');
bindRange('#sLine', '#oLine', 'line', v => v + '%');
bindRange('#sDim', '#oDim', 'dim', v => v + '%');
function bindSeg(id, key, after) {
  const seg = $(id);
  const paint = () => $$('button', seg).forEach(b => b.classList.toggle('on', b.dataset.v === S[key]));
  seg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S[key] = b.dataset.v; saveSettings(); paint(); after && after(); });
  paint();
}
function bindToggle(id, key, after) {
  const t = $(id); t.checked = !!S[key];
  t.addEventListener('change', () => { S[key] = t.checked; saveSettings(); after && after(); });
}
const paintCamRows = () => {
  $('#dimRow').classList.toggle('hidden', S.camera !== 'full');
  $('#lookRow').classList.toggle('hidden', !S.look);
};
bindSeg('#segCam', 'camera', paintCamRows);
bindSeg('#segAlign', 'align');
bindSeg('#segShape', 'shape');
bindSeg('#segQuality', 'quality');
bindSeg('#segLookAt', 'lookAt');
bindToggle('#tCount', 'countdown');
bindToggle('#tMirror', 'mirror');
bindToggle('#tGrid', 'grid');
bindToggle('#tLook', 'look', paintCamRows);
bindToggle('#tKeep', 'keep');
paintCamRows();
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR && !PREVIEW) bindToggle('#tVoice', 'voice'); else { $('#voiceRow').classList.add('hidden'); S.voice = false; }

/* Target time (stored per script) */
function parseTime(v) {
  v = String(v).trim().toLowerCase(); if (!v || v === 'off') return 0;
  let m = v.match(/^(\d+)\s*[:.]\s*(\d{1,2})$/); if (m) return +m[1] * 60 + +m[2];
  m = v.match(/^(\d+)\s*m(?:in)?s?\s*(?:(\d+)\s*s(?:ec)?s?)?$/); if (m) return +m[1] * 60 + (+m[2] || 0);
  m = v.match(/^(\d+)\s*s(?:ec(?:ond)?s?)?$/); if (m) return +m[1];
  m = v.match(/^(\d+(?:\.\d+)?)$/); if (m) return +m[1] <= 15 ? Math.round(+m[1] * 60) : Math.round(+m[1]);
  return NaN;
}
function renderTarget(keepInput) {
  const t = tgt(), inp = $('#target');
  if (!keepInput) inp.value = t ? fmtTime(t) : '';
  const n = wordCount();
  if (t && n) {
    const wpm = Math.round(n / (t / 60));
    $('#targetHint').textContent = `${fmtTime(t)} for ${n} words is ${wpm} words a minute${wpm > 175 ? ', which is fast' : wpm < 110 ? ', which is slow' : ''}. The speed setting is ignored.`;
  } else $('#targetHint').textContent = 'Sets the speed so you finish on time. Leave empty to set the speed yourself.';
}
$('#target').addEventListener('change', () => {
  const t = parseTime($('#target').value);
  if (Number.isNaN(t)) { toast('Type a time like 1:30 or 90s'); renderTarget(); return; }
  current().target = t; saveScripts(); renderTarget();
});

/* ================= Script formatting parser ================= */
const SPK = ['#64d2ff', '#ffb340', '#da8fff', '#5de07a', '#ff7a9a', '#9ab8ff'];
const CUE_TYPES = { PAUSE: 'pause', STOP: 'pause', WAIT: 'pause', SLOW: 'slow', SLOWER: 'slow', 'SLOW DOWN': 'slow',
  FAST: 'fast', FASTER: 'fast', 'SPEED UP': 'fast', NORMAL: 'normal', 'NORMAL SPEED': 'normal' };
const SPK_RE = /^([A-Z][A-Z0-9 .'&-]{0,23}):[ \t]+/;
function parseScript(text) {
  const blocks = []; let cur = null;
  for (const line of String(text).replace(/\r\n?/g, '\n').split('\n')) {
    if (!line.trim()) { cur = null; continue; }
    if (!cur || SPK_RE.test(line)) { cur = []; blocks.push(cur); }
    cur.push(line.trim());
  }
  const speakers = {}; let html = '';
  for (const b of blocks) {
    let body = b.join('\n'), attrs = '', pre = '';
    const m = body.match(SPK_RE);
    if (m) {
      const name = m[1].trim(), key = name.toUpperCase();
      if (!(key in speakers)) speakers[key] = SPK[Object.keys(speakers).length % SPK.length];
      const c = speakers[key];
      attrs = ` class="sp" style="--spk:${c}"`; pre = `<span class="spk" style="color:${c}">${esc(name)}</span>`;
      body = body.slice(m[0].length);
    }
    let bold = false, hl = false, out = '';
    body.replace(/(\[[^\]\n]{1,40}\])|(\n)|([ \t]+)|([^\s[]+|\[)/g, (all, cue, nl, sp, word) => {
      if (cue) {
        const label = cue.slice(1, -1).trim(), type = CUE_TYPES[label.toUpperCase()] || 'note';
        out += `<span class="cue c-${type}" data-cue="${type}">${esc(label)}</span>`;
      } else if (nl) out += '<br>';
      else if (sp) out += ' ';
      else if (word) {
        let w = word, closeB = false, closeH = false;
        for (;;) {
          if (w.startsWith('**')) { bold = !bold; w = w.slice(2); }
          else if (w.startsWith('==')) { hl = !hl; w = w.slice(2); }
          else break;
        }
        for (;;) {
          const mm = w.match(/(\*\*|==)([^\p{L}\p{N}*=]*)$/u);
          if (!mm || mm.index === 0) break;
          w = w.slice(0, mm.index) + mm[2];
          if (mm[1] === '**') closeB = !closeB; else closeH = !closeH;
        }
        if (w) out += `<span class="w${bold ? ' b' : ''}${hl ? ' hl' : ''}">${esc(w)}</span>`;
        if (closeB) bold = !bold;
        if (closeH) hl = !hl;
      }
      return '';
    });
    if (!out.replace(/<br>| /g, '') && !pre) continue;
    html += `<p${attrs}>${pre}${out}</p>`;
  }
  return html;
}

/* ================= Prompter engine ================= */
const P = $('#prompter'), stage = $('#stage'), textEl = $('#text'), marker = $('#marker');
const cam = $('#cam'), camBox = $('#camBox'), frameCanvas = $('#frame'), timerEl = $('#timer');
let pos = 0, playing = false, counting = false, started = false, lastT = 0, raf = 0, textH = 1;
let words = [], norms = [], tops = [], pauseTops = [], zones = [];
let dragging = false, elapsed = 0, runActive = false, uiTick = 0, skipped = 0;
const inPrompter = () => !P.classList.contains('hidden');

function buildText() {
  const html = parseScript(current().text);
  textEl.innerHTML = (html || '<p><span class="w">Your</span> <span class="w">script</span> <span class="w">is</span> <span class="w">empty.</span></p>') + '<div class="end">— End —</div>';
  words = $$('.w', textEl);
  norms = words.map(w => norm(w.textContent));
  markTricky();
  applyStyle();
}
function applyStyle() {
  textEl.style.fontSize = S.size + 'px';
  textEl.style.textAlign = S.align;
  textEl.style.width = S.width + '%';
  stage.classList.toggle('mirror', !!S.mirror);
  P.style.setProperty('--dim', S.dim / 100);
  P.classList.toggle('cam-full', S.camera === 'full');
  P.classList.toggle('cam-window', S.camera === 'window');
  P.classList.toggle('cam-off', S.camera === 'off');
  $('#spdOut').textContent = tgt() ? 'Auto' : S.speed;
  measure();
}
const lineH = () => S.size * 1.38;
const lineY = () => stage.clientHeight * S.line / 100;
function measure() {
  const last = words[words.length - 1];
  textH = Math.max(1, last ? last.offsetTop + last.offsetHeight : 1);
  tops = words.map(w => w.offsetTop);
  pauseTops = $$('.cue.c-pause', textEl).map(c => c.offsetTop + lineH() * 0.5);
  zones = [];
  for (const p of $$('p', textEl)) {
    let z = null; const end = p.offsetTop + p.offsetHeight;
    for (const c of $$('.cue', p)) {
      const t = c.dataset.cue;
      if (t !== 'slow' && t !== 'fast' && t !== 'normal') continue;
      if (z) { z.b = c.offsetTop; zones.push(z); z = null; }
      if (t !== 'normal') z = { a: c.offsetTop, b: end, m: t === 'slow' ? 0.6 : 1.5 };
    }
    if (z) zones.push(z);
  }
  marker.style.top = (lineY() - lineH() * 0.12) + 'px';
  marker.style.height = (lineH() * 1.05) + 'px';
}
function wordIndexAt(p) {
  let lo = 0, hi = tops.length - 1, ans = 0;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (tops[mid] <= p + 2) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
  return ans;
}
const zoneMult = p => { for (const z of zones) if (p >= z.a && p < z.b) return z.m; return 1; };
const basePace = () => S.speed * S.size * 0.075;
function currentPace() {
  let p = basePace();
  const t = tgt();
  if (t > 0) {
    const avg = textH / t, remT = t - elapsed, remD = textH - pos;
    p = clamp(remT > 1 ? remD / remT : avg * 3, avg * 0.3, avg * 3);
  }
  return p * zoneMult(pos);
}
function render() {
  textEl.style.transform = `translate3d(0,${(lineY() - pos).toFixed(2)}px,0)`;
  $('#progress').style.width = clamp(pos / textH * 100, 0, 100) + '%';
}
function tick(t) {
  const dt = lastT ? Math.min(0.1, (t - lastT) / 1000) : 0; lastT = t;
  if (playing) {
    elapsed += dt;
    if (!dragging) {
      if (S.voice) {
        if (voiceTarget != null) pos += (voiceTarget - pos) * Math.min(1, dt * 5);
      } else {
        const prev = pos;
        pos += currentPace() * dt;
        for (const pt of pauseTops) {
          if (prev < pt && pos >= pt) { pos = pt; pause(); toast('Pause. Tap the words to carry on.', 2500); break; }
        }
        if (pos >= textH) { pos = textH; pause(); finishRun(true); }
      }
    }
  }
  render();
  updateMeter();
  if (++uiTick % 8 === 0) { updateTimer(); updateVoiceTag(); }
  raf = requestAnimationFrame(tick);
}
function updateTimer() {
  if (!started && !elapsed) { timerEl.classList.add('hidden'); return; }
  timerEl.classList.remove('hidden');
  const t = tgt();
  let html = fmtTime(elapsed);
  if (t > 0) {
    html += ' / ' + fmtTime(t);
    const diff = (pos / textH) * t - elapsed;
    const cls = Math.abs(diff) < 2 ? 'ok' : diff > 0 ? 'ahead' : 'behind';
    html += `<em class="${cls}">${cls === 'ok' ? 'on time' : Math.round(Math.abs(diff)) + 's ' + cls}</em>`;
  } else if (!S.voice && pos < textH) {
    html += `<em>${fmtTime((textH - pos) / Math.max(1, currentPace()))} left</em>`;
  }
  timerEl.innerHTML = html;
}
function setPlayingUI() {
  P.classList.toggle('playing', playing);
  $('#icPlay').classList.toggle('hidden', playing);
  $('#icPause').classList.toggle('hidden', !playing);
  $('#play').setAttribute('aria-label', playing ? 'Pause' : 'Play');
}
function countdown() {
  return new Promise(res => {
    if (!S.countdown) return res(true);
    counting = true;
    const cd = $('#countdown'); let n = 3;
    const step = () => {
      if (!counting) { cd.innerHTML = ''; return res(false); }
      if (n === 0) { cd.innerHTML = ''; counting = false; return res(true); }
      cd.innerHTML = `<span>${n}</span>`; n--; setTimeout(step, 900);
    };
    step();
  });
}
async function play() {
  if (playing || counting) return;
  if (pos >= textH - 1) restart();
  if (!started) {
    const ok = await countdown(); if (!ok) return;
    started = true;
    if (pos < 5) { runActive = true; elapsed = 0; skipped = 0; }
  }
  playing = true; lastT = 0; setPlayingUI();
  if (S.voice) startVoice();
  sendState();
}
function pause() {
  counting = false; playing = false; setPlayingUI();
  stopVoice(); sendState();
}
const toggle = () => (playing || counting) ? pause() : play();
function restart() {
  finishRun(false);
  pos = 0; started = false; elapsed = 0; vIndex = 0; said = 0; voiceTarget = 0; stumbledThisRun.clear();
  words.forEach(w => w.classList.remove('said', 'now'));
  sendState();
}
function finishRun(completed) {
  if (!runActive) return;
  runActive = false;
  const read = completed ? words.length : wordIndexAt(pos) + 1;
  if (elapsed < 5 || read < 10) return;
  const s = st(currentId), wpm = Math.round(read / (elapsed / 60));
  const fair = skipped < textH * 0.15 && wpm >= 40 && wpm <= 320;
  s.runs++;
  if (fair) { s.wpm.push(wpm); s.wpm = s.wpm.slice(-20); }
  if (completed && fair) s.last = Math.round(elapsed);
  saveStats();
  if (completed && fair) toast(`Finished in ${fmtTime(elapsed)} at ${wpm} words a minute`, 5000);
}
function setSpeed(v, quiet) {
  S.speed = clamp(v, 1, 30);
  $('#sSpeed').value = S.speed; $('#oSpeed').textContent = S.speed;
  $('#spdOut').textContent = tgt() ? 'Auto' : S.speed;
  saveSettings();
  if (tgt() && !quiet) toast('Your target time is setting the speed. Clear it in the settings to set the speed yourself.');
  sendState();
}
function setSize(v) {
  const idx = wordIndexAt(pos);
  S.size = clamp(v, 24, 140); $('#sSize').value = S.size; $('#oSize').textContent = S.size; saveSettings();
  applyStyle(); pos = tops[idx] || 0;
  if (S.voice) voiceTarget = tops[vIndex] || 0;
  sendState();
}
function nudge(dir) {
  const np = clamp(pos + dir * stage.clientHeight * 0.3, 0, textH);
  if (np > pos) skipped += np - pos;
  pos = np;
  if (S.voice) { voiceTarget = pos; syncVoiceIndex(); }
}
$('#play').addEventListener('click', toggle);
$('#spdUp').addEventListener('click', () => setSpeed(S.speed + 1));
$('#spdDn').addEventListener('click', () => setSpeed(S.speed - 1));
$('#szUp').addEventListener('click', () => setSize(S.size + 4));
$('#szDn').addEventListener('click', () => setSize(S.size - 4));
$('#restartBtn').addEventListener('click', () => { pause(); restart(); });

/* ================= Gestures: tap, drag, swipe, pinch ================= */
const ptrs = new Map();
let gMode = null, g0 = {}, sizeT = 0, pendingSize = 0;
stage.addEventListener('pointerdown', e => {
  try { stage.setPointerCapture(e.pointerId); } catch (_) {}
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) { gMode = 'pending'; g0 = { x: e.clientX, y: e.clientY, pos, speed: S.speed, t: Date.now() }; dragging = true; }
  else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    gMode = 'pinch'; g0.dist = Math.hypot(a.x - b.x, a.y - b.y) || 1; g0.size = S.size; pos = g0.pos;
  }
});
stage.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (gMode === 'pinch' && ptrs.size >= 2) {
    const [a, b] = [...ptrs.values()];
    const ns = clamp(Math.round(g0.size * Math.hypot(a.x - b.x, a.y - b.y) / g0.dist / 2) * 2, 24, 140);
    if (ns !== S.size) { pendingSize = ns; if (!sizeT) sizeT = setTimeout(() => { sizeT = 0; setSize(pendingSize); }, 70); }
    return;
  }
  if (ptrs.size !== 1) return;
  const dx = e.clientX - g0.x, dy = e.clientY - g0.y;
  if (gMode === 'pending') {
    if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) gMode = 'scroll';
    else if (Math.abs(dx) > 18) gMode = 'speed';
  }
  if (gMode === 'scroll') { const np = clamp(g0.pos - dy, 0, textH); if (np > pos) skipped += np - pos; pos = np; if (S.voice) { voiceTarget = pos; syncVoiceIndex(); } }
  else if (gMode === 'speed') {
    if (tgt()) { if (!g0.warned) { g0.warned = true; setSpeed(S.speed); } return; }
    const ns = clamp(g0.speed + Math.round(dx / 40), 1, 30);
    if (ns !== S.speed) { setSpeed(ns, true); toast('Speed ' + ns, 900); }
  }
});
function endPtr(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (ptrs.size === 0) {
    const tap = gMode === 'pending' && e.type === 'pointerup' && Date.now() - g0.t < 500;
    gMode = null; dragging = false;
    if (tap) toggle();
  } else if (gMode === 'pinch') gMode = 'done';
}
stage.addEventListener('pointerup', endPtr);
stage.addEventListener('pointercancel', endPtr);
stage.addEventListener('wheel', e => {
  e.preventDefault();
  if (e.ctrlKey) { setSize(S.size - Math.sign(e.deltaY) * 2); return; }
  pos = clamp(pos + e.deltaY, 0, textH);
  if (S.voice) { voiceTarget = pos; syncVoiceIndex(); }
}, { passive: false });
['gesturestart', 'gesturechange'].forEach(n => document.addEventListener(n, e => { if (inPrompter()) e.preventDefault(); }));

/* Keyboard and page-turner pedals */
document.addEventListener('keydown', e => {
  if (!inPrompter() || modalOpen()) return;
  switch (e.key) {
    case ' ': case 'Enter': e.preventDefault(); toggle(); break;
    case 'ArrowDown': case 'PageDown': e.preventDefault(); nudge(1); break;
    case 'ArrowUp': case 'PageUp': e.preventDefault(); nudge(-1); break;
    case 'ArrowRight': case '+': case '=': e.preventDefault(); setSpeed(S.speed + 1); break;
    case 'ArrowLeft': case '-': e.preventDefault(); setSpeed(S.speed - 1); break;
    case 'Home': e.preventDefault(); pause(); restart(); break;
    case 'r': case 'R': e.preventDefault(); recorder ? stopRec() : startRec(); break;
    case 'Escape': e.preventDefault(); closePrompter(); break;
  }
});

/* ================= Camera, framing and guides ================= */
const QUAL = { '720': [1280, 720, 5e6], '1080': [1920, 1080, 10e6], '4k': [3840, 2160, 35e6] };
const SHAPES = { '9:16': 9 / 16, '4:5': 4 / 5, '1:1': 1, '16:9': 16 / 9 };
let camStream = null, framed = false, crop = null, fctx = null, drawToken = 0;
const gum = c => navigator.mediaDevices.getUserMedia(c);

async function startCamera() {
  stopCamera();
  if (S.camera === 'off') { layoutGuides(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast(PREVIEW ? 'The camera is off in this preview.' : 'The camera needs Safari or Chrome and a secure (https) address.', 5000); return;
  }
  const [w, h] = QUAL[S.quality] || QUAL['1080'];
  try {
    try { camStream = await gum({ video: { facingMode: S.facing, width: { ideal: w }, height: { ideal: h }, frameRate: { ideal: 30 } }, audio: false }); }
    catch (e) { if (e.name === 'OverconstrainedError') camStream = await gum({ video: { facingMode: S.facing }, audio: false }); else throw e; }
  } catch (err) {
    camStream = null;
    const n = err && err.name;
    toast(PREVIEW ? 'The camera is off in this preview. It works in Safari on your iPhone or iPad.'
      : (n === 'NotAllowedError' || n === 'SecurityError') ? 'Camera access was blocked. On iPhone or iPad, go to Settings › Safari › Camera and choose Allow, then try again.'
      : (n === 'NotFoundError' || n === 'OverconstrainedError') ? 'No camera was found, so the words will show on a black screen.'
      : 'The camera could not start. Close other apps using it, then go back to the script and press Start again.', 6000);
    layoutGuides(); return;
  }
  if (!inPrompter()) { stopCamera(); return; }
  cam.srcObject = camStream;
  camBox.classList.toggle('mirror', S.facing === 'user');
  await new Promise(res => { if (cam.readyState >= 1) return res(); cam.onloadedmetadata = () => res(); setTimeout(res, 3000); });
  cam.play().catch(() => {});
  setupFrame();
}
function stopCamera() {
  if (camStream) camStream.getTracks().forEach(t => t.stop());
  camStream = null; cam.srcObject = null; framed = false; drawToken++;
  camBox.classList.remove('framed');
}
cam.addEventListener('resize', () => { if (camStream) setupFrame(); });

function setupFrame() {
  const r = SHAPES[S.shape] || 0, vw = cam.videoWidth, vh = cam.videoHeight;
  framed = !!(r && vw && vh && camStream);
  camBox.classList.toggle('framed', framed);
  if (framed) {
    let cw = vw, ch = vw / r; if (ch > vh) { ch = vh; cw = vh * r; }
    crop = { x: (vw - cw) / 2, y: (vh - ch) / 2, w: cw, h: ch };
    if (!(recorder && recCanvasTrack)) {
      const sc = Math.min(1, (QUAL[S.quality] || QUAL['1080'])[0] / Math.max(cw, ch));
      frameCanvas.width = Math.max(2, Math.round(cw * sc / 2) * 2);
      frameCanvas.height = Math.max(2, Math.round(ch * sc / 2) * 2);
    }
    fctx = frameCanvas.getContext('2d');
    P.style.setProperty('--cam-ar', `${frameCanvas.width}/${frameCanvas.height}`);
    startDrawing();
  } else {
    drawToken++;
    if (vw) P.style.setProperty('--cam-ar', `${vw}/${vh}`);
  }
  layoutGuides();
}
function startDrawing() {
  const my = ++drawToken;
  const loop = () => {
    if (my !== drawToken || !framed) return;
    if (cam.readyState >= 2 && fctx && crop) {
      try { fctx.drawImage(cam, crop.x, crop.y, crop.w, crop.h, 0, 0, frameCanvas.width, frameCanvas.height); } catch (_) {}
    }
    if (cam.requestVideoFrameCallback) cam.requestVideoFrameCallback(loop); else requestAnimationFrame(loop);
  };
  loop();
}
function layoutGuides() {
  const g = $('#grid');
  g.classList.toggle('hidden', !S.grid || S.camera === 'off' || !camStream);
  const box = camBox.getBoundingClientRect();
  const r = { x: 0, y: 0, w: box.width, h: box.height };
  if (framed && S.camera === 'full' && box.height) {
    const ar = frameCanvas.width / frameCanvas.height;
    if (box.width / box.height > ar) { r.h = box.height; r.w = r.h * ar; r.x = (box.width - r.w) / 2; }
    else { r.w = box.width; r.h = r.w / ar; r.y = (box.height - r.h) / 2; }
  }
  Object.assign(g.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  const look = $('#look');
  look.className = 'at-' + S.lookAt + (S.look ? '' : ' hidden');
}
$('#flipBtn').addEventListener('click', async () => {
  if (recorder) { toast('Stop recording before switching camera'); return; }
  if (S.camera === 'off') { toast('Turn on “See myself” in the script settings to use the camera'); return; }
  S.facing = S.facing === 'user' ? 'environment' : 'user'; saveSettings(); await startCamera();
});
/* Drag the small camera window */
(() => {
  let sx, sy, ox, oy, on = false;
  camBox.addEventListener('pointerdown', e => {
    if (S.camera !== 'window') return;
    on = true; const r = camBox.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
    try { camBox.setPointerCapture(e.pointerId); } catch (_) {}
  });
  camBox.addEventListener('pointermove', e => {
    if (!on) return;
    const r = camBox.getBoundingClientRect();
    Object.assign(camBox.style, { left: clamp(ox + e.clientX - sx, 0, innerWidth - r.width) + 'px', top: clamp(oy + e.clientY - sy, 0, innerHeight - r.height) + 'px', right: 'auto' });
  });
  const up = () => { on = false; };
  camBox.addEventListener('pointerup', up); camBox.addEventListener('pointercancel', up);
})();

/* ================= Microphone level meter ================= */
let micStream = null, micCheck = false, actx = null, analyser = null, clipUntil = 0;
const meterBuf = new Float32Array(2048);
async function ensureMic() {
  if (micStream && micStream.getAudioTracks().some(t => t.readyState === 'live')) return micStream;
  micStream = await gum({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') await actx.resume();
    const src = actx.createMediaStreamSource(micStream);
    analyser = actx.createAnalyser(); analyser.fftSize = 2048; src.connect(analyser);
  } catch (_) { analyser = null; }
  $('#micBtn').classList.add('live');
  return micStream;
}
function releaseMic() {
  if (recorder || micCheck) return;
  if (micStream) micStream.getTracks().forEach(t => t.stop());
  micStream = null; analyser = null;
  const b = $('#micBtn'); b.classList.remove('live', 'clip', 'quiet'); b.style.setProperty('--lvl', '0%');
}
function updateMeter() {
  if (!analyser || !analyser.getFloatTimeDomainData) return;
  analyser.getFloatTimeDomainData(meterBuf);
  let peak = 0, sum = 0;
  for (let i = 0; i < meterBuf.length; i++) { const v = meterBuf[i]; sum += v * v; const a = v < 0 ? -v : v; if (a > peak) peak = a; }
  const db = 20 * Math.log10(Math.sqrt(sum / meterBuf.length) || 1e-8);
  const lvl = clamp((db + 55) / 50, 0, 1);
  if (peak > 0.97) clipUntil = Date.now() + 1200;
  const b = $('#micBtn');
  b.style.setProperty('--lvl', Math.round(lvl * 100) + '%');
  b.classList.toggle('clip', Date.now() < clipUntil);
  b.classList.toggle('quiet', lvl < 0.15);
}
$('#micBtn').addEventListener('click', async () => {
  if (recorder) { toast('The microphone level shows while you record. Red means too loud.'); return; }
  micCheck = !micCheck;
  if (micCheck) {
    try { await ensureMic(); toast('Mic check: the button fills green as you speak. Grey is too quiet, red is too loud.', 4500); }
    catch (e) { micCheck = false; toast(PREVIEW ? 'The microphone is off in this preview.' : 'Microphone access was blocked. Allow it in Settings › Safari › Microphone.', 5000); }
  } else releaseMic();
});

/* ================= Recording ================= */
let recorder = null, chunks = [], recStart = 0, recTimer = 0, recType = '', recCanvasTrack = null;
function pickType() {
  if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
  return ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    .find(t => MediaRecorder.isTypeSupported(t)) || '';
}
function recUI(on) {
  P.classList.toggle('recording', on);
  $('#recLbl').textContent = on ? 'Stop' : 'Record';
  $('#recTime').classList.toggle('hidden', !on);
  if (!on) $('#recTime').textContent = '0:00';
}
async function startRec() {
  if (recorder) return;
  if (PREVIEW) { toast('Recording is off in this preview. It works in Safari on your iPhone or iPad.'); return; }
  if (!window.MediaRecorder) { toast('This browser cannot record video. Please update iOS or iPadOS.'); return; }
  if (!camStream) {
    if (S.camera === 'off') { toast('Turn on “See myself” in the script settings to record'); return; }
    await startCamera(); if (!camStream) return;
  }
  let mic = null;
  try { mic = await ensureMic(); } catch (e) { toast('Microphone blocked, so this recording will have no sound.', 4500); }
  let vTrack = camStream.getVideoTracks()[0];
  if (framed) {
    if (frameCanvas.captureStream) { recCanvasTrack = frameCanvas.captureStream(30).getVideoTracks()[0]; vTrack = recCanvasTrack; }
    else toast('This browser cannot crop video, so the whole camera picture is recorded.', 4500);
  }
  const stream = new MediaStream([vTrack, ...(mic ? mic.getAudioTracks() : [])]);
  recType = pickType();
  const bits = (QUAL[S.quality] || QUAL['1080'])[2];
  let r;
  try { r = new MediaRecorder(stream, recType ? { mimeType: recType, videoBitsPerSecond: bits, audioBitsPerSecond: 128000 } : undefined); }
  catch (e) { r = new MediaRecorder(stream); }
  recorder = r; chunks = [];
  r.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  r.onstop = finishRec;
  if (!playing) { await play(); }
  if (recorder !== r) return;
  if (!playing) { recorder = null; cleanupRec(); return; }
  r.start(1000);
  recStart = Date.now(); recUI(true);
  recTimer = setInterval(() => { $('#recTime').textContent = fmtTime((Date.now() - recStart) / 1000); }, 250);
  sendState();
}
function stopRec() {
  if (!recorder) return;
  clearInterval(recTimer); recUI(false);
  if (recorder.state !== 'inactive') recorder.stop();
  else { recorder = null; cleanupRec(); if (counting) pause(); }
}
function cleanupRec() {
  if (recCanvasTrack) { recCanvasTrack.stop(); recCanvasTrack = null; }
  releaseMic(); sendState();
}
function grabThumb() {
  try {
    const src = framed ? frameCanvas : cam;
    const sw = framed ? frameCanvas.width : cam.videoWidth, sh = framed ? frameCanvas.height : cam.videoHeight;
    if (!sw || !sh) return '';
    const c = document.createElement('canvas'); c.width = 320; c.height = Math.round(320 * sh / sw);
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.7);
  } catch (_) { return ''; }
}
async function finishRec() {
  const type = (recorder && recorder.mimeType) || recType || 'video/mp4';
  recorder = null;
  const duration = (Date.now() - recStart) / 1000;
  const thumb = grabThumb();
  cleanupRec(); pause();
  if (!chunks.length) { toast('Nothing was recorded'); return; }
  const blob = new Blob(chunks, { type: type.split(';')[0] }); chunks = [];
  const meta = { id: uid(), created: Date.now(), scriptId: currentId, title: titleOf(current()), duration, mime: blob.type, size: blob.size,
    thumb, star: false, shape: framed ? S.shape : 'camera', quality: S.quality };
  let saved = false;
  if (S.keep) {
    try { await DB.put(meta, blob); saved = true; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
    catch (e) { toast('This take could not be kept on the device (storage may be full). Save it now.', 6000); }
  }
  st(currentId).takes++; saveStats(); refreshTakesCount();
  openTakeViewer(meta, blob, { fresh: true, saved });
}
$('#recBtn').addEventListener('click', () => recorder ? stopRec() : startRec());

/* ================= Takes library (IndexedDB) ================= */
const DB = (() => {
  let opening;
  const open = () => opening || (opening = new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error('No storage'));
    const r = indexedDB.open('teleprompter', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('meta', { keyPath: 'id' }); d.createObjectStore('blobs'); };
    r.onsuccess = () => res(r.result); r.onerror = () => { opening = null; rej(r.error); };
  }));
  const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const write = async (fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(['meta', 'blobs'], 'readwrite'); fn(t); t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('Aborted')); }); };
  return {
    async put(meta, blob) {
      if (!blob) return write(t => t.objectStore('meta').put(meta));
      try { await write(t => { t.objectStore('meta').put(meta); t.objectStore('blobs').put(blob, meta.id); }); }
      catch (e) { const buf = await blob.arrayBuffer(); await write(t => { t.objectStore('meta').put(meta); t.objectStore('blobs').put({ buf, type: blob.type }, meta.id); }); }
    },
    async list() { const d = await open(); return req(d.transaction('meta').objectStore('meta').getAll()); },
    async blob(id) { const d = await open(); const v = await req(d.transaction('blobs').objectStore('blobs').get(id)); return v instanceof Blob ? v : v && v.buf ? new Blob([v.buf], { type: v.type }) : null; },
    async del(id) { return write(t => { t.objectStore('meta').delete(id); t.objectStore('blobs').delete(id); }); }
  };
})();
const takeName = m => `${safeName(m.title)}-${new Date(m.created).toISOString().slice(0, 16).replace(/[T:]/g, '-')}.${/mp4/.test(m.mime) ? 'mp4' : 'webm'}`;
async function refreshTakesCount() {
  try {
    const n = (await DB.list()).filter(t => t.scriptId === currentId).length;
    $('#takesCount').textContent = n; $('#takesCount').classList.toggle('hidden', !n);
  } catch (_) {}
}
function openTakeViewer(meta, blob, opts = {}) {
  const url = URL.createObjectURL(blob);
  const kept = opts.saved || !opts.fresh;
  const starLabel = () => meta.star ? '★ Best take' : '☆ Mark as best';
  openModal(`<h2>${opts.fresh ? 'Your take' : esc(meta.title)}</h2>
    <video playsinline controls src="${url}"></video>
    <p class="muted">${esc(fmtDate(meta.created))} · ${fmtTime(meta.duration)} · ${fmtSize(meta.size)}${opts.fresh && kept ? ' · kept in Takes' : ''}</p>
    <p class="muted">Tap <b>Save or share</b>, then <b>Save Video</b> to put it in your Photos.</p>
    <div class="acts">
      <button class="primary" data-a="share">Save or share</button>
      ${kept ? `<button class="second" data-a="star">${starLabel()}</button>` : ''}
      <button class="second danger" data-a="del">Delete</button>
      <button class="second" data-a="close">Done</button>
    </div>`, {
    onClose: () => { URL.revokeObjectURL(url); if (!$('#takes').classList.contains('hidden')) renderTakes(); },
    onAction: async (a, btn) => {
      if (a === 'share') shareFile(blob, takeName(meta));
      else if (a === 'star') { meta.star = !meta.star; btn.textContent = starLabel(); try { await DB.put(meta); } catch (_) {} }
      else if (a === 'del') {
        if (!confirm('Delete this take?')) return;
        if (kept) { try { await DB.del(meta.id); } catch (_) {} }
        refreshTakesCount(); closeModal();
      }
    }
  });
}
let takesFilter = 'script', cmpMode = false, cmpSel = [];
function showTakes() { cmpMode = false; cmpSel = []; $('#cmpBtn').textContent = 'Compare'; show('takes'); renderTakes(); }
async function renderTakes() {
  const list = $('#takesList');
  let all;
  try { all = await DB.list(); }
  catch (e) { list.innerHTML = '<p class="empty">Takes can’t be stored in this browser.</p>'; return; }
  all.sort((a, b) => b.created - a.created);
  const shown = takesFilter === 'script' ? all.filter(t => t.scriptId === currentId) : all;
  let info = `${shown.length} take${shown.length === 1 ? '' : 's'}${takesFilter === 'script' ? ' for “' + esc(titleOf(current())) + '”' : ''}`;
  try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e.usage != null) info += ` · ${fmtSize(e.usage)} used on this device`; } } catch (_) {}
  if (cmpMode) info += ' · <b>Tap two takes to compare</b>';
  $('#takesInfo').innerHTML = info;
  if (!shown.length) { list.innerHTML = '<p class="empty">No takes yet.<br>Press Record in the prompter and every take will be kept here.</p>'; return; }
  list.innerHTML = shown.map(t => `<button class="take${cmpSel.includes(t.id) ? ' sel' : ''}" data-id="${esc(t.id)}">
      <div class="thumb">${t.thumb && t.thumb.startsWith('data:image/') ? `<img src="${esc(t.thumb)}" alt="">` : ''}
        <span class="dur">${fmtTime(t.duration)}</span>${t.star ? '<span class="star">★ Best</span>' : ''}${cmpMode ? '<span class="chk"></span>' : ''}</div>
      <div class="tmeta"><b>${esc(t.title)}</b><span>${esc(fmtDate(t.created))} · ${fmtSize(t.size)}</span></div></button>`).join('');
}
$('#takesList').addEventListener('click', async e => {
  const c = e.target.closest('.take'); if (!c) return;
  const id = c.dataset.id;
  if (cmpMode) {
    cmpSel = cmpSel.includes(id) ? cmpSel.filter(x => x !== id) : [...cmpSel, id].slice(-2);
    if (cmpSel.length === 2) { const ids = cmpSel; cmpSel = []; renderTakes(); openCompare(ids); } else renderTakes();
    return;
  }
  const meta = (await DB.list()).find(t => t.id === id);
  const blob = await DB.blob(id);
  if (!meta || !blob) { toast('That take could not be opened'); return; }
  openTakeViewer(meta, blob);
});
async function openCompare(ids) {
  const all = await DB.list();
  const metas = ids.map(id => all.find(t => t.id === id));
  const blobs = await Promise.all(ids.map(id => DB.blob(id)));
  if (metas.some(m => !m) || blobs.some(b => !b)) { toast('Those takes could not be opened'); return; }
  const urls = blobs.map(b => URL.createObjectURL(b));
  const card = openModal(`<h2>Compare takes</h2>
    <div class="cmp">${metas.map((m, i) => `<figure><video playsinline controls ${i ? 'muted' : ''} src="${urls[i]}"></video>
      <figcaption>${esc(fmtDate(m.created))} · ${fmtTime(m.duration)}${m.star ? ' · ★ Best' : ''}</figcaption></figure>`).join('')}</div>
    <p class="muted">Both play together. You hear one at a time: tap <b>Swap sound</b> to switch.</p>
    <div class="acts"><button class="primary" data-a="play">Play both</button><button class="second" data-a="pause">Pause</button>
      <button class="second" data-a="swap">Swap sound</button><button class="second" data-a="close">Done</button></div>`, {
    onClose: () => urls.forEach(u => URL.revokeObjectURL(u)),
    onAction: a => {
      const vs = $$('video', card);
      if (a === 'play') vs.forEach(v => { v.currentTime = 0; v.play().catch(() => {}); });
      else if (a === 'pause') vs.forEach(v => v.pause());
      else if (a === 'swap') vs.forEach(v => { v.muted = !v.muted; });
    }
  });
}
$('#takesBtn').addEventListener('click', showTakes);
$('#takesBack').addEventListener('click', () => { show('editor'); refreshTakesCount(); });
$('#takesFilter').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  takesFilter = b.dataset.v; $$('#takesFilter button').forEach(x => x.classList.toggle('on', x === b)); renderTakes();
});
$('#cmpBtn').addEventListener('click', () => {
  cmpMode = !cmpMode; cmpSel = []; $('#cmpBtn').textContent = cmpMode ? 'Cancel' : 'Compare'; renderTakes();
});

/* ================= Follow my voice ================= */
const NUMW = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve' };
function norm(w) { w = String(w).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ''); return NUMW[w] || w; }
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function sim(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const L = Math.min(a.length, b.length);
  if (L < 4) return 0;
  if (L >= 5 && a.slice(0, 5) === b.slice(0, 5)) return 0.8;
  return lev(a, b) <= (Math.max(a.length, b.length) >= 7 ? 2 : 1) ? 0.8 : 0;
}
let rec = null, voiceOn = false, vIndex = 0, voiceTarget = null, said = 0, lastHeard = 0, lastProgress = 0, stallAt = -1;
const stumbledThisRun = new Set();
function startVoice() {
  if (!SR || voiceOn) return;
  voiceOn = true; lastProgress = Date.now();
  rec = new SR();
  rec.continuous = true; rec.interimResults = true; rec.lang = navigator.language || 'en-GB';
  rec.onresult = e => {
    lastHeard = Date.now();
    let t = '';
    for (let i = Math.max(0, e.results.length - 3); i < e.results.length; i++) t += ' ' + e.results[i][0].transcript;
    follow(t);
    if (Date.now() - lastProgress > 4000 && stallAt !== vIndex && vIndex > 0) { stallAt = vIndex; markStumble(vIndex); }
  };
  rec.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      voiceOn = false; pause(); toast('Microphone or Speech Recognition is blocked. Allow them in Settings, or turn off “Follow my voice”.', 6000);
    } else if (e.error === 'audio-capture') toast('Another app is using the microphone.', 4000);
  };
  rec.onend = () => { if (voiceOn) setTimeout(() => { if (voiceOn && rec) try { rec.start(); } catch (_) {} }, 120); };
  try { rec.start(); } catch (_) {}
}
function stopVoice() {
  voiceOn = false;
  if (rec) { try { rec.stop(); } catch (_) {} rec = null; }
}
function updateVoiceTag() {
  const t = $('#voiceTag');
  t.classList.toggle('hidden', !S.voice);
  if (!S.voice) return;
  const hearing = voiceOn && Date.now() - lastHeard < 1500;
  t.className = 'pill ' + (!voiceOn ? 'off' : hearing ? 'hearing' : 'idle');
  t.textContent = !voiceOn ? 'Voice: paused' : hearing ? 'Hearing you' : 'Listening…';
}
function follow(transcript) {
  const spoken = transcript.split(/\s+/).map(norm).filter(Boolean).slice(-6);
  if (!spoken.length || !norms.length) return;
  const n = spoken.length;
  let best = -1, bestVal = -Infinity, bestD = 0;
  const from = Math.max(0, vIndex - 12), to = Math.min(norms.length - 1, vIndex + 70);
  for (let i = from; i <= to; i++) {
    const anchor = sim(norms[i], spoken[n - 1]); if (!anchor) continue;
    let score = anchor, j = i - 1;
    for (let k = n - 2; k >= 0 && j >= 0; k--) {
      const s1 = sim(norms[j], spoken[k]);
      if (s1) { score += s1; j--; continue; }
      const s2 = j > 0 ? sim(norms[j - 1], spoken[k]) : 0;
      if (s2) { score += s2 - 0.3; j -= 2; continue; }
      score -= 0.15;
    }
    const d = i - vIndex;
    const need = d >= 0 ? (d <= 2 ? 0.8 : d <= 8 ? 1.6 : 2.6) : (d >= -2 ? 1.6 : 2.8);
    const val = score - need - Math.abs(d) * 0.01;
    if (val >= 0 && val > bestVal) { bestVal = val; best = i; bestD = d; }
  }
  if (best < 0) return;
  if (bestD <= -2) markStumble(best);
  if (bestD > 0) lastProgress = Date.now();
  if (best !== vIndex) setVoiceIndex(best);
  if (best >= words.length - 1 && runActive) { setTimeout(() => { pause(); finishRun(true); }, 1200); }
}
function setVoiceIndex(i) {
  i = clamp(i, 0, Math.max(0, words.length - 1));
  if (words[vIndex]) words[vIndex].classList.remove('now');
  for (let k = said; k < i; k++) words[k].classList.add('said');
  for (let k = i; k < said; k++) words[k].classList.remove('said');
  said = i; vIndex = i;
  if (words[i]) words[i].classList.add('now');
  voiceTarget = tops[i] || 0;
}
function syncVoiceIndex() { setVoiceIndex(wordIndexAt(pos)); }
function sentenceAround(i) {
  let a = i, b = i;
  while (a > 0 && i - a < 8 && !/[.!?]["”’)]*$/.test(words[a - 1].textContent)) a--;
  while (b < words.length - 1 && b - i < 10 && !/[.!?]["”’)]*$/.test(words[b].textContent)) b++;
  return [a, b];
}
function markStumble(i) {
  if (!words[i]) return;
  const [a, b] = sentenceAround(i);
  const text = words.slice(a, b + 1).map(w => w.textContent).join(' ');
  const key = text.toLowerCase();
  if (stumbledThisRun.has(key)) return;
  stumbledThisRun.add(key);
  const s = st(currentId); s.tricky = s.tricky || {};
  s.tricky[key] = { text, i: a, len: b - a + 1, n: ((s.tricky[key] || {}).n || 0) + 1 };
  const keys = Object.keys(s.tricky);
  if (keys.length > 30) keys.sort((x, y) => s.tricky[x].n - s.tricky[y].n).slice(0, keys.length - 30).forEach(k => delete s.tricky[k]);
  saveStats();
  for (let k = a; k <= b; k++) words[k].classList.add('tricky');
}
function markTricky() {
  const s = stats[currentId]; if (!s || !s.tricky) return;
  const flat = words.map(w => w.textContent);
  for (const t of Object.values(s.tricky)) {
    const parts = t.text.split(' ');
    let start = flat.slice(t.i, t.i + parts.length).join(' ') === t.text ? t.i : -1;
    if (start < 0) { const joined = flat.join(' '), at = joined.indexOf(t.text); if (at >= 0) start = joined.slice(0, at).split(' ').length - 1; }
    if (start < 0 || flat.slice(start, start + parts.length).join(' ') !== t.text) continue;
    for (let k = start; k < start + parts.length; k++) words[k].classList.add('tricky');
  }
}

/* ================= Import and export ================= */
async function readDocx(buf) {
  const dv = new DataView(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('This is not a Word document');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true), extraLen = dv.getUint16(p + 30, true), commLen = dv.getUint16(p + 32, true);
    const lho = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(new Uint8Array(buf, p + 46, nameLen));
    if (name === 'word/document.xml') {
      const start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true);
      const data = new Uint8Array(buf, start, csize);
      let xml;
      if (method === 0) xml = new TextDecoder().decode(data);
      else if (method === 8 && window.DecompressionStream) xml = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      else throw new Error('Please update iOS to open Word files, or copy and paste the text');
      return docxText(xml);
    }
    p += 46 + nameLen + extraLen + commLen;
  }
  throw new Error('No text found in this Word document');
}
function docxText(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const out = [];
  for (const p of doc.getElementsByTagNameNS(W, 'p')) {
    const segs = [];
    for (const r of p.getElementsByTagNameNS(W, 'r')) {
      let t = '';
      for (const c of r.childNodes) {
        if (c.localName === 't') t += c.textContent;
        else if (c.localName === 'tab') t += ' ';
        else if (c.localName === 'br' || c.localName === 'cr') t += '\n';
      }
      if (!t) continue;
      const b = r.getElementsByTagNameNS(W, 'b')[0];
      const bold = !!b && !/^(0|false|off)$/i.test(b.getAttributeNS(W, 'val') || b.getAttribute('w:val') || '');
      const last = segs[segs.length - 1];
      if (last && last.bold === bold) last.t += t; else segs.push({ t, bold });
    }
    const line = segs.map(s => s.bold && s.t.trim() ? s.t.replace(/^(\s*)(.*?)(\s*)$/s, '$1**$2**$3') : s.t).join('').trim();
    if (line) out.push(line);
  }
  if (!out.length) throw new Error('No text found in this Word document');
  return out.join('\n\n');
}
function restoreBackup(data) {
  const list = data && Array.isArray(data.scripts) ? data.scripts : null;
  if (!list) throw new Error('This is not a teleprompter backup');
  let added = 0;
  for (const s of list) {
    if (!s || typeof s.text !== 'string') continue;
    const same = scripts.find(x => x.id === s.id);
    if (same && same.text === s.text) continue;
    scripts.push({ id: same ? uid() : String(s.id || uid()), text: s.text, target: +s.target || 0 }); added++;
  }
  if (data.stats && typeof data.stats === 'object') for (const [k, v] of Object.entries(data.stats)) if (!stats[k]) stats[k] = v;
  saveScripts(); saveStats(); renderPicker(); loadScript();
  toast(added ? `Restored ${added} script${added === 1 ? '' : 's'}` : 'Those scripts are already here');
}
$('#fileIn').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = '';
  for (const f of files) {
    try {
      const name = f.name.toLowerCase();
      if (name.endsWith('.json')) restoreBackup(JSON.parse(await f.text()));
      else if (name.endsWith('.docx')) { const s = addScript(await readDocx(await f.arrayBuffer())); toast(`Imported “${esc(titleOf(s))}”`); }
      else if (name.endsWith('.doc') || name.endsWith('.pages')) throw new Error('Save it as a .docx or .txt file first, or copy and paste the text');
      else { const s = addScript(await f.text()); toast(`Imported “${esc(titleOf(s))}”`); }
    } catch (err) { toast(`Could not import ${esc(f.name)}: ${esc(err.message)}`, 6000); }
  }
});
function showMore() {
  openModal(`<h2>More</h2><div class="menu">
    <button data-a="import">Import a script<small>A text file (.txt), Word file (.docx) or a backup (.json). Copy and paste works too.</small></button>
    <button data-a="export">Export this script<small>As a text file, to Files, Notes, email and more</small></button>
    <button data-a="backup">Back up all scripts<small>One file you can restore on any device</small></button>
    <button data-a="watch">Apple Watch remote<small>Play, pause and change speed from your wrist</small></button>
    <button data-a="remote">Use this device as a remote<small>Control the prompter on another iPhone or iPad</small></button>
    <button data-a="help">Formatting, gestures and keys</button>
  </div><div class="acts"><button class="second" data-a="close">Close</button></div>`, {
    onAction: a => {
      if (a === 'import') { closeModal(); $('#fileIn').click(); }
      else if (a === 'export') { closeModal(); shareFile(new Blob([current().text], { type: 'text/plain' }), safeName(titleOf(current())) + '.txt'); }
      else if (a === 'backup') {
        closeModal();
        const data = { app: 'teleprompter', version: 1, exported: new Date().toISOString(), scripts, stats };
        shareFile(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }), `teleprompter-backup-${new Date().toISOString().slice(0, 10)}.json`);
      }
      else if (a === 'watch') showWatchSetup();
      else if (a === 'remote') { closeModal(); showRemote(); }
      else if (a === 'help') showHelp();
    }
  });
}
$('#moreBtn').addEventListener('click', showMore);
function showHelp() {
  openModal(`<h2>Formatting, gestures and keys</h2><div class="help"><table>
    <tr><td><code>[PAUSE]</code></td><td>Stops scrolling at that line until you tap</td></tr>
    <tr><td><code>[SLOW]</code> <code>[FAST]</code></td><td>Slows down or speeds up until <code>[NORMAL]</code> or the end of the paragraph</td></tr>
    <tr><td><code>[anything]</code></td><td>Any other words in square brackets show as a cue, like <code>[SMILE]</code> or <code>[LOOK UP]</code></td></tr>
    <tr><td><code>**bold**</code></td><td>Makes words stand out</td></tr>
    <tr><td><code>==highlight==</code></td><td>Puts a yellow highlight behind words</td></tr>
    <tr><td><code>JACK:</code></td><td>A name in capitals at the start of a line gives that speaker their own colour</td></tr>
    <tr><td>Tap</td><td>Play or pause</td></tr>
    <tr><td>Drag up or down</td><td>Move through the script</td></tr>
    <tr><td>Swipe left or right</td><td>Slower or faster</td></tr>
    <tr><td>Pinch</td><td>Smaller or bigger words</td></tr>
    <tr><td>Keys and pedals</td><td>Space plays or pauses · ↑ ↓ or Page Up/Down move · ← → change speed · R records · Esc goes back</td></tr>
  </table></div><div class="acts"><button class="primary" data-a="close">Got it</button></div>`);
}

/* ================= Phone remote: host side (PeerJS) ================= */
const PEER_PREFIX = 'ukag-tp-';
let peer = null, hostCode = '';
const conns = new Set();
const CMD_ALIAS = { 'play/pause': 'toggle', playpause: 'toggle', 'play-pause': 'toggle', toggle: 'toggle', play: 'play', start: 'play', go: 'play',
  pause: 'pause', stop: 'pause', faster: 'faster', 'speed up': 'faster', slower: 'slower', 'slow down': 'slower',
  back: 'back', up: 'back', forward: 'fwd', fwd: 'fwd', on: 'fwd', next: 'fwd', down: 'fwd', restart: 'restart', top: 'restart',
  record: 'record', bigger: 'bigger', smaller: 'smaller', exit: 'exit' };
const CMD_LABEL = { toggle: 'Play/Pause', play: 'Play', pause: 'Pause', faster: 'Faster', slower: 'Slower', back: 'Back', fwd: 'Forward', restart: 'Back to start', record: 'Record', bigger: 'Bigger', smaller: 'Smaller' };
function onRemote(d) {
  if (!d || d.t !== 'cmd') return;
  const cmd = CMD_ALIAS[String(d.cmd || '').trim().toLowerCase()];
  if (!cmd) return;
  if (d.via === 'watch' && CMD_LABEL[cmd]) toast('⌚ ' + CMD_LABEL[cmd], 1000);
  if (!inPrompter()) {
    if ($('#editor').classList.contains('hidden') || modalOpen()) return;
    if (cmd === 'toggle' || cmd === 'play') openPrompter();
    else if (cmd === 'record') openPrompter({ record: true });
    return;
  }
  switch (cmd) {
    case 'toggle': toggle(); break;
    case 'play': play(); break;
    case 'pause': pause(); break;
    case 'faster': setSpeed(S.speed + 1, true); break;
    case 'slower': setSpeed(S.speed - 1, true); break;
    case 'back': nudge(-1); break;
    case 'fwd': nudge(1); break;
    case 'restart': pause(); restart(); break;
    case 'bigger': setSize(S.size + 4); break;
    case 'smaller': setSize(S.size - 4); break;
    case 'record': recorder ? stopRec() : startRec(); break;
    case 'exit': closePrompter(); break;
  }
  sendState();
}
function sendState() {
  if (!conns.size) return;
  const msg = { t: 'state', prompter: inPrompter(), playing: playing || counting, rec: !!(recorder && recorder.state === 'recording'),
    recSecs: recorder ? (Date.now() - recStart) / 1000 : 0, prog: clamp(pos / textH, 0, 1), elapsed, target: tgt(),
    speed: tgt() ? 'Auto' : S.speed, size: S.size, title: titleOf(current()) };
  for (const c of conns) { try { if (c.open) c.send(msg); } catch (_) {} }
}
setInterval(sendState, 600);
async function startHost() {
  if (PREVIEW) { toast('The remote works in the real app, not in this preview.'); return; }
  if (!peer || peer.destroyed) {
    try { await loadLib('lib/peerjs.min.js'); } catch (e) { toast('Could not load the remote. Check your internet connection.'); return; }
    hostCode = String(100000 + Math.floor(Math.random() * 900000));
    peer = new window.Peer(PEER_PREFIX + hostCode);
    peer.on('open', () => { if (modalOpen() && $('#hostCode')) showHostModal(); });
    peer.on('connection', c => {
      c.on('open', () => { conns.add(c); updateRemoteBtn(); sendState(); toast('Remote connected'); if ($('#hostCode')) closeModal(); });
      c.on('data', d => onRemote(d));
      c.on('close', () => { conns.delete(c); updateRemoteBtn(); });
      c.on('error', () => { conns.delete(c); updateRemoteBtn(); });
    });
    peer.on('disconnected', () => { try { if (peer && !peer.destroyed) peer.reconnect(); } catch (_) {} });
    peer.on('error', e => {
      if (e.type === 'unavailable-id') { peer.destroy(); peer = null; startHost(); }
      else if (/network|server-error|socket/.test(e.type)) toast('The remote could not reach its connection service. Check your internet connection.', 5000);
    });
  }
  showHostModal();
}
function stopHost() { if (peer) { try { peer.destroy(); } catch (_) {} } peer = null; conns.clear(); updateRemoteBtn(); }
function updateRemoteBtn() { $('#remoteBtn').classList.toggle('on', conns.size > 0 || !!watchES); }
async function showHostModal() {
  const url = location.href.split('#')[0] + '#remote-' + hostCode;
  let qr = '';
  try { await loadLib('lib/qrcode.min.js'); const q = window.qrcode(0, 'M'); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (_) {}
  const ready = peer && peer.open;
  openModal(`<h2>Remote control</h2>
    <p><b>Phone remote:</b> scan this with your other iPhone’s Camera app, or open this page on it, tap ⋯ › <b>Use this device as a remote</b>, and type the code.</p>
    <div class="code" id="hostCode">${ready ? hostCode.slice(0, 3) + ' ' + hostCode.slice(3) : '…'}</div>
    ${qr ? `<div class="qr">${qr}</div>` : ''}
    <p class="muted">${conns.size ? conns.size + ' remote connected.' : ready ? 'Waiting for your phone…' : 'Getting a code…'}</p>
    <p><b>Apple Watch:</b> ${S.watch ? 'listening for your watch.' : 'set it up once with Shortcuts.'}</p>
    <div class="acts">
      <button class="second" data-a="watch">Apple Watch setup</button>
      <button class="second danger" data-a="stop">Turn off phone remote</button>
      <button class="primary" data-a="close">Done</button>
    </div>`, {
    onAction: a => { if (a === 'stop') { stopHost(); closeModal(); toast('Phone remote turned off'); } else if (a === 'watch') showWatchSetup(); }
  });
}
$('#remoteBtn').addEventListener('click', startHost);

/* ================= Apple Watch and Shortcuts remote (ntfy.sh relay) ================= */
let watchES = null;
function watchTopic() {
  let t = store.load('watchTopic', '');
  if (!t) {
    const r = crypto.getRandomValues(new Uint8Array(12));
    t = 'tp-' + Array.from(r, b => (b % 36).toString(36)).join('');
    store.save('watchTopic', t);
  }
  return t;
}
const watchBase = () => 'https://ntfy.sh/' + watchTopic();
function startWatch() {
  stopWatch();
  if (!S.watch || PREVIEW || !window.EventSource) return;
  const since = Date.now() / 1000;
  try { watchES = new EventSource(watchBase() + '/sse'); } catch (_) { watchES = null; return; }
  watchES.onmessage = e => {
    try {
      const d = JSON.parse(e.data);
      if (d.event !== 'message' || (d.time && d.time < since - 5)) return;
      onRemote({ t: 'cmd', cmd: d.message, via: 'watch' });
    } catch (_) {}
  };
  updateRemoteBtn();
}
function stopWatch() { if (watchES) { watchES.close(); watchES = null; } updateRemoteBtn(); }
function showWatchSetup() {
  const link = watchBase() + '/publish?message=';
  openModal(`<h2>Apple Watch remote</h2>
    <p>Your watch sends each tap to this prompter through <b>ntfy.sh</b>, a free relay service. Only the button you tap is sent, never your script or video. Keep this page open on the device you read from.</p>
    <div class="row"><label>Listen for my Apple Watch<small>Turn this on on the iPad or iPhone you read from</small></label><span class="sw"><input type="checkbox" id="wOn" ${S.watch ? 'checked' : ''}><span></span></span></div>
    <p><b>Your private watch link</b> (keep it to yourself, anyone with it can control your prompter):</p>
    <p><code style="word-break:break-all">${esc(link)}</code></p>
    <div class="acts"><button class="primary" data-a="copy">Copy link</button><button class="second" data-a="test">Send a test</button></div>
    <div class="help"><b>Set up once, on your iPhone (about 3 minutes):</b>
    <ol style="padding-left:20px;margin:6px 0">
      <li>Open the <b>Shortcuts</b> app, tap <b>+</b> and name the shortcut <b>Prompter</b>.</li>
      <li>Add the action <b>List</b> and type these items: <code>Play/Pause</code> <code>Faster</code> <code>Slower</code> <code>Back</code> <code>Forward</code> <code>Record</code> <code>Restart</code></li>
      <li>Add the action <b>Choose from List</b>.</li>
      <li>Add the action <b>Get Contents of URL</b>. Tap its URL, paste your link, then tap <b>Chosen Item</b> above the keyboard so it goes on the end.</li>
      <li>Tap the <b>ⓘ</b> (or the shortcut’s name) and turn on <b>Show on Apple Watch</b>.</li>
    </ol>
    <b>On your watch:</b> open the Shortcuts app and tap <b>Prompter</b>, or add the Shortcuts complication to your watch face for one tap.<br><br>
    <b>One-tap Play/Pause:</b> make a second shortcut with just <b>Get Contents of URL</b> and your link ending in <code>Play/Pause</code>, and put it on your watch face too.<br><br>
    Free ntfy.sh allows a few hundred taps a day from each phone, which is plenty for filming.</div>
    <div class="acts"><button class="second" data-a="newlink">Make a new link</button><button class="second" data-a="close">Done</button></div>`, {
    onAction: async a => {
      if (a === 'copy') {
        try { await navigator.clipboard.writeText(link); toast('Link copied. Paste it into Shortcuts.'); }
        catch (_) { toast('Press and hold the link to copy it'); }
      } else if (a === 'test') {
        if (!S.watch) { toast('Turn on “Listen for my Apple Watch” first'); return; }
        try { const r = await fetch(watchBase(), { method: 'POST', body: 'Play/Pause' }); if (!r.ok) throw new Error(r.status === 429 ? 'daily limit reached' : 'error ' + r.status); toast('Test sent. You should see ⌚ Play/Pause in a moment.'); }
        catch (e) { toast('The test could not be sent: ' + esc(e.message || 'check your internet connection'), 5000); }
      } else if (a === 'newlink') {
        if (!confirm('Make a new link? Shortcuts using the old link will stop working until you paste the new one in.')) return;
        store.save('watchTopic', ''); startWatch(); showWatchSetup();
      }
    }
  });
  $('#wOn').addEventListener('change', e => {
    S.watch = e.target.checked; saveSettings(); startWatch();
    toast(S.watch ? 'Listening for your Apple Watch' : 'Stopped listening for your Apple Watch');
  });
}

/* ================= Phone remote: controller side ================= */
let rPeer = null, rConn = null, rTimer = 0;
const rMsg = t => { $('#rMsg').textContent = t; };
function showRemote() {
  show('remote');
  const saved = store.load('remoteCode', '');
  if (saved && !$('#rCode').value) $('#rCode').value = saved;
  showPad(!!(rConn && rConn.open));
}
function showPad(on) { $('#rConnect').classList.toggle('hidden', on); $('#rPad').classList.toggle('hidden', !on); }
function disconnectRemote() {
  clearTimeout(rTimer);
  if (rConn) { try { rConn.close(); } catch (_) {} }
  if (rPeer) { try { rPeer.destroy(); } catch (_) {} }
  rConn = rPeer = null; showPad(false);
}
async function connectRemote(code) {
  code = String(code).replace(/\D/g, '');
  if (code.length !== 6) { rMsg('Type the 6-digit code shown on the prompter.'); return; }
  if (PREVIEW) { rMsg('The remote works in the real app, not in this preview.'); return; }
  rMsg('Connecting…');
  try { await loadLib('lib/peerjs.min.js'); } catch (_) { rMsg('Could not load the remote. Check your internet connection.'); return; }
  disconnectRemote();
  const p = rPeer = new window.Peer();
  p.on('open', () => {
    const c = rConn = p.connect(PEER_PREFIX + code, { reliable: true });
    c.on('open', () => { clearTimeout(rTimer); store.save('remoteCode', code); rMsg(''); showPad(true); });
    c.on('data', renderRState);
    c.on('close', () => { if (rConn === c) { showPad(false); rMsg('Disconnected. Tap Connect to try again.'); } });
  });
  p.on('error', e => {
    clearTimeout(rTimer); showPad(false);
    rMsg(e.type === 'peer-unavailable' ? 'No prompter found with that code. Check the code, and that the prompter is open with the remote turned on.' : 'Could not connect (' + e.type + '). Check both devices are online.');
  });
  rTimer = setTimeout(() => { if (!(rConn && rConn.open)) rMsg('Still trying… make sure both devices are online.'); }, 12000);
}
function renderRState(s) {
  if (!s || s.t !== 'state') return;
  $('#rTitle').textContent = s.title || 'Connected';
  $('#rState').textContent = !s.prompter ? 'Showing the script. Tap Play to start the prompter.'
    : (s.playing ? 'Playing' : 'Paused') + ' · ' + fmtTime(s.elapsed) + (s.target ? ' of ' + fmtTime(s.target) : '') + (s.rec ? ' · Recording ' + fmtTime(s.recSecs) : '');
  $('#rProg').style.width = Math.round((s.prog || 0) * 100) + '%';
  $('#rPlay').textContent = s.playing ? 'Pause' : 'Play';
  $('#rSpeed').textContent = 'Speed ' + s.speed;
  $('#rSize').textContent = 'Size ' + s.size;
  $('#rRec').classList.toggle('on', !!s.rec);
  $('#rRec').textContent = s.rec ? '■ Stop recording' : '● Record';
}
$('#rGo').addEventListener('click', () => connectRemote($('#rCode').value));
$('#rCode').addEventListener('keydown', e => { if (e.key === 'Enter') connectRemote($('#rCode').value); });
$('#rPad').addEventListener('click', e => {
  const b = e.target.closest('[data-cmd]'); if (!b || !rConn || !rConn.open) return;
  try { rConn.send({ t: 'cmd', cmd: b.dataset.cmd }); } catch (_) {}
});
$('#rDisc').addEventListener('click', () => { disconnectRemote(); rMsg('Disconnected.'); });
$('#remoteBack').addEventListener('click', () => {
  try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
  show('editor');
});

/* ================= Screens, wake lock, lifecycle ================= */
let wake = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (_) {}
}
function releaseWake() { if (wake) { wake.release().catch(() => {}); wake = null; } }
function show(id) {
  for (const s of $$('.screen')) s.classList.toggle('hidden', s.id !== id);
  if (id !== 'prompter') window.scrollTo(0, 0);
  if (id === 'prompter' || id === 'remote') keepAwake(); else releaseWake();
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (inPrompter() || !$('#remote').classList.contains('hidden')) keepAwake();
    if (inPrompter() && !camStream && S.camera !== 'off') startCamera();
    if (S.watch && !watchES) startWatch();
  } else if (inPrompter()) { pause(); if (recorder) stopRec(); }
});

async function openPrompter(opts = {}) {
  current().text = ta.value; saveScripts();
  closeModal();
  show('prompter');
  camBox.removeAttribute('style');
  buildText(); restart(); render(); updateVoiceTag(); timerEl.classList.add('hidden');
  cancelAnimationFrame(raf); lastT = 0; raf = requestAnimationFrame(tick);
  await startCamera();
  if (!inPrompter()) return;
  measure(); layoutGuides();
  if (opts.record) startRec(); else play();
}
function closePrompter() {
  if (recorder) stopRec();
  pause(); counting = false; $('#countdown').innerHTML = '';
  finishRun(false);
  micCheck = false; releaseMic();
  stopCamera(); cancelAnimationFrame(raf);
  show('editor'); renderStats(); refreshTakesCount(); sendState();
}
$('#startBtn').addEventListener('click', () => openPrompter());
$('#exitBtn').addEventListener('click', closePrompter);

let rzT;
const onResize = () => {
  if (!inPrompter()) return;
  clearTimeout(rzT);
  rzT = setTimeout(() => { const idx = wordIndexAt(pos); measure(); pos = tops[idx] || 0; if (S.voice) voiceTarget = tops[vIndex] || 0; layoutGuides(); }, 150);
};
addEventListener('resize', onResize);
addEventListener('orientationchange', onResize);

/* ================= Start up ================= */
function route() {
  const h = location.hash;
  if (!/^#remote/.test(h) || inPrompter()) return;
  showRemote();
  const m = h.match(/^#remote-(\d{6})$/);
  if (m && !(rConn && rConn.open)) { $('#rCode').value = m[1]; connectRemote(m[1]); }
}
renderPicker(); loadScript(); startWatch(); route();
addEventListener('hashchange', route);
})();
