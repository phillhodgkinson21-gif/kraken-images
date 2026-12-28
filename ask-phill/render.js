// Ask Phill Story cards, 1080x1920. Usage:
//   node render.js ask            -> ask-1.jpg .. ask-4.jpg (weekly question cards)
//   node render.js answer in.json out.jpg   in.json: {"label":"You asked","q":"...","a":"...","url":"krakenexpeditions.com.au/guides/..."}
// Exits 1 if the text does not fit. Keep q under 90 characters and a under 260.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=`@font-face{font-family:O;font-weight:700;src:url(oswald-700.woff2)}@font-face{font-family:B;font-weight:400;src:url(barlow-400.woff2)}@font-face{font-family:B;font-weight:700;src:url(barlow-700.woff2)}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;background:#0a0d10;color:#f2f5f7;font:400 56px/1.32 B;overflow:hidden}
.s{position:absolute;left:80px;right:80px;top:270px;bottom:330px;display:flex;flex-direction:column;gap:44px}.s.c{justify-content:center}
h1{font:700 150px/1.06 O;text-transform:uppercase}h2{font:700 92px/1.12 O}img{position:absolute;top:0;left:0;width:1080px;height:1000px;object-fit:cover}
.k{font-weight:700;color:#0aa7e0;font-size:50px}.u{background:#0aa7e0;color:#04222f;font:700 46px/1.25 O;padding:34px 40px;border-radius:16px;overflow-wrap:anywhere}.low{top:1050px}`;
const ask=[['blue-ute-lift','Got a 4WD question?'],['cruiser-snorkel','Stuck on something?'],['white-patrol-climb','What do you want to know?'],['over-the-mound','Ask us anything 4WD']];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});let bad=0;
const shot=async(body,out)=>{const f=path.join(__dirname,'_tmp.html');fs.writeFileSync(f,`<meta charset=utf-8><style>${css}</style>${body}`);await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
const over=await p.evaluate(()=>{const s=document.querySelector('.s'),r=s.getBoundingClientRect();return Math.max(s.scrollHeight-s.clientHeight,s.scrollWidth-s.clientWidth,...[...s.children].map(e=>{const q=e.getBoundingClientRect();return Math.max(q.bottom-r.bottom,r.top-q.top)}))});
if(over>1){bad=1;console.log('TOO LONG',out,over)}else console.log('ok',out);await p.screenshot({path:out,type:'jpeg',quality:92});fs.unlinkSync(f)};
if(process.argv[2]==='ask')for(let i=0;i<ask.length;i++)await shot(`<img src="track-photo-${ask[i][0]}.webp"><div class="s low"><p class=k>Ask Phill</p><h1 style="font-size:112px">${ask[i][1]}</h1><p>Reply to this Story. We’ll answer the best ones here.</p></div>`,path.join(__dirname,`ask-${i+1}.jpg`));
else{const d=JSON.parse(fs.readFileSync(process.argv[3]));await shot(`<div class="s c"><p class=k>Ask Phill: ${esc(d.label||'You asked')}</p><h2>${esc(d.q)}</h2><p>${esc(d.a)}</p>${d.url?`<div class=u>${esc(d.url)}</div>`:''}</div>`,process.argv[4])}
await b.close();process.exit(bad)})()
