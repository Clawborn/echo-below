const $=id=>document.getElementById(id),canvas=$('water'),g=canvas.getContext('2d',{alpha:false});
const pics={},PI=Math.PI,TAU=PI*2,{sin,cos}=Math;
for(const [key,src] of Object.entries(ART)){let pic=new Image();pic.src=src;pics[key]=pic}
let W=0,H=0,pixel=1,zoom=1,camX=0,camY=0,door=0,shake=0,clockTime=0;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function fit(){
 W=innerWidth;H=innerHeight;pixel=Math.min(devicePixelRatio||1,2,2200/Math.max(W,H));
 canvas.width=Math.round(W*pixel);canvas.height=Math.round(H*pixel);
 zoom=Math.max(W/1960,H/1500,Math.min(Math.max(.55,W/1440),H/725));
 if(W<H)zoom=Math.max(W/768,H/1530);
}
fit();window.addEventListener('resize',fit);
function orb(c,x,y,r,f){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()}
function ring(c,x,y,r,f,w=1){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function light(x,y,r,color){
 const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,color);v.addColorStop(1,color.slice(0,7)+'00');
 g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);
}
function haze(t,tint,flow=0,offset=0){
 const rand=rng(7459);
 g.save();g.globalCompositeOperation='lighter';
 for(let j=0;j<145;j++){
  const l=.3+rand()*.7, x=((rand()*W+sin(t*.28+j)*16-camX*.12*l+W*3)%W),
  y=(rand()*H+H*40-t*(11*l+flow)-offset*l*.13)%H;
  g.globalAlpha=.16+l*.35+.13*sin(t*1.7+j*2);orb(g,x,y,l*l*1.8+.42,j%7?tint:'#ffe6a6');
  if(j%10===0)light(x,y,6*l,'#6befff74');
 }
 g.restore();
}
function cover(t){
 const a=pics.cover;if(!a.naturalWidth)return;
 const mobile=W<=H,scale=Math.max(W/a.naturalWidth,(mobile?H*.84:H)/a.naturalHeight);
 const w=scale*a.naturalWidth,h=scale*a.naturalHeight,x=mobile?W*.54-w*.669:(W-w)*.52,y=mobile?H*.289-h*.454:(H-h)*.47;
 g.drawImage(a,x,y,w,h);
 if(mobile){const b=g.createLinearGradient(0,y+h*.64,0,y+h);b.addColorStop(0,'#00131e00');b.addColorStop(1,'#021622');g.fillStyle=b;g.fillRect(0,y+h*.64,W,H)}
 g.save();g.globalCompositeOperation='lighter';
 light(x+w*.658,y+h*.365,h*.023,'#ff8627'+Math.floor(130+88*sin(t*3.1)).toString(16).padStart(2,'0'));
 for(let i=0;i<24;i++){
  let k=(i*.768+t*.091)%1,u=x+w*(.599-k*.188),v=y+h*(.456-.074*k-.12*k*k+.009*sin(7*i+t*2));
  g.globalAlpha=(1-k)*.58;ring(g,u,v,w*(.0006+.001*k),'#d2fffd',.8);
 }
 g.globalAlpha=.32+.09*sin(t);
 light(x+.704*w,y+.524*h,w*.053,'#ffb03e91');light(x+.737*w,y+.524*h,w*.04,'#ffc15d7f');
 g.restore();haze(t,'#8ffaf4');
}
function backdrop(t){
 const image=pics.biomes;if(!image.naturalWidth)return;
 const bw=image.naturalWidth/2,bh=image.naturalHeight/2,i=run.i,
 sx=i%2*bw+2,sy=Math.floor(i/2)*bh+3,
 // Frame the submerged space above the distant waterline.
 sw=bw-4,sh=bh*.735,scale=Math.max(W/sw,H/sh)*1.12,w=sw*scale,h=sh*scale;
 let x=(W-w)*clamp(.5+(ship.x/world.w-.5)*.55,0,1),y=(H-h)*ship.y/world.h;
 g.drawImage(image,sx,sy,sw,sh,x,y,w,h);
 g.fillStyle=['#031e2c40','#150f314c','#071a2461','#220b1254'][i];g.fillRect(0,0,W,H);
 const overflow=g.createLinearGradient(0,0,0,H);overflow.addColorStop(0,'#00101e00');overflow.addColorStop(1,['#02111cb3','#0c051cc9','#160f0abb','#190509bc'][i]);g.fillStyle=overflow;g.fillRect(0,0,W,H);
 // Large fauna pass behind the reef at a different depth from the small schools.
 g.save();g.scale(zoom,zoom);
 const width=W/zoom,height=H/zoom,rand=rng(121+i);
 function pass(j,size,speed,k,alpha,offset){
  const span=width+size*1.48;
  const xx=(offset*span+t*speed+span*30+(j%2?1:-1)*(ship.x-1000)*.31)%span-size*.74;
  const yy=height*(.22+((j*.31+.059)% .59))+sin(t*.48+j)*23-camY*.21%(height*.43);
  g.globalAlpha=alpha;
  drawFauna(g,k,j%2?width-xx:xx,yy<0?yy+height:yy,size,!!(j%2),t*.83+j*7);
 }
 if(i===0)pass(1,450,35,0,.67,.574);
 if(i===1)for(let j=0;j<7;j++)pass(j,50+rand()*67,12+rand()*6,1,.66,rand());
 if(i===2)for(let j=0;j<6;j++)pass(j,120+rand()*117,55+rand()*25,2,.68,rand());
 if(i===3)for(let j=0;j<4;j++)pass(j,175+rand()*130,78+rand()*24,3,.77,rand());
 if(i<3)for(let j=0;j<16;j++){
  let xx=(t*62+width*.49+rand()*220-camX*.2+10*(width+280))%(width+280)-120;
  g.globalAlpha=.44+rand()*.4;drawFauna(g,4,xx,height*.68+sin(t+j)*9+rand()*70,14+rand()*18,false,t+j);
 }
 g.restore();haze(t,TINT[i],i===3?21:2,camY);
}
function paintVent(v,t){
 const {x,y,length:l,flow,heat}=v;
 g.save();g.translate(x,y);
 if(flow){
  const b=g.createLinearGradient(0,0,l,0);
  b.addColorStop(0,'#fff8d000');b.addColorStop(.45,'#fff8b225');b.addColorStop(1,'#fff9bd00');
  g.fillStyle=b;g.fillRect(0,-68,l,136);g.strokeStyle='#fff5b88c';
  for(let j=0;j<44;j++){
   const k=(t*.39+j*.617)%1;g.globalAlpha=sin(PI*k);let u=flow>0?l*k:l*(1-k),a=sin(j*13.6)*60+cos(t*2+j)*8;
   g.beginPath();g.moveTo(u,a);g.lineTo(u+(12+j%9)*flow,a+1.5);g.stroke();
  }
 }else{
  const b=g.createLinearGradient(0,-42,0,42);
  b.addColorStop(0,'#ee180000');b.addColorStop(.5,'#ff4f18ce');b.addColorStop(1,'#ee180000');
  if(heat>.58){g.fillStyle=b;g.fillRect(0,-42,l,84)}
  g.globalAlpha=heat>.58?1:.65;
  for(let j=0;j<2;j++){
   g.beginPath();for(let u=0;u<l;u+=7){g.lineTo(u,sin(u*.042+t*13+j*4)*heat*9+sin(u*.15-t*18)*heat*5)}
   g.strokeStyle=heat>.58?j?'#ffeb96':'#ff682e':heat>.18?'#ffac4d':'#c34d31';
   g.setLineDash(heat>.58?[]:[9,8]);g.lineWidth=heat>.58?j?4:12:1.6;g.stroke();
  }
  for(const u of [0,l]){light(u,0,34+heat*43,'#ff4f1bc5');orb(g,u,10,'#fd7548');orb(g,u,5,'#fff8ba')}
 }
 g.restore();
}
function submarine(t){
 const p=ship,T=clamp(hyp(p.vx,p.vy)/310,0,1),x=p.x,y=p.y+sin(t*2.9)*2,a=p.angle;
 g.save();g.translate(x,y);g.scale(p.left?-1:1,1);g.rotate(a);
 g.globalCompositeOperation='lighter';
 for(const [u,v,tilt] of [[42,9,.1],[29,18,.18]]){
  g.save();g.translate(u,v);g.rotate(tilt);
  let z=g.createLinearGradient(0,0,300,0);
  z.addColorStop(0,'#ffdf91a8');z.addColorStop(.19,'#ffdc8349');z.addColorStop(1,'#ffe59700');
  g.beginPath();g.moveTo(0,-3);g.lineTo(300,-66);g.lineTo(300,70);g.lineTo(0,3);g.fillStyle=z;g.fill();g.restore()
 }
 light(28,7,101,'#ffce5b27');g.restore();
 if(p.safe>0||p.boost>0){light(x,y,79,'#62dfff55');ring(g,x,y,56+sin(t*12)*2,'#81ffff9a',2)}
 drawPod(g,x,y,96,a,p.left,t,T,p.boost>0);
}
function nav(t,goal){
 if(!goal)return;
 const x=(goal.x-camX)*zoom,y=(goal.y-camY)*zoom,
 px=(ship.x-camX)*zoom,py=(ship.y-camY)*zoom,dx=x-px,dy=y-py;
 const close=dist(ship,goal)<(goal===world.gate?100:sonarRange());
 const m=W<660?33:61,portrait=W<=H,top=portrait?(H<=680?125:164):H<550?86:118,
 bottom=H-(portrait?(H<=680?175:231):H<550?78:146);
 const inside=x>m&&x<W-m&&y>top&&y<bottom;
 g.save();g.fillStyle='#ffda75';g.shadowColor='#54260f';g.shadowBlur=5;
 if(inside){
  g.translate(x,y-(goal===world.gate?128:81)*zoom+4*sin(t*4));
  g.lineWidth=3;g.strokeStyle=close?'#ffffff':'#ffdb79';g.beginPath();
  g.moveTo(-8,-6);g.lineTo(0,0);g.lineTo(8,-6);g.stroke();
 }else if(close&&Math.abs(dx)<80&&Math.abs(dy)<65){
  g.restore();return
 }else{
  const angle=Math.atan2(dy,dx);
  const ratio=clamp(Math.min((dx>0?W-m-px:m-px)/(dx||-1),(dy>0?bottom-py:top-py)/(dy||-1)),0,1);
  let ax=clamp(px+dx*ratio,m,W-m),ay=clamp(py+dy*ratio,top,bottom);
  g.translate(ax,ay);g.rotate(angle);
  orb(g,0,0,17,'#031520dc');ring(g,0,0,17,'#ffd891a8',1.3);
  g.fillStyle='#ffda75';g.beginPath();g.moveTo(24,0);g.lineTo(16,-5);g.lineTo(16,5);g.fill();
  g.rotate(-angle+PI/4);
  if(goal===world.gate)ring(g,0,0,7,'#ffda75',2.5);else g.fillRect(-5,-5,10,10);
 }
 g.restore()
}
function wakeFX(){
 for(const p of dust){
  g.globalAlpha=clamp(p.life*1.7,0,1);
  if(p.bubble)ring(g,p.x,p.y,p.r,p.color,1.2);else orb(g,p.x,p.y,p.r,p.color);
 }
 g.globalAlpha=1;
 for(const z of pulses){
  const f=clamp(z.age/.84,0,1),radius=z.r*(1-(1-f)**2);
  g.globalAlpha=(1-f)**.65;
  const v=g.createRadialGradient(z.x,z.y,0,z.x,z.y,Math.max(1,radius));
  v.addColorStop(0,z.color+'00');v.addColorStop(.78,z.color+'0c');v.addColorStop(1,z.color+'59');
  orb(g,z.x,z.y,radius,v);ring(g,z.x,z.y,radius,z.color,2.7);ring(g,z.x,z.y,radius*.86,z.color+'5a',1.3);
 }
 g.globalAlpha=1;
}
function scenery(t){
 const p=ship,w=W/zoom,h=H/zoom;
 camX=clamp(p.x-w*.49,0,world.w-w);
 camY=clamp(p.y-h*.435,0,world.h-h);
 if(!reduced){camX+=shake*sin(t*87);camY+=shake*cos(t*111)}
 backdrop(t);g.save();g.scale(zoom,zoom);g.translate(-camX,-camY);
 function seen(o,r){return o.x>camX-r&&o.y>camY-r&&o.x<camX+w+r&&o.y<camY+h+r}
 for(const v of world.vents)if(v.y>camY-100&&v.y<camY+h+100)paintVent(v,t);
 for(const r of world.rocks)if(!run.broken.includes(r.id)&&seen(r,r.r*1.4))drawRock(g,r.x,r.y,r.r,run.i,r.id,r.b);
 for(let i=0;i<world.crystals.length;i++){
  const c=world.crystals[i];if(!run.gone.includes(i)&&seen(c,60))drawRelic(g,'crystal',c.x,c.y,20,t+i);
 }
 for(const m of world.mines)if(seen(m,98))drawRelic(g,'mine',m.x,m.y,m.r,t+m.phase,m.stun>0);
 for(let j=0;j<world.beacons.length;j++){
  let b=world.beacons[j],on=run.lit.includes(j);
  if(!seen(b,190))continue;
  drawRelic(g,'beacon',b.x,b.y,59,t+j,on);
  if(!on&&dist(p,b)<=sonarRange()){ring(g,b.x,b.y,72+3*sin(t*4),'#ffe9a4',1.8);light(b.x,b.y,103,'#ffdf6747')}
 }
 const a=world.shell;if(!run.memories.includes(run.i)&&seen(a,140)){
  drawRelic(g,'memory',a.x,a.y,41,t);
  if(dist(a,p)<=sonarRange())ring(g,a.x,a.y,52+sin(t*4)*2,'#fab3ff',2);
 }
 if(seen(world.gate,240))drawRelic(g,'gate',world.gate.x,world.gate.y,122,t,gateOpen());
 wakeFX();submarine(t);g.restore();nav(t,objective());
}
function core(t){
 const a=pics.heart,s=Math.max(W/1672,H/940),w=1672*s,h=940*s;
 if(a.naturalWidth)g.drawImage(a,(W-w)/2,(H-h)/2,w,h);
 let x=W/2,y=H/2-h*.055,r=Math.min(W,H)*.204;
 g.fillStyle='#18070b36';g.fillRect(0,0,W,H);haze(t,'#ffe39f',23);
 const k=beatPhase,ok=beatOK();
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';light(0,0,r*(1+sin(t*3)*.12),'#ffa13868');
 if(mode!=='ending'){
  ring(g,0,0,r,ok?'#fffbe7':'#ffcf64',ok?8:3);
  ring(g,0,0,r*.96,'#fff3bbab',1);
  for(let j=0;j<48;j++){g.rotate(TAU/48);g.fillStyle='#ffed9abb';g.fillRect(-1,r+3,2,j%6===0?14:5)}
  let reach=(1.97-1.72*k)*r;
  ring(g,0,0,reach,ok?'#e5ffff':'#82faff',ok?6:3);
  ring(g,0,0,reach+4,'#a9ffffaa',1);
 }
 g.restore();wakeFX();
 drawPod(g,x-r*1.15,y+r+sin(t*2)*4,r*.57,-.3,false,t,.15,false);
}
function render(){
 g.setTransform(pixel,0,0,pixel,0,0);g.fillStyle='#031720';g.fillRect(0,0,W,H);
 if(!run){camX=0;cover(clockTime)}
 else if(run.i===4)core(playTime);
 else scenery(playTime);
 if(door>0){g.fillStyle='rgba(255,235,179,'+Math.min(1,door)+')';g.fillRect(0,0,W,H)}
}
