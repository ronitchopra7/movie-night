// Bundle the same React components for file:// use without a server.
const fs = require('node:fs')
const ts = require('typescript')
const read = path => fs.readFileSync(path, 'utf8')
const modules = {reserve:'exports.default='+read('src/data/reserve.json'),'netflix-ca':'exports.default='+read('src/data/netflix-ca.json'),'media-map':'exports.default='+read('src/data/media-map.json'),supplement:'exports.default='+read('src/data/supplement.json'),films:'exports.default='+read('src/data/films.json'),ani:'exports.default='+read('src/data/ani.json'),sources:'exports.default='+read('src/data/sources.json'),archive:'exports.default='+read('src/data/archive.json')}
for (const name of ['react','react/jsx-runtime','react-dom','react-dom/client','scheduler']) {
  const path = require.resolve(name)
  const relative = read(path).match(/require\(['"]\.\/(cjs\/[^'"]+\.production\.js)['"]\)/)[1]
  modules[name] = read(require('node:path').join(require('node:path').dirname(path),relative))
}
const {catalog,picks,formats}=require('../src/data/catalog.ts')
const {rank,defaults}=require('../src/lib/recommender.ts')
let preview=JSON.stringify({size:catalog.length,editions:catalog.filter(x=>x.versions||x.title==='The Master of Diabolism'&&x.format==='Manhua'),picks,formats,first:rank(defaults,[],[],[],picks).slice(0,32)})

modules.preview='exports.default='+preview
for (const file of ['lib/validation.ts','lib/api/coordinator.ts','lib/instant.ts','lib/scoring.ts','app/parts.ts','lib/storage.ts','lib/series.ts','app/welcome.tsx','lib/api/metadata.ts','lib/api/client.ts','data/library.ts','lib/preferences.ts','lib/background.ts','lib/engine.ts','data/editorial.ts','app/lounge.tsx','lib/canada.ts','lib/artwork.ts','app/rail.tsx','app/grid.tsx','lib/live.ts','app/page.tsx','app/icons.tsx','lib/provider.ts','lib/recommender.ts','data/catalog.ts']) {
  modules[file.split('/').pop().split('.')[0]] = ts.transpileModule(read('src/'+file), {
    compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}
  }).outputText
}
function build(names,run){
const definitions = Object.entries(modules).filter(([k])=>names.includes(k)).map(([key,code])=>JSON.stringify(key)+':function(require,module,exports){'+code+'\n}').join(',\n')
return `const process={env:{}}, modules={${definitions}}, cache={};
function require(key){
 if(key.startsWith('.'))key=key.split('/').pop().split('.')[0];
 if(!cache[key]){const module=cache[key]={exports:{}};modules[key](require,module,module.exports)}
 return cache[key].exports
}
${run}`
}
const data=['reserve','netflix-ca','media-map','supplement','films','ani','sources','archive','editorial','catalog','recommender','engine']
const worker=build([...data,'scoring','series','preferences','canada'],"require('engine')")
const revision=require('node:crypto').createHash('sha256').update(worker).digest('hex').slice(0,16)
preview=JSON.stringify({...JSON.parse(preview),revision})
modules.preview='exports.default='+preview
fs.writeFileSync('src/data/preview.json',preview)
fs.writeFileSync('public/discovery.js',worker)
const bundle=build(Object.keys(modules).filter(k=>!data.includes(k)),`globalThis.__offlineWorker=${JSON.stringify(worker)};require('react-dom/client').createRoot(document.querySelector('main#root')).render(require('react').createElement(require('page').default))`)
new Function(bundle)
const css=read('src/app/style.css').replaceAll('url(/','url(./')
fs.writeFileSync('public/NOCTURNAL.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nocturnal</title><meta name="theme-color" content="#100d10"><meta name="description" content="Discover what to watch, read and play tonight."><link rel="icon" href="./favicon.svg"><style>'+css+'</style><main id="root" style="width:100%"></main><script>'+bundle.replaceAll('url(/','url(./').replaceAll('<'+'!--','<\\u0021--').replaceAll('</script','<\\/script')+'</script></html>')
