const {chromium,options,url}=require('./preview.cjs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(options);
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e));page.setDefaultTimeout(6000);
  await page.goto(url);await page.waitForTimeout(880);
  const shot=async n=>{await page.waitForTimeout(330);await page.screenshot({path:'qa/'+n+'.jpg',quality:90})};
  await shot('small');await page.tap('#start');await page.waitForTimeout(680);await shot('smallplay');await page.tap('#map');await shot('smallmap');
  for(const [width,height] of [[320,568],[390,844],[667,375],[768,1024],[1024,768],[1440,900]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(160);
   let size=await page.evaluate(()=>{
    const d=$('dialog');let b=d.getBoundingClientRect();
    return {width:innerWidth,margin:b.x,right:innerWidth-b.right,scroll:d.scrollWidth-d.clientWidth}
   });console.log(size);assert(Math.abs(size.margin-size.right)<=1);assert(size.scroll<2)
  }
  assert.equal(errors.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
