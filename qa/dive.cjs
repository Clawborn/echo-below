// End to end controller. Only accelerates time, steering via keyboard
// events into the built HTML. No changes to ship, world or player state.
const {chromium,options,url}=require('./preview.cjs'),assert=require('node:assert/strict');
async function prepare(page){
 await page.addInitScript(()=>{
  const raf=window.requestAnimationFrame;
  window.requestAnimationFrame=f=>{if(f.name!=='loop')return raf.call(window,f)};
  window.step=n=>{
   for(let i=0;i<n&&mode==='play';i++){
    if(noticeUntil>0&&(noticeUntil-=1/90)<=0)$('notice').style.opacity=0;
    door=Math.max(0,door-1.65/90);update(1/90);
   }
   if(run)renderHUD();render()
  }
  window.tap=code=>{window.dispatchEvent(new KeyboardEvent('keydown',{code}));window.dispatchEvent(new KeyboardEvent('keyup',{code}))};
  window.drive=(dst,wantShell)=>{
   const goal=dst==='shell'?world.shell:dst==='gate'?world.gate:world.beacons[dst];
   let lastStuck=0;
   // Navigate in free space using a 40 m raster. Includes all solid obstacles.
   const route=()=>{
    const n=40,w=Math.ceil(world.w/n),h=Math.ceil(world.h/n);
    const nodes=new Map(),at=(x,y)=>x+'x'+y;
    for(let x=2;x<w;x++)for(let y=2;y<h;y++){
     const o={x:x*n,y:y*n,c:x,r:y};
     if(!world.rocks.some(b=>!run.broken.includes(b.id)&&dist(o,b)<b.r+40))nodes.set(at(x,y),o)
    }
    const nearest=b=>[...nodes.values()].sort((p,q)=>dist(b,p)-dist(b,q))[0];
    const s=nearest(ship),t=nearest(goal);let queue=[s];s.prev=s;
    for(const n of queue){
     if(n===t)break;
     for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      const m=nodes.get(at(n.c+u,n.r+v));if(!m||m.prev)continue;m.prev=n;queue.push(m)
     }
    }
    let path=[],v=t;if(!v.prev)throw Error('path disconnected '+JSON.stringify({goal,ship,dst}));
    while(v!==s){path.push(v);v=v.prev}
    return path.reverse()
   };
   const press=(code,on)=>{if(keys.has(code)!==on)window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))};
   const steer=(x,y)=>{press('KeyD',x>0);press('KeyA',x<0);press('KeyS',y>0);press('KeyW',y<0)};
   for(let t=0;t<350;t++){
    if(mode!=='play'||boarding>0)break;
    if(dst!=='gate'&&dist(ship,goal)<sonarRange()-18){
     steer(0,0);
     if(ship.wait<=0){tap('Space');step(55);break}
    }else{
     const path=route(),p=path[2]||path[1]||path[0]||goal;
     const dx=p.x-ship.x,dy=p.y-ship.y;
     steer(Math.abs(dx)>21?dx:0,Math.abs(dy)>21?dy:0);
     if(ship.wait<=0&&world.mines.some(m=>m.stun<.2&&dist(ship,m)<215)&&(wantShell||dist(ship,world.shell)>sonarRange()))tap('Space')
    }
    step(8);
    if(typeof dst==='number'&&run.lit.includes(dst))break;
    if(dst==='shell'&&run.memories.includes(run.i))break;
    if(t===349)throw Error('stuck '+JSON.stringify({dst,ship,mode,run}))
   }
   steer(0,0);
   if(boarding>0||pendingShell>=0)step(110);
   return {mode,lit:run.lit,stage:run.i,mem:run.memories,hp:run.hp,t:run.elapsed.toFixed(1),pos:[ship.x|0,ship.y|0]};
  }
 })
 await page.goto(url);await page.evaluate(async()=>{await Promise.all(Object.values(pics).map(a=>a.decode()));render()})
}
(async()=>{
 const browser=await chromium.launch(options);
 try{
 const page=await browser.newPage({viewport:{width:1280,height:760}}),errors=[];
 page.on('pageerror',e=>{errors.push(e);console.error('page',e)});
 await prepare(page);
 const runStep=n=>page.evaluate(n=>step(n),n);
 const capture=async n=>{await page.waitForTimeout(300);await page.screenshot({path:'qa/'+n+'.jpg',quality:91})};
 const go=async(dst,full)=>{
   let result=await page.evaluate(({dst,full})=>drive(dst,full),{dst,full});console.log(dst,JSON.stringify(result));return result
 };
 await page.click('#sound');
 for(const full of [true,false]){
  await page.click('#start');await runStep(110);
  const route=full?[[0,'shell',1],[0,1,'shell',2],[0,1,'shell',2],[0,1,2,'shell',3]]:[[0,1],[0,1,2],[0,1,2],[0,1,2,3]];
  for(let j=0;j<4;j++){
   if(full)await capture('stage'+j);
   for(const dst of route[j]){
    const result=await go(dst,full);
    if(dst==='shell'){
     assert.equal(result.mode,'story');assert.equal(result.mem.length,j+1);await page.click('#act0');
    }else assert(result.lit.includes(dst));
    if(dst===0&&full)await capture('pulse'+j);
   }
   const r=await go('gate',full);assert.equal(r.mode,'station');
   if(full&&j===0)await capture('station');
   await page.click(j===3?'#act0':'#mod'+(full?j:1));await runStep(105);
  }
  if(full)await capture('core');
  for(let b=0;b<3;b++){
   await page.evaluate(()=>{let t=0;while((!beatOK()||ship.wait>0)&&t++<300)update(1/90);renderHUD();render()});
   await page.keyboard.press('Space');await runStep(100);
  }
  await runStep(96);const info=await page.evaluate(()=>({mode,memories:run.memories,sec:run.elapsed,tries:run.tries,title:$('heading')?.textContent}));
  console.log(info);assert.equal(info.mode,'ending');assert.equal(info.memories.length,full?4:0);
  await capture('ending'+full);await page.click('#act0')
 }
 assert.equal(errors.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
