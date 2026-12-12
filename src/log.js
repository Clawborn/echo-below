// The library is independent from the current dive. Discovery history lives
// here, but the core listens only to shells in this expedition.
const RECORDS='echo-below-records-1';
let found=Number(get(RECORDS))&15,recordIndex=0,playingUntil=0;
const subjects=['星图鲸','雨幕水母','琥珀脊鱼','余烬鳐'];
function remember(i){found|=1<<i;set(RECORDS,String(found))}
function collected(i){return !!(found&(1<<i))}
function currentRecord(){return run&&collected(run.i)?run.i:[0,1,2,3].find(collected)??0}
function playRecord(i){
 if(muted)return;
 playingUntil=clockTime+3.6;
 snd('memory'+i)
}
function panelArt(i){
 return '<canvas aria-label="'+subjects[i]+'" id="specimen" width="920" height="246"></canvas><div class="caption"><span>'+LAYERS[i]+' &nbsp; / &nbsp; '+subjects[i]+'</span><button id="listen" class="textBtn">'+ico(muted?'quiet':'audio')+(muted?'开启声音并收听':'重听回声')+'</button></div>'
}
function replay(){
 $('listen').onclick=()=>{
  if(muted){muted=false;set(MUTE,'0');soundUI();$('listen').innerHTML=ico('audio')+'重听回声'}
  playRecord(recordIndex)
 }
}
function archive(back=resume,i=currentRecord()){
 recordIndex=i;
 let buttons=LEGEND.map(([name],j)=>'<button id="tab'+j+'" '+(collected(j)?'':'disabled')+' class="record '+(i===j?'chosen':'')+'">0'+(j+1)+' · '+(collected(j)?name:'未发现')+'</button>').join('');
 show('log','HYDROPHONE &ensp; / &ensp; 0'+(i+1),'航海日志',
  '<div class="records">'+buttons+'</div>'+panelArt(i)+'<p class="story">'+LEGEND[i][1]+'<br>'+LEGEND[i][2]+'</p>'+
  '<p style="font-size:13px">日志会保留历次收集的回声。单次航程集齐四枚，会听见另一段结局。</p>',[['返回',back,true]],back,'wide');
 for(let j=0;j<4;j++)$('tab'+j).onclick=()=>archive(back,j);
 replay();playRecord(i)
}
function illustrate(){
 const c=$('specimen');if(!c)return;
 const t=clockTime,k=recordIndex,e=c.getContext('2d'),color=TINT[k];
 e.save();e.scale(2,2);
 e.fillStyle='#03131e';e.fillRect(0,0,460,123);
 let z=e.createRadialGradient(229,61,5,229,61,204);
 z.addColorStop(0,color+'40');z.addColorStop(1,color+'00');e.fillStyle=z;e.fillRect(0,0,460,123);
 const rand=rng(65);
 for(let j=0;j<65;j++)orb(e,rand()*460,(rand()*123+12300-4*t)%123,rand()*1.1,color+'94');
 const a=playingUntil>t&& !muted;
 e.strokeStyle=color+(a?'b6':'53');e.lineWidth=1.65;e.beginPath();
 for(let j=0;j<116;j++){
  let h=3+rand()*13,amp=a?h*(1+sin(t*7-j*.15))*.95:h*.36;
  e.moveTo(4*j,61-amp);e.lineTo(4*j,61+amp)
 }
 e.stroke();
 drawFauna(e,k,229+sin(t*.51)*14,(k===1?34:62)+sin(t)*3,[232,60,202,159][k],false,t);e.restore();
}
