const fs=require('fs'),path=require('path');
const DIST=path.join(__dirname,'dist');
const ORIGIN='https://oshatrade.github.io';
function walk(d,out=[]){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p,out);else if(e.name==='index.html'||e.name==='404.html')out.push(p);}return out;}
let n=0;
for(const f of walk(DIST)){
  let html=fs.readFileSync(f,'utf8');
  if(/rel="canonical"/.test(html)) continue;
  let rel='/'+path.relative(DIST,f).replace(/index\.html$/,'').replace(/\\/g,'/');
  if(rel!=='/'&&!rel.endsWith('/')) rel=rel.replace(/404\.html$/,'');
  const href=ORIGIN+(rel==='/'?'/':rel);
  html=html.replace(/<head([^>]*)>/i,(m,a)=>`<head${a}>\n<link rel="canonical" href="${href}">`);
  fs.writeFileSync(f,html); n++;
}
console.log('canonical added to',n,'pages');
