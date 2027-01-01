/* <airshow-travel show="duxford"></airshow-travel>
   Airshow Travel as the Getting there section of a show page. It draws inside its own box (shadow DOM), so the page's
   styles and scripts can't reach it and it can't change anything else on the page. It loads when it comes near the screen.
   It needs shows/<show>.js, which previews/duxford-travel-test/build.py makes from the live show page. */
(()=>{
if(customElements.get('airshow-travel'))return;
const BASE=(document.currentScript&&document.currentScript.src||'').replace(/embed\.js.*$/,'');
const put=(tag,a)=>new Promise((ok,no)=>{const e=document.createElement(tag);Object.assign(e,a);e.onload=ok;e.onerror=no;document.head.append(e)});
const js=f=>put('script',{src:BASE+f,async:false});
let libs;const load=()=>libs=libs||(async()=>{
  await put('link',{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Barlow:wght@400;500;600;700;800&family=Share+Tech+Mono&display=swap'}).catch(()=>{});
  await Promise.all(['travel-engine.js','stations-all.js','boxes.js','kit.js'].map(js));await js('core.js')})();
customElements.define('airshow-travel',class extends HTMLElement{
  connectedCallback(){if(this.shadowRoot)return;const s=this.attachShadow({mode:'open'});s.innerHTML='<style>:host{display:block;min-height:60vh}</style>';
    this.io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){this.io.disconnect();this.start(s)}},{rootMargin:'900px'});this.io.observe(this)}
  async start(s){const k=this.getAttribute('show');
    try{await load();await js('shows/'+k+'.js')}catch(e){s.innerHTML='<p style="font:18px Barlow,Arial,sans-serif;padding:24px">The travel guide didn’t load. Please refresh the page to try again.</p>';return}
    const K=window.KIT,d=window.AT_SHOW[k];K.use(BASE,s);
    s.innerHTML=`<link rel="stylesheet" href="${BASE}page.css"><link rel="stylesheet" href="${BASE}embed.css"><div class="at" id="at" hidden></div>`;
    this.style.setProperty('--fab',K.fab());
    const css=[...s.querySelectorAll('link')].map(l=>new Promise(r=>{l.onload=l.onerror=r}));await Promise.all(css);
    const at=s.getElementById('at');at.hidden=false;
    this.core=window.ATCORE({root:s,el:at,T:[d.show],show:k,extra:d.extra,embed:true,base:BASE});this.core.setCur(k);
    /* buttons elsewhere on the page that open a way in, such as "See on the map" on a card */
    this.getRootNode().addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-topic]');if(!b||this.contains(b))return;if(this.core.openWay(b.dataset.topic)){e.preventDefault();e.stopImmediatePropagation()}},true);
    this.dispatchEvent(new CustomEvent('travel-ready',{bubbles:true,composed:true}))}
});
})();
