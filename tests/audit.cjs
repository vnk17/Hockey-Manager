const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});try{
const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await p.addInitScript(()=>{let s=16971;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);window.resetSeed=n=>s=n});
await p.goto(process.env.URL||'file://'+path.resolve(__dirname,'../index.html'));
const click=async selector=>p.locator(selector).first().click({timeout:4000});
for(const sel of ['.hbtn','.lgr:not(.dev)','button[onclick="confirmLg()"]','.cpr'])await click(sel);
await p.fill('#cname','Тестовый Тренер');await click('#signb');
const res={ver:await p.evaluate(()=>APP_VER)};
res.layout=await p.evaluate(()=>{let count=0,min=999,overflow=[],small=[];for(const theme of ['dark','light']){setTheme(theme);for(const [tab] of TABS){goTab(tab);const paths=[...document.querySelectorAll('main .seg button,main .ftabs button')].map(b=>b.getAttribute('onclick'));for(const action of paths.length?paths:[null]){if(action)Function(action)();count++;if(document.documentElement.scrollWidth>390)overflow.push([theme,tab,action,document.documentElement.scrollWidth]);for(const b of document.querySelectorAll('button')){const r=b.getBoundingClientRect();if(r.height>0&&r.width>0){min=Math.min(r.height,min);if(r.height<39.9&&small.length<8)small.push([b.textContent.trim().slice(0,20),Math.round(r.height)])}}}}}return{count,min,small,overflow}});
res.sample=await p.evaluate(()=>{const old=G;resetSeed(3219);G=newGame(old.user,2);const teams=Object.values(G.teams);let goals=0,pp=0,sh=0,illegal=0,pim=0,pppm=0;for(let n=0;n<1000;n++){const a=n%14,b=(a+1+(Math.floor(n/14)%13))%14;const M=mkMatch(teams[a],teams[b],false);while(!M.done){const prev=Object.values(M.pmv).reduce((a,v)=>a+Math.abs(v),0);const r=matchStep(M),e=r.goal;if(!e)continue;goals++;pp+=!!e.pp;sh+=!!e.sh;if(e.pp&&Object.values(M.pmv).reduce((a,v)=>a+Math.abs(v),0)!==prev)pppm++;if(r.pre[e.side].some(x=>[e.scorer,...e.ass].includes(x.p.n)))illegal++}pim+=M.pim[0]+M.pim[1]}G=old;return{matches:1000,goals,pp,sh,illegal,pim,pppm}});
res.economy=await p.evaluate(()=>{const old=G,r=[];for(const rank of [0,6,13]){const n=Object.keys(DATA.clubs).sort((a,b)=>DATA.clubs[b][0]-DATA.clubs[a][0])[rank];for(const price of [BASEP,60]){resetSeed(900+rank);G=newGame(n,1);G.price=price;G.abon=2;const bm=G.budget;simAll(G);r.push({n,price,delta:Math.round(G.budget-bm),regular:Math.round(G.fin.filter(x=>!x.po).reduce((a,x)=>a+x.tickets,0)),trust:G.trust});}}G=old;return r});
res.trade=await p.evaluate(()=>{const o=Object.values(G.teams).find(t=>t.name!==G.user),p=all_(o)[0],s=negState(G,'trade',p);return{offer:1,min:s.lim,accepted:!!negTrade(G,s,1).deal}});
await p.clock.install(); // fast-forward frames rather than skipping the model
res.matches=[];
for(let speed=0;speed<3;speed++){await p.evaluate(s=>{setTheme(s===1?'light':'dark');playNext();prepGo()},speed);await p.evaluate(i=>document.getElementById('spd'+i).click(),speed);
await p.clock.runFor(250);const persist=await p.evaluate(()=>{const s=localStorage.getItem(KEY);openTac();setSty('pp','snip');closeTac();const q=JSON.parse(localStorage.getItem(KEY));return{changed:s!==localStorage.getItem(KEY),round:q.round,results:q.results.length}});
// Extended shootouts can take up to 80 attempts at the slowest animation speed.
for(let n=0;n<40&&!await p.evaluate(()=>LIVE.end);n++)await p.clock.runFor(20000);
if(!await p.evaluate(()=>LIVE.end))throw Error('Матч не завершён: '+JSON.stringify(await p.evaluate(()=>({clock:LIVE.gm,penalties:LIVE.M.so?.length,attempt:LIVE.soI,paused:LIVE.paused}))));
res.matches.push(await p.evaluate(({speed,persist})=>({speed,persist,done:LIVE.end,score:LIVE.score,engine:LIVE.M.score,feed:document.querySelectorAll('#feed>div').length}),{speed,persist}));
await p.evaluate(()=>{document.querySelector('#cls').click();afterSheet()});}
res.career=await p.evaluate(()=>{const c=[];for(let i=0;i<2;i++){while(G.phase==='regular')autoStep(G);UI.tab='liga';UI.sub.liga='bracket';render();while(G.phase==='post')autoStep(G);render();const champ=G.champion,old=all_(me()).map(x=>x.ovr);newSeason(G);save();c.push([champ,G.season,G.round,all_(me()).some((x,i)=>x.ovr!==old[i]),Math.round(G.budget)]);}return c});
await p.reload();await click('.savec');res.reload=await p.evaluate(()=>[G.coach,G.season,G.round]);
res.errors=errors;console.log(JSON.stringify(res,null,2));
if(+res.ver>=65){const assert=require('node:assert/strict');assert.deepEqual(errors,[]);assert.deepEqual(res.layout.overflow,[]);assert.equal(res.sample.illegal,0);assert.equal(res.sample.pppm,0);assert.equal(res.trade.accepted,false);assert.equal(res.reload[1],3);for(const m of res.matches){assert(m.done);assert.deepEqual(m.score,m.engine);assert.equal(m.persist.changed,false);assert.equal(m.persist.results,m.persist.round*7)}}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
