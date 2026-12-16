import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),modules=new Map();
async function collect(name){
  if(modules.has(name))return;
  modules.set(name,'');let source=await fs.readFile(path.join(root,'src',name),'utf8');const deps=[];
  source=source.replace(/^import\s*\{([^}]+)\}\s*from\s*['"]\.\/([^'"]+)['"];?\s*$/gm,(_,names,dep)=>{deps.push(dep);return `const {${names.replace(/\s+as\s+/g,':')}}=require(${JSON.stringify(dep)});`;});
  const exports=[];source=source.replace(/\bexport\s+(class|function|const|let)\s+(\w+)/g,(_,type,id)=>{exports.push(id);return `${type} ${id}`;});
  if(/^\s*(import|export)\s/m.test(source))throw new Error(`Unsupported module syntax in ${name}`);
  modules.set(name,`${source}\nObject.assign(module.exports,{${exports.join(',')}});`);
  for(const dep of deps)await collect(dep);
}
await collect('main.js');
const bundle=`(()=>{const modules={${[...modules].map(([name,code])=>`${JSON.stringify(name)}:(module,require)=>{\n${code}\n}`).join(',\n')}};const cache={};function require(name){if(cache[name])return cache[name].exports;const module={exports:{}};cache[name]=module;modules[name](module,require);return module.exports;}require('main.js');})();`;
const css=await fs.readFile(path.join(root,'style.css'),'utf8');let html=await fs.readFile(path.join(root,'index.html'),'utf8');
html=html.replace('<link rel="stylesheet" href="style.css">',`<style>${css}</style>`).replace('<script type="module" src="src/main.js"></script>',`<script>${bundle.replace(/<\/script/gi,'<\\/script')}</script>`);
await fs.writeFile(path.join(root,'FRAMEBIRD-offline.html'),html);console.log(`Built offline game with ${modules.size} modules`);
