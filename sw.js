const CACHE = 'bankapp-v2';
const OFFLINE_URLS = ['/', '/barclays.html', '/mbway.html', '/capitalone.html', '/barclays-signup.html'];

self.addEventListener('install', function(e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function(cache) {
      return cache.addAll(OFFLINE_URLS).catch(function(){});
    })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
    }).then(function(){ return clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  if(e.request.url.includes('supabase.co')){
    /* Always network for Supabase API */
    e.respondWith(fetch(e.request));
    return;
  }
  /* Network first, cache fallback */
  e.respondWith(
    fetch(e.request).then(function(r){
      if(r && r.status===200){
        var clone = r.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,clone);});
      }
      return r;
    }).catch(function(){
      return caches.match(e.request);
    })
  );
});
