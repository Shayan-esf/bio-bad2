const fs=require("node:fs");
const path=require("node:path");
const sharp=require("../../../../node_modules/sharp");
const order=["hook","reveal","plan","workout","daily","progress","end"];
const out=path.resolve("../../../../.hyperframes-render-cache/proof");
fs.mkdirSync(out,{recursive:true});
const svg=(body,w=1080,h=1920)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+body+'</svg>');
function plain(s){return s.replace(/<[^>]+>/g,"").trim()}
const type=(text,x,y,size,color,weight=400,anchor="end")=>'<text x="'+x+'" y="'+y+'" font-family="IRANYekanXFaNum, IRANYekanX, Tahoma" text-anchor="'+anchor+'" font-weight="'+weight+'" font-size="'+size+'" fill="'+color+'">'+text+'</text>';
(async()=>{
for(const [i,id] of order.entries()){
 const s=fs.readFileSync("compositions/"+id+".html","utf8");
 const get=(re)=>s.match(re)?.[1]||"";
 const title=get(/<h1>(.*?)<\/h1>/).split("<br>").map(plain);
 const tag=get(/class="tag">(.*?)<\/div>/), copy=get(/<p>(.*?)<\/p>/), label=get(/class="label">(.*?)<\/div>/);
 const art=get(/class="visual[^"]*"><img src="([^"]+)"/);
 const color=get(/--accent:(#[a-f0-9]+)/);
 const glow=get(/--glow:(#[a-f0-9]+)/);
 const logo1=await sharp("assets/mark.svg").resize(i===6?250:55).png().toBuffer();
 const background=svg('<defs><linearGradient id="l" x2="0.35" y2="1"><stop stop-color="'+glow+'"/><stop offset="1" stop-color="#0a1129"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#l)"/>');
 const layers=[];
 if(art){
  const water=id==="daily";
  const height=id==="hook"?700:622;
  const shot=await sharp(art).resize(916,height,{fit:water?"contain":"cover",position:id==="hook"?"left":"centre",background:"#143a48"}).ensureAlpha()
   .composite([{input:svg('<rect width="916" height="'+height+'" rx="42" fill="#fff"/>',916,height),blend:"dest-in"}]).png().toBuffer();
  layers.push({input:shot,left:82,top:id==="hook"?790:825});
 }
 layers.push({input:logo1,left:i===6?415:943,top:i===6?570:122});
 let ink="";
 if(i===6) {
  ink+=type(title[0],540,1010,126,"#fff",900,"middle")+type(copy,540,1120,39,"#dde6ff",400,"middle");
 }else{
  ink+=type("بیوپاد",928,166,35,"#fff",900)+type(String(i+1).padStart(2,"0")+" / 07",82,166,26,color,400,"start");
  if(tag) ink+=type(tag,998,290,36,color,900);
  for(const [j,line] of title.entries()) ink+=type(line,998,424+j*120,91,"#fff",900);
  ink+=type(copy,998,655,34,"#dae3ff");
  ink+=type(label,998,1580,33,color,900);
 }
 ink+='<rect x="82" y="1677" width="916" height="5" rx="3" fill="#ffffff" opacity=".22"/><rect x="'+(998-916*(i+1)/7)+'" y="1677" width="'+(916*(i+1)/7)+'" height="5" rx="3" fill="'+color+'"/>';
 layers.push({input:svg(ink),left:0,top:0});
 await sharp(background).composite(layers).png().toFile(path.join(out,id+".png"));
}
})().catch(err=>{console.error(err);process.exitCode=1;});
