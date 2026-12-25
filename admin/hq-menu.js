/* SITE ADMIN MENU LIST. This is the one place to change what is in the menu.
   A new page is one line: {id:'name',label:'Words',icon:'name',count:'d-name'}
   The id also needs a panel <section class="panel" id="t-name"> in hq.html and a loader in LOADERS in hq.js (or a key in hq-more.js).
   subs are parts inside a page: at is the id of the part to go to. */
window.HQ_MENU={
  groups:[
    {id:'day',label:'Every day',pages:[
      {id:'home',label:'Today',icon:'today',count:'d-home',subs:[{label:'Good to know',at:'homeNotes'},{label:'Sign ups',at:'homeSignups'},{label:'Newest members',at:'homeNewest'},{label:'Latest in the forum',at:'homeForum'}]},
      {id:'messages',label:'Messages',icon:'chat',count:'d-messages',subs:[{label:'Private chats',at:'chatBox'},{label:'Contact inbox',at:'inbox'},{label:'Notice to a group',at:'ntForm'},{label:'Reported chats',at:'chatReports'}]},
      {id:'members',label:'Members',icon:'person'},
      {id:'matching',label:'Matching',icon:'match'},
      {id:'jobs',label:'Team jobs',icon:'tick',count:'d-jobs'},
      {id:'calendar',label:'Calendar',icon:'calendar'}
    ]},
    {id:'guide',label:'The guide',pages:[
      {id:'team',label:'Volunteers',icon:'people',count:'d-team'},
      {id:'forum',label:'Forum',icon:'forum',count:'d-forum',subs:[{label:'Waiting for me',at:'fmQueue'},{label:'Newest threads',at:'fmThreads'},{label:'Forum members',at:'fmPeople'},{label:'Newest photos',at:'fmPhotos'}]},
      {id:'hub',label:'Airshow Hub',icon:'plane',count:'d-hub',subs:[{label:'Programme photos',at:'hubUploads'},{label:'Trips by show',at:'hubShows'},{label:'Newest trips',at:'hubTrips'},{label:'Trip groups',at:'hubGroups'},{label:'Crowd reports',at:'hubCrowd'}]},
      {id:'showday',label:'Show Day',icon:'flag'},
      {id:'shows',label:'Shows and facts',icon:'book'},
      {id:'traders',label:'Traders and adverts',icon:'stall',count:'d-traders',subs:[{label:'Applications',at:'tr-apps'},{label:'Advert bookings',at:'tr-ads'}]}
    ]},
    {id:'doing',label:'How it is doing',pages:[
      {id:'reports',label:'Reports',icon:'bars'},
      {id:'money',label:'Money',icon:'pound'},
      {id:'health',label:'Site health',icon:'pulse',count:'d-health'},
      {id:'automations',label:'Automations',icon:'repeat'}
    ]},
    {id:'running',label:'Running the site',pages:[
      {id:'pages',label:'Website',icon:'window',subs:[{label:'Publishing',at:'publish'},{label:'Page checks',at:'pgList'},{label:'Not live yet',at:'pgWaiting'}]},
      {id:'emails',label:'Emails',icon:'mail',count:'d-emails',subs:[{label:'Business emails',at:'mailList'},{label:'Volunteer emails',at:'teamMail'}]},
      {id:'board',label:'Plans',icon:'plans',subs:[{label:'Plans',at:'bdPlans'},{label:'Ideas',at:'bdIdeas'},{label:'My log',at:'logForm'}]},
      {id:'log',label:'Activity log',icon:'clock'},
      {id:'access',label:'Access and safety',icon:'lock',count:'d-access'},
      {id:'settings',label:'Site settings',icon:'sliders'}
    ]}
  ],
  // line drawings on a 24 by 24 box
  icons:{
    today:'<path d="M8 8h8v8H8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    chat:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',
    person:'<path d="M9 4h6v7H9zM4 20v-3l4-3h8l4 3v3"/>',
    match:'<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
    tick:'<path d="M4 4h16v16H4zM8 12l3 3 5-6"/>',
    calendar:'<path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4"/>',
    people:'<path d="M6 5h5v6H6zM2 20v-3l3-3h7l3 3v3M15 5h4v6h-4M18 14l4 3v3"/>',
    forum:'<path d="M3 4h13v9H9l-3 3v-3H3zM19 9h2v9h-3v3l-3-3h-5v-2"/>',
    plane:'<path d="M12 2l1.5 2v5l8 5v2l-8-2.5V19l3 2v1l-4.5-1L7.500 22v-1l3-2v-5.500L2.500 16v-2l8-5V4z"/>',
    flag:'<path d="M5 22V3M5 4h14l-3 4.5 3 4.5H5"/>',
    book:'<path d="M12 6L8 4H3v14h5l4 2 4-2h5V4h-5zM12 6v14"/>',
    stall:'<path d="M3 9l2-5h14l2 5zM5 9v11h14V9M10 20v-6h4v6"/>',
    bars:'<path d="M3 20h18M6 20v-8M12 20V4M18 20v-11"/>',
    pound:'<path d="M17 6l-2-2h-4L9 6v9l-3 5h12M6 12h8"/>',
    pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
    repeat:'<path d="M4 11V6h15M16 3l3 3-3 3M20 13v5H5M8 15l-3 3 3 3"/>',
    window:'<path d="M3 4h18v16H3zM3 9h18M6 6.500h1M9 6.500h1"/>',
    mail:'<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>',
    plans:'<path d="M3 4h5v16H3zM10 4h5v10h-5zM17 4h4v13h-4z"/>',
    clock:'<path d="M12 3l6.500 2.500L21 12l-2.500 6.500L12 21l-6.500-2.500L3 12l2.500-6.500zM12 7v5l4 2"/>',
    lock:'<path d="M5 11h14v10H5zM8 11V6l2-2h4l2 2v5M12 15v3"/>',
    sliders:'<path d="M4 6h9M17 6h3M13 3v6h4V3zM4 17h3M11 17h9M7 14v6h4v-6z"/>'
  }
};
