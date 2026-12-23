{
/* Load and scroll animations, number count-ups and photo hover frames (23 Dec 2026).
   Works inside the Wix airshow-page shadow root too. Nothing moves for visitors who ask for reduced motion. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* photos zoom gently on hover inside a frame */
document.querySelectorAll('img.zm').forEach(im => {
  const w = document.createElement('span'); w.className = 'zw';
  im.parentNode.insertBefore(w, im); w.appendChild(im);
});

/* count numbers up from 0, keeping their decimals; the text ends exactly as written */
function countUp(el) {
  if (el.dataset.cuDone) return; el.dataset.cuDone = 1;
  const nodes = []; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) nodes.push([tw.currentNode, tw.currentNode.nodeValue]);
  if (still) return;
  const t0 = performance.now(), dur = 1100;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    nodes.forEach(([n, txt]) => { n.nodeValue = txt.replace(/\d+(?:\.\d+)?/g, m => { const d = (m.split('.')[1] || '').length; return (parseFloat(m) * e).toFixed(d); }); });
    if (k < 1) requestAnimationFrame(step); else nodes.forEach(([n, txt]) => { n.nodeValue = txt; });
  };
  requestAnimationFrame(step);
}
document.querySelectorAll('.hero [data-cu]').forEach(el => setTimeout(() => countUp(el), 350));

/* sections rise into view as you scroll */
const SEL = '.s>h2,.s>.in,.s>.cols,.s>.two,.s>.quote,.nums,.split,.mos,.ctl,.s table,.tiles>.tile,.gk,.tl,.tll,.route .line,.ways,.rbtn,.prog,.chk,.lu,a.more,.bag>.tile,.plan,.rng,.qc,.wxs,.fp>li,.s>.sl,.note,.vs,.book .w>*,.view .w>*,.stay';
const els = [...document.querySelectorAll(SEL)].filter(el => !el.closest('.hero'));
if (!still && 'IntersectionObserver' in window) {
  els.forEach(el => {
    const sib = [...el.parentNode.children].filter(x => els.includes(x));
    const i = Math.min(sib.indexOf(el), 5);
    el.classList.add('rv'); if (i > 0) el.style.transitionDelay = i * 90 + 'ms';
  });
  const show = el => {
    el.classList.add('on');
    el.querySelectorAll('[data-cu]').forEach(countUp);
    setTimeout(() => { el.style.transitionDelay = ''; }, 1400);
  };
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { show(x.target); io.unobserve(x.target); } }), {rootMargin: '0px 0px -6% 0px', threshold: .06});
  els.forEach(el => io.observe(el));
  /* never leave anything hidden that is already on screen or above it */
  setTimeout(() => els.forEach(el => { if (!el.classList.contains('on') && el.getBoundingClientRect().top < innerHeight) show(el); }), 2200);
  /* and while scrolling, show anything that has reached the screen even if the observer missed it (phones, panels moved after load) */
  let ticking = false;
  const sweep = () => { ticking = false; let left = 0; els.forEach(el => { if (el.classList.contains('on')) return; left++; if (el.getBoundingClientRect().top < innerHeight * 0.98) show(el); }); if (!left) removeEventListener('scroll', onScroll); };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } };
  addEventListener('scroll', onScroll, {passive: true});
  addEventListener('resize', onScroll, {passive: true});
} else {
  document.querySelectorAll('[data-cu]').forEach(countUp);
}
}
