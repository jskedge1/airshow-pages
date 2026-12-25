/* Side menu: a folding, grouped navigation with a slide in version for phones. Plain JavaScript, no libraries.
   Styles are in side-menu.css.

   TO REUSE IT
     <aside class="sm" id="menu">
       <img data-sm="head" src="logo.png" alt="My site">      (optional, sits above the pages)
       <div data-sm="foot">links</div>                         (optional, sits below the pages)
     </aside>
     var menu = SideMenu(document.getElementById('menu'), {
       groups: [{id:'main', label:'Every day', pages:[
         {id:'home', label:'Today', icon:'sun', count:'d-home', subs:[{label:'Good to know', at:'homeNotes'}]}
       ]}],
       icons: {sun:'<path d="..."/>'},   inner SVG drawn on a 24 by 24 box
       onPick: function(pageId, jumpTarget){ ... },            jumpTarget is only set for a sub item
       frame: element that gets the class sm-folded when the menu is folded (your page grid),
       idAttr: attribute put on page buttons (default data-id),
       controls: prefix of the panel ids, for aria-controls (optional),
       storageKey: where the folded and open group choices are kept,
       label: the name of the navigation for screen readers
     });
     menu.setCurrent('home');    mark the page you are on
     menu.pages();               the page buttons, in order
     menu.close();               close the phone menu

   TO ADD A PAGE: add one line to the list you pass in as groups.
   A foot link that should show as an icon when folded needs data-sm-tip, an svg and its words in a span.
   If the class "boxed" is on <html> (a page inside a very tall frame), nothing relies on the screen height. */
(function(){
'use strict';
var CHEVRON='<path d="M6 9l6 6 6-6"/>', FOLD='<path d="M4 4h16v16H4zM9 4v16M16 9l-3 3 3 3"/>',
    BARS='<path d="M4 6h16M4 12h16M4 18h16"/>', CROSS='<path d="M6 6l12 12M18 6L6 18"/>';
var uid=0;
function svg(inner,cls){return '<svg class="'+(cls||'sm-icon')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(inner||'')+'</svg>';}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function button(cls,html){var b=el('button',cls,html);b.type='button';return b;}
function text(t){var s=document.createElement('span');s.textContent=t;return s.outerHTML;}

window.SideMenu=function(box,opt){
  var icons=opt.icons||{},idAttr=opt.idAttr||'data-id',key=opt.storageKey||'sideMenu',n=++uid;
  var doc=document.documentElement,frame=opt.frame||box,phone=window.matchMedia('(max-width:900px)');
  var saved={folded:false,closed:[]},pages=[],groups=[],current=null,isOpen=false,inerted=[];
  try{var was=JSON.parse(localStorage.getItem(key));if(was){saved.folded=!!was.folded;if(Array.isArray(was.closed))saved.closed=was.closed;}}catch(e){}
  function save(){try{localStorage.setItem(key,JSON.stringify(saved));}catch(e){}}

  // the parts: a bar with the Menu button (phones), a dimmed layer, the panel, and the name shown beside a folded icon
  var head=box.querySelector('[data-sm=head]'),foot=box.querySelector('[data-sm=foot]');
  var bar=el('div','sm-bar'),opener=button('sm-opener',svg(BARS)+'<span class="sm-opener-word">Menu</span><span class="sm-opener-page"></span>');
  var shade=el('div','sm-shade'),panel=el('div','sm-panel'),tip=el('div','sm-tip');
  var close=button('sm-close',svg(CROSS)+'<span>Close menu</span>'),fold=button('sm-fold',svg(FOLD)+'<span></span>');
  var nav=el('nav','sm-nav');
  panel.id='sm-panel-'+n;opener.setAttribute('aria-controls',panel.id);opener.setAttribute('aria-expanded','false');
  nav.setAttribute('aria-label',opt.label||'Pages');tip.setAttribute('aria-hidden','true');tip.hidden=true;fold.setAttribute('data-sm-tip','');
  if(head)bar.appendChild(head.cloneNode(true));
  bar.appendChild(opener);
  panel.appendChild(close);if(head){head.classList.add('sm-head');panel.appendChild(head);}
  panel.appendChild(fold);panel.appendChild(nav);if(foot){foot.classList.add('sm-foot');panel.appendChild(foot);}
  box.appendChild(bar);box.appendChild(shade);box.appendChild(panel);box.appendChild(tip);

  function clip(cls,id){var c=el('div','sm-clip '+cls),inner=el('div','sm-clip-in');c.id=id;c.appendChild(inner);return c;}

  var checks=[];   // one per page with sub items: hides the ones showSub says no to
  opt.groups.forEach(function(g){
    var wrap=el('div','sm-group'),toggle=button('sm-group-name',text(g.label)+svg(CHEVRON,'sm-chev'));
    var list=clip('sm-group-list','sm-'+n+'-g-'+g.id),ul=el('ul');
    toggle.setAttribute('aria-controls',list.id);
    var group={id:g.id,wrap:wrap,toggle:toggle,list:list,ids:g.pages.map(function(p){return p.id;})};
    groups.push(group);
    toggle.addEventListener('click',function(){
      if(group.ids.indexOf(current)>-1)return;   // the group you are in stays open
      var at=saved.closed.indexOf(g.id);if(at>-1)saved.closed.splice(at,1);else saved.closed.push(g.id);
      save();drawGroups();
    });
    g.pages.forEach(function(p){
      var li=el('li'),row=el('div','sm-row');
      var b=button('sm-page',svg(icons[p.icon])+text(p.label));
      b.setAttribute(idAttr,p.id);b.setAttribute('data-sm-tip','');
      if(opt.controls)b.setAttribute('aria-controls',opt.controls+p.id);
      if(p.count){var em=el('em');em.id=p.count;em.hidden=true;b.appendChild(document.createTextNode(' '));b.appendChild(em);}
      b.addEventListener('click',function(){pickItem(p.id);});
      pages.push(b);row.appendChild(b);li.appendChild(row);
      if(p.subs&&p.subs.length){
        var subs=clip('sm-subs','sm-'+n+'-s-'+p.id),sul=el('ul'),more=button('sm-more',svg(CHEVRON,'sm-chev'));
        more.setAttribute('aria-label','Parts of '+p.label);more.setAttribute('aria-expanded','false');more.setAttribute('aria-controls',subs.id);
        p.subs.forEach(function(s){
          var sli=el('li'),sb=button('sm-sub',text(s.label));sb.setAttribute('data-sm-at',s.at);
          sb.addEventListener('click',function(){pickItem(p.id,s.at);});
          sli.appendChild(sb);sul.appendChild(sli);
        });
        var check=function(){if(opt.showSub)p.subs.forEach(function(s,i){sul.children[i].hidden=!opt.showSub(p.id,s.at);});};
        checks.push(check);
        more.addEventListener('click',function(){var on=more.getAttribute('aria-expanded')!=='true';
          if(on)check();
          more.setAttribute('aria-expanded',on);subs.classList.toggle('sm-open',on);});
        subs.firstChild.appendChild(sul);row.appendChild(more);li.appendChild(subs);
      }
      ul.appendChild(li);
    });
    list.firstChild.appendChild(ul);wrap.appendChild(toggle);wrap.appendChild(list);nav.appendChild(wrap);
  });

  function drawGroups(){
    groups.forEach(function(g){
      var here=g.ids.indexOf(current)>-1,on=here||saved.closed.indexOf(g.id)<0;
      g.wrap.classList.toggle('sm-here',here);g.list.classList.toggle('sm-open',on);
      g.toggle.setAttribute('aria-expanded',on);
      if(here)g.toggle.setAttribute('aria-disabled','true');else g.toggle.removeAttribute('aria-disabled');
    });
  }
  function setCurrent(id){
    current=id;
    pages.forEach(function(b){
      var on=b.getAttribute(idAttr)===id;
      if(on){b.setAttribute('aria-current','page');opener.querySelector('.sm-opener-page').textContent=b.querySelector('span').textContent;}
      else b.removeAttribute('aria-current');
      b.parentNode.classList.toggle('sm-on',on);
    });
    drawGroups();
  }
  function pickItem(id,at){shut(true);hideTip();if(opt.onPick)opt.onPick(id,at);}

  // folding (not used on phones)
  function drawFold(){
    frame.classList.toggle('sm-folded',saved.folded);box.classList.toggle('sm-folded',saved.folded);
    fold.querySelector('span').textContent=saved.folded?'Show full menu':'Fold menu';
  }
  var moving;
  fold.addEventListener('click',function(){
    saved.folded=!saved.folded;save();hideTip();
    // names stay on one line while the width is changing
    box.classList.add('sm-moving');clearTimeout(moving);moving=setTimeout(function(){box.classList.remove('sm-moving');},260);
    drawFold();
  });

  // the names beside the icons when folded. The tip sits outside the scrolling panel so it is never cut off
  function showTip(t){
    if(phone.matches||!saved.folded)return;
    var words=t.querySelector('span');if(!words)return;
    tip.textContent=words.textContent;tip.hidden=false;
    var a=t.getBoundingClientRect(),b=box.getBoundingClientRect();
    tip.style.top=Math.round(a.top-b.top+(a.height-tip.offsetHeight)/2)+'px';
  }
  function hideTip(){tip.hidden=true;}
  function tipTarget(e){return e.target.closest&&e.target.closest('[data-sm-tip]');}
  panel.addEventListener('mouseover',function(e){var t=tipTarget(e);if(t)showTip(t);else hideTip();});
  box.addEventListener('mouseleave',hideTip);
  panel.addEventListener('focusin',function(e){var t=tipTarget(e);if(t)showTip(t);else hideTip();});
  panel.addEventListener('focusout',hideTip);
  // tabbing can scroll the panel, so the name follows the icon that has focus
  panel.addEventListener('scroll',function(){var t=document.activeElement;if(!tip.hidden&&panel.contains(t)&&t.hasAttribute('data-sm-tip'))showTip(t);else hideTip();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')hideTip();});

  // the phone menu. While it is open everything else is made inert, so Tab and screen readers stay inside
  function setInert(on){
    if(!on){inerted.forEach(function(x){x.inert=false;});inerted=[];return;}
    for(var node=box;node&&node!==document.body;node=node.parentNode){
      [].forEach.call(node.parentNode.children,function(x){if(x!==node&&!x.inert&&x.tagName!=='SCRIPT'&&x.tagName!=='STYLE'){x.inert=true;inerted.push(x);}});
    }
    bar.inert=true;inerted.push(bar);
  }
  function openMenu(){
    if(isOpen||!phone.matches)return;
    isOpen=true;panel.inert=false;box.classList.add('sm-opened');opener.setAttribute('aria-expanded','true');
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Menu');
    if(!doc.classList.contains('boxed'))doc.classList.add('sm-lock');
    setInert(true);panel.scrollTop=0;close.focus({preventScroll:!doc.classList.contains('boxed')});
  }
  function shut(giveBack){
    if(!isOpen)return;
    isOpen=false;box.classList.remove('sm-opened');opener.setAttribute('aria-expanded','false');
    panel.removeAttribute('role');panel.removeAttribute('aria-modal');panel.removeAttribute('aria-label');
    doc.classList.remove('sm-lock');setInert(false);
    if(giveBack)opener.focus({preventScroll:!doc.classList.contains('boxed')});
    panel.inert=phone.matches;   // out of reach at once, not only when the slide has finished
  }
  opener.addEventListener('click',openMenu);
  close.addEventListener('click',function(){shut(true);});
  shade.addEventListener('click',function(){shut(true);});
  document.addEventListener('keydown',function(e){
    if(!isOpen)return;
    if(e.key==='Escape'){e.preventDefault();shut(true);return;}
    if(e.key!=='Tab')return;
    var all=[].filter.call(panel.querySelectorAll('button,a[href]'),function(x){return x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden';});
    var first=all[0],last=all[all.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  });
  var resized=function(){
    // turning a tablet or changing the window size keeps the keyboard in the menu
    var had=box.contains(document.activeElement)||isOpen;
    shut(false);if(had&&phone.matches)opener.focus({preventScroll:true});
    panel.inert=phone.matches;hideTip();
    if(had&&!phone.matches){var b=panel.querySelector('.sm-page[aria-current=page]');if(b)b.focus({preventScroll:true});}
  };
  if(phone.addEventListener)phone.addEventListener('change',resized);else phone.addListener(resized);

  panel.inert=phone.matches;drawFold();drawGroups();
  return {setCurrent:setCurrent,pages:function(){return pages.slice();},close:function(){shut(true);},refresh:function(){checks.forEach(function(c){c();});}};
};
})();
