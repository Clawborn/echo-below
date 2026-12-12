const {chromium}=require(process.env.PW_PATH||'playwright');
const url=require('url').pathToFileURL(require('path').resolve('dist/地心回响.html')).href;
const fs=require('fs'),assert=require('assert');
const options={executablePath:process.env.BROWSER_PATH||undefined,headless:true};
module.exports={chromium,url,options};
if(require.main===module)(async()=>{
 const browser=await chromium.launch(options);
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on('pageerror',e=>console.error('ERR',e));page.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 await page.goto(url);await page.waitForTimeout(1100);
 const ss=async(name,w,h)=>{if(w)await page.setViewportSize({width:w,height:h});await page.waitForTimeout(350);await page.screenshot({path:'qa/'+name+'.jpg',quality:92})};
 await ss('home');
 await ss('mobile',390,844);await ss('wide',1366,768);
 await page.click('#manual');await ss('manual');await page.keyboard.press('Escape');
 await page.click('#start');await page.waitForTimeout(540);await ss('start');await ss('mobileplay',390,844);await ss('tablet',1024,768);
 await page.keyboard.press('m');await ss('map');
 console.log(await page.evaluate(()=>({mode,world:world.h,run,camX,camY,zoom})));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
