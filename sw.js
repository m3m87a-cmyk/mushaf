var CACHE='mushaf-madinah-v15';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){if(k!==CACHE)return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(u.origin!==location.origin)return; // audio streams stay on network
  var isPart=/\/p\d+\.html$/.test(u.pathname);
  if(isPart){
    // cache first, refresh in background: instant open after the first visit
    e.respondWith(caches.open(CACHE).then(function(c){return c.match(e.request).then(function(m){var net=fetch(e.request).then(function(r){if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(function(){return m;});return m||net;});}));
    return;
  }
  if(e.request.mode==='navigate'||/\.html$/.test(u.pathname)||u.pathname.endsWith('/')){
    e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp);});return r;}).catch(function(){return caches.match(e.request).then(function(m){return m||caches.match('./index.html');});}));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(m){return m||fetch(e.request).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp);});return r;});}));
});
