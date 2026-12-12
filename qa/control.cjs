const {chromium,options,url}=require('./preview.cjs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(options),errors=[];
 const trace=p=>p.on('pageerror',e=>{console.log(e);errors.push(e)});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:810}});
  page.setDefaultTimeout(6200);trace(page);
  const shot=async n=>{await page.waitForTimeout(450);await page.screenshot({path:'qa/'+n+'.jpg',quality:92})};
  const k=page.keyboard,wait=ms=>page.waitForTimeout(ms);
  await page.goto(url);
  await page.click('#manual');await k.press('Escape');await page.click('#start');await wait(1340);
  await k.down('d');await page.waitForFunction(()=>ship.x>1050);await k.up('d');await k.press('Space');
  await page.waitForFunction(()=>run.lit.length===1);
  await k.press('Escape');assert.equal(await page.evaluate(()=>mode),'pause');
  await page.click('#how');await k.press('Escape');await page.click('#act0');await page.waitForFunction(()=>mode==='home');
  await page.reload();await page.waitForFunction(()=>$('start').textContent.includes('继续潜航'));
  await page.click('#restart');await k.press('Escape');await page.click('#start');
  assert.equal(await page.evaluate(()=>run.lit.length),1);
  await k.press('m');await page.waitForFunction(()=>mode==='chart');await k.press('m');
  await k.down('s');await page.waitForFunction(()=>ship.y>720);await k.press('Shift');await page.waitForFunction(()=>run.broken.length===1);await k.up('s');
  await wait(680);
  console.log('real input + saves',await page.evaluate(()=>({x:ship.x,y:ship.y,broken:run.broken,lit:run.lit,fpsTime:playTime})));
  await page.mouse.move(1120,380);await page.mouse.down();await page.waitForFunction(()=>ship.x>1490);await page.mouse.up();
  await wait(200);await k.press('Space');await page.waitForFunction(()=>mode==='story');await shot('memory');
  await page.click('#act0');await k.press('j');await shot('journal');await page.click('#listen');await k.press('Escape');
  await k.press('Escape');await page.click('#act0');await page.reload();await page.click('#journal');await page.waitForFunction(()=>mode==='log');await k.press('Escape');
  console.log('archive persists',await page.evaluate(()=>found));
  await page.click('#restart');await page.click('#act1');
  await page.evaluate(()=>{ship.x=world.mines[0].ox;ship.y=world.mines[0].oy;ship.safe=0;world.mines[0].phase=0;run.hp=1});
  await page.waitForFunction(()=>mode==='sunk');await page.click('#act0');
  assert.deepEqual(await page.evaluate(()=>[run.hp,run.tries,ship.x]),[5,1,935]);
  await page.evaluate(()=>{let m=world.mines[0];ship.x=m.x-77;ship.y=m.y});
  await k.press('Space');assert(await page.evaluate(()=>world.mines[0].stun>0));
  await page.click('#pause');await page.click('#act1');await page.waitForFunction(()=>mode==='play');
  await page.click('#sound');assert(await page.evaluate(()=>muted));
  console.log('revive, shield, stun, mute OK');
  await page.close();
  const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  mobile.setDefaultTimeout(5000);trace(mobile);await mobile.goto(url);await mobile.tap('#start');await mobile.waitForTimeout(660);
  const c=await mobile.context().newCDPSession(mobile);
  const t=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
  await t('touchStart',[{x:85,y:760}]);await t('touchMove',[{x:135,y:785}]);
  await mobile.waitForFunction(()=>ship.x>1050);await t('touchEnd',[]);await mobile.tap('#pulse');
  await mobile.waitForFunction(()=>run.lit.length===1);await mobile.tap('#map');
  await mobile.waitForTimeout(410);await mobile.screenshot({path:'qa/touchmap.jpg',quality:85});
  await mobile.tap('#act0');await mobile.tap('#dash');await mobile.waitForFunction(()=>ship.cool>0);
  console.log('touch move, pulse, dash, map ok',await mobile.evaluate(()=>({x:ship.x,y:ship.y,lit:run.lit})));
  await mobile.tap('#pause');await mobile.tap('#how');await mobile.waitForTimeout(310);await mobile.screenshot({path:'qa/touchguide.jpg',quality:85});
  await mobile.tap('#act0');await mobile.tap('#act0');await mobile.waitForTimeout(1000);
  await mobile.setViewportSize({width:844,height:390});await mobile.waitForTimeout(640);await mobile.screenshot({path:'qa/land.jpg',quality:86});
  await mobile.tap('#start');await mobile.waitForTimeout(1450);await mobile.screenshot({path:'qa/landplay.jpg',quality:86});
  assert.equal(errors.length,0);console.log('All controls passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
