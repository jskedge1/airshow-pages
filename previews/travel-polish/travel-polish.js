/* travel-polish.js: a light polish for the Getting there sections and guides (Jack, 27 Dec 2026).
   The layout is the page's own. Every box, tab and button stays where it is; this only tidies how they look, so load it
   last, after transport-clean.js and transport-look.js. To go back, take the script tag out.
   Show pages: the travel tabs wear their own colour again (an older rule painted them in a rainbow order) and carry a small
   vehicle; Key places get the right icons; long station names fit on the train sign.
   Everywhere: the normal buttons get one shape, a darker edge, a clear hover and an easy to see keyboard outline.
   Corners follow the live site: square, with a curved top only on the small transport buttons that already have one.
   TravelPolish.on(false) turns it off to compare, and TravelPolish.on(true) puts it back. */
(function(){
'use strict';
if(window.TravelPolish)return;
var VEH={"train":"<svg viewBox=\"436 0 276 92\" aria-hidden=\"true\"><clipPath id=\"tp-train\"><path d=\"M2 80V22A12 12 0 0 1 14 10H214V80zM222 80V10H434V80zM442 80V10H628C668 10 692 42 706 66 711 76 706 80 698 80z\"/></clipPath><path d=\"M2 80V22A12 12 0 0 1 14 10H214V80zM222 80V10H434V80zM442 80V10H628C668 10 692 42 706 66 711 76 706 80 698 80z\" fill=\"#F3F6F8\"/><g clip-path=\"url(#tp-train)\"><rect y=\"66\" width=\"712\" height=\"14\" fill=\"#13293C\"/><path d=\"M470 80C560 80 600 40 640 0H720V90H470z\" fill=\"#BF3636\"/><path d=\"M430 80C540 80 585 40 622 0h20C603 44 560 80 486 80z\" fill=\"#32B4AF\"/><path d=\"M0 80C70 80 96 40 110 0H86C74 40 50 66 0 68z\" fill=\"#32B4AF\"/><path d=\"M0 68C46 66 72 40 84 0H0z\" fill=\"#BF3636\"/></g><rect x=\"118\" y=\"24\" width=\"34\" height=\"24\" rx=\"6\" fill=\"#17364F\"/><rect x=\"186\" y=\"24\" width=\"22\" height=\"24\" rx=\"6\" fill=\"#17364F\"/><rect x=\"232\" y=\"24\" width=\"30\" height=\"24\" rx=\"6\" fill=\"#17364F\"/><rect x=\"300\" y=\"24\" width=\"58\" height=\"24\" rx=\"6\" fill=\"#17364F\"/><rect x=\"396\" y=\"24\" width=\"30\" height=\"24\" rx=\"6\" fill=\"#17364F\"/><rect x=\"452\" y=\"24\" width=\"30\" height=\"24\" rx=\"6\" fill=\"#17364F\"/><rect x=\"520\" y=\"24\" width=\"52\" height=\"24\" rx=\"6\" fill=\"#17364F\"/><rect x=\"156\" y=\"18\" width=\"26\" height=\"60\" rx=\"5\" fill=\"#BF3636\"/><rect x=\"161\" y=\"24\" width=\"16\" height=\"24\" rx=\"4\" fill=\"#17364F\"/><rect x=\"266\" y=\"18\" width=\"26\" height=\"60\" rx=\"5\" fill=\"#BF3636\"/><rect x=\"271\" y=\"24\" width=\"16\" height=\"24\" rx=\"4\" fill=\"#17364F\"/><rect x=\"364\" y=\"18\" width=\"26\" height=\"60\" rx=\"5\" fill=\"#BF3636\"/><rect x=\"369\" y=\"24\" width=\"16\" height=\"24\" rx=\"4\" fill=\"#17364F\"/><rect x=\"488\" y=\"18\" width=\"26\" height=\"60\" rx=\"5\" fill=\"#BF3636\"/><rect x=\"493\" y=\"24\" width=\"16\" height=\"24\" rx=\"4\" fill=\"#17364F\"/><path d=\"M640 22h8c18 4 30 16 40 32h-48z\" fill=\"#17364F\"/><path d=\"M695 66h10l3 7h-13z\" fill=\"#FFC23A\"/><g fill=\"#0B1722\"><rect x=\"20\" y=\"80\" width=\"62\" height=\"5\"/><rect x=\"140\" y=\"80\" width=\"62\" height=\"5\"/><rect x=\"236\" y=\"80\" width=\"62\" height=\"5\"/><rect x=\"360\" y=\"80\" width=\"62\" height=\"5\"/><rect x=\"456\" y=\"80\" width=\"62\" height=\"5\"/><rect x=\"600\" y=\"80\" width=\"62\" height=\"5\"/></g><circle cx=\"34\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"34\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"68\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"68\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"154\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"154\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"188\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"188\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"250\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"250\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"284\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"284\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"374\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"374\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"408\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"408\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"470\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"470\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"504\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"504\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"614\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"614\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/><circle cx=\"648\" cy=\"84\" r=\"7\" fill=\"#0B1722\"/><circle cx=\"648\" cy=\"84\" r=\"3.15\" fill=\"#9FB0BC\"/></svg>","bus":"<svg viewBox=\"0 0 214 130\" aria-hidden=\"true\"><clipPath id=\"tp-bus\"><path d=\"M4 112V22A18 18 0 0 1 22 4H188A18 18 0 0 1 206 20L210 112z\"/></clipPath><path d=\"M4 112V22A18 18 0 0 1 22 4H188A18 18 0 0 1 206 20L210 112z\" fill=\"#F3F6F8\"/><g clip-path=\"url(#tp-bus)\"><rect y=\"98\" width=\"214\" height=\"16\" fill=\"#13293C\"/><path d=\"M0 0H92C84 60 50 100 0 104z\" fill=\"#00A6E2\"/><path d=\"M92 0h18C104 66 66 112 0 116V104C50 100 84 60 92 0z\" fill=\"#13293C\"/><path d=\"M110 0h10C116 70 74 118 0 126V116C66 112 104 66 110 0z\" fill=\"#FFC23A\"/></g><rect x=\"14\" y=\"14\" width=\"150\" height=\"24\" rx=\"7\" fill=\"#17364F\"/><path d=\"M172 14h14c7 0 11 4 12 10l1 14h-27z\" fill=\"#17364F\"/><rect x=\"14\" y=\"62\" width=\"126\" height=\"26\" rx=\"7\" fill=\"#17364F\"/><rect x=\"150\" y=\"58\" width=\"24\" height=\"52\" rx=\"5\" fill=\"#17364F\"/><path d=\"M162 58v52\" stroke=\"#F3F6F8\" stroke-width=\"2\"/><path d=\"M182 58h20l2 34h-22z\" fill=\"#17364F\"/><rect x=\"172\" y=\"43\" width=\"32\" height=\"11\" rx=\"2\" fill=\"#0F0D0A\"/><path d=\"M176 48.500h24\" stroke=\"#FFC23A\" stroke-width=\"4\" stroke-dasharray=\"2.500 2\"/><path d=\"M53 14v24M91 14v24M129 14v24M56 62v26M98 62v26\" stroke=\"#F3F6F8\" stroke-width=\"3\"/><circle cx=\"44\" cy=\"113\" r=\"15\" fill=\"#0B1722\"/><circle cx=\"44\" cy=\"113\" r=\"6.75\" fill=\"#9FB0BC\"/><circle cx=\"176\" cy=\"113\" r=\"15\" fill=\"#0B1722\"/><circle cx=\"176\" cy=\"113\" r=\"6.75\" fill=\"#9FB0BC\"/></svg>","coach":"<svg viewBox=\"0 0 244 96\" aria-hidden=\"true\"><clipPath id=\"tp-coach\"><path d=\"M4 78V20A14 14 0 0 1 18 6H206C222 6 232 26 238 50L240 78z\"/></clipPath><path d=\"M4 78V20A14 14 0 0 1 18 6H206C222 6 232 26 238 50L240 78z\" fill=\"#F3F6F8\"/><g clip-path=\"url(#tp-coach)\"><path d=\"M0 90C90 90 120 50 136 0H0z\" fill=\"#C2255C\"/><path d=\"M0 96C100 96 136 50 152 0h-16C120 50 90 82 0 84z\" fill=\"#13293C\"/><rect y=\"70\" width=\"244\" height=\"10\" fill=\"#13293C\"/></g><rect x=\"14\" y=\"16\" width=\"178\" height=\"26\" rx=\"8\" fill=\"#17364F\"/><path d=\"M198 16h8c10 0 18 14 24 34h-32z\" fill=\"#17364F\"/><path d=\"M50 16v26M88 16v26M126 16v26M162 16v26\" stroke=\"#F3F6F8\" stroke-width=\"3\"/><path d=\"M228 60h10l1 8h-11z\" fill=\"#FFC23A\"/><circle cx=\"48\" cy=\"79\" r=\"13\" fill=\"#0B1722\"/><circle cx=\"48\" cy=\"79\" r=\"5.8500000000000005\" fill=\"#9FB0BC\"/><circle cx=\"70\" cy=\"79\" r=\"13\" fill=\"#0B1722\"/><circle cx=\"70\" cy=\"79\" r=\"5.8500000000000005\" fill=\"#9FB0BC\"/><circle cx=\"196\" cy=\"79\" r=\"13\" fill=\"#0B1722\"/><circle cx=\"196\" cy=\"79\" r=\"5.8500000000000005\" fill=\"#9FB0BC\"/></svg>","pr":"<svg viewBox=\"0 0 244 96\" aria-hidden=\"true\"><clipPath id=\"tp-pr\"><path d=\"M4 78V20A14 14 0 0 1 18 6H206C222 6 232 26 238 50L240 78z\"/></clipPath><path d=\"M4 78V20A14 14 0 0 1 18 6H206C222 6 232 26 238 50L240 78z\" fill=\"#F3F6F8\"/><g clip-path=\"url(#tp-pr)\"><path d=\"M0 90C90 90 120 50 136 0H0z\" fill=\"#2BA84A\"/><path d=\"M0 96C100 96 136 50 152 0h-16C120 50 90 82 0 84z\" fill=\"#13293C\"/><rect y=\"70\" width=\"244\" height=\"10\" fill=\"#13293C\"/></g><rect x=\"14\" y=\"16\" width=\"178\" height=\"26\" rx=\"8\" fill=\"#17364F\"/><path d=\"M198 16h8c10 0 18 14 24 34h-32z\" fill=\"#17364F\"/><path d=\"M50 16v26M88 16v26M126 16v26M162 16v26\" stroke=\"#F3F6F8\" stroke-width=\"3\"/><path d=\"M228 60h10l1 8h-11z\" fill=\"#FFC23A\"/><circle cx=\"48\" cy=\"79\" r=\"13\" fill=\"#0B1722\"/><circle cx=\"48\" cy=\"79\" r=\"5.8500000000000005\" fill=\"#9FB0BC\"/><circle cx=\"70\" cy=\"79\" r=\"13\" fill=\"#0B1722\"/><circle cx=\"70\" cy=\"79\" r=\"5.8500000000000005\" fill=\"#9FB0BC\"/><circle cx=\"196\" cy=\"79\" r=\"13\" fill=\"#0B1722\"/><circle cx=\"196\" cy=\"79\" r=\"5.8500000000000005\" fill=\"#9FB0BC\"/></svg>","car":"<svg viewBox=\"0 0 170 78\" aria-hidden=\"true\"><path d=\"M4 60V44c0-6 4-9 10-10l20-4C44 14 54 8 70 8h32c14 0 24 8 34 22l20 5c8 2 11 7 11 13v12z\" fill=\"#F2B233\"/><path d=\"M46 31c7-10 14-15 25-15h11v15zM89 16h12c10 0 17 5 24 15H89z\" fill=\"#17364F\"/><path d=\"M4 48h163\" stroke=\"#13293C\" stroke-width=\"6\"/><path d=\"M158 40h8v7h-8z\" fill=\"#FFC23A\"/><circle cx=\"42\" cy=\"61\" r=\"14\" fill=\"#0B1722\"/><circle cx=\"42\" cy=\"61\" r=\"6.3\" fill=\"#9FB0BC\"/><circle cx=\"130\" cy=\"61\" r=\"14\" fill=\"#0B1722\"/><circle cx=\"130\" cy=\"61\" r=\"6.3\" fill=\"#9FB0BC\"/></svg>","taxi":"<svg viewBox=\"0 0 170 78\" aria-hidden=\"true\"><path d=\"M72 8V4a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4v4z\" fill=\"#FFC23A\"/><path d=\"M4 60V44c0-6 4-9 10-10l20-4C44 14 54 8 70 8h32c14 0 24 8 34 22l20 5c8 2 11 7 11 13v12z\" fill=\"#6950A1\"/><path d=\"M46 31c7-10 14-15 25-15h11v15zM89 16h12c10 0 17 5 24 15H89z\" fill=\"#17364F\"/><path d=\"M4 48h163\" stroke=\"#FFC23A\" stroke-width=\"6\"/><path d=\"M158 40h8v7h-8z\" fill=\"#FFC23A\"/><circle cx=\"42\" cy=\"61\" r=\"14\" fill=\"#0B1722\"/><circle cx=\"42\" cy=\"61\" r=\"6.3\" fill=\"#9FB0BC\"/><circle cx=\"130\" cy=\"61\" r=\"14\" fill=\"#0B1722\"/><circle cx=\"130\" cy=\"61\" r=\"6.3\" fill=\"#9FB0BC\"/></svg>","foot":"<svg viewBox=\"0 0 150 92\" aria-hidden=\"true\"><g fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"8\"><g stroke=\"#F3F6F8\"><circle cx=\"46\" cy=\"13\" r=\"8\" fill=\"#F3F6F8\" stroke=\"none\"/><path d=\"M45 28 42 54M42 54 54 70 52 88M42 54 32 70 20 84M45 32 58 44 70 42M45 32 33 42 30 54\"/></g><g stroke=\"#32B4AF\"><circle cx=\"101\" cy=\"40\" r=\"6.500\" fill=\"#32B4AF\" stroke=\"none\"/><path d=\"M100 53 98 70M98 70l9 8-1 10M98 70l-8 8-8 8M100 55 89 48 74 44M100 55l9 9\" stroke-width=\"7\"/></g></g></svg>","park":"<svg viewBox=\"0 0 170 92\" aria-hidden=\"true\"><path d=\"M22 92V44\" stroke=\"#C5D2DB\" stroke-width=\"6\"/><path d=\"M2 2h42v42H2z\" fill=\"#fff\"/><path d=\"M5 5h36v36H5z\" fill=\"#2B5DA8\"/><path d=\"M16 36V11h9a8 8 0 0 1 0 16h-9\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\"/><g transform=\"translate(54 38) scale(.68)\"><path d=\"M4 60V44c0-6 4-9 10-10l20-4C44 14 54 8 70 8h32c14 0 24 8 34 22l20 5c8 2 11 7 11 13v12z\" fill=\"#F3F6F8\"/><path d=\"M46 31c7-10 14-15 25-15h11v15zM89 16h12c10 0 17 5 24 15H89z\" fill=\"#17364F\"/><path d=\"M4 48h163\" stroke=\"#2B5DA8\" stroke-width=\"6\"/><path d=\"M158 40h8v7h-8z\" fill=\"#FFC23A\"/><circle cx=\"42\" cy=\"61\" r=\"14\" fill=\"#0B1722\"/><circle cx=\"42\" cy=\"61\" r=\"6.3\" fill=\"#9FB0BC\"/><circle cx=\"130\" cy=\"61\" r=\"14\" fill=\"#0B1722\"/><circle cx=\"130\" cy=\"61\" r=\"6.3\" fill=\"#9FB0BC\"/></g></svg>","fuel":"<svg viewBox=\"0 0 170 92\" aria-hidden=\"true\"><path d=\"M6 90V16a8 8 0 0 1 8-8h26a8 8 0 0 1 8 8v74z\" fill=\"#E8762B\"/><path d=\"M13 16h28v20H13z\" fill=\"#F3F6F8\"/><path d=\"M2 86h50v6H2z\" fill=\"#0B1722\"/><path d=\"M48 48c12 0 10 24 18 24 9 0 4-24 4-34L58 24\" fill=\"none\" stroke=\"#C5D2DB\" stroke-width=\"5\" stroke-linecap=\"round\"/><g transform=\"translate(66 42) scale(.62)\"><path d=\"M4 60V44c0-6 4-9 10-10l20-4C44 14 54 8 70 8h32c14 0 24 8 34 22l20 5c8 2 11 7 11 13v12z\" fill=\"#F3F6F8\"/><path d=\"M46 31c7-10 14-15 25-15h11v15zM89 16h12c10 0 17 5 24 15H89z\" fill=\"#17364F\"/><path d=\"M4 48h163\" stroke=\"#E8762B\" stroke-width=\"6\"/><path d=\"M158 40h8v7h-8z\" fill=\"#FFC23A\"/><circle cx=\"42\" cy=\"61\" r=\"14\" fill=\"#0B1722\"/><circle cx=\"42\" cy=\"61\" r=\"6.3\" fill=\"#9FB0BC\"/><circle cx=\"130\" cy=\"61\" r=\"14\" fill=\"#0B1722\"/><circle cx=\"130\" cy=\"61\" r=\"6.3\" fill=\"#9FB0BC\"/></g></svg>"};
var NAVY='#13293C',DEEP='#0E2131',TEAL='#32B4AF',RED='#C93C3C',AMBER='#FFC23A';
function I(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';}
var IC={
 pin:I('<path d="M12 21.500s7-6.400 7-11.900a7 7 0 0 0-14 0c0 5.500 7 11.900 7 11.900z"/><circle cx="12" cy="9.500" r="2.500"/>'),
 words:I('<path d="M7 4 4 20M13.500 4l-3 16M20 4l-3 16"/>'),
 road:I('<path d="M8 3 4 21M16 3l4 18M12 4v3m0 3.500v3m0 3.500v3"/>'),
 train:I('<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l2-4m6 4-2-4"/>'),
 bus:I('<path d="M4 17V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10zM4 12h16M7 17v2.500M17 17v2.500"/>'),
 park:I('<path d="M8 20V4h5.500a4.700 4.700 0 0 1 0 9.400H8"/>'),
 gate:I('<path d="M4 20V6M20 20V6M4 9h16M4 14h16M9 9v11M15 9v11"/>'),
 radio:I('<rect x="3" y="9" width="18" height="11"/><path d="M7 9 17 4"/><circle cx="8.500" cy="14.500" r="2.500"/><path d="M14 13h4M14 17h4"/>')
};
/* Key places: the right icon and colour for what each card says */
var KP=[[/park and ride/i,'bus','#2BA84A'],[/parking|car park/i,'park','#4F8FE0'],[/shuttle|bus|coach|brighton/i,'bus','#00A6E2'],[/station/i,'train','#E86A6A'],[/closure|seafront road|promenade/i,'road','#E8762B'],[/road|motorway|route/i,'road','#F2B233'],[/what3words/i,'words',TEAL],[/gate/i,'gate',TEAL],[/live|radio/i,'radio',TEAL],[/./,'pin',TEAL]];
var TAB=[[/train/i,'train'],[/park and ride/i,'pr'],[/parking/i,'park'],[/bus|tram/i,'bus'],[/coach/i,'coach'],[/road|beachy|driv/i,'car'],[/foot|bike|walk/i,'foot'],[/fuel|petrol/i,'fuel'],[/taxi|access/i,'taxi']];

/* rings that would sink into the navy get a lighter shade of the same colour */
var RING={'#2B5DA8':'#5E99E6','#6950A1':'#A08BD8','#C2255C':'#E65C90','#C93C3C':'#E05A5A'};

/* selectors below are written plainly; P makes them outweigh the page's own rules */
var K=':not('+new Array(131).join('#k')+')';
function rules(P,list){return list.map(function(r){return r[0].split('|').map(function(s){return P+s;}).join(',')+'{'+r[1].replace(/;/g,'!important;')+'!important}';}).join('\n');}
var EDGE='inset 0 -4px 0 rgba(0,0,0,.26)';
var BTN='display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:50px;padding:10px 22px 13px;border:0;border-radius:0;font-weight:700;font-size:17px;line-height:22px;letter-spacing:0;text-decoration:none;box-shadow:'+EDGE+';transition:transform .16s ease,background-color .2s ease,color .2s ease,box-shadow .2s ease';
var SMALL='display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:9px 18px 12px;border:0;border-radius:12px 12px 0 0;font-weight:700;font-size:16px;line-height:21px;box-shadow:'+EDGE+';transition:transform .16s ease,background-color .2s ease,color .2s ease';
var UP='transform:translateY(-2px)',DOWN='transform:translateY(1px);box-shadow:inset 0 0 0 rgba(0,0,0,0)',FOCUS='outline:3px solid '+AMBER+';outline-offset:2px';

/* the normal buttons on a show page */
var N='.hx-btn|.nz-btn|.fold-end button|main .btn:not([data-topic])';
var each=function(l,s){return l.split('|').map(function(x){return x+s;}).join('|');};
var PAGE=[
 ['.hx-btn|.nz-btn|.fold-end button',BTN],
 ['main .btn:not([data-topic])','border-radius:0;font-weight:700;min-height:46px;padding:9px 18px 12px;box-shadow:'+EDGE+';transition:transform .16s ease,background-color .2s ease,color .2s ease'],
 ['.hx-btn|.nz-btn.red|main .btn.tpred','background:'+RED+';color:#fff'],['main .btn.tpred:hover','background:#A92E2E'],['.hx-btn:hover|.nz-btn.red:hover','background:#A92E2E'],
 ['.nz-btn.nv','background:'+NAVY+';color:#fff;box-shadow:inset 0 -4px 0 '+TEAL],['.nz-btn.nv:hover','background:#1F4261'],
 ['.fold-end button[data-fold-top]','background:'+NAVY+';color:#fff;box-shadow:inset 0 -4px 0 '+TEAL],['.fold-end button[data-fold-top]:hover','background:#1F4261'],
 ['.fold-end button[data-fold-close]','background:#fff;color:'+NAVY+';box-shadow:inset 0 0 0 2px '+NAVY+',inset 0 -5px 0 '+NAVY],['.fold-end button[data-fold-close]:hover','background:'+AMBER+';color:'+NAVY],
 ['.hx-btn::after|.nz-btn::after','content:"";display:inline-block;position:static;width:9px;height:9px;margin:0 0 0 2px;background:none;border:solid currentColor;border-width:3px 3px 0 0;transform:rotate(45deg);transition:margin .16s ease;opacity:1'],
 ['.hx-btn:hover::after|.nz-btn:hover::after','margin:0 -4px 0 8px'],
 [each(N,':hover'),UP],[each(N,':active'),DOWN],[each(N,':focus-visible'),FOCUS]
];

/* the Getting there section of a show page */
var T=[
 /* the two transport buttons under the title */
 ['.gt-hero .btns .btn','border-bottom-width:5px;transition:transform .16s ease,background-color .2s ease'],['.gt-hero .btns .btn:hover','background-color:#1F4261;'+UP],['.gt-hero .btns .btn .xd-bt','font-weight:700;font-size:18px'],['.gt-hero .btns .btn .xd-ba','font-size:28px;transition:transform .16s ease'],['.gt-hero .btns .btn:hover .xd-ba','transform:translateX(5px)'],
 /* Key places */
 ['.gt-facts dl > div','border-top:5px solid var(--tpc,'+TEAL+');padding:18px 16px 20px;background:'+NAVY+' linear-gradient(180deg,#1A3752,'+NAVY+' 62%)'],
 ['.gt-facts .xd-ri','width:48px;height:48px;background:'+DEEP+';border:3px solid var(--tpc,'+TEAL+');color:#fff;border-radius:50%'],['.gt-facts .xd-ri > svg:not(.tpi)','display:none'],['.gt-facts .xd-ri > .tpi','display:block;width:24px;height:24px;stroke:#fff;color:#fff'],
 ['.gt-facts dt','color:#C9D6E0;font-size:15px'],['.gt-facts dd','font-size:18px;line-height:1.3;color:#fff'],['.gt-facts dd .tpw','display:inline-block'],
 /* the leaving notice reads as a warning */
 ['.gt-status','background:none'],['.gt-status .wrap','background:#FFF1CC;border-top:0;border-left:8px solid '+AMBER+';padding:18px 24px;align-items:center;gap:22px'],['.gt-status .tag','background:'+NAVY+';color:#fff;padding:9px 16px;font-weight:700;font-size:17px;border-radius:0;align-self:center;margin:0'],
 /* Ways in, Fares, Questions */
 ['.tp-jump button','background:#fff;border:0;box-shadow:inset 0 0 0 2px #C9D3DB,inset 0 -5px 0 '+NAVY+';font-weight:700;font-size:17px;border-radius:0;transition:transform .16s ease,background-color .2s ease,color .2s ease'],['.tp-jump button i','background:'+NAVY+';color:'+AMBER+';width:32px;height:32px;font-size:17px;border-radius:0'],['.tp-jump button:hover','background:'+NAVY+';color:#fff;'+UP],['.tp-jump button:hover i','background:'+AMBER+';color:'+NAVY],
 /* How arrival works: three stops */
 ['.arrive-step','border-top:5px solid '+TEAL],['.arrive-photo','border-top:0'],['.arrive-n','width:42px;height:42px;font-size:20px;background:#fff;color:'+NAVY+';border:5px solid '+TEAL],['.arrive-step p','color:#E3EBF1'],
 /* parking */
 ['.cpk-r .cpk-n','font-weight:600;font-size:18px'],['.cpk-r:hover .cpk-n|.cpk-r:hover .cpk-v','background:#E3F1F8'],['.cpk-box','border-top:5px solid #2B5DA8'],['.cpk-t b','font-size:18px'],
 /* the travel tabs: each in its own colour, with its vehicle at the foot */
 ['.xd-flag','position:relative;overflow:hidden;border-top:5px solid var(--tpr);background:'+NAVY+';box-shadow:none;outline-offset:2px;transition:background-color .25s ease,transform .2s ease'],
 ['.xd-flag .xd-ring','width:58px;height:58px;background:'+DEEP+';border:5px solid var(--tpr);color:#fff;transition:background-color .25s ease,color .25s ease'],['.xd-flag .xd-ring svg','width:28px;height:28px'],['.xd-flag .xd-ring svg|.xd-flag .xd-ring svg *','color:#fff'],['.xd-flag.tprow::after','color:#fff'],['.xd-flag small','color:#C9D6E0;font-size:15px'],
 ['.xd-flag .tpv','display:block;position:absolute;left:0;right:0;bottom:0;height:64px;pointer-events:none;background:linear-gradient(#0B1722,#0B1722) 0 100%/100% 14px no-repeat '+DEEP],['.xd-flag .tpv::after','content:"";position:absolute;left:0;right:0;bottom:5px;height:3px;background:linear-gradient(90deg,#fff 0 14px,transparent 14px 26px) 0 0/26px;opacity:.75'],['.xd-flag .tpv svg','position:absolute;z-index:1;left:50%;bottom:6px;height:44px;width:auto;max-width:none;transform:translateX(-50%);transition:transform .45s cubic-bezier(.3,0,.2,1)'],
 ['.xd-flag:hover','background:#1F4261;transform:none'],['.xd-flag:hover .xd-ring','background:var(--tpb)'],['.xd-flag:hover .xd-ring svg|.xd-flag:hover .xd-ring svg *','color:var(--tpt,#fff)'],['.xd-flag:hover .tpv svg','transform:translateX(calc(-50% + 9px))'],
 ['.xd-flag[aria-selected=true]','background:var(--tpb);color:var(--tpt,#fff);outline:0;box-shadow:none'],['.xd-flag[aria-selected=true] b|.xd-flag[aria-selected=true] small','color:var(--tpt,#fff)'],['.xd-flag[aria-selected=true] .xd-ring','background:#fff;color:'+NAVY+';border-color:'+NAVY],['.xd-flag[aria-selected=true] .xd-ring svg|.xd-flag[aria-selected=true] .xd-ring svg *','color:'+NAVY],['.xd-flag:focus-visible','outline:3px solid '+AMBER],
 /* the options under a tab */
 ['.xd-line-box','border-top:5px solid var(--c)'],['.xd-sl','font-size:15px'],['.xd-hstop b','font-size:19px'],['.xd-hstop small','font-size:15px'],['.xd-hstop[aria-current=false]:hover','background:#FFF1CC'],['.xd-hstop[aria-current=false]:hover small','background:#FFE6A6'],['.xd-hstop:focus-visible','outline:3px solid '+AMBER+';outline-offset:-3px'],
 /* in this topic */
 ['.ft-nav button','font-weight:700;font-size:16px;border-radius:0;transition:background-color .2s ease,color .2s ease'],['.ft-nav button[aria-current=false]:hover','background:#FFF1CC;color:'+NAVY],['.ft-nav button[aria-current=true]','background:'+NAVY+';color:#fff;box-shadow:inset 6px 0 0 '+AMBER],['.ft-nav button i','transition:transform .16s ease'],['.ft-nav button:hover i','transform:translateX(4px)'],['.ft-nav button:focus-visible',FOCUS],
 /* the route panel: site navy, and a sign that fits its words */
 ['.trl-hero','background-color:'+NAVY],['.trl-hero p','color:#E3EBF1'],['.trl-board','background:#0F0D0A;border:4px solid #05090D;border-top:4px solid #05090D;box-shadow:0 0 0 2px #40566A;border-radius:0'],['.trl-board b','display:block;white-space:normal;overflow:visible;text-overflow:clip;line-height:1.05;color:'+AMBER],['.trl-board b span','display:block;font-size:var(--tpf,26px);line-height:1.1;margin:6px 0 0;white-space:nowrap;color:'+AMBER],['.trl-board small','color:#E9C46A;font-size:15px'],['.trl-kd','background:'+DEEP],['.trl-jr','background:'+DEEP],
 /* small transport buttons keep their curved top */
 ['.ft-band button|.ft-help button',SMALL],['.ft-band button','background:'+AMBER+';color:'+NAVY],['.ft-help button','background:#fff;color:'+NAVY],['.ft-band button:hover|.ft-help button:hover','background:'+TEAL+';color:'+NAVY+';'+UP],
 ['.xd-step button',SMALL+';background:#fff;color:'+NAVY+';box-shadow:inset 0 0 0 2px '+NAVY+',inset 0 -5px 0 '+NAVY],['.xd-step button:not([disabled]):hover','background:'+AMBER+';color:'+NAVY],['.xd-step button[disabled]','opacity:.45;box-shadow:inset 0 0 0 2px #8A9BA8;color:#4F6275'],
 ['.ft-band button:focus-visible|.ft-help button:focus-visible|.xd-step button:focus-visible',FOCUS],
 /* fares */
 ['.nss-tile span b','font-size:22px'],['.nss-tile span','font-size:15px'],['.nss-pen:hover','filter:brightness(1.080)'],
 /* last way home: times line up along the top */
 ['.lwhb-card','align-content:start;border-top:5px solid var(--c)'],['.lwhb-t','align-self:start;background:#0F0D0A;color:'+AMBER+';border:3px solid #05090D;font-size:27px'],['.lwhb-go','font-size:16px;font-weight:700;text-decoration:underline;text-underline-offset:4px'],['.lwhb-card:hover','background:#FFF9E8'],['.lwhb-card:focus-visible',FOCUS],
 /* questions: all navy, open or shut */
 ['.acc details > summary','background:'+NAVY+';color:#fff;transition:background-color .2s ease'],['.acc details > summary:hover','background:#1F4261'],['.acc details > summary:focus-visible',FOCUS]
];
/* where the tabs are a list (phones) they get no vehicles and no extra height */
var T_PH=[['.gt-status .wrap','padding:16px 16px 18px'],['.gt-status .tag','justify-self:start;width:auto;display:inline-block'],['.gt-facts dd','font-size:17px']];
var T_UP=[['.xd-flag:not(.tprow)','padding-bottom:78px'],['.xd-flag.tprow .tpv','display:none']];
/* section bars: the icon square says what the section is about */
var SQ=[['.xd-kp-h::before','#0E7C78'],['.arrive-head h2::before|.arrive-head h3::before','#00843D'],['.cpk-head h3::before','#2B5DA8'],['.xd-head h2::before',RED]].map(function(r){return [r[0],'background-color:'+r[1]];}).concat([['.lwhb-hi','background:'+RED],['.nss-hd .nss-sq:not([style])','background:#C2255C']]);

/* the planning guides: Getting there, Getting home and the rest of that family */
var G_BTN='a.b|button.b';
var G=[
 [G_BTN,'min-height:54px;padding:0 18px 3px;font-weight:700;font-size:17px;border-radius:0;transition:transform .16s ease,background-color .2s ease,color .2s ease'],
 ['a.b.pri|button.b.pri','background:'+RED+';color:#fff;box-shadow:'+EDGE],['a.b.pri:hover|button.b.pri:hover','background:#A92E2E;color:#fff'],
 ['a.b.sec|button.b.sec','background:'+NAVY+';color:#fff;box-shadow:inset 0 -4px 0 '+TEAL],['a.b.sec:hover|button.b.sec:hover','background:#1F4261;color:#fff'],
 ['a.b.ter|button.b.ter','background:#fff;color:'+NAVY+';border:0;box-shadow:inset 0 0 0 2px '+NAVY+',inset 0 -5px 0 '+NAVY],['a.b.ter:hover|button.b.ter:hover','background:'+AMBER+';color:'+NAVY],
 ['.view a.b.ter|.view a.b.sec','background:#fff;color:'+NAVY+';box-shadow:inset 0 -4px 0 '+AMBER],
 [each(G_BTN,':hover'),UP],[each(G_BTN,':active'),'transform:translateY(1px)'],[each(G_BTN,':focus-visible'),FOCUS],['a.b svg|button.b svg','transition:transform .16s ease;stroke-width:2.6'],['a.b:hover svg','transform:translate(var(--tpx,0),var(--tpy,3px))'],
 ['.hero .acts','gap:8px'],
 ['.toc a','font-weight:700;color:'+NAVY+';transition:background-color .2s ease,color .2s ease'],['.toc a:hover','background:'+NAVY+';color:#fff'],['.toc a:focus-visible','outline:3px solid '+AMBER+';outline-offset:-3px'],
 /* section titles: a bigger sign, a touch closer to its words */
 ['h2.sg .ms','width:54px;height:54px;font-size:19px'],
 /* boxes: headings the same height in a row, tags easier to read */
 ['.sbx|.stn','border-bottom:0;box-shadow:0 12px 22px -18px rgba(14,33,49,.55)'],['.sbx .sgn|.stn .sgn','min-height:54px;align-items:center;gap:3px 8px'],['.sbx .sgn','flex-wrap:wrap;align-content:center'],['.sbx .sgn h3','flex:1 1 55%'],['.stn .sgn .tag','white-space:nowrap'],['.sbx .sgn .sk','order:3;flex:1 0 100%;color:#C9D6E0'],['.sbc|.mc|.stn .tag','font-size:14px;padding:2px 8px'],
 ['.rsg','box-shadow:inset 0 0 0 4px #1D70B8,inset 0 0 0 7px #fff;padding:24px 26px'],['.rsg::before|.rsg::after','display:none'],
 /* every bus and train route */
 ['a.ptgo','background:'+NAVY+';box-shadow:inset 0 -5px 0 '+RED+';transition:transform .16s ease,background-color .2s ease'],['a.ptgo:hover','background:#1F4261;'+UP],['a.ptgo:focus-visible',FOCUS],
 /* tick buttons */
 ['.dn','min-height:46px;border:0;border-radius:0;font-weight:700;font-size:16px;color:'+NAVY+';background:#fff;box-shadow:inset 0 0 0 2px '+NAVY+',inset 0 -5px 0 '+NAVY+';transition:transform .16s ease,background-color .2s ease'],['.dn:hover','background:'+AMBER+';'+UP],['.dn[aria-pressed=true]','background:#00703C;color:#fff;box-shadow:'+EDGE],['.dn:focus-visible',FOCUS],
 /* my travel plan */
 ['.mds button','border:0;border-radius:0;box-shadow:inset 0 0 0 2px #C9D3DB;transition:background-color .2s ease,color .2s ease'],['.mds button b','font-weight:700'],['.mds button:hover','background:#FFF1CC'],['.mds button[aria-pressed=true]','background:'+NAVY+';box-shadow:inset 0 -5px 0 var(--mc)'],['.mds button[aria-pressed=true] b','color:#fff'],['.mds button:focus-visible',FOCUS],
 /* keep reading */
 ['.kr a','box-shadow:inset 0 -5px 0 '+NAVY+';transition:box-shadow .2s ease,background-color .2s ease'],['.kr a:hover','background:#fff;box-shadow:inset 0 -5px 0 '+RED+',0 16px 28px -20px rgba(14,33,49,.7)'],['.kr a em','font-weight:700'],['.kr a:focus-visible',FOCUS],
 /* the bus on the line from the field to the gate */
 ['.tpb','display:block;position:relative;height:54px;margin:0 0 -4px;overflow:hidden'],['.tpb svg','position:absolute;bottom:0;left:0;height:52px;width:auto;max-width:none']
];
var CHOICE='.chip,.links a{transition:transform .16s ease,background-color .2s ease!important}.chip{font-weight:700!important;box-shadow:inset 0 -4px 0 rgba(255,255,255,.16)!important}.chip:hover{transform:translateY(-2px)}.chip[aria-pressed="true"]{background:'+AMBER+'!important;color:'+NAVY+'!important;border-color:'+AMBER+'!important;box-shadow:inset 0 -4px 0 rgba(0,0,0,.2)!important}.links a:hover{transform:translateY(-2px)}button.bar em{font-weight:700!important;padding:10px 16px 13px!important;font-size:16px!important;background:'+AMBER+'!important;color:'+NAVY+'!important;box-shadow:inset 0 -4px 0 rgba(0,0,0,.22)!important}:focus-visible{outline:3px solid '+AMBER+'!important;outline-offset:2px}.led span{font-weight:600}';
var STILL='@media(prefers-reduced-motion:reduce){';
/* for people who ask for less motion: every fade and lift above, switched off */
function still(P,list){return rules(P,list.filter(function(x){return /transition:/.test(x[1])||x[1].indexOf(UP)>-1;}).map(function(x){return [x[0],/transition:/.test(x[1])?'transition:none':'transform:none'];}));}
CHOICE+=STILL+'.chip,.links a{transition:none!important}.chip:hover,.links a:hover{transform:none}}';
function css(root,guide){
 var P=root+K+' ',PT=root+K+' #travel ';
 return (guide?rules(P,G):rules(P,PAGE)+'\n'+rules(PT,T)+'\n'+rules(PT,SQ)+'\n'+rules(PT,T_UP)+'\n@media(max-width:700px){'+rules(PT,T_PH)+'}')
  +'\n@media(prefers-reduced-motion:no-preference){@keyframes tpbus{0%,8%{left:0}46%,56%{left:calc(100% - 86px)}94%,100%{left:0}}'+P+'.tpb svg{animation:tpbus 16s ease-in-out infinite!important}}\n'
  +(guide?'@media(min-width:760px){@supports(grid-template-rows:subgrid){'+rules(P,[['.sbxs.t3 > .sbx','display:grid;grid-row:span 3;grid-template-rows:subgrid;row-gap:0;align-content:start'],['.sbxs.t3 > .sbx > .sbk','align-self:end']])+'}}\n':'')
  +STILL+(guide?still(P,G):still(P,PAGE)+still(PT,T))+'}';
}

var ON=true,sheets=[];
/* small parts the page doesn't have. All of them are hidden unless the look is on, so turning it off gives the page back exactly */
function lum(h){var m=/^#?([0-9a-f]{6})$/i.exec((h||'').trim());if(!m)return 0;return [0,2,4].map(function(i){var v=parseInt(m[1].substr(i,2),16)/255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);}).reduce(function(a,v,i){return a+v*[.2126,.7152,.0722][i];},0);}
function each2(r,s,f){[].forEach.call(r.querySelectorAll(s),f);}
function add(host,cls,html,tag){var e=document.createElement(tag||'span');e.className=cls;e.hidden=true;e.setAttribute('aria-hidden','true');e.setAttribute('data-jks','hub');e.innerHTML=html;host.appendChild(e);return e;}
var uid=0;
function veh(k){uid++;return VEH[k].replace(/tp-([a-z]+)/g,'tp'+uid+'-$1');}
function dress(root){
 var t=root.querySelector('#travel');
 if(t){
  each2(t,'.xd-flag',function(f){var w=f.offsetWidth;if(w)f.classList.toggle('tprow',w>240);});
  each2(t,'.xd-flag',function(f){if(f.querySelector('.tpv'))return;var n=(f.querySelector('b')||f).textContent,k=null;TAB.some(function(x){if(x[0].test(n)){k=x[1];return true;}});if(!k)return;
   add(f,'tpv',veh(k));var c=f.style.getPropertyValue('--c')||'#32B4AF';c=c.trim().toUpperCase();if(c==='#D74949')c=RED;f.style.setProperty('--tpb',c);f.style.setProperty('--tpr',RING[c]||c);f.style.setProperty('--tpt',1.05/(lum(c)+.05)>=4.5?'#fff':NAVY);});
  each2(t,'.gt-facts dl > div',function(d){if(d.querySelector('.tpi'))return;var dt=d.querySelector('dt'),ri=d.querySelector('.xd-ri');if(!dt||!ri)return;
   KP.some(function(x){if(!x[0].test(dt.textContent))return false;d.style.setProperty('--tpc',x[2]);var w=document.createElement('span');w.innerHTML=IC[x[1]];var s=w.firstChild;s.setAttribute('class','tpi');s.style.display='none';ri.appendChild(s);return true;});
   });
  each2(t,'.gt-facts dd',function(dd){if(!dd.children.length&&/^\/\/\//.test(dd.textContent.trim()))dd.innerHTML=dd.textContent.trim().match(/[^.]+\.?/g).map(function(w){return '<span class="tpw">'+w.replace(/</g,'&lt;')+'</span>';}).join('');});
  each2(t,'.trl-board',function(b){var s=b.querySelector('b span');if(!s)return;var w=s.textContent;if(!ON||!s.clientWidth||b.getAttribute('data-tpw')===w)return;var z=27;do{b.style.setProperty('--tpf',z+'px');z--;}while(z>13&&s.scrollWidth>s.clientWidth);b.setAttribute('data-tpw',w);});
 }
 /* red buttons a touch deeper, so white words on them are easier to read */
 each2(root,'main .btn:not([data-tpc])',function(b){if(!b.offsetWidth)return;b.setAttribute('data-tpc','');if(getComputedStyle(b).backgroundColor==='rgb(215, 73, 73)')b.classList.add('tpred');});
 /* the line from the field to the gate on the Getting there guide */
 each2(root,'#pr .lab',function(l){var box=l.parentElement;if(box.querySelector('.tpb'))return;var e=add(box,'tpb',veh('bus'),'div');box.insertBefore(e,box.firstChild);});
}
function put(where,id,text){var s=where.querySelector('#'+id);if(!s){s=document.createElement('style');s.id=id;s.textContent=text;where.appendChild(s);sheets.push(s);}
 else if(where.lastElementChild!==s&&where.nodeName==='HEAD')where.appendChild(s);s.disabled=!ON;}
function run(){
 var roots=[[document,document.head,'body']];
 each2(document,'airshow-page',function(h){if(h.shadowRoot&&h.shadowRoot.querySelector('.ae-body'))roots.push([h.shadowRoot,h.shadowRoot,'.ae-body']);});
 roots.forEach(function(r){
  var guide=!r[0].querySelector('#travel');
  if(guide&&!r[0].querySelector('.hero .pn'))return;
  put(r[1],'travel-polish-css',css(r[2],guide));dress(r[0]);
  /* the guide redraws a panel when you pick a tab: dress it straight away */
  var tr=r[0].querySelector('#travel');if(tr&&!tr.__tpol){tr.__tpol=1;var w=0;new MutationObserver(function(){if(!w)w=setTimeout(function(){w=0;dress(r[0]);},20);}).observe(tr,{subtree:true,childList:true});}
  each2(r[0],'ukag-travel-choice',function(c){if(c.shadowRoot)put(c.shadowRoot,'travel-polish-choice',CHOICE);});
 });
}
window.TravelPolish={on:function(v){ON=v!==false;sheets.forEach(function(s){s.disabled=!ON;});return ON;}};
var n=0;(function go(){run();if(++n<20)setTimeout(go,350);else setInterval(run,900);})();
})();
