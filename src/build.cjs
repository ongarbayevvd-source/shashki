// Қолдану: node build.cjs <three мен esbuild орнатылған папка>
const path = require('path'), fs = require('fs'), nm = path.resolve(process.argv[2] || '.', 'node_modules');
const r = require(nm + '/esbuild').buildSync({ entryPoints: [__dirname + '/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, loader: { '.mp3': 'base64' }, nodePaths: [nm] });
const js = '/* three.js, MIT License, (c) three.js authors */' + r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const page = fs.readFileSync(__dirname + '/page.html', 'utf8'), out = pwa => page.replace('<!--PWA-->', () => pwa).replace('/*GAME*/', () => js);
const site = __dirname + '/../site'; fs.mkdirSync(site, { recursive: true });
fs.writeFileSync(__dirname + '/../Shashki.html', out(''));
fs.writeFileSync(site + '/index.html', out('<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"><link rel="icon" href="icon-192.png">'));
fs.writeFileSync(site + '/manifest.webmanifest', JSON.stringify({ name: 'Шашки', short_name: 'Шашки', lang: 'kk', start_url: './', scope: './', display: 'fullscreen', background_color: '#12363c', theme_color: '#12363c', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }] }));
fs.writeFileSync(site + '/sw.js', `const C='shashki-2';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png'])));self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&/^(samgau|shashki)-/.test(x)).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).then(r=>{if(r.ok){const q=r.clone();caches.open(C).then(c=>c.put(e.request,q));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
`);
console.log('ok', js.length);
