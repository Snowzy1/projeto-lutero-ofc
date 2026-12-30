// guarda o jogo no aparelho: abre rapido, sem baixar tudo de novo, e troca sozinho quando sai versao nova
var C='projeto-lutero-1',J='./index.html';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
function marca(r){return r&&(r.headers.get('etag')||r.headers.get('last-modified'))||''}
// o etag muda quando o servidor compacta o arquivo: compara so o miolo
function limpa(t){return t.replace(/^W\//,'').replace(/-gzip|"/g,'')}
function prazo(p,ms){return Promise.race([p,new Promise(function(_,x){setTimeout(function(){x(0)},ms)})])}
async function baixa(c){var r=await fetch(J,{cache:'no-cache'});if(r.ok)await c.put(J,r.clone());return r}
async function jogo(){var c=await caches.open(C),g=await c.match(J);if(!g)return baixa(c);try{var h=await prazo(fetch(J,{method:'HEAD',cache:'no-store'}),4000);if(h.ok&&marca(h)&&limpa(marca(h))!==limpa(marca(g)))return await baixa(c)}catch(x){}return g}
self.addEventListener('fetch',function(e){var u=new URL(e.request.url),raiz=new URL('./',self.location).pathname;if(e.request.method!=='GET'||u.origin!==self.location.origin)return;if(e.request.mode==='navigate'&&(u.pathname===raiz||u.pathname===raiz+'index.html'))e.respondWith(jogo())});
