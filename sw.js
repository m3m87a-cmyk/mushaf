var CACHE='mushaf-madinah-v34';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL.map(function(u){return new Request(u,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){if(k!==CACHE)return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
function tell(){self.clients.matchAll({type:'window'}).then(function(cs){cs.forEach(function(c){c.postMessage('mushaf-updated');});});}
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(u.origin!==location.origin)return; // audio streams stay on network
  var isPart=/\/p\d+\.html$/.test(u.pathname);
  if(isPart){
    // open instantly from cache, but always revalidate with the server (bypass the HTTP cache); if the page changed, tell the page to reload once
    e.respondWith(caches.open(CACHE).then(function(c){return c.match(e.request).then(function(m){
      var net=fetch(e.request.url,{cache:'no-cache'}).then(function(r){
        if(r&&r.ok){var cp=r.clone();var old=m&&m.headers.get('etag'),nw=r.headers.get('etag'),ol=m&&m.headers.get('content-length'),nl=r.headers.get('content-length');
          var changed=m&&((old&&nw&&old!==nw)||(!old&&ol&&nl&&ol!==nl));
          return c.put(e.request,cp).then(function(){if(changed)tell();return r;});}
        return r;}).catch(function(){return m;});
      return m||net;});}));
    return;
  }
  if(e.request.mode==='navigate'||/\.html$/.test(u.pathname)||u.pathname.endsWith('/')){
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp);});return r;}).catch(function(){return caches.match(e.request).then(function(m){return m||caches.match('./index.html');});}));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(m){return m||fetch(e.request).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp);});return r;});}));
});
