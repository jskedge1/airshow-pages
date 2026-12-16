/* UK Airshow Guide: "Driving or public transport?" box (13 Dec 2026).
   One file for every page that points visitors at both ways of getting to a show.
   Put <ukag-travel-choice></ukag-travel-choice> where it should go and load this script.
   It is a custom element, so it also draws inside the <airshow-page> box the Wix site shows pages in.
   data-hide="guide", "public" or "budget" leaves out the link to the page you are already on.
   data-fold="1" starts it as one bar that opens when tapped (used on the show pages).
   Edit SIDES, PICKS and LINKS below; nothing else needs changing. No dashes in the text. */
(function () {
  'use strict';
  if (window.UKAG_TC) return;

  var SITE = 'https://www.ukairshowguide.co.uk/';

  var SIDES = [
    {
      key: 'drive', name: 'Driving', sub: 'Your own car, parking or park and ride', colour: '#44AED6', ink: '#0B0D0F',
      icon: '<path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11m-14 0h14a1.5 1.5 0 0 1 1.5 1.5V16h-17v-3.5A1.5 1.5 0 0 1 5 11zm1 5v1.5M18 16v1.5M7 13.5h1.5M15.5 13.5H17"/>',
      good: [
        ['You set your own times', 'Leave home when it suits you, and head off early if the little ones have had enough.'],
        ['Room for all your kit', 'Chairs, a coolbox and a picnic go in the boot, which saves buying food at the show.'],
        ['A full car shares the cost', 'Fuel and parking are split between everyone, so four or five of you can travel cheaply.'],
        ['Easier with young children', 'The car is somewhere to keep the pushchair, spare clothes and a place to sit them down.']
      ],
      think: [
        ['Parking costs', 'It can be a fair bit on top of your ticket, and many shows ask you to book it ahead.'],
        ['The queue to leave', 'Getting in can be slow. Getting out is slower, as everyone leaves at once.'],
        ['Road closures', 'Seafront roads are often shut on show days, so you may park a good walk away.'],
        ['Someone has to drive home', 'It is a long day in the sun, so think about who is driving and take a break if you need one.']
      ]
    },
    {
      key: 'public', name: 'Public transport', sub: 'Train, bus, coach or a shuttle from the station', colour: '#D74949', ink: '#fff',
      icon: '<rect x="6" y="3.5" width="12" height="13" rx="2"/><path d="M6 11h12M9 20l1.5-3.5M15 20l-1.5-3.5M9.5 14h.01M14.5 14h.01M10 6.5h4"/>',
      good: [
        ['No parking to find or pay for', 'You step off and walk in. This can be a real saving for one or two people.'],
        ['You miss the car park queue', 'While the cars are still waiting to get out, you can be on your way home.'],
        ['Great for seaside shows', 'The station is usually in the town, a short walk from the seafront.'],
        ['Railcards and group tickets', 'A Family and Friends Railcard or a group ticket can bring the fare right down.'],
        ['Nobody is the driver', 'Everyone gets to relax on the way home, which is lovely after a full day.']
      ],
      think: [
        ['You carry what you bring', 'Pack light. A folding chair and a rucksack are about the limit on a busy train.'],
        ['Busy straight after the flying', 'Trains and buses fill up fast at the end. Waiting half an hour can make it much calmer.'],
        ['The last way home', 'Check your last train or bus before you set off, and take a screenshot of the times.'],
        ['Sundays and engineering works', 'Weekend timetables can be thinner, so please check close to the day.'],
        ['Airfields can be far from a station', 'Look for a shuttle bus, as some shows run one and some don\'t.']
      ]
    }
  ];

  var PICKS = [
    ['A full car of four or five', 'drive', 'I would look at driving first. A full car is usually the cheapest way per person, as the fuel and parking are shared.'],
    ['One or two of us', 'public', 'I would look at the train or bus first. For one or two people it often costs less than fuel and a parking space.'],
    ['Lots of kit and a picnic', 'drive', 'The car makes this easy. Everything goes in the boot and stays there until you want it.'],
    ['A seaside show', 'public', 'I would try public transport here. The station is usually in the town and the seafront roads are closed anyway.'],
    ['Young children', 'both', 'Either can work for you. The car gives you a base and somewhere for the pushchair. The train saves them a long sit in the queue to get out.'],
    ['I really don\'t like queues', 'public', 'Public transport misses the car park queue. Park and ride sits somewhere in between, and that might work for you too.']
  ];

  var LINKS = [
    ['guide', 'Getting there guide', 'Parking, park and ride and the queue to leave', SITE + 'first-airshow-getting-there'],
    ['public', 'Public transport by show', 'Every bus and train I have mapped', SITE + 'airshow-public-transport'],
    ['budget', 'Airshows on a budget', 'Work out what each way would cost you', SITE + 'airshows-on-a-budget']
  ];

  var CSS = [
    ':host{display:block;margin:28px 0;font-family:"Barlow",system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#1A2731;line-height:1.55;font-size:17px;text-align:left}',
    '*{box-sizing:border-box}h3,h4,p,ul{margin:0}ul{padding:0;list-style:none}',
    'button{font:inherit;color:inherit}',
    ':focus-visible{outline:3px solid #44AED6;outline-offset:2px}',
    '.box{border:2px solid #13293C;background:#fff;box-shadow:0 24px 40px -30px rgba(19,41,60,.55)}',
    '.bar{display:flex;align-items:center;gap:14px;background:#13293C;color:#fff;padding:14px 18px;border-bottom:4px solid #44AED6}',
    '.bar svg{flex:none;width:34px;height:34px;padding:6px;background:#44AED6;stroke:#0B0D0F}',
    '.bar h3{font-size:clamp(20px,2.4vw,24px);font-weight:700;line-height:1.15}',
    '.bar span{margin-left:auto;font-weight:500;font-size:15px;color:#D5E1E9;text-align:right}',
    '.in{padding:18px 18px 20px}',
    /* folded: a single bar that opens (show pages) */
    'button.bar{all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:flex;align-items:center;gap:14px;background:#13293C;color:#fff;padding:14px 18px;border-bottom:4px solid #44AED6;transition:background .3s cubic-bezier(.22,.61,.36,1)}',
    'button.bar:hover{background:#1C3850}',
    'button.bar div{min-width:0}button.bar p{font-size:15.5px;color:#D5E1E9;font-weight:500}',
    'button.bar em{margin-left:auto;flex:none;font-style:normal;font-weight:700;font-size:15.5px;padding:8px 12px;background:#44AED6;color:#0B0D0F;white-space:nowrap}',
    '.box.shut .in{display:none}.box.shut button.bar{border-bottom:0}',
    '.lead{max-width:72ch;font-size:17.5px}',
    '.lead b{color:#13293C}',
    /* tabs: phones show one side at a time */
    '.tabs{display:none;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}',
    '.tab{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;padding:12px 12px;background:#fff;border:1px solid #D5E1E9;border-top:5px solid var(--c);font-weight:700;color:#13293C;box-shadow:0 10px 18px -14px rgba(19,41,60,.6);transition:background .3s cubic-bezier(.22,.61,.36,1),color .3s cubic-bezier(.22,.61,.36,1)}',
    '.tab[aria-selected="true"]{background:#13293C;color:#fff;border-color:#13293C;border-top-color:var(--c)}',
    '.sides{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;margin-top:18px;align-items:start}',
    '.side{background:#F1F4F6;border-left:6px solid var(--c);transition:box-shadow .4s cubic-bezier(.22,.61,.36,1),transform .4s cubic-bezier(.22,.61,.36,1)}',
    '.side.pick{box-shadow:0 0 0 3px var(--c),0 22px 34px -22px rgba(19,41,60,.7);transform:translateY(-3px)}',
    '.sh{display:flex;align-items:center;gap:14px;background:var(--c);color:var(--k);padding:14px 16px}',
    '.sh svg{flex:none;width:46px;height:46px;padding:9px;border-radius:50%;background:#fff;stroke:#13293C}',
    '.sh h4{font-size:24px;font-weight:700;line-height:1.1}',
    '.sh p{font-size:15px;font-weight:500;opacity:.95}',
    '.grp{padding:14px 14px 4px}',
    '.grp+.grp{padding-top:6px;padding-bottom:14px}',
    '.gh{display:flex;align-items:center;gap:10px;font-weight:700;color:#13293C;font-size:17px;margin-bottom:8px}',
    '.gh i{flex:none;display:grid;place-items:center;width:26px;height:26px;font-style:normal;font-weight:800;color:#fff;background:#2BA84A}',
    '.gh i.t{background:#E07A1F}',
    '.rows li{display:grid;grid-template-columns:8px minmax(0,1fr);gap:0 12px;background:#fff;margin-top:6px;box-shadow:0 8px 14px -12px rgba(19,41,60,.55)}',
    '.rows li::before{content:"";background:#2BA84A}',
    '.rows.t li::before{background:#E07A1F}',
    '.rows div{padding:10px 12px 11px 0}',
    '.rows b{display:block;color:#13293C;font-weight:700;line-height:1.3}',
    '.rows span{display:block;color:#3F4E59;font-size:15.5px}',
    /* which suits you */
    '.ask{margin-top:18px;background:#0B0D0F;color:#fff;padding:16px 16px 18px}',
    '.ask h4{font-size:19px;font-weight:700}',
    '.ask p.h{color:#D5E1E9;font-size:15.5px;margin-top:2px}',
    '.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
    '.chip{all:unset;box-sizing:border-box;cursor:pointer;padding:9px 13px;background:#13293C;border:1px solid #2A4256;font-weight:600;font-size:15.5px;color:#fff;transition:background .3s cubic-bezier(.22,.61,.36,1),color .3s cubic-bezier(.22,.61,.36,1),border-color .3s}',
    '.chip:hover{border-color:#44AED6}',
    '.chip[aria-pressed="true"]{background:#44AED6;color:#0B0D0F;border-color:#44AED6}',
    '.led{margin-top:12px;min-height:52px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;background:#E3F1F8;color:#13293C;padding:11px 14px}',
    '.led b{padding:3px 10px;font-weight:700;font-size:15px;white-space:nowrap;background:#13293C;color:#fff}',
    '.led b.drive{background:#44AED6;color:#0B0D0F}.led b.public{background:#D74949}.led b.both{background:#6950A1}',
    '.led span{font-weight:500}',
    '.links{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-top:16px}',
    '.links a{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;padding:12px 14px;background:#13293C;color:#fff;text-decoration:none;border-bottom:4px solid #44AED6;transition:background .3s cubic-bezier(.22,.61,.36,1)}',
    '.links a:hover{background:#1C3850}',
    '.links b{font-weight:700}.links span{grid-column:1;font-size:15px;color:#D5E1E9}',
    '.links i{grid-row:1/3;grid-column:2;font-style:normal;font-size:20px;transition:transform .3s cubic-bezier(.22,.61,.36,1)}',
    '.links a:hover i{transform:translateX(4px)}',
    '@media (max-width:820px){.tabs{display:grid}.sides{grid-template-columns:minmax(0,1fr);margin-top:10px}.side[hidden]{display:none}.bar span{display:none}}',
    '@media (min-width:821px){.side[hidden]{display:block}}',
    '@media (max-width:520px){button.bar{flex-wrap:wrap}button.bar em{margin-left:48px}:host{font-size:16.5px}.in{padding:14px 12px 16px}.sh h4{font-size:21px}.sh svg{width:40px;height:40px;padding:8px}.led{grid-template-columns:minmax(0,1fr)}.led b{justify-self:start}}',
    '@media (prefers-reduced-motion:reduce){*{transition:none!important}}'
  ].join('\n');

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&rsquo;'); }
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  function rows(list, cls) {
    return '<ul class="rows ' + cls + '">' + list.map(function (r) {
      return '<li><div><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div></li>';
    }).join('') + '</ul>';
  }

  function render(host) {
    if (!host || host.getAttribute('data-tc') === 'on') return;
    host.setAttribute('data-tc', 'on');
    var hide = (host.getAttribute('data-hide') || '').split(/[ ,]+/);
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;

    var fold = host.hasAttribute('data-fold');
    var ARROWS = svg('<path d="M4 7h11m0 0l-3-3m3 3l-3 3M20 17H9m0 0l3-3m-3 3l3 3"/>');
    var h = '<style>' + CSS + '</style><section class="box' + (fold ? ' shut' : '') + '" aria-label="Driving or public transport">' +
      (fold
        ? '<button class="bar" type="button" aria-expanded="false">' + ARROWS + '<div><h3>Driving or public transport?</h3><p>Both are great options, and each has its pros and cons.</p></div><em>Compare the two</em></button>'
        : '<div class="bar">' + ARROWS + '<h3>Driving or public transport?</h3><span>Both get you to the show</span></div>') +
      '<div class="in">' +
      '<p class="lead"><b>Both are great options for getting to an airshow.</b> That said, each one has its pros and cons, so this is how I see them. Have a think about who is coming with you, what you are carrying and how you like to travel.</p>' +
      '<div class="tabs" role="tablist" aria-label="Way of travelling">' + SIDES.map(function (s, i) {
        return '<button class="tab" role="tab" type="button" data-side="' + s.key + '" aria-selected="' + (i === 0) + '" style="--c:' + s.colour + '">' + esc(s.name) + '</button>';
      }).join('') + '</div><div class="sides">' + SIDES.map(function (s, i) {
        return '<div class="side" data-side="' + s.key + '"' + (i ? ' hidden' : '') + ' style="--c:' + s.colour + ';--k:' + s.ink + '">' +
          '<div class="sh">' + svg(s.icon) + '<div><h4>' + esc(s.name) + '</h4><p>' + esc(s.sub) + '</p></div></div>' +
          '<div class="grp"><div class="gh"><i>&#10003;</i>What is good about it</div>' + rows(s.good, 'g') + '</div>' +
          '<div class="grp"><div class="gh"><i class="t">!</i>What to think about</div>' + rows(s.think, 't') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="ask"><h4>Which one suits you?</h4><p class="h">Tap the one that sounds most like your day.</p><div class="chips">' + PICKS.map(function (p, i) {
        return '<button class="chip" type="button" data-i="' + i + '" aria-pressed="false">' + esc(p[0]) + '</button>';
      }).join('') + '</div><div class="led" aria-live="polite"><b>My view</b><span>Pick one above and I will tell you which way I would look at first.</span></div></div>' +
      '<div class="links">' + LINKS.filter(function (l) { return hide.indexOf(l[0]) < 0; }).map(function (l) {
        return '<a href="' + l[3] + '" target="_top"><b>' + esc(l[1]) + '</b><span>' + esc(l[2]) + '</span><i aria-hidden="true">&rarr;</i></a>';
      }).join('') + '</div></div></section>';
    root.innerHTML = h;

    var opener = root.querySelector('button.bar');
    if (opener) opener.addEventListener('click', function () {
      var shut = root.querySelector('.box').classList.toggle('shut');
      opener.setAttribute('aria-expanded', shut ? 'false' : 'true');
      opener.querySelector('em').textContent = shut ? 'Compare the two' : 'Close';
    });

    var tabs = root.querySelectorAll('.tab'), sides = root.querySelectorAll('.side');
    function show(key) {
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-side') === key ? 'true' : 'false'); });
      sides.forEach(function (s) { s.hidden = s.getAttribute('data-side') !== key; });
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-side')); }); });

    var led = root.querySelector('.led'), chips = root.querySelectorAll('.chip');
    var LABEL = { drive: 'Driving', public: 'Public transport', both: 'Either one' };
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var p = PICKS[+c.getAttribute('data-i')];
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        led.innerHTML = '<b class="' + p[1] + '">' + LABEL[p[1]] + '</b><span>' + esc(p[2]) + '</span>';
        sides.forEach(function (s) { s.classList.toggle('pick', p[1] === 'both' || s.getAttribute('data-side') === p[1]); });
        if (p[1] !== 'both') show(p[1]);
      });
    });
  }

  function font() {
    if (document.querySelector('link[href*="family=Barlow"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(l);
  }

  function all() {
    var list = document.querySelectorAll('.ukag-tc');
    if (list.length) font();
    list.forEach(render);
  }

  if (window.customElements && !customElements.get('ukag-travel-choice')) {
    customElements.define('ukag-travel-choice', class extends HTMLElement {
      connectedCallback() { font(); render(this); }
    });
  }

  window.UKAG_TC = { render: render, all: all };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all);
  all();
  window.addEventListener('load', all);
})();
