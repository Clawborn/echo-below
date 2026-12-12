/* Field objects. Each plate is painted at first sight, with moving parts
   kept on separate pivots. All five objects use a nominal radius of 100. */
(() => {
  'use strict';
  const {sin,cos,PI} = Math, tau=2*PI;
  const atlas=new Map();
  function layer(c,id,angle,paint,extent=132,scale=1) {
    let tile=atlas.get(id);
    if(!tile) {
      tile=document.createElement('canvas');
      tile.width=tile.height=2*Math.ceil(scale*extent);
      const b=tile.getContext('2d');
      b.translate(tile.width/2,tile.height/2); b.scale(scale,scale);
      b.lineCap=b.lineJoin='round';
      let seed=7541;
      paint(b,()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      atlas.set(id,tile);
    }
    c.save(); c.rotate(angle);
    c.drawImage(tile,-extent,-extent,extent*2,extent*2);
    c.restore();
  }
  function ink(c,p,fill,stroke,w=1) {
    if(typeof p==='string') p=new Path2D(p);
    if(fill){c.fillStyle=fill; c.fill(p);}
    if(stroke){c.strokeStyle=stroke; c.lineWidth=w; c.stroke(p);}
    return p;
  }
  function circle(c,x,y,r,fill,stroke,w) {
    const p=new Path2D(); p.arc(x,y,r,0,tau);
    return ink(c,p,fill,stroke,w);
  }
  function color(g,colors) {
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    return g;
  }
  function wash(c,x,y,u,v,...colors) {
    return color(c.createLinearGradient(x,y,u,v),colors);
  }
  function halo(c,x,y,r,...colors) {
    const g=color(c.createRadialGradient(x,y,0,x,y,r),colors);
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function radial(c,n,f) {
    c.save();
    for(let i=0;i<n;i++){f(i);c.rotate(tau/n);}
    c.restore();
  }
  function brush(c,x,y,size) {
    c.save(); c.translate(x,y); c.scale(size,size);
    ink(c,'M0 -1.6 Q.09 -.15 1 0 Q.1 .12 0 1.6 Q-.1 .16 -1 0 Q-.14 -.08 0 -1.6','#fffde6');
    c.restore();
  }
  function sparks(c,t,n,tint,extent=1) {
    c.save(); c.scale(extent,extent);
    const alpha=c.globalAlpha;
    for(let i=0;i<n;i++){
      const u=(t*.22+i*.618034)%1;
      const x=sin(i*13.45)*100+cos(u*4+i)*8, y=110-u*258;
      c.globalAlpha=alpha*sin(u*PI);
      if(i%5) circle(c,x,y,1.28+i%3*.56,tint);
      else brush(c,x,y,3+sin(t*5+i)*2);
    }
    c.restore();
  }

  // Sun compasses have a rotating graduated limb and a stationary jewel.
  const gold=['#fffbc8','#ffd15b','#bc711d','#613b1c','#372416','#ffe490','#ffab19','#ff9b1700'];
  const jade=['#caf9ea','#50c4b3','#36868e','#18555d','#102e39','#67d4c3','#0c897f','#11888700'];
  function brass(c,k) {
    halo(c,0,0,178,k[6]+'87',k[6]+'52',k[7]);
    circle(c,0,0,81,'#061d24ca',k[3],9);
    const metal=wash(c,-21,-91,41,93,k[0],k[2],k[3],k[1],k[2],k[5],k[3]);
    circle(c,0,0,82,null,metal,12);
    circle(c,0,0,86,null,k[1],2);
    circle(c,0,0,77,null,k[0],1.4);
    circle(c,0,0,71,null,k[2],2);
    circle(c,0,0,52,null,metal,3);
    radial(c,8,i=>{
      if(!(i%2)) {
        ink(c,'M-16 -76 L0 -102 L16 -76 L0 -59Z',k[4],k[1],2);
        ink(c,'M0 -99 L13 -76 L0 -77 L-11 -72Z',metal);
        ink(c,'M0 -96 L-12 -76 L-2 -82Z',k[0]);
        circle(c,0,-76,6,k[4],k[0],1.6);
        circle(c,0,-76,3,k[5]);
      } else {
        ink(c,'M-7 -81 L0 -94 L7 -81 L0 -73Z',k[3],k[1],2);
        ink(c,'M0 -93 L4 -82 L0 -79 L-4 -82Z',k[5]);
      }
    });
    radial(c,32,i=>{
      if(i%4) circle(c,0,-82,1.5,k[0]);
    });
  }
  function dial(c,k) {
    radial(c,48,i=>{
      const h=i%4?6:14;
      ink(c,`M0 -68 v${h}`,null,i%4?k[5]:k[0],i%4?1.7:3.1);
    });
    radial(c,4,()=>{
      ink(c,'M0 -61 Q31 -45 61 0 L49 -12 Q32 -40 0 -61Z',k[1]+'8a',k[1],1.5);
      circle(c,0,-52,4,k[4],k[1],1.7);
      circle(c,0,-52,2,k[0]);
    });
    circle(c,0,0,43,null,k[5],1.3);
  }
  function jewel(c,k) {
    halo(c,0,0,85,k[0],k[6]+'bf',k[6]+'41',k[7]);
    ink(c,'M0 -40 L25 0 L0 40 L-25 0Z',k[5],k[0],2.3);
    ink(c,'M0 -39 L25 0 L0 11Z',k[1]);
    ink(c,'M0 39 L25 0 L0 11Z',k[2]);
    ink(c,'M0 39 L-24 0 L0 11Z',k[6]);
    ink(c,'M0 -29 L13 0 L0 24 L-13 0Z',k[0]);
    halo(c,0,0,24,k[0],k[0]+'85',k[7]);
  }
  function beacon(c,t,used) {
    const k=used?jade:gold;
    if(used) c.globalAlpha*=.73;
    layer(c,'compass'+used,0,b=>brass(b,k),180);
    layer(c,'dial'+used,t*(used?.09:.44),b=>dial(b,k),73);
    c.save(); c.translate(0,4*sin(2.8*t));
    const p=1+sin(t*3.1)*.06;
    c.scale(p,p);
    layer(c,'jewel'+used,0,b=>jewel(b,k),86);
    c.restore();
    if(!used){
      sparks(c,t,18,'#ffdb7e',1.15);
      brush(c,-56,-61,7+sin(t*3)*4);
      brush(c,63,58,5+cos(t*3)*3);
    }
  }

  // Broken megaliths. Each wedge has an inner bevel, an irregular split
  // across the top face, and an inscription carved into its own local axes.
  function stones(c,rnd,awake) {
    const glyph=awake?'#ffe592':'#73dcf8';
    const light=awake?'#ffb119':'#2edbfa';
    halo(c,0,0,152,'#05172600','#05172635',light+'3c',light+'00');
    circle(c,0,0,65,null,light+'42',7);
    circle(c,0,0,65,null,glyph,1.3);
    radial(c,16,i=>{
      c.save();
      c.translate(0,-(i===14?10:i===2?7:rnd()*3));
      c.rotate((i===14?-.22:i===2?.17:0)+(rnd()-.5)*.08);
      const r=94+rnd()*6;
      const k=i===14||i===2?3:0;
      const brace=i%4===0;
      const silhouette=`M${-15+k} ${-r} l6 -2 7 1 3 -2 h9 l${7-k} 5 L${13-k} -70 l-4 3 h-18 l-4 -4 L${-17+k} ${-r+3}Z`;
      c.save(); c.translate(-2,5);
      ink(c,silhouette,'#03121f','#071520',2);
      c.restore();
      const slab=wash(c,-5,-r,1,-66,brace?'#5a827f':'#476e70','#173442','#0d2533','#163a45',awake?'#76542a':'#257386');
      const shape=ink(c,silhouette,slab,'#08212e',1.2);
      c.save(); c.clip(shape);
      for(let p=0;p<48;p++){
        const x=36*rnd()-18, y=-r+rnd()*30;
        ink(c,`M${x} ${y} l${rnd()*6} -1 l${rnd()*3} ${rnd()*4}Z`,p%2?'#001a265e':'#62968235');
      }
      ink(c,`M-18 ${-r} l10 1 4 -2 7 3 8 -2 4 4 4 2`,null,'#9adcc8bd',2.7);
      ink(c,`M${-11+k} ${-r} l3 5 -4 6 3 3 -3 7 5 7`,null,'#041723',1.1);
      ink(c,`M${-17+k} ${-r} L-10 -70 L-16 -84Z`,'#79bbb284');
      ink(c,'M-14 -72 L-8 -71 H9 L14 -73 L14 -68 L-10 -65Z',light+'6e');
      ink(c,'M-13 -70 L-8 -68 L8 -68 L13 -70',null,glyph,1.05);
      halo(c,0,-81,15,light+'8c',light+'35',light+'00');
      c.translate(0,-82);
      c.rotate(PI*.25*i);
      circle(c,0,0,brace?5:3.7,null,glyph,1.22);
      circle(c,0,0,brace?2:1.24,glyph);
      if(i%3===0) ink(c,'M-9 0 H-4 M4 0 H9 M0 -9 V-5 M0 5 V9',null,glyph,1);
      else if(i%3===1) ink(c,'M-7 -4 V4 M7 -4 V4 M0 -9 V-4 M0 4 V9 M-2 7 H2',null,glyph,1);
      else ink(c,'M-8 -2 L0 -9 L8 -2 M0 4 V10 M-4 7 H4',null,glyph,1);
      c.restore();
      if(brace) {
        ink(c,'M-14 -97 L-7 -103 H6 L14 -97 L10 -94 H-10Z','#183a3c','#5c9187',.9);
        ink(c,'M0 -102 L4 -98 L0 -95 L-4 -98Z',glyph);
      }
      c.restore();
    });
  }
  function swirl(c,rnd) {
    halo(c,0,0,99,'#fffdf2','#ffd475','#d25b13','#7e3115','#582617bf','#f1932f18','#f1932f00');
    for(let i=0;i<180;i++) {
      c.save();
      c.rotate(rnd()*tau);
      const rad=8+rnd()*54;
      const q=new Path2D();
      for(let j=0;j<40;j++) {
        const a=j*.075, r=rad*(1-j/53);
        q.lineTo(r*cos(a),r*sin(a));
      }
      ink(c,q,null,i%3?'#fff2a947':'#ff872341',rnd()*2.9+.37);
      c.restore();
    }
    radial(c,7,i=>{
      c.save(); c.rotate(rnd()*.39);
      const s=.65+rnd()*.35;
      c.scale(s,s);
      ink(c,'M0 -63 C78 -60 75 21 25 33 Q-4 39 -15 18 C14 43 55 19 45 -16 Q38 -54 0 -63Z','#ffdd7d74','#fff7b999',1);
      c.restore();
    });
    halo(c,0,0,42,'#fffffb','#fff9b7fa','#ffbc4ea3','#ffb21900');
    circle(c,0,0,61,null,'#ffdf84',1.6);
  }
  function gate(c,t,open) {
    layer(c,'stones'+open,0,(b,r)=>stones(b,r,open),154,1.5);
    if(open) {
      layer(c,'swirl',-t*1.47,swirl,104,1.5);
      c.save();
      c.rotate(-t*.88);
      for(let i=0;i<38;i++){
        const u=(.42*t+i*.377)%1;
        const a=i*2.4-u*2.87, r=88-u*74;
        circle(c,r*cos(a),r*sin(a),1.2*sin(PI*u)+.07,'#fff7bf');
      }
      c.restore();
      brush(c,0,0,12+sin(3*t)*4);
    } else {
      c.save(); c.rotate(.13*t);
      c.setLineDash([3.8,5]);
      circle(c,0,0,60,null,'#86f5ffb8',.94);
      c.restore();
    }
  }

  const fire=['#ff1a35','#ff7933','#ffe3ad','#ff4856','#530b28','#220d24'];
  const frost=['#178afb','#56e1ff','#d8ffff','#70cced','#163551','#10293b'];
  function spines(c,rnd,k,stun) {
    halo(c,0,0,130,k[0]+'ce',k[0]+'61',k[0]+'00');
    radial(c,22,i=>{
      c.save();
      c.translate(0,-35);
      c.rotate((rnd()-.5)*.29+(stun?.82:.07));
      const h=stun?23+rnd()*9:i%2?30+rnd()*15:50+rnd()*15;
      const d=`M-10 5 Q-4 -10 0 ${-h} Q5 -10 11 4 L3 -3Z`;
      ink(c,d,wash(c,0,5,0,-h,k[5],k[4],k[0],k[1]),k[3],1.2);
      ink(c,`M-5 -6 L0 ${-h} L-1 ${-h*.45}Z`,k[2]);
      if(!(i%2)) {
        halo(c,0,-h+3,15,k[1]+'e6',k[0]+'6a',k[0]+'00');
        circle(c,0,-h+2,1.7,k[2]);
      }
      c.restore();
    });
  }
  function husk(c,rnd,k) {
    circle(c,0,0,46,k[5],k[0],2);
    radial(c,11,()=>{
      const h=38+rnd()*15;
      ink(c,`M-15 -27 Q-18 ${-h} 0 ${-h} Q12 ${-h} 15 -22 L5 -18Z`,
        wash(c,0,-h,9,-22,k[4],k[5],'#040b14'),k[3]+'98',1);
      circle(c,1,-h+7,2.4,k[3]);
      circle(c,5,-h+11,1.35,k[1]);
      ink(c,`M-9 ${-h+8} L-6 ${-h+4} L-9 -25 L-12 -27Z`,k[3]+'a1');
    });
    circle(c,0,0,30,'#050815',k[0],1.65);
    halo(c,0,0,46,k[0]+'f0',k[0]+'84',k[0]+'00');
  }
  function mine(c,t,stun) {
    const k=stun?frost:fire;
    const pulse=stun?.87:.96+.04*sin(t*4.3);
    c.save(); c.scale(pulse,pulse);
    layer(c,'spines'+stun,sin(t*.74)*.29,(b,r)=>spines(b,r,k,stun));
    c.restore();
    layer(c,'husk'+stun,-.13*sin(t*1.4),(b,r)=>husk(b,r,k),56);
    c.save();
    c.scale(1,stun?.13:1-Math.max(0,cos(t*1.48))**128*.87);
    ink(c,'M-26 0 Q0 -34 26 0 Q0 34 -26 0',k[1],k[0],3);
    circle(c,0,0,13,k[2]);
    c.translate(5*sin(.86*t),0);
    ink(c,'M0 -15 Q11 1 0 15 Q-11 1 0 -15',k[5]);
    circle(c,4,-6,3,'#fff');
    c.restore();
  }

  // Ribbed spiral. The shell grows exponentially with each revolution.
  function shell(c,rnd) {
    halo(c,0,0,161,'#e9bcff','#b25ceb98','#d48cff00');
    c.save(); c.translate(-12,-6);
    const spiral=a=>{
      const r=7*Math.exp(a*.192);
      return [r*cos(a),r*sin(a)];
    };
    const outside=new Path2D();
    for(let i=0;i<=110;i++) outside.lineTo(...spiral(i*.124));
    outside.bezierCurveTo(35,51,15,21,8,11);
    outside.closePath();
    ink(c,outside,wash(c,-39,-74,22,76,'#fbeaff','#c992ff','#7727aa','#c683ff'),'#f7cdff',4);
    for(let i=0;i<45;i++){
      const a=i*.303;
      const [x,y]=spiral(a), [xx,yy]=spiral(a+.303);
      const [u,v]=spiral(a-tau),[uu,vv]=spiral(a+.303-tau);
      const scale=.38;
      const d=new Path2D();
      d.moveTo(u,v);
      d.quadraticCurveTo(x*.72+y*scale,y*.72-x*scale,x,y);
      d.lineTo(xx,yy);
      d.quadraticCurveTo(xx*.72+yy*scale,yy*.72-xx*scale,uu,vv);
      d.closePath();
      ink(c,d,wash(c,u,v,x,y,'#53237a','#ac59de','#efbcff','#eba4fc','#ffecff'),'#f5dbffb7',1.67);
      if(i>22) circle(c,x*.91,y*.91,2.24,'#fff4ff');
    }
    ink(c,'M11 13 Q46 18 73 96 Q21 76 11 13Z','#4e186a','#f8dcff',3);
    halo(c,44,51,43,'#fbecff','#f28bffb3','#f28bff00');
    circle(c,44,51,14,'#fff2ff','#ffccfd',2);
    halo(c,0,0,29,'#fbeaff','#fc99ffaf','#de71ff00');
    c.restore();
  }
  function memory(c,t) {
    c.translate(0,sin(2.15*t)*6);
    layer(c,'shell',-.21+.14*sin(t*1.4),shell,162);
    sparks(c,t,12,'#fbdfff');
    brush(c,39,37,8+4*sin(t*3));
  }
  function ice(c) {
    halo(c,0,0,179,'#c4ffff','#20dfff9d','#167dff00');
    function shard(x,y,scale,a) {
      c.save(); c.translate(x,y); c.rotate(a); c.scale(scale,scale);
      ink(c,'M-42 -38 L0 -95 L44 -41 L36 33 L0 79 L-38 43Z',
        wash(c,0,-95,0,76,'#faffff','#4ad4ff','#1174c7','#80fff8'),'#e1ffff',4.5);
      ink(c,'M0 -94 L-41 -38 L-13 -19 L21 -49Z','#b5ffff');
      ink(c,'M-41 -38 L-13 -19 L-6 35 L-37 43Z','#2493df');
      ink(c,'M21 -49 L44 -41 L36 33 L11 20Z','#074f9f');
      ink(c,'M-13 -19 L21 -49 L11 20 L-6 35Z','#6beaff');
      ink(c,'M-37 43 L-6 35 L11 20 L36 33 L0 79Z','#16c6ff');
      ink(c,'M-41 -38 L-13 -19 L21 -49 L44 -41 M-13 -19 L-6 35 L0 79 M11 20 L21 -49',null,'#efffff',3.6);
      c.restore();
    }
    shard(41,29,.6,.65);
    shard(-42,35,.52,-.48);
    shard(0,0,1,.12);
  }
  function crystal(c,t) {
    c.translate(0,6*sin(3*t));
    layer(c,'ice',.11*sin(t*2),ice,180,.75);
    brush(c,-21,-35,15+9*sin(t*3.14));
  }

  const render={beacon,gate,mine,memory,crystal};
  window.drawRelic=(ctx,kind,x,y,radius,t=0,state=0)=>{
    if(!(radius>0)||!Object.hasOwn(render,kind)) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(radius*.01,radius*.01);
    ctx.lineJoin=ctx.lineCap='round';
    render[kind](ctx,t,!!state);
    ctx.restore();
  };
})();
