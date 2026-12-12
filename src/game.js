const drawings={
 dive:'<path d="m4 5 8 6 8-6M4 13l8 6 8-6"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 again:'<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
 heart:'<path d="M12 20S2 14 2 8.5A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 10 2.5C22 14 12 20 12 20Z"/>',
 full:'<path d="M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5"/>',
 unfull:'<path d="M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6"/>',
 audio:'<path d="M3 9h4l5-5v16l-5-5H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 quiet:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6"/>',
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="3.6"/>',
 sonar:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5"/><path d="M12 12 18 5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 close:'<path d="m5 5 14 14m0-14L5 19"/>',
 planet:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l8.2 3.6M12 6a6 6 0 1 0 5.5 8.5M12 9a3 3 0 1 0 2.7 4.2"/>',
 dash:'<path d="m3 5 7 7-7 7M12 5l7 7-7 7" stroke-width="2.6"/>',
 shell:'<path d="M13 20A9 9 0 1 1 21 11c0 8-12 10-13 2C7 7 15 5 16 10c1 4-4 5-4 2m1 8c3 0 6 0 8-2"/>',
 gem:'<path d="m12 2 7 7-7 13L5 9Z M5 9h14M12 2 9 9l3 13 3-13-3-7"/>',
 hull:'<path d="M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12h8m-4-4v8"/>',
 steer:'<path d="M12 2v20M2 12h20M8 6l4-4 4 4m0 12-4 4-4-4M6 8l-4 4 4 4m12-8 4 4-4 4"/>',
};
const ico=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+drawings[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=ico(el.dataset.icon));
const SAVE='echo-below-save-1',MUTE='echo-below-muted';
function get(key){try{return localStorage.getItem(key)}catch{return null}}
function set(key,value){try{if(value==null)localStorage.removeItem(key);else localStorage.setItem(key,value);return true}catch{return false}}
function readRun(){try{const a=JSON.parse(get(SAVE));if(a?.v===1&&Number.isInteger(a.i)&&a.i>=0&&a.i<=4&&a.hp>=0&&a.lit instanceof Array&&a.memories instanceof Array)return a}catch{}return null}
let muted=get(MUTE)==='1',saved=readRun(),canSave=true,mode='home',run=null,world=null,ship=null;
let playTime=0,pulses=[],dust=[],beatPhase=0,coreMiss=0,noticeUntil=0,saveTimer=0,flash=0,boarding=0,pendingShell=-1;
let keys=new Set(),hold=null;
const touch=()=>matchMedia('(pointer:coarse)').matches||innerWidth<=780;
const snd=name=>Sonic.fx(name);
function save(){
 if(!run||mode==='ending')return;
 if(ship&&run.i<4){run.x=ship.x;run.y=ship.y}
 saved=JSON.parse(JSON.stringify(run));
 canSave=set(SAVE,JSON.stringify(run));
 saveTimer=1.6;
}
function soundUI(){
 Sonic.mute(muted);$('sound').innerHTML=ico(muted?'quiet':'audio');$('sound').title=muted?'开启声音':'静音';$('sound').setAttribute('aria-label',$('sound').title)
}
soundUI();
function toolsUI(){
 $('journal').hidden=!!run||!found;
 $('tools').hidden=mode==='ending';
 $('home').hidden=!!run;$('hud').hidden=!run||mode==='ending';
 $('map').hidden=!run||run.i===4;$('pause').hidden=!run;
 $('expand').hidden=!document.fullscreenEnabled;
 $('dash').hidden=!!run&&run.i===4;
 for(const el of document.querySelectorAll('.steer'))el.hidden=!!run&&run.i===4;
 $('stick').hidden=!!run&&run.i===4;
 $('start').querySelector('b').textContent=saved?'继续潜航':'开始下潜';
 $('restart').hidden=!saved;
}
function tell(msg,sec=3){$('notice').textContent=msg;$('notice').style.opacity=msg?1:0;noticeUntil=sec}
function silent(){keys.clear();release();Sonic.flight(0,false)}
function lockUI(value){
 for(const id of ['tools','hud','home'])$(id).inert=value
}
function hidePanel(){lockUI(false);$('backdrop').hidden=true;$('dialog').replaceChildren();$('backdrop').className='';document.activeElement?.blur()}
function title(){
 silent();hidePanel();mode='home';run=ship=world=null;door=0;tell('');Sonic.scene(-1);toolsUI()
}
function resume(){hidePanel();silent();mode=run?'play':'home';toolsUI()}
function show(screen,brow,name,body,actions=[],close=null,style=''){
 silent();mode=screen;lockUI(true);
 const d=$('dialog');$('backdrop').hidden=false;d.className=style;d.scrollTop=0;
 $('backdrop').className=style==='end'?'final':'';
 d.innerHTML=(close?'<button id="close" class="close" aria-label="关闭">'+ico('close')+'</button>':'')+
 '<div class="eyebrow">'+brow+'</div><h2 id="heading">'+name+'</h2>'+body+
 (actions.length?'<div class="row">'+actions.map(([txt,fn,gold],j)=>'<button class="big '+(gold?'gold':'')+'" id="act'+j+'"><b>'+txt+'</b></button>').join('')+'</div>':'');
 if(close)$('close').onclick=close;
 actions.forEach(([,fn],j)=>$('act'+j).onclick=fn);
}
function manual(from){
 let back=from==='pause'?pause:resume;
 const section=(img,label,desc)=>'<div class="section">'+ico(img)+'<div><b>'+label+'</b>'+desc+'</div></div>';
 show('manual','Pilot’s log &ensp; / &ensp; 01','潜航手册',
 '<p>驾驶「萤火号」下潜 <strong>6,371 公里</strong>，听听是谁在地心敲门。</p>'+
 section('steer','自由潜航','用 WASD、方向键或按住鼠标指引方向。触屏拖动左侧摇杆。按 M 或点右上角地图。')+
 section('sonar','唤醒共鸣石','跟随金色指针，靠近金色星盘后按空格或点「声呐」。全部点亮后，驶进金色圆门。')+
 section('dash','冲刺破岩','按 Shift 或点「冲刺」钻破金纹岩石。冲刺时免伤，红色海胆也能用声呐暂时冻住。')+
 section('shell','收集回声','蓝晶修复船体并恢复冲刺。用声呐收集四枚紫色记忆螺，改变结局。按 J 重听。')+
 '<p style="font-size:13px">浏览器会在本机自动保存航程。按 Esc 可暂停。</p>',[['知道了',back,true]],back,'wide');
}
function pause(){
 if(!run||boarding>0||pendingShell>=0)return;
 save();
 show('pause','PAUSED &nbsp; / &nbsp; '+LAYERS[run.i],'潜航暂停',
 '<p>当前深度 &nbsp; <strong>'+depth().toLocaleString('en-US')+' km</strong>　 记忆螺 &nbsp; <strong>'+run.memories.length+' / 4</strong><br>'+ (canSave?'本次航程已自动保存':'浏览器限制了存档，只能在本页继续')+'</p>'+
 '<button class="textBtn" id="how">'+ico('book')+' 潜航手册</button>'+(found?'<button class="textBtn" id="logLink">'+ico('shell')+' 航海日志</button>':''),[['回到标题',title],['继续潜航',resume,true]],resume);
 $('how').onclick=()=>manual('pause');
 if(found)$('logLink').onclick=()=>archive(pause);
}
function chart(){
 if(!world||run.i===4||boarding>0||pendingShell>=0)return;
 const a=run.memories.includes(run.i), memory=LEGEND[run.i];
 show('chart','CHART &nbsp; / &nbsp; 0'+(run.i+1),LAYERS[run.i]+' · 航线图',
 '<div class="chart"><canvas id="atlas" width="420" height="'+Math.round(world.h*.2)+'"></canvas><div><div class="legend">'+
 '<span><b style="color:white">▲</b>萤火号</span><span><b style="color:#ffc74b">◆</b>共鸣石</span><span><b style="color:#e596ff">◉</b>记忆螺</span><span><b style="color:#73ecff">◯</b>下潜门</span></div>'+
 '<p>蓝晶 '+run.crystals+' 枚　记忆螺 '+run.memories.length+' / 4<br>声呐半径 '+sonarRange()+' m</p>'+
 '<p style="max-width:260px">'+(a?'<strong>'+memory[0]+'</strong><br>'+memory[1]+memory[2]:'本层藏有一枚记忆螺。<br>靠近紫色标记并使用声呐。')+'</p></div></div>',[['返回潜航',resume,true]],resume,'wide');
 let c=$('atlas').getContext('2d');c.scale(.2,.2);
 for(const r of world.rocks)if(!run.broken.includes(r.id))orb(c,r.x,r.y,r.r,r.b?'#916b3f':'#235063');
 for(const v of world.vents){
  c.strokeStyle=v.flow?'#d1af6e91':'#ff6f49c7';c.lineWidth=v.flow?48:16;
  c.beginPath();c.moveTo(v.x,v.y);c.lineTo(v.x+v.length,v.y);c.stroke()
 }
 world.mines.forEach(m=>orb(c,m.x,m.y,24,m.stun>0?'#6198b7':'#d15b4e'));
 world.crystals.forEach((b,i)=>!run.gone.includes(i)&&orb(c,b.x,b.y,15,'#6ae6ff'));
 world.beacons.forEach((b,i)=>{c.save();c.translate(b.x,b.y);c.rotate(.7854);c.fillStyle=run.lit.includes(i)?'#378883':'#ffc74b';c.fillRect(-47,-47,94,94);c.restore()});
 if(!a)orb(c,world.shell.x,world.shell.y,55,'#e596ff');
 ring(c,world.gate.x,world.gate.y,100,gateOpen()?'#ffcd58':'#73ecff',25);
 c.translate(ship.x,ship.y);ring(c,0,0,sonarRange(),'#90f2ff8f',9);
 c.beginPath();c.moveTo(0,-69);c.lineTo(56,52);c.lineTo(-56,52);c.fillStyle='white';c.fill()
}
function story(i){
 pendingShell=-1;save();
 const l=LEGEND[i];recordIndex=i;playRecord(i);
 show('story','记忆螺 &ensp; '+run.memories.length+' / 4',l[0],panelArt(i)+'<p class="story">'+l[1]+'</p><p class="story">'+l[2]+'</p>',[['收进航海日志',resume,true]],resume);replay();
}
function sunk(){
 run.x=world.start.x;run.y=world.start.y;run.tries++;run.hp=run.max;
 Object.assign(ship,world.start);save();snd('death');
 show('sunk','EMERGENCY &ensp; / &ensp; '+run.tries,'救生浮囊已展开','<p>「萤火号」已被拖回本层入口，点亮的共鸣石和收集品都在。<br>声呐能冻住海胆，冲刺能穿过热浪。</p>',[['重新出发',()=>loadLayer(false),true]]);
}
function station(){
 snd('gate');save();
 const [title,text]=REPORTS[run.i];
 let options=[
 ['hull','加固船体','最大耐久增加 2 格'],
 ['sonar','广域声呐','探测半径增加 80 米，冻结持续更久'],
 ['dash','涡轮推进','航速提高 12%，冲刺冷却缩短']
 ];
 const last=run.i===3;
 show('station','深度 '+DEPTHS[run.i+1].toLocaleString('en-US')+' km &ensp; / &ensp; '+LAYERS[run.i],title,
 '<p>'+text+'</p>'+(last?'<p>地心的回声分为三拍。蓝环与金环重合时，发出声呐。</p>':'<p><strong>船体已修复，选择一项改装</strong></p>'+ options.map(([ic,name,desc],j)=>'<button class="choose" id="mod'+j+'">'+ico(ic)+'<div><b>'+name+'</b>'+desc+'</div></button>').join('')),
 last?[['前往地心',()=>nextLayer(3),true]]:[]);
 if(!last)options.forEach((o,j)=>$('mod'+j).onclick=()=>nextLayer(j));
}
function nextLayer(j){
 if(mode!=='station')return;
 if(j===0)run.max+=2;if(j===1)run.power++;if(j===2)run.motor++;
 run.hp=run.max;run.i++;run.lit=[];run.gone=[];run.broken=[];
 if(run.i<4)Object.assign(run,pt(maps[run.i].start));
 snd('upgrade');loadLayer(true);save();
}
function ending(){
 const full=run.memories.length===4;
 set(SAVE,null);saved=null;snd('win');Sonic.scene(5);if(full)snd('lullaby');
 const text=full?['晚安，地球','四枚记忆螺同时响起。纸船穿过雨幕，鲸歌托着它，驶向六千年后的那盏灯。','你终于听清了。地心的敲门声来自未来的孩子们。他们在问，今天还有没有人记得那首摇篮曲。','你哼完最后一句。脚下的星球安静地睡着了。']:['来自地心的早安','第三声回响过后，脚下的太阳眨了眨眼。','地表所有的收音机都在这一秒听见了同一句话。','「早安。原来上面真的有人。」'];
 const sec=Math.round(run.elapsed);
 show('ending',full?'隐藏结局 &ensp; / &ensp; 02':'航程终点 &ensp; / &ensp; 01',text[0],
 text.slice(1).map(p=>'<p class="story">'+p+'</p>').join('')+
 '<p><strong>6,371 km</strong>　'+Math.floor(sec/60)+' 分 '+sec%60+' 秒　蓝晶 '+run.crystals+'　记忆螺 '+run.memories.length+' / 4</p>'+
 (full?'':'<p style="font-size:14px">集齐四枚记忆螺，还能听见另一个回答。</p>'),[['回到标题',title],['再潜一次',newRun,true]],null,'end');
 toolsUI()
}
function confirmNew(){
 show('confirm','NEW DIVE','重新开始？','<p>当前航程将被替换，新航程从晶蓝裂谷出发。</p>',[['取消',resume],['重新开始',newRun,true]],resume)
}
function newRun(){
 run=fresh();loadLayer(true);save();
}
function start(){if(!saved)return newRun();run=JSON.parse(JSON.stringify(saved));loadLayer(false)}
function loadLayer(first){
 const i=run.i;
 playTime=0;shake=flash=boarding=0;beatPhase=0;coreMiss=0;pendingShell=-1;
 world=i===4?null:buildWorld(i);
 ship={x:run.x,y:run.y,vx:0,vy:0,left:false,angle:.06,safe:1.3,boost:0,cool:0,wait:0,dirX:1,dirY:0};
 dust=[];pulses=[];door=reduced?0:.74;resume();Sonic.scene(i);snd('start');renderHUD();
 const entries=['6,371 公里深处，有人在敲门。','红色海胆拦路时，试着用声呐冻结它。','金色洋流会推着你走，冲刺可以逆流。','岩浆喷发前会闪光。等它熄灭，或冲刺穿过。','听，太阳有心跳。'];
 tell(first?entries[i]:'已接回「萤火号」的信号',3.1)
}
function depth(){
 if(!world)return 6371;
 let frac=clamp((ship.y-world.start.y)/(world.gate.y-world.start.y),0,1);
 return Math.round(DEPTHS[run.i]+frac*(DEPTHS[run.i+1]-DEPTHS[run.i]))
}
function gateOpen(){return run.lit.length>=world.beacons.length}
function objective(){
 if(gateOpen())return world.gate;
 let d=Infinity,best=null;
 world.beacons.forEach((b,i)=>{const dd=dist(ship,b);if(!run.lit.includes(i)&&dd<d){best=b;d=dd}});
 return best;
}
const sonarRange=()=>265+80*run.power,dashCD=()=>2.15-.39*run.motor;
function particles(x,y,n,color,force=100,bubble=false){
 for(let i=0;i<n;i++){let d=Math.random()*TAU,f=Math.random()*force;
  dust.push({x,y,vx:cos(d)*f,vy:sin(d)*f-(bubble?37:18),color,bubble,life:.45+Math.random()*.7,r:.9+Math.random()*2.6})
 }
}
function ripple(b,color,r){pulses.push({x:b.x,y:b.y,color,r,age:0})}
function beatOK(){return Math.abs(1.97-beatPhase*1.72-1)<(.199+Math.min(coreMiss,3)*.045)}
function sonar(){
 const p=ship;
 if(mode!=='play'||p.wait>0||boarding>0)return;
 p.wait=world?1.17:.36;
 if(!world){
  const ok=beatOK(),x=W/2,y=H/2-Math.max(H,W*.562)*.055;
  ripple({x,y},ok?'#ffd779':'#9effff',Math.min(W,H)*.57);snd('sonar');
  if(ok){
   beatPhase=0;run.beats++;particles(x,y,72,'#ffe8aa',334);snd('memory');
   if(run.beats===3){boarding=1.18;snd('gate');tell('')}else{tell('第 '+run.beats+' 声回应',1.1);save()}
  }else{coreMiss++;tell(beatPhase<.56?'早了一点，再等一拍。':'晚了一点，等下一圈。',.88)}
  return
 }
 const range=sonarRange();ripple(p,'#7efaff',range);snd('sonar');
 let activated=false,chilled=false;
 world.beacons.forEach((b,j)=>{
  if(!run.lit.includes(j)&&dist(b,p)<=range){
   run.lit.push(j);activated=true;snd('upgrade');ripple(b,'#ffdb85',159);particles(b.x,b.y,44,'#ffda6f',177);
  }
 });
 if(activated){tell(gateOpen()?'下潜门已开启，驶入金色光环':'共鸣石已唤醒　'+run.lit.length+' / '+world.beacons.length,2.5);save()}
 for(const m of world.mines)if(dist(m,p)<range+m.r){m.stun=3.7+run.power*.85;chilled=true}
 if(chilled&&!activated)tell('海胆已冻结',1.3);
 if(!run.memories.includes(run.i)&&dist(p,world.shell)<=range){
  run.memories.push(run.i);remember(run.i);pendingShell=run.i;particles(world.shell.x,world.shell.y,55,'#f2bdff',138);save();
 }else if(!activated&&!chilled){
  let goal=objective();
  if(gateOpen())tell('跟随金色圆标，驶入下潜门',1.65);
  else tell('最近的共鸣石在 '+Math.round(dist(goal,p))+' 米外，靠近后再试。',1.7)
 }
}
function dash(){
 if(!world||ship.cool>0||boarding>0||mode!=='play')return;
 const p=ship,[x,y]=input(),n=hyp(x,y);
 if(n>.14){p.dirX=x/n;p.dirY=y/n}
 p.boost=.275;p.cool=dashCD();p.safe=Math.max(p.safe,.53);
 snd('boost');particles(p.x,p.y,18,'#84fbff',121,true);
}
function hit(ax,ay){
 const p=ship;
 if(p.safe>0||pendingShell>=0||boarding>0)return;
 p.safe=1.7;run.hp--;snd('hurt');flash=.93;shake=9;
 const d=hyp(ax,ay)||1;p.vx+=ax*510/d;p.vy+=ay*510/d;particles(p.x,p.y,27,'#ff704c',135);
 if(run.hp<=0)sunk();else if(run.hp<=2)tell('船体受损，收集蓝晶修复',2);
}
function input(){
 let x=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'));
 let y=+(keys.has('KeyS')||keys.has('ArrowDown'))- +(keys.has('KeyW')||keys.has('ArrowUp'));
 if(!x&&!y&&hold){
  if(hold.mobile){x=hold.dx;y=hold.dy}
  else{x=(hold.x/zoom+camX-ship.x)/76;y=(hold.y/zoom+camY-ship.y)/76}
 }
 const scale=Math.max(1,hyp(x,y));return [x/scale,y/scale]
}
function update(dt){
 const p=ship;
 playTime+=dt;run.elapsed+=dt;saveTimer-=dt;
 p.safe-=dt;p.cool-=dt;p.boost-=dt;p.wait-=dt;
 shake=Math.max(0,shake-42*dt);flash=Math.max(0,flash-1.7*dt);
 for(const a of pulses)a.age+=dt;
 pulses=pulses.filter(a=>a.age<.84);
 for(const a of dust){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vx*=1-dt*.98;a.vy*=1-dt*.6}
 dust=dust.filter(a=>a.life>0);
 if(boarding>0){
  boarding-=dt;Sonic.flight(0,false);
  if(world){p.x+=(world.gate.x-p.x)*dt*4;p.y+=(world.gate.y-p.y)*dt*4}
  if(!reduced)door=Math.min(.8,1-boarding);
  if(boarding<=0){if(world)station();else ending()}
  return
 }
 if(saveTimer<=0)save();
 if(!world){
  const before=beatOK();beatPhase=(beatPhase+dt/3.48)%1;
  if(!before&&beatOK())snd('heartbeat');
  return
 }
 if(pendingShell>=0){if(p.wait<.77)story(pendingShell);return}
 let [x,y]=input(),motion=hyp(x,y);
 const speed=275*(1+run.motor*.12),boost=p.boost>0;
 if(boost){p.vx=p.dirX*914;p.vy=p.dirY*914}
 else{
  if(motion>.2){p.dirX=x/motion;p.dirY=y/motion}
  const a=1-Math.exp(-dt*(motion>.02?8:11));
  p.vx+=(x*speed-p.vx)*a;p.vy+=(y*speed-p.vy)*a
 }
 if(Math.abs(p.vx)>30)p.left=p.vx<0;
 p.angle+=(clamp(p.vy/speed,-1,1)*.46+.028-p.angle)*(1-Math.exp(-dt*10));
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 for(const v of world.vents){
  const f=(playTime+v.phase)%4.25;
  v.heat=v.flow?0:f<1.6?1:f>3.34?.5:.08;
  if(p.x>=v.x-10&&p.x<=v.x+v.length+10){
   if(v.flow&&Math.abs(p.y-v.y)<75&&!boost)p.x+=v.flow*dt*155;
   if(v.heat>.58&&Math.abs(p.y-v.y)<36)hit(0,p.y<v.y?-1:1);
   if(mode!=='play')return;
  }
 }
 p.x=clamp(p.x,50,world.w-50);p.y=clamp(p.y,52,world.h-50);
 for(let k=0;k<2;k++)for(const r of world.rocks){
  const dx=p.x-r.x,dy=p.y-r.y,d2=dx*dx+dy*dy,hitR=r.r+28;
  if(d2>hitR*hitR||run.broken.includes(r.id))continue;
  if(r.b&&boost){
   run.broken.push(r.id);particles(r.x,r.y,49,'#ffb83b',302);snd('shield');shake=5;continue;
  }
  const d=Math.sqrt(d2)||1,nx=dx/d,ny=dy/d,impact=Math.min(0,nx*p.vx+ny*p.vy);
  p.x+=(hitR-d)*nx;p.y+=(hitR-d)*ny;
  p.vx-=impact*nx;p.vy-=impact*ny;
 }
 for(const m of world.mines){
  m.stun-=dt;
  if(m.stun>0)continue;
  m.phase+=m.rate*dt;m.x=m.ox+m.ax*sin(m.phase);m.y=m.oy+m.ay*cos(m.phase);
  if(dist(m,p)<m.r+22)hit(p.x-m.x,p.y-m.y);
  if(mode!=='play')return;
 }
 world.crystals.forEach((b,j)=>{
  if(!run.gone.includes(j)&&dist(b,p)<56){
   run.gone.push(j);run.crystals++;snd('collect');particles(b.x,b.y,20,'#92fbff',110);p.cool=0;
   if(run.hp<run.max){run.hp++;tell('蓝晶修复　耐久 +1',1.4)}
   else if(run.crystals===1)tell('蓝晶可以修复船体，并重置冲刺',2);
  }
 });
 if(gateOpen()&&dist(p,world.gate)<88){
  boarding=.91;snd('gate');ripple(world.gate,'#ffce68',428);silent();tell('');return
 }
 if(Math.random()<dt*(motion*23+4))particles(p.x+(p.left?1:-1)*45,p.y+Math.random()*11,1,'#c2f5ffae',24,true);
 Sonic.flight(clamp(hyp(p.vx,p.vy)/340,0,1),boost)
}
function textIn(id,str){let el=$(id);if(el.textContent!==str)el.textContent=str}
function renderHUD(){
 const i=run.i,c=!!world,ready=c&&gateOpen();
 textIn('layerName',LAYERS[i]);textIn('depth',depth().toLocaleString('en-US'));
 textIn('missionTitle',!c?'回应地心':ready?'驶入下潜门':'唤醒共鸣石');
 let hp=$('hp');if(hp.childElementCount!==run.max)hp.innerHTML='<i></i>'.repeat(run.max);
 for(let j=0;j<run.max;j++)hp.children[j].classList.toggle('empty',j>=run.hp);
 hp.parentElement.style.color=run.hp<3?'#ff8372':'var(--cyan)';hp.parentElement.hidden=!c;
 let nb=c?world.beacons.length:3,n=c?run.lit.length:run.beats;
 const pips=$('pips');if(pips.childElementCount!==nb)pips.innerHTML='<i></i>'.repeat(nb);
 for(let j=0;j<nb;j++)pips.children[j].classList.toggle('lit',j<n);
 $('flash').style.opacity=flash;
 const p=ship,goal=c?objective():null;
 let info='';
 const action=touch()?'点声呐':'按空格';
 if(!c)info=beatOK()?action+'！现在回应':'等蓝环与金环重合';
 else if(!run.memories.includes(i)&&dist(p,world.shell)<=sonarRange())info=action+'，听取记忆螺';
 else if(!ready&&dist(goal,p)<=sonarRange())info=action+'，唤醒共鸣石';
 else if(ready&&dist(goal,p)<342)info='驶入圆门，继续下潜';
 else if(!ready&&dist(p,world.gate)<190)info='唤醒本层所有共鸣石，才能打开圆门';
 else if(world.rocks.some(r=>r.b&&!run.broken.includes(r.id)&&dist(r,p)<r.r+123))info='朝金色裂纹冲刺，可以钻破岩石';
 else if(world.mines.some(m=>m.stun<=0&&dist(p,m)<229))info=action+'，冻结红色海胆';
 else if(i===0&&n===0)info=(touch()?'拖动左侧摇杆':'按 WASD 或方向键')+'，靠近金色星盘';
 else if(i===0&&playTime<18)info=touch()?'跟随金色指针，轻点右上角查看地图':'跟随金色指针，按 M 查看地图';
 textIn('guidance',boarding>0?'':info);
 $('pulse').style.setProperty('--cool',Math.max(0,p.wait/(c?1.17:.36)));
 $('dash').style.setProperty('--cool',Math.max(0,p.cool/dashCD()));
}
function release(){hold=null;const z=$('stick').style;z.removeProperty('left');z.removeProperty('top');$('stick').firstElementChild.style.transform=''}
function handlePointer(e){
 if(!hold||e.pointerId!==hold.id)return;
 hold.x=e.clientX;hold.y=e.clientY;
 if(hold.mobile){
  let x=e.clientX-hold.sx,y=e.clientY-hold.sy,r=Math.max(38,hyp(x,y));hold.dx=x/r;hold.dy=y/r;
  $('stick').firstElementChild.style.transform='translate('+x/r*26+'px,'+y/r*26+'px)'
 }
}
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='play')return;
 if(e.button===2){sonar();return}
 if(!world||hold||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);
 const mobile=e.pointerType==='touch'||touch();
 let sx=e.clientX,sy=e.clientY;
 if(mobile){
  let s=$('stick'),b=s.getBoundingClientRect();
  if(hyp(sx-b.left-b.width/2,sy-b.top-b.height/2)<b.width*.7){sx=b.left+b.width/2;sy=b.top+b.height/2}
  s.style.left=(sx-b.width/2)+'px';s.style.top=(sy-b.height/2)+'px'
 }
 hold={id:e.pointerId,mobile,sx,sy,dx:0,dy:0};handlePointer(e)
});
canvas.addEventListener('pointermove',handlePointer);
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(e.pointerId===hold?.id)release()});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerdown',()=>Sonic.unlock(),{capture:true});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.id!=='pulse'&&b.id!=='dash'&&b.id!=='sound')snd('ui')},true);
$('pulse').onclick=sonar;$('dash').onclick=dash;
$('journal').onclick=()=>archive();$('start').onclick=start;$('restart').onclick=confirmNew;
$('manual').onclick=()=>manual('home');$('pause').onclick=pause;$('map').onclick=chart;
$('sound').onclick=()=>{muted=!muted;set(MUTE,muted?'1':'0');soundUI();snd('ui')};
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tell('当前浏览器未开放全屏',2)}};
document.addEventListener('fullscreenchange',()=>{let f=!!document.fullscreenElement;$('expand').innerHTML=ico(f?'unfull':'full');$('expand').title=f?'退出全屏':'全屏';$('expand').setAttribute('aria-label',$('expand').title)});
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 Sonic.unlock();const k=e.code;
 if(['Space','ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if(k==='Escape'||k==='KeyP'){
  if(mode==='play'&&boarding<=0)pause();else if($('close'))$('close').click();
  return
 }
 if(k==='Enter'||(k==='Space'&&mode!=='play')){
  if(document.activeElement?.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible')&&k==='Enter')return;
  e.preventDefault();if(mode==='home')start();else if(mode!=='play'&&mode!=='confirm')$('dialog').querySelector('.gold')?.click();
  return;
 }
 if(k==='KeyJ'&&found&&boarding<=0&&pendingShell<0){
  if(mode==='home'||mode==='play')archive();
  else if(mode==='log')$('close').click();
  return
 }
 if(k==='KeyM'&&mode==='chart'){resume();return}
 if(mode!=='play'||boarding>0)return;
 keys.add(k);
 if(k==='Space'||k==='KeyE')sonar();
 if(k==='ShiftLeft'||k==='ShiftRight')dash();
 if(k==='KeyM')chart()
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function safePause(){silent();if(mode==='play'&&boarding<=0&&pendingShell<0)pause()}
window.addEventListener('blur',safePause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)safePause()});
window.addEventListener('pagehide',()=>{if(mode==='play'&&boarding<=0)save()});
let last=performance.now(),painted=0;
function loop(now){
 let dt=clamp((now-last)*.001,0,.069);last=now;clockTime+=dt;
 if(noticeUntil>0&&(noticeUntil-=dt)<=0)$('notice').style.opacity=0;
 door=Math.max(0,door-dt*1.65);
 if(mode==='play'){
  for(let rem=dt;rem>0&&mode==='play';rem-=1/90)update(Math.min(1/90,rem));
  renderHUD()
 }
 if(mode==='play'||now-painted>=32||door>0){
  render();if(mode==='story'||mode==='log')illustrate();
  painted=now
 }
 requestAnimationFrame(loop)
}
title();requestAnimationFrame(loop);
