// Lists exported, JSX-free, hook-free top-level declarations inside src/views (P5 candidates).
const {parse}=require('@babel/parser');const fs=require('fs');const path=require('path');
const roots=process.argv.slice(2);
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=roots.flatMap(r=>fs.existsSync(r)&&fs.statSync(r).isDirectory()?walk(r):[r]).filter(f=>/\.jsx?$/.test(f)&&!/\.test\./.test(f));
const SKIP=new Set(['loc','start','end','extra','leadingComments','trailingComments','innerComments']);
function scan(n,pred){let f=false;(function w(x){if(f||!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(w);return}if(typeof x.type==='string'&&pred(x)){f=true;return}for(const k of Object.keys(x)){if(SKIP.has(k))continue;w(x[k])}})(n);return f}
let total=0;
for(const file of files){
  const src=fs.readFileSync(file,'utf8');
  let ast;try{ast=parse(src,{sourceType:'module',plugins:['jsx']})}catch{continue}
  const out=[];
  for(const n of ast.program.body){
    let t=n,ex=false;
    if(n.type==='ExportNamedDeclaration'&&n.declaration){t=n.declaration;ex=true}
    else if(n.type==='ExportDefaultDeclaration'){t=n.declaration;ex=true}
    else continue;
    if(!ex)continue;
    let names=[];
    if(t.type==='FunctionDeclaration'&&t.id)names=[t.id.name];
    else if(t.type==='VariableDeclaration')for(const d of t.declarations)if(d.id.type==='Identifier')names.push(d.id.name);
    if(!names.length)continue;
    const jsx=scan(t,x=>x.type==='JSXElement'||x.type==='JSXFragment');
    const hook=scan(t,x=>x.type==='CallExpression'&&x.callee?.type==='Identifier'&&/^use[A-Z]/.test(x.callee.name));
    if(jsx||hook)continue;
    const len=src.slice(n.start,n.end).split('\n').length;
    if(len<4)continue;
    out.push([len,names.join(',')]);
  }
  if(out.length){
    out.sort((a,b)=>b[0]-a[0]);
    console.log(file, '  ('+out.reduce((s,x)=>s+x[0],0)+' pure lines)');
    for(const [len,nm] of out) console.log('   ',String(len).padStart(4),nm);
    total+=out.reduce((s,x)=>s+x[0],0);
  }
}
console.log('TOTAL pure lines in views:',total);
