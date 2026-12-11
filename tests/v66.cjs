const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{let s=654321;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)});
 const root=path.join(__dirname,'..'),old=execFileSync('git',['show','475ab5c:index.html'],{cwd:root,encoding:'utf8'}),current=fs.readFileSync(path.join(root,'index.html'),'utf8');
 let html=old;await p.route('https://career.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('https://career.test/');
 const previous=await p.evaluate(()=>{G=newGame(Object.keys(DATA.clubs)[2],2);G.coach='Проверка';autoStep(G);save();return [APP_VER,G.user,G.round,G.results,G.budget,all_(me()).map(q=>q.id)]});assert.equal(previous[0],'65');
 html=current;await p.reload();await p.evaluate(()=>loadGame());assert.deepEqual(await p.evaluate(()=>[G.user,G.round,G.results,G.budget,all_(me()).map(q=>q.id)]),previous.slice(1));
 const checks=await p.evaluate(()=>{const t=me(),other=Object.values(G.teams).find(x=>x!==t),d=t.p.D[3];t.units={pp0:specialLine(t,'pp',0).map(p=>p.id)};let row=t.units.pp0,j=row.indexOf(d.id);if(j>=0)row[j]=row[3];row[3]=d.id;
 let goal=null,count=0;for(let i=0;i<5000&&!goal;i++){const m=mkMatch(t,other,false);m.box[1]=[{p:other.p.F[0],left:2}];const r=matchStep(m);count++;
 if(r.goal?.pp&&r.goal.aid.includes(d.id)){if(!r.play.chain.includes(d)||!m.onIce[0].players.includes(d)||r.play.shooter.id!==r.goal.sid)throw Error('Разрыв протокола');goal=[r.goal.scorer,d.n]}}
 if(!goal)throw Error('Нет передачи назначенного защитника');const g={timeline:[{m:10,side:0},{m:50,side:1}],end:65,ot:'Б',seq:8,ga:2,gb:1};
 const scores=[9.7,9.75,50,65,73].map(m=>arenaState(g,m,false).count);return {count,goal,scores}});
 assert.deepEqual(checks.scores,[[0,0],[1,0],[1,1],[1,1],[2,1]]);
 await p.reload();await p.evaluate(()=>loadGame());await p.clock.install();
 for(const theme of ['dark','light']){
  await p.evaluate(theme=>{setTheme(theme);goTab('fin');setFS('inc')},theme);
  const price=await p.evaluate(()=>G.price);await p.fill('#pr','58');assert.match(await p.locator('#ticketForecast').innerText(),/58/);assert.equal(await p.evaluate(()=>G.price),price);
  await p.evaluate(()=>{setFS('club')});assert(await p.locator('.costhint').count()>0);
  await p.evaluate(()=>playNext());assert.equal(await p.locator('.unitEditor').getAttribute('open'),null);await p.locator('.unitEditor summary').click();assert.equal(await p.locator('.unitEditor select').count(),18);
  await p.locator('.unitEditor select').first().selectOption({index:2});assert(await p.evaluate(()=>new Set(me().units.pp0).size===5));assert(await p.evaluate(()=>document.querySelector('.sheet').scrollWidth<=390));
  await p.evaluate(()=>prepGo());await p.clock.runFor(250);assert.equal(await p.locator('#arenas').getAttribute('open'),null);
  await p.locator('#arenas summary').click();await p.clock.runFor(64);assert.equal(await p.locator('#arenaList button').count(),6);
  await p.locator('#arenaList button').nth(3).click();assert.equal(await p.locator('#arenaList button').nth(3).getAttribute('aria-pressed'),'true');
  await p.evaluate(()=>openTac());const text=await p.locator('#arenaList').innerText();await p.clock.runFor(8000);assert.equal(await p.locator('#arenaList').innerText(),text);
  await p.evaluate(()=>closeTac());assert(await p.evaluate(()=>document.querySelector('.match').scrollWidth<=390));if(process.env.PREVIEW)await p.screenshot({path:'/tmp/v66-'+theme+'.png'});
  await p.locator('#skip').click();assert.equal((await p.locator('#arenaList button').allTextContents()).filter(x=>x.includes('Финал')).length,6);
  assert(await p.evaluate(()=>{const rank=standings(G).findIndex(t=>t.name===G.user);return document.querySelector('.liveRank').textContent.includes((rank+1)+'. '+G.user+' · '+me().PTS+' оч.')}));
  await p.locator('#cls').click();await p.evaluate(()=>afterSheet());
 }
 // A single-game playoff fixture has no ticker. Force a late one-goal deficit for the AI.
 await p.evaluate(()=>{const i=stepRound(G);i.games.length=0;runMatch(i);LIVE.M.min=56;LIVE.M.score[LIVE.us]=1;LIVE.gm=56;LIVE.cur=55});await p.clock.runFor(64);
 assert.equal(await p.locator('#arenas').count(),0);assert(await p.evaluate(()=>{const sd=1-LIVE.us;return LIVE.r.pull[sd]&&document.getElementById(sd?'sb':'sa').dataset.empty==='Пустые ворота'&&!document.getElementById(sd?'sa':'sb').hasAttribute('data-empty')}));
 await p.evaluate(()=>{LIVE.M.score=[0,0];LIVE.gm=57;LIVE.cur=56});await p.clock.runFor(64);assert.equal(await p.locator('[data-empty]').count(),0);
 assert.deepEqual(errors,[]);console.log(JSON.stringify({version:await p.evaluate(()=>APP_VER),migration:true,themes:2,checks,errors}));
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
