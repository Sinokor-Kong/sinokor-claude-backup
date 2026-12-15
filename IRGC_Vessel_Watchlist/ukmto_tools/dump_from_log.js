// node dump_from_log.js <transcript.jsonl> <tag> <outdir> <prevdir>
const fs=require('fs'),p=require('path');const [,,T,tag,out,prev]=process.argv;
const docs={};
const eat=s=>{for(const l of s.split('\n')){if(l.startsWith('{"data":')){try{const d=JSON.parse(l);if(d.id)docs[d.id]=d;}catch(e){console.log('bad',l.slice(0,80));}}}};
const walk=o=>{if(typeof o==='string'){if(o.includes('<untrusted-document-'+tag))eat(o);}else if(o&&typeof o==='object')Object.values(o).forEach(walk);};
for(const l of fs.readFileSync(T,'utf8').split('\n'))if(l.includes(tag)){try{walk(JSON.parse(l));}catch(e){}}
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const d of Object.values(docs))fs.writeFileSync(p.join(out,d.id+'.json'),JSON.stringify(d.data,null,2));
console.log('docs',Object.keys(docs).length);
const rd=d=>Object.fromEntries(fs.readdirSync(d).map(f=>[f.slice(0,-5),JSON.parse(fs.readFileSync(p.join(d,f)))]));
const a=rd(prev),b=rd(out);
for(const k in a)if(!b[k])console.log('DEL',a[k].NO,a[k]['VESSEL NAME'],a[k].UKMTO);
for(const k in b){if(!a[k]){console.log('NEW',b[k].NO,b[k]['VESSEL NAME']);continue;}
 const c=[...new Set([...Object.keys(a[k]),...Object.keys(b[k])])].filter(x=>(a[k][x]??'')!==(b[k][x]??''));if(c.length)console.log('CHG',b[k].NO,a[k]['VESSEL NAME'],'->',b[k]['VESSEL NAME'],'|',c.join(','));}
console.log('max NO',Math.max(...Object.values(b).map(d=>+d.NO)));
