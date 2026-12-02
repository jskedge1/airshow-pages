/* Offline cache for the YouTube Studio. Serves the saved copy straight away and refreshes it in the background,
   so the Studio opens with no signal on the airfield. Change VERSION after editing the file list. */
var VERSION = 'ys-v1';
var FILES = ['index.html','ideas.html','season.html','showday.html','school.html','studio.css','studio.js','diagrams.js',
  'data/ideas-explainers.js','data/ideas-more.js','data/ideas-shows.js','data/season.js','data/course-1.js','data/course-2.js',
  'manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('ys-') === 0 && k !== VERSION; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  var same = url.origin === location.origin;
  var fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !fonts) return; // the AI writer and everything else go straight to the network
  e.respondWith(caches.open(VERSION).then(function(c){
    return c.match(e.request, {ignoreSearch: same}).then(function(hit){
      var net = fetch(e.request).then(function(res){ if (res && (res.ok || res.type === 'opaque')) c.put(e.request, res.clone()); return res; }).catch(function(){ return hit; });
      return hit || net;
    });
  }));
});
