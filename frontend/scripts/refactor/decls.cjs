const {parse}=require('@babel/parser');const fs=require('fs');
const file=process.argv[2];
const src=fs.readFileSync(file,'utf8');
const ast=parse(src,{sourceType:'module',plugins:['jsx']});
const lines=s=>s.split('\n').length;
function hasJsx(n){let f=false;const SKIP=new Set(['loc','start','end','extra','leadingComments','trailingComments','innerComments']);(function w(x){if(f||!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(w);return}if(typeof x.type==='string'&&(x.type==='JSXElement'||x.type==='JSXFragment')){f=true;return}for(const k of Object.keys(x)){if(SKIP.has(k))continue;w(x[k])}})(n);return f}
function usesHook(n){let f=false;const SKIP=new Set(['loc','start','end','extra','leadingComments','trailingComments','innerComments']);(function w(x){if(f||!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(w);return}if(x.type==='CallExpression'&&x.callee&&x.callee.type==='Identifier'&&/^use[A-Z]/.test(x.callee.name)){f=true;return}for(const k of Object.keys(x)){if(SKIP.has(k))continue;w(x[k])}})(n);return f}
const rows=[];
for(const n of ast.program.body){
  let t=n,ex=false;
  if(n.type==='ExportNamedDeclaration'&&n.declaration){t=n.declaration;ex=true}
  else if(n.type==='ExportDefaultDeclaration'){t=n.declaration;ex=true}
  else if(n.type==='ExportNamedDeclaration')continue;
  let names=[];
  if(t.type==='FunctionDeclaration'&&t.id)names=[t.id.name];
  else if(t.type==='VariableDeclaration')for(const d of t.declarations)if(d.id.type==='Identifier')names.push(d.id.name);
  if(!names.length)continue;
  rows.push({name:names.join(','),line:src.slice(0,n.start).split('\n').length,len:lines(src.slice(n.start,n.end)),jsx:hasJsx(n),hook:usesHook(n),ex});
}
rows.sort((a,b)=>b.len-a.len);
console.log('total',src.split('\n').length,'decls',rows.length);
for(const r of rows)console.log(String(r.line).padStart(5),String(r.len).padStart(5),r.jsx?'JSX':'-  ',r.hook?'HOOK':'-   ',r.ex?'E':' ',r.name);
