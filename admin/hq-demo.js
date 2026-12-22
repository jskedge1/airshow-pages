/* Site Admin HQ example data (15 Dec 2026).
   Used only when admin/hq.html is opened outside the Wix site (GitHub Pages, a Claude preview), so the design can be checked.
   Every person, email address, message and number here is made up. Nothing is sent anywhere.
   The answers have the same shapes as the real backend (velo/backend/hq.web.js, command.web.js, admin.web.js,
   traders.web.js, business.web.js and forum.web.js), so hq.js draws them the same way.
   Changes are kept in this browser tab only (sessionStorage), and "Start the example again" puts them back. */
(function(){
  var KEY='ukagHqPreview4',DAY=864e5,now=Date.now();
  function ago(days,hours){return new Date(now-(days||0)*DAY-(hours||0)*36e5).toISOString();}
  function copy(o){return JSON.parse(JSON.stringify(o));}
  var IMG='../forum-img/';

  /* ---------- the made up people ---------- */
  var PEOPLE=[
    ['m01','Hannah Pryce',0,1,['hub','forum']],['m02','Tom Ashworth',1,0,['hub']],['m03','Priya Nair',2,2,['hub','forum','posters','tripGroups']],
    ['m04','Gareth Lloyd',3,3,['volunteers','hub']],['m05','Chloe Bennett',4,4,[]],['m06','Owen Fletcher',6,5,['traders']],
    ['m07','Isla Murray',8,1,['forum','posters']],['m08','Danny Wilkes',9,7,['hub','tripGroups']],['m09','Ruth Okafor',12,12,['contact']],
    ['m10','Sam Carter',15,2,['volunteers','forum','posters','hub']],['m11','Megan Doyle',19,9,['adverts']],['m12','Alfie Harding',23,23,[]],
    ['m13','Lucy Brennan',27,3,['hub','forum']],['m14','Ben Rowley',33,11,['hub']],['m15','Nadia Kowalski',38,30,['forum','posters']],
    ['m16','Craig Duncan',44,6,['traders','hub']],['m17','Ellie Marsh',51,51,[]],['m18','Josh Pemberton',57,14,['hub','tripGroups']]
  ];
  function person(p){return {id:p[0],name:p[1],email:p[1].toLowerCase().replace(/ /g,'.')+'@example.com',joined:ago(p[2],3),lastLogin:ago(p[3],1),status:'APPROVED',uses:p[4]};}

  function fresh(){
    var members=PEOPLE.map(person);
    return {
      v:1,
      members:members,
      inbox:[
        {id:'q1',box:'contact',when:ago(0,3),name:'Ruth Okafor',email:'ruth.okafor@example.com',topic:'Parking at Duxford',message:'Hi, is there a drop off point near the main entrance for my dad, who uses a wheelchair? Thanks, Ruth',repliedOn:null},
        {id:'q2',box:'contactForm',when:ago(1,6),name:'Kev Barker',email:'kev.barker@example.com',topic:'Advertising',message:'I run a small campsite near Old Warden. What would a listing on the Shuttleworth guide cost?',repliedOn:null},
        {id:'q3',box:'contact',when:ago(2,2),name:'A visitor',email:'',topic:'Website',message:'The map on the Clacton page did not load on my phone.',repliedOn:null},
        {id:'q4',box:'contactForm',when:ago(5,1),name:'Jo Hartley',email:'jo.hartley@example.com',topic:'Volunteering',message:'Could I help with photos at Eastbourne next year?',repliedOn:ago(4)}
      ],
      // my own private chats: age is 'adult', 'young' or '' when I do not know yet
      ages:{m10:'adult',m03:'adult',m14:'young'},says:{m13:'adult',m14:'teen',m12:'teen'},
      parents:{m14:{state:'yes',name:'Jo Rowley',email:'jo.rowley@example.com',askedOn:ago(9),yesOn:ago(8)},m12:{state:'asked',name:'Chris Harding',email:'chris.harding@example.com',askedOn:ago(1)}},
      dms:{
        m10:{unread:true,msgs:[{id:'d1',mine:true,body:'Hi Sam, are you still OK to do photos at Eastbourne next August?',at:ago(1,3)},{id:'d2',mine:false,body:'Yes, looking forward to it. I can do Thursday and Friday.',at:ago(1,1)},{id:'d3',mine:false,body:'Do you want the seafront walk from the station again?',at:ago(0,2)}]},
        m13:{unread:true,msgs:[{id:'d4',mine:false,body:'Hi, I saw the volunteer page. Can I help with a family guide for Duxford?',at:ago(0,5)}]},
        m14:{unread:true,msgs:[{id:'d5',mine:false,body:'Hiya, can I send you my photos from Cosford?',at:ago(0,8)}]},
        m03:{unread:false,msgs:[{id:'d6',mine:false,body:'Thanks for sorting out that photo report so quickly.',at:ago(4,2)},{id:'d7',mine:true,body:'No problem at all, thanks for letting me know.',at:ago(4,1)}]}
      },
      chats:[
        {id:'c1',people:[{name:'Isla Murray'},{name:'Danny Wilkes'}],reportedBy:'Isla Murray',at:ago(0,9),reason:'Keeps asking for my phone number',
          messages:[{from:'Danny Wilkes',body:'Are you going to Cosford?'},{from:'Isla Murray',body:'Yes, with my brother.'},{from:'Danny Wilkes',body:'Send me your number and we can meet up'}]}
      ],
      emails:[
        {id:'e1',title:'Advert accepted: Harbour View B&B',kind:'advertAccepted',toEmail:'megan.doyle@example.com',toJack:false,status:'failed',error:'The email service did not answer in time.',date:ago(1,2),sentDate:null,tries:2},
        {id:'e2',title:'New trader application: Spitfire Snacks',kind:'traderAlert',toEmail:'',toJack:true,status:'sending',error:'',date:ago(0,5),sentDate:null,tries:1,stuck:true},
        {id:'e3',title:'Trader approved: Craig\'s Coffee Van',kind:'traderApproved',toEmail:'craig.duncan@example.com',toJack:false,status:'sent',error:'',date:ago(2),sentDate:ago(2),tries:1},
        {id:'e4',title:'Payment link: Harbour View B&B',kind:'paymentLink',toEmail:'megan.doyle@example.com',toJack:false,status:'held',error:'Payments are not open yet, so this is waiting for me.',date:ago(3),sentDate:null,tries:0},
        {id:'e5',title:'Sent back: Owen\'s Model Kits',kind:'traderSentBack',toEmail:'owen.fletcher@example.com',toJack:false,status:'sent',error:'',date:ago(6),sentDate:ago(6),tries:1}
      ],
      forum:{
        threads:[
          {id:'t1',title:'Where do you stand for the Red Arrows at Eastbourne?',by:'Priya Nair',authorId:'m03',group:'eastbourne',when:ago(0,4),comments:6,likes:11,reports:0,pinned:false,locked:false,hidden:false},
          {id:'t2',title:'Selling a 150-600mm, barely used',by:'Danny Wilkes',authorId:'m08',group:'kit',when:ago(0,20),comments:2,likes:1,reports:2,pinned:false,locked:false,hidden:false,reasons:['Selling outside the kit rules','Looks like spam']},
          {id:'t3',title:'First airshow with two under fives, any tips?',by:'Lucy Brennan',authorId:'m13',group:'first-timers',when:ago(1,3),comments:9,likes:14,reports:0,pinned:true,locked:false,hidden:false},
          {id:'t4',title:'Camping at RIAT, which gate is quickest in the morning?',by:'Sam Carter',authorId:'m10',group:'camping',when:ago(2,1),comments:4,likes:5,reports:0,pinned:false,locked:false,hidden:false},
          {id:'t5',title:'Cheap tickets, message me',by:'Nadia Kowalski',authorId:'m15',group:'general',when:ago(3,5),comments:0,likes:0,reports:4,pinned:false,locked:true,hidden:true}
        ],
        photos:[
          {id:'f1',title:'Spitfire in invasion stripes under a grey sky',by:'Isla Murray',when:ago(0,6),url:IMG+'spitfire.webp',hidden:false,reports:0},
          {id:'f2',title:'Saudi Hawks breaking with green, white and red smoke',by:'Priya Nair',when:ago(1,2),url:IMG+'hawks-smoke.webp',hidden:false,reports:1,reasons:['Not their own photo']},
          {id:'f3',title:'RAF C-17 low under the cloud',by:'Sam Carter',when:ago(2,4),url:IMG+'c17-cloud.webp',hidden:false,reports:0},
          {id:'f4',title:'Typhoon lifting off with the wheels still down',by:'Lucy Brennan',when:ago(4,1),url:IMG+'typhoon-gear.webp',hidden:false,reports:0},
          {id:'f5',title:'B-17 head on against dark cloud',by:'Nadia Kowalski',when:ago(6,2),url:IMG+'b17.webp',hidden:true,reports:3}
        ],
        comments:[{id:'r1',authorName:'Danny Wilkes',body:'Ignore the stewards, just climb the fence by the car park, nobody checks.',reportCount:1,reportReasons:['Unsafe advice']}],
        pendingPosts:[{id:'pp1',type:'thread',title:'Hello from a new member',authorName:'Hannah Pryce',created:ago(0,2),groupSlug:'general',heldFor:'first',body:'Hi all, going to my first show at Cosford next year. Any tips for the car park?'}],
        pendingGroups:[{id:'g1',title:'Night shoots and dusk displays',requestedByName:'Isla Murray',description:'For photos at the evening displays at Southport and Eastbourne.'}],
        profiles:[
          {memberId:'m01',name:'Hannah Pryce',role:'',blocked:false,joined:ago(0,1)},{memberId:'m03',name:'Priya Nair',role:'',blocked:false,joined:ago(2)},
          {memberId:'m07',name:'Isla Murray',role:'',blocked:false,joined:ago(8)},{memberId:'m10',name:'Sam Carter',role:'Volunteer',blocked:false,joined:ago(15)},
          {memberId:'m13',name:'Lucy Brennan',role:'',blocked:false,joined:ago(27)},{memberId:'m15',name:'Nadia Kowalski',role:'',blocked:true,joined:ago(38)},
          {memberId:'m08',name:'Danny Wilkes',role:'',blocked:false,joined:ago(9)}
        ],
        likes:212,follows:64
      },
      traders:[
        {id:'tr1',name:'Spitfire Snacks',town:'Fairford',cat:'food',about:'Bacon rolls, teas and coffees from a converted horsebox.',web:'https://example.com',instagram:'',facebook:'',tiktok:'',tags:['Hot food','Vegetarian'],logo:'',photos:[],contactName:'Paula Grant',contactEmail:'paula.grant@example.com',hasAccount:true,plan:'free',requestedPlan:'founding',founding:false,status:'pending',isNew:true,changes:[],adminNote:'',submittedDate:ago(1,4),lastChecked:null,shows:[{name:'Royal International Air Tattoo',dates:'',status:'going',pitch:''}]},
        {id:'tr2',name:'Craig\'s Coffee Van',town:'Shifnal',cat:'food',about:'Fresh coffee and cakes.',web:'',instagram:'',facebook:'',tiktok:'',tags:['Coffee'],logo:'',photos:[],contactName:'Craig Duncan',contactEmail:'craig.duncan@example.com',hasAccount:true,plan:'flypast',requestedPlan:'',founding:true,status:'live',isNew:false,changes:[{field:'about',was:'Fresh coffee and cakes.',now:'Fresh coffee, cakes and hot chocolate for the kids.'}],adminNote:'',submittedDate:ago(0,8),lastChecked:ago(20),shows:[{name:'RAF Cosford',dates:'',status:'going',pitch:''}]},
        {id:'tr3',name:'Owen\'s Model Kits',town:'Lincoln',cat:'models',about:'Airfix kits and display stands.',web:'',instagram:'',facebook:'',tiktok:'',tags:[],logo:'',photos:[],contactName:'Owen Fletcher',contactEmail:'owen.fletcher@example.com',hasAccount:true,plan:'free',requestedPlan:'',founding:false,status:'sentBack',isNew:false,changes:[],adminNote:'Please add a photo of the stall.',submittedDate:ago(9),lastChecked:ago(6),shows:[]},
        {id:'tr4',name:'Hangar Prints',town:'Duxford',cat:'art',about:'Aviation prints and canvases.',web:'',instagram:'',facebook:'',tiktok:'',tags:['Prints'],logo:'',photos:[],contactName:'Mia Lawson',contactEmail:'mia.lawson@example.com',hasAccount:true,plan:'free',requestedPlan:'',founding:false,status:'paused',isNew:false,changes:[],adminNote:'',submittedDate:ago(40),lastChecked:ago(30),shows:[]}
      ],
      adverts:[
        {id:'a1',reference:'K7PQ',business:'Harbour View B&B',contactName:'Megan Doyle',contactEmail:'megan.doyle@example.com',phone:'',website:'https://example.com',category:'Hotel, B&B or guest house',message:'Rooms 10 minutes from the seafront.',confirmedTrader:false,requestedPackage:'featured',requestedGuides:['eastbourne'],stage:'new',package:'',guides:[],amount:0,note:'',declineNote:'',artwork:null,artworkNote:'',artworkRound:0,submittedDate:ago(0,10)},
        {id:'a2',reference:'M3TR',business:'Old Warden Camping',contactName:'Kev Barker',contactEmail:'kev.barker@example.com',phone:'',website:'',category:'Campsite or holiday park',message:'',confirmedTrader:false,requestedPackage:'listing',requestedGuides:['shuttleworth'],stage:'artwork',package:'listing',guides:['shuttleworth'],amount:29,note:'',declineNote:'',
          artwork:{images:[],headline:'Pitches five minutes from the airfield',description:'Grass pitches, showers and an early breakfast van on show days.',link:'https://example.com'},artworkNote:'',artworkRound:1,submittedDate:ago(12)},
        {id:'a3',reference:'B9WD',business:'Seaside Scooter Hire',contactName:'Lee Morgan',contactEmail:'lee.morgan@example.com',phone:'',website:'',category:'Parking or transport',message:'',confirmedTrader:false,requestedPackage:'listing',requestedGuides:['clacton'],stage:'agreed',package:'listing',guides:['clacton'],amount:29,note:'',declineNote:'',artwork:null,artworkNote:'',artworkRound:0,submittedDate:ago(20)}
      ],
      payments:[
        {id:'p1',title:'Old Warden Camping, Guide Listing',recordType:'advert',recordId:'a2',itemName:'Guide Listing',amount:29,reference:'M3TR',status:'paid',error:'',askedDate:ago(10),expires:null,paidDate:ago(9),paidHow:'card'},
        {id:'p2',title:'Seaside Scooter Hire, Guide Listing',recordType:'advert',recordId:'a3',itemName:'Guide Listing',amount:29,reference:'B9WD',status:'waiting',error:'Payments are not open yet, so this is waiting for me.',askedDate:null,expires:null,paidDate:null,paidHow:''},
        {id:'p3',title:'Craig\'s Coffee Van, Flypast',recordType:'trader',recordId:'tr2',itemName:'Flypast',amount:0,reference:'C2FV',status:'paid',error:'',askedDate:ago(30),expires:null,paidDate:ago(30),paidHow:'founding place'}
      ],
      hub:{
        counts:{trips:41,mustSee:96,hangar:37,groups:5,groupMessages:58,past:22,unread:17,crowd:9},
        tripsByShow:[{name:'Royal International Air Tattoo',count:12},{name:'RAF Cosford',count:8},{name:'IWM Duxford',count:6},{name:'Airbourne: Eastbourne',count:5},{name:'Southport Air Show',count:4},{name:'Shuttleworth',count:3},{name:'Clacton Airshow',count:3}],
        recentTrips:[{show:'RAF Cosford',who:'Hannah Pryce',when:ago(0,1),archived:false},{show:'Royal International Air Tattoo',who:'Tom Ashworth',when:ago(1),archived:false},{show:'IWM Duxford',who:'Priya Nair',when:ago(2),archived:false},{show:'Southport Air Show',who:'Josh Pemberton',when:ago(5),archived:false}],
        groups:[{title:'Cosford car share from Telford',show:'RAF Cosford',people:4,when:ago(2)},{title:'RIAT campers, blue zone',show:'Royal International Air Tattoo',people:6,when:ago(9)}],
        crowd:[{title:'Car park C queue',place:'RAF Cosford',status:'Busy',note:'About 20 minutes to get in',confirms:3,when:ago(180)},{title:'Seafront busy by 11',place:'Eastbourne',status:'Busy',note:'',confirms:5,when:ago(120)}],
        uploads:[
          {id:'u1',title:'Saturday running order, page 2',show:'Southport Air Show',by:'Gareth',status:'Held',when:ago(0,7),url:'',checks:'The picture is very dark, so the automatic check could not read the times.',note:'',reports:0},
          {id:'u2',title:'Flying times board by the gate',show:'Airbourne: Eastbourne',by:'Lucy',status:'Reported',when:ago(1,1),url:'',checks:'Passed the automatic check.',note:'Two members said these are last year\'s times.',reports:2}
        ]
      },
      board:{
        site:{known:false,note:'Add the ukagApiKey secret to see this'},
        plans:[
          {id:'pl1',title:'Cosford 2027 page update',detail:'New date and ticket prices',due:'DEC',gate:'Shows',status:'Boarding',doneOn:'',sort:10},
          {id:'pl2',title:'Volunteer welcome email',detail:'Turn on the triggered email',due:'JAN',gate:'Volunteers',status:'Delayed',doneOn:'',sort:20},
          {id:'pl3',title:'Spring camping guide',detail:'',due:'SPRING',gate:'Camping',status:'Scheduled',doneOn:'',sort:30}
        ],
        ideas:[{id:'id1',title:'Show day weather card',detail:'',area:'Show Day',status:'standby',votes:3},{id:'id2',title:'Kids\' spotting sheet',detail:'',area:'Families',status:'standby',votes:1}],
        log:[
          {id:'l1',date:ago(0).slice(0,10),type:'Changed',what:'Forum thread hidden after reports: Cheap tickets, message me',area:'Community',source:'Site admin HQ',link:''},
          {id:'l2',date:ago(1).slice(0,10),type:'Updated',what:'Clacton train page updated with the winter times',area:'Travel',source:'Admin board',link:''},
          {id:'l3',date:ago(3).slice(0,10),type:'Added',what:'Notice sent to 6 volunteers: Photo briefing for 2027',area:'Members',source:'Site admin HQ',link:''}
        ],
        checks:[
          {id:'k1',page:'Home',wixPath:'/',file:'',desktop:'Clear',mobile:'Clear',tablet:'Not checked',lastChecked:ago(4).slice(0,10)},
          {id:'k2',page:'Royal International Air Tattoo',wixPath:'/riat',file:'',desktop:'Clear',mobile:'Check',tablet:'Not checked',lastChecked:ago(4).slice(0,10)},
          {id:'k3',page:'RAF Cosford',wixPath:'/cosford',file:'',desktop:'Not checked',mobile:'Not checked',tablet:'Not checked',lastChecked:''},
          {id:'k4',page:'Airshow Forum',wixPath:'/community-forum',file:'',desktop:'Clear',mobile:'Clear',tablet:'Clear',lastChecked:ago(2).slice(0,10)},
          {id:'k5',page:'My Airshow Hub',wixPath:'/my-airshow-hub',file:'',desktop:'Clear',mobile:'Clear',tablet:'Not checked',lastChecked:ago(9).slice(0,10)}
        ]
      },
      traffic:{known:true,from:ago(29).slice(0,10),to:ago(0).slice(0,10),
        TOTAL_SESSIONS:{total:4180,days:[]},TOTAL_UNIQUE_VISITORS:{total:3020,days:[]},TOTAL_FORMS_SUBMITTED:{total:37,days:[]},CLICKS_TO_CONTACT:{total:12,days:[]}}
    };
  }

  function load(){try{var s=JSON.parse(sessionStorage.getItem(KEY));if(s&&s.v===1)return s;}catch(e){}return fresh();}
  function save(D){try{sessionStorage.setItem(KEY,JSON.stringify(D));}catch(e){}}
  function reset(){try{sessionStorage.removeItem(KEY);}catch(e){}return fresh();}
  function byId(list,id,key){return list.filter(function(x){return String(x[key||'id'])===String(id);})[0];}
  function no(msg){return Promise.reject(new Error(msg));}
  function log(D,type,what,area){D.board.log.unshift({id:'l'+Date.now(),date:new Date().toISOString().slice(0,10),type:type,what:what,area:area,source:'Site admin HQ',link:''});}
  function weeks(list){
    var out=[],start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-((start.getDay()+6)%7)-49);
    for(var i=0;i<8;i++){var s=new Date(start.getTime()+i*7*DAY);out.push({start:s.toISOString().slice(0,10),count:0,t:s.getTime()});}
    list.forEach(function(x){var t=new Date(x).getTime();for(var i=7;i>=0;i--){if(t>=out[i].t){out[i].count++;break;}}});
    return out.map(function(w){return {start:w.start,count:w.count};});
  }

  /* ---------- views, the same shapes as the backend ---------- */
  var AREAS=[['hub','Airshow Hub'],['forum','Forum profile'],['posters','Forum posts'],['volunteers','Volunteer team'],['traders','Traders'],['adverts','Advert bookings'],['tripGroups','Trip groups'],['contact','Contact messages']];
  function waitingInbox(D){return D.inbox.filter(function(m){return !m.repliedOn&&m.email;}).length;}
  function emailView(D){return D.emails.map(function(e){var o=copy(e);if(o.stuck){o.status='stuck';o.error='It started but did not finish, so it may not have gone.';}delete o.stuck;o.canRetry=o.status==='stuck'||o.status==='failed'||o.status==='held';if(o.toJack)o.toEmail='';return o;});}
  function forumMod(D){
    var f=D.forum,live=function(x){return !x.hidden&&x.reports>0;};
    return {counts:{members:f.profiles.length,threads:f.threads.length,photos:f.photos.length,groups:9},
      pendingPosts:f.pendingPosts,pendingGroups:f.pendingGroups,
      reportedThreads:f.threads.filter(live).map(function(t){return {id:t.id,title:t.title,reportCount:t.reports,reportReasons:t.reasons||[]};}),
      reportedComments:f.comments.filter(function(c){return c.reportCount>0;}),
      reportedPhotos:f.photos.filter(live).map(function(p){return {id:p.id,title:p.title,reportCount:p.reports,reportReasons:p.reasons||[]};})};
  }
  function forumReportCount(D){var m=forumMod(D);return m.reportedThreads.length+m.reportedComments.length+m.reportedPhotos.length+m.pendingPosts.length;}
  function home(D){
    var vols=window.TEAM?window.TEAM.load():{vols:{},work:[]},vlist=Object.keys(vols.vols||{}).map(function(k){return vols.vols[k];});
    var week=new Date();week.setHours(0,0,0,0);week.setDate(week.getDate()-((week.getDay()+6)%7));
    return {loggedIn:true,admin:true,first:'Jack',now:new Date().toISOString(),unansweredDays:60,
      attention:{
        forumReports:forumReportCount(D),groupsWaiting:D.forum.pendingGroups.length,
        volunteerSignups:vlist.filter(function(v){return v.status==='waiting';}).length,
        volunteerWork:(vols.work||[]).filter(function(w){return w.st==='sent'||w.st==='checking'||w.st==='removal';}).length,
        traderApplications:D.traders.filter(function(t){return t.status==='pending';}).length,
        traderChanges:D.traders.filter(function(t){return t.status!=='pending'&&t.changes.length;}).length,
        advertBookings:D.adverts.filter(function(a){return a.stage==='new'||a.stage==='artwork';}).length,
        contactUnanswered:waitingInbox(D),
        emailsFailed:D.emails.filter(function(e){return e.status==='failed'||e.status==='held';}).length,
        uploadsWaiting:D.hub.uploads.length},
      signups:{members:D.members.length,
        week:D.members.filter(function(m){return new Date(m.joined)>=week;}).length,
        month:D.members.filter(function(m){return new Date(m.joined).getTime()>=now-30*DAY;}).length,
        profiles:D.forum.profiles.length,volunteers:vlist.filter(function(v){return v.status!=='none';}).length,
        traders:D.traders.filter(function(t){return t.status==='live';}).length,adverts:D.adverts.length,tripGroups:D.hub.counts.groups}};
  }
  function members(D){
    var used={};AREAS.forEach(function(a){used[a[0]]=0;});
    D.members.forEach(function(m){m.uses.forEach(function(k){used[k]++;});});
    var week=new Date();week.setHours(0,0,0,0);week.setDate(week.getDate()-((week.getDay()+6)%7));
    return {total:D.members.length,capped:false,
      week:D.members.filter(function(m){return new Date(m.joined)>=week;}).length,
      month:D.members.filter(function(m){return new Date(m.joined).getTime()>=now-30*DAY;}).length,
      none:D.members.filter(function(m){return !m.uses.length;}).length,
      weeks:weeks(D.members.map(function(m){return m.joined;})),
      areas:AREAS.map(function(a){return {key:a[0],label:a[1],members:used[a[0]]};}),
      totals:{trips:D.hub.counts.trips,groups:D.hub.counts.groups,adverts:D.adverts.length,contact:D.inbox.length,threads:D.forum.threads.length},
      list:copy(D.members)};
  }
  function command(D){
    return {admin:true,now:new Date().toISOString(),site:D.board.site,traffic:D.traffic,
      hub:{newest:D.members.slice(0,6).map(function(m){return {name:m.name,joined:m.joined};})},
      forum:{activity:D.forum.threads.filter(function(t){return !t.hidden;}).map(function(t){return {kind:'Post',title:t.title,by:t.by,when:t.when,likes:t.likes,comments:t.comments};})
        .concat(D.forum.photos.filter(function(p){return !p.hidden;}).map(function(p){return {kind:'Photo',title:p.title,by:p.by,when:p.when,likes:0,comments:0};}))
        .sort(function(a,b){return new Date(b.when)-new Date(a.when);}).slice(0,6)}};
  }

  /* ---------- every request the HQ makes ---------- */
  function answer(action,p){
    p=p||{};var D=load(),out;
    function done(v){save(D);return Promise.resolve(copy(v===undefined?{}:v));}
    switch(action){
      case 'home':case 'login':return done(home(D));
      case 'command':return done(command(D));
      case 'members':return done(members(D));
      case 'inbox':return done({list:D.inbox,waiting:waitingInbox(D)});
      case 'replied':out=byId(D.inbox,p.id);if(!out)return no('That message has gone.');out.repliedOn=new Date().toISOString();log(D,'Replied','Replied to '+out.name+' from the contact form','Contact');return done({id:out.id});
      case 'myChats':
        return done({capped:false,chats:Object.keys(D.dms).map(function(k){var c=D.dms[k],x=c.msgs[c.msgs.length-1],m=byId(D.members,k)||{};
          return {memberId:k,name:m.name||'A member',age:D.ages[k]||'',unread:!!c.unread,last:x.body,lastMine:x.mine,at:x.at};}).sort(function(a,b){return new Date(b.at)-new Date(a.at);})});
      case 'myChat':
        out=byId(D.members,p.memberId);if(!out)return no('I could not find that member.');
        if(D.dms[out.id])D.dms[out.id].unread=false;
        return done({memberId:out.id,name:out.name,email:out.email,age:D.ages[out.id]||'',says:D.says[out.id]||'',parent:D.parents[out.id]||{state:''},more:false,messages:p.before?[]:(D.dms[out.id]||{msgs:[]}).msgs});
      case 'young':return done({list:['m14','m12'].map(function(k){var m=byId(D.members,k);return {memberId:k,name:m.name,email:m.email,age:'young',says:'teen',parent:D.parents[k]};})});
      case 'parentChecked':out=D.parents[p.memberId];if(!out||out.state!=='yes')return no('Their parent or guardian has to say yes first.');out.state='ok';return done({parent:out});
      case 'memberAge':
        if(!byId(D.members,p.memberId))return no('I could not find that member.');
        if(['adult','young',''].indexOf(p.age)<0)return no('Pick 18 or over, or under 18.');
        D.ages[p.memberId]=p.age;return done({memberId:p.memberId,age:p.age});
      case 'message':
        out=byId(D.members,p.memberId);if(!out)return no('I could not find that member.');
        if(!p.ask&&String(p.body||'').trim().length<2)return no('Write the message first.');
        if(!p.ask&&D.ages[out.id]==='young')return no(out.name+' is under 18, so no private chat. They can only email me.');
        if(!p.ask&&D.ages[out.id]!=='adult')return no('Private chat is for 18 and over. Mark '+out.name+' as 18 or over first, or ask them.');
        var text=p.ask?'Hi '+out.name.split(' ')[0]+', it\'s Jack from the guide. Private chat with me is only for people aged 18 and over. If you\'re 18 or over, just reply and tell me. If you\'re under 18, please email me instead at contactus@ukairshowguide.co.uk and I\'ll answer you there. Thanks!':String(p.body).trim();
        var dm=D.dms[out.id]=D.dms[out.id]||{msgs:[]},last=dm.msgs[dm.msgs.length-1];
        if(p.ask&&last&&last.mine&&last.body===text)return no('I have already asked. They have not replied yet.');
        last={id:'d'+Date.now(),mine:true,body:text,at:new Date().toISOString()};dm.msgs.push(last);
        return done({sent:true,message:last});
      case 'groupNotice':
        var who={all:D.members.length,hub:D.members.filter(function(m){return m.uses.indexOf('hub')>-1;}).length,forum:D.forum.profiles.filter(function(x){return !x.blocked;}).length,volunteers:2,traders:D.traders.filter(function(t){return t.status==='live'||t.status==='paused';}).length};
        if(!(p.audience in who))return no('Pick who the notice is for.');
        if(p.check===true)return done({audience:p.audience,count:who[p.audience]});
        if(!String(p.heading||'').trim())return no('Give the notice a heading.');
        if(p.link&&!/^https:\/\/\S+$|^\/[\w\-/?=&#.%]*$/.test(p.link))return no('The link must start with https:// or with / for a page on the guide.');
        log(D,'Added','Notice sent to '+who[p.audience]+' people: '+p.heading,'Members');
        return done({audience:p.audience,sent:who[p.audience]});
      case 'chatReports':return done(D.chats);
      case 'clearChat':D.chats=D.chats.filter(function(c){return c.id!==p.chatId;});return done({cleared:true});
      case 'emails':
        var v=emailView(D);
        return done({counts:{sentMonth:v.filter(function(e){return e.status==='sent';}).length,failed:v.filter(function(e){return e.status==='failed';}).length,held:v.filter(function(e){return e.status==='held';}).length,sending:D.emails.filter(function(e){return e.status==='sending';}).length},list:v});
      case 'resendEmail':out=byId(D.emails,p.id);if(!out||!(out.status==='failed'||out.status==='held'||out.stuck))return no('That email is not waiting to be sent again.');
        out.status='sent';out.stuck=false;out.error='';out.sentDate=new Date().toISOString();out.tries++;return done({email:'sent'});
      case 'forumAdmin':
        var f=D.forum;
        return done({counts:{profiles:f.profiles.length,threads:f.threads.filter(function(t){return !t.hidden;}).length,photos:f.photos.filter(function(x){return !x.hidden;}).length,comments:118,likes:f.likes,follows:f.follows,blocked:f.profiles.filter(function(x){return x.blocked;}).length},
          weeks:weeks(f.threads.map(function(t){return t.when;})),threads:f.threads,photos:f.photos,profiles:f.profiles});
      case 'forumMod':return done(forumMod(D));
      case 'forumAction':
        var F=D.forum,a=p.action;
        if(a==='approvePost'||a==='rejectPost'){F.pendingPosts=F.pendingPosts.filter(function(x){return x.id!==p.id;});return done({});}
        if(a==='approveGroup'||a==='rejectGroup'){F.pendingGroups=F.pendingGroups.filter(function(x){return x.id!==p.id;});return done({});}
        if(a==='clearThreadReports'||a==='removeThread'){out=byId(F.threads,p.id);if(out){out.reports=0;if(a==='removeThread')out.hidden=true;}return done({});}
        if(a==='clearGalleryReports'||a==='removeGalleryPhoto'){out=byId(F.photos,p.id);if(out){out.reports=0;if(a==='removeGalleryPhoto')out.hidden=true;}return done({});}
        if(a==='clearCommentReports'||a==='removeComment'){F.comments=F.comments.filter(function(x){return x.id!==p.id;});return done({});}
        return no('That action isn\'t available.');
      case 'hideItem':case 'restoreItem':
        out=byId(p.kind==='photo'?D.forum.photos:D.forum.threads,p.id);if(!out)return no('That item has gone.');
        out.hidden=action==='hideItem';log(D,'Changed','Forum '+p.kind+(out.hidden?' hidden: ':' shown again: ')+out.title,'Community');return done({hidden:out.hidden});
      case 'clearReports':out=byId(p.kind==='photo'?D.forum.photos:D.forum.threads,p.id);if(out)out.reports=0;return done({cleared:true});
      case 'forumBlock':
        out=byId(D.forum.profiles,p.memberId,'memberId');if(!out)return no('They have no forum profile yet, so there is nothing to block.');
        out.blocked=p.blocked===true;log(D,'Changed',(out.blocked?'Blocked in the forum: ':'Unblocked in the forum: ')+out.name,'Community');return done({memberId:out.memberId,blocked:out.blocked});
      case 'traderAdmin':
        return done({admin:true,queue:D.traders.filter(function(t){return t.isNew||t.changes.length;}),traders:D.traders,founding:{taken:D.traders.filter(function(t){return t.founding;}).length,total:25}});
      case 'approveTrader':
        out=byId(D.traders,p.id);if(!out)return no('That trader could not be found.');
        var founding=out.status==='pending'&&out.requestedPlan==='founding'&&!out.founding;
        out.changes.forEach(function(c){var k={title:'name',category:'cat',website:'web'}[c.field]||c.field;out[k]=c.now;});
        out.changes=[];if(out.status==='pending')out.status='live';out.isNew=false;if(founding){out.founding=true;out.plan='flypast';}out.lastChecked=new Date().toISOString();
        return done({approved:true,name:out.name,founding:founding,payment:'none',foundingTaken:D.traders.filter(function(t){return t.founding;}).length});
      case 'sendBackTrader':
        out=byId(D.traders,p.id);if(!out)return no('That trader could not be found.');
        if(!String(p.note||'').trim())return no('Please write a short note to say what to change.');
        if(out.status==='pending')out.status='sentBack';out.isNew=false;out.changes=[];out.adminNote=p.note;return done({sentBack:true,name:out.name,email:'sent'});
      case 'traderStatus':out=byId(D.traders,p.id);if(!out)return no('That trader could not be found.');if(['live','paused'].indexOf(p.status)<0)return no('Unknown status.');out.status=p.status;return done({status:p.status});
      case 'traderChecked':out=byId(D.traders,p.id);if(!out)return no('That trader could not be found.');out.lastChecked=new Date().toISOString();return done({checked:true});
      case 'adverts':
        return done({admin:true,paymentsOpen:false,emailsSent:3,adverts:D.adverts.map(function(b){var o=copy(b);o.stageName={new:'New',accepted:'Waiting for them to agree',agreed:'Waiting for payment',paid:'Waiting for artwork',artwork:'Artwork to check',changes:'Waiting for new artwork',approved:'Approved',declined:'Declined',ended:'Season ended'}[b.stage];return o;}),
          payments:D.payments,emails:[],
          packages:[{id:'basic',name:'Basic listing',price:0,guides:1},{id:'listing',name:'Guide Listing',price:29,major:49,guides:1},{id:'featured',name:'Featured Partner',price:99,guides:1},{id:'regional',name:'Regional Partner',price:249,guides:3},{id:'main',name:'Main Website Partner',from:699,guides:14}],
          guides:[['riat','Royal International Air Tattoo'],['cosford','RAF Cosford'],['headcorn','Headcorn'],['duxford','IWM Duxford'],['shuttleworth','Shuttleworth'],['midlands','Midlands Air Festival'],['wales','Wales Airshow'],['eastbourne','Eastbourne'],['clacton','Clacton'],['little-gransden','Little Gransden'],['blackpool','Blackpool'],['southport','Southport'],['ayr','Ayr'],['photography','Photography guides']].map(function(g){return {id:g[0],name:g[1]};}),
          foundingPartners:{taken:0,total:10},majorGuides:['riat','duxford','cosford','eastbourne','wales','photography'],
          unsure:'Not sure yet'});
      case 'acceptAdvert':
        out=byId(D.adverts,p.id);if(!out||out.stage!=='new')return no('That booking has already been answered.');
        var pk={basic:[0,1],listing:[29,1],featured:[99,1],regional:[249,3],main:[0,14]}[p.package];if(!pk)return no('Please choose the package.');
        if(!(p.guides||[]).length)return no('Please choose at least one guide.');if(p.guides.length>pk[1])return no('That package covers fewer guides. Please untick some.');
        if(p.package==='basic'){out.stage='approved';out.package='basic';out.guides=p.guides;out.amount=0;return done({business:out.business,email:'sent',free:true});}
        var major=['riat','duxford','cosford','eastbourne','wales','photography'],fnd=p.founding===true&&p.package!=='main';
        var amt=p.package==='main'?Number(p.amount):(p.package==='listing'&&p.guides.some(function(g){return major.indexOf(g)>=0;})?49:pk[0]);if(p.package==='main'&&!(amt>=699))return no('Please set the amount for Main Website Partner, from £699.');
        if(fnd)amt=Math.round(amt*50)/100;
        out.stage='accepted';out.package=p.package;out.guides=p.guides;out.amount=amt;out.foundingPartner=fnd;out.note=p.note||'';return done({business:out.business,email:'sent'});
      case 'declineAdvert':
        out=byId(D.adverts,p.id);if(!out||['new','accepted'].indexOf(out.stage)<0)return no('That booking has gone too far to decline here. Please email them.');
        if(!String(p.note||'').trim())return no('Please write a short note to say why.');out.stage='declined';out.declineNote=p.note;return done({business:out.business,email:'sent'});
      case 'approveArtwork':case 'askForChanges':
        out=byId(D.adverts,p.id);if(!out||out.stage!=='artwork')return no('There is no new artwork on that booking.');
        if(Number(p.round)!==out.artworkRound)return no('They have sent newer artwork since you opened this. Please refresh the page and look again.');
        if(action==='askForChanges'){if(!String(p.note||'').trim())return no('Please write a short note to say what to change.');out.stage='changes';out.artworkNote=p.note;}else out.stage='approved';
        return done({business:out.business,email:'sent'});
      case 'sendPaymentLink':return no('Payments are not open yet. Tick paymentsOpen in BusinessSettings first.');
      case 'markPaidByHand':out=byId(D.payments,p.id);if(!out)return no('That payment could not be found.');out.status='paid';out.paidDate=new Date().toISOString();out.paidHow='hand';return done({title:out.title,status:'paid',linkLeftOn:false});
      case 'hubAdmin':var h=copy(D.hub);h.counts.uploadsWaiting=h.uploads.length;return done(h);
      case 'upload':
        out=byId(D.hub.uploads,p.id);if(!out)return no('That photo has gone.');if(p.a!=='live'&&p.a!=='remove')return no('Pick put live or remove.');
        D.hub.uploads=D.hub.uploads.filter(function(u){return u.id!==p.id;});log(D,'Changed','Show Day programme photo '+(p.a==='live'?'put live':'removed')+': '+out.title,'Show Day');
        return done({id:out.id,status:p.a==='live'?'Live':'Removed'});
      case 'board':return done({admin:true,now:new Date().toISOString(),site:D.board.site,plans:D.board.plans,ideas:D.board.ideas.filter(function(i){return i.status==='standby';}),log:D.board.log,checks:D.board.checks});
      case 'check':
        out=byId(D.board.checks,p.id);if(!out)return no('That page is not on the list any more.');
        if(['desktop','mobile','tablet'].indexOf(p.field)<0||['Clear','Check','Not checked'].indexOf(p.value)<0)return no('Pick Clear or Check.');
        out[p.field]=p.value;out.lastChecked=new Date().toISOString().slice(0,10);return done({id:out.id,field:p.field,value:p.value,lastChecked:out.lastChecked});
      case 'publish':return no('This is the preview, so nothing was published. Open the site admin on the site to publish.');
      case 'unpublish':return no('This is the preview, so the site was not taken offline.');
      case 'planStatus':out=byId(D.board.plans,p.id);if(!out)return no('That job is not on the board any more.');out.status=p.status;out.doneOn=p.status==='Departed'?new Date().toISOString().slice(0,10):'';if(p.status==='Departed')log(D,'Updated','Finished: '+out.title,out.gate||'Plans');return done({id:out.id,status:p.status,doneOn:out.doneOn});
      case 'addPlan':if(!String(p.title||'').trim())return no('Give the job a name.');D.board.plans.push({id:'pl'+Date.now(),title:p.title,detail:p.detail||'',due:p.due||'LATER',gate:p.gate||'',status:'Scheduled',doneOn:'',sort:999});return done({});
      case 'addIdea':if(!String(p.title||'').trim())return no('Give the idea a name.');D.board.ideas.push({id:'id'+Date.now(),title:p.title,detail:'',area:p.area||'',status:'standby',votes:0});return done({});
      case 'vote':out=byId(D.board.ideas,p.id);if(!out)return no('That idea is not in the hangar any more.');out.votes++;return done({id:out.id,votes:out.votes});
      case 'schedule':out=byId(D.board.ideas,p.id);if(!out)return no('That idea is not in the hangar any more.');out.status='scheduled';D.board.plans.push({id:'pl'+Date.now(),title:out.title,detail:'',due:'WINTER',gate:out.area,status:'Scheduled',doneOn:'',sort:999});log(D,'Added','Idea moved to the plans: '+out.title,out.area||'Ideas');return done({});
      case 'log':if(!String(p.what||'').trim())return no('Say what changed.');log(D,p.type||'Updated',p.what,p.area||'');return done({added:true});
    }
    return no('Unknown request.');
  }

  window.HQDEMO={answer:answer,reset:function(){reset();return Promise.resolve();}};
})();
