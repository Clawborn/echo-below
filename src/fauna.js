/* Wandering life. Rigid details are inked once per species, then the fins,
   flukes, filaments and light organs move independently. No external assets. */
(() => {
  'use strict';
  const {sin,cos,PI} = Math;
  const tau = PI * 2;
  const book = new Map();
  function plate(c, key, x, y, w, h, scale, draw) {
    let image = book.get(key);
    if (!image) {
      image = document.createElement('canvas');
      image.width = Math.ceil(w * scale);
      image.height = Math.ceil(h * scale);
      const b = image.getContext('2d');
      b.scale(scale,scale);
      b.translate(-x,-y);
      b.lineJoin = b.lineCap = 'round';
      let seed = 3701;
      draw(b, () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
      book.set(key,image);
    }
    c.drawImage(image,x,y,w,h);
  }
  function shade(c,x,y,u,v,...colors) {
    const g = c.createLinearGradient(x,y,u,v);
    colors.forEach((s,i) => g.addColorStop(i/(colors.length-1),s));
    return g;
  }
  function paint(c,d,fill,stroke,width=1) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
    return p;
  }
  function dot(c,x,y,r,color,ry=r) {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,r,ry,0,0,tau); c.fill();
  }
  function glow(c,x,y,r,rgb,amount=1) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    for(const [pos,intensity] of [[0,1],[.12,.72],[.33,.33],[.66,.1],[1,0]])
      g.addColorStop(pos,'rgba('+rgb+','+(intensity*amount)+')');
    c.fillStyle = g; c.fillRect(x-r,y-r,2*r,2*r);
  }
  function star(c,x,y,s) {
    c.save();
    c.translate(x,y); c.scale(s,s);
    paint(c,'M0 -2.3 Q.15 -.13 1.55 0 Q.11 .1 0 2.3 Q-.1 .1 -1.55 0 Q-.11 -.15 0 -2.3Z','#fff7c3');
    c.restore();
  }
  function hinge(c,x,y,a,sx,sy,fn) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(sx,sy);
    c.translate(-x,-y); fn(c); c.restore();
  }

  // The whale carries a chart of a sky it has never seen.
  function whaleSkin(c,rnd) {
    c.save();
    c.translate(384,-7); c.scale(2.65,1);
    glow(c,0,0,142,'25,218,231',.32);
    c.restore();
    const ridge = 'M78 8 C167 20 222 -12 280 -39 S421 -91 508 -69 C570 -60 608 -25 589 5';
    const back = ridge + ' Q582 18 560 20 C540 62 411 83 324 52 C219 15 164 38 78 21 Z';
    paint(c,'M234 -16 Q277 -49 273 -74 Q287 -65 301 -47 L343 -39 Z',
      shade(c,280,-74,300,-29,'#c6fff1','#2ca5b8b9','#104d72'),'#a1f8ea94',1.3);
    paint(c,'M264 -37 Q306 -82 286 -103 Q313 -82 319 -53 L330 -43Z','#36adb879','#9ff9eb8c',.9);
    c.save();
    c.clip(paint(c,back,shade(c,391,-79,409,69,'#96f7e8','#1c8fa8','#136184f5','#123c63f4','#165d7f','#48b6c6','#ccfff0')));
    glow(c,465,-52,92,'57,219,222',.53);
    // Swept-back striations in the flanks.
    for(let i=0;i<115;i++) {
      const y = (rnd()-.5)*146;
      const b = rnd()*49;
      paint(c,`M${138+rnd()*180} ${y*.52+26} Q${408+rnd()*55} ${y-b} ${515+rnd()*90} ${y+12}`,null,
        rnd()<.5?'#74fff019':'#041a3c14',rnd()*1.4+.35);
    }
    for(let i=0;i<1380;i++) {
      const x = 130 + rnd()*470, y = -78 + rnd()*150, k = rnd()**4;
      dot(c,x,y,.6+k*4,i%3?'#9dfee91e':'#08365f25',.35+k*1.5);
    }
    // The chin and expanding ventral pleats.
    paint(c,'M182 25 C320 -1 353 58 473 25 C523 10 559 14 574 11 Q566 84 391 86 Z',
      shade(c,415,24,421,73,'#0d375927','#318ea8','#83daca','#e1ffea'));
    const folds = shade(c,245,0,443,0,'#a0f5ee00','#acf9efa3','#c4ffed98');
    for(let i=0;i<10;i++) {
      const x = 579-i*8.3, y = 13+i*.65;
      paint(c,`M${x} ${y} C${x-30} ${30+i*4} ${423-i*5} ${41+i*7} 235 ${11+i*1.35}`,null,folds,1.1);
    }
    paint(c,'M491 16 C515 8 549 19 584 9 Q558 21 532 15 Z','#05253b');
    paint(c,'M517 16 Q570 22 580 11',null,'#cfffd482',1);
    paint(c,'M91 9 C194 22 248 -37 363 -58 C307 -33 230 31 102 21 Z',
      shade(c,94,15,321,-15,'#88f7e8bd','#2cdce440','#0c487200'));
    for (let i=0;i<90;i++) {
      const x = 135+rnd()*404;
      const y = 16-57*Math.sin((x-136)*.0067)+rnd()*31;
      dot(c,x,y,.25+(rnd()**4)*1.35,'#fffbd788');
    }
    // Thin branches of a golden asterism.
    const constellations = [
      [[173,16],[210,9],[245,11],[269,-8],[303,0],[347,-17],[372,-4],[406,-30],[452,-21],[480,-39],[523,-19]],
      [[269,-8],[290,-29],[320,-22],[347,-17],[370,-43],[406,-30],[413,-55],[448,-48],[480,-39],[492,-54]],
      [[347,-17],[334,12],[372,-4],[398,6],[419,-6],[452,-21]],
      [[448,-48],[458,-60],[472,-55],[492,-54],[518,-41],[523,-19],[547,-25]]
    ];
    for(const points of constellations) {
      paint(c,'M'+points.map(p=>p.join(' ')).join(' L'),null,'#ffda8680',.83);
      for(const [x,y] of points) {
        glow(c,x,y,8,'251,185,66',.48);
        dot(c,x,y,1.31,'#ffefaa');
      }
    }
    for(let i=0;i<3;i++) {
      c.beginPath();
      c.ellipse(408,-30,30+i*8,12+i*4,-.38,.2,5.5);
      c.strokeStyle='#ffde895a'; c.lineWidth=.7; c.stroke();
    }
    for (const [x,y,s] of [[269,-8,2],[347,-17,2.5],[406,-30,3.7],[480,-39,2.6],[523,-19,2.4]]) {
      glow(c,x,y,14,'255,178,39',.63);
      star(c,x,y,s);
    }
    paint(c,'M474 9 Q490 -4 511 1 Q500 10 474 9Z','#092639');
    glow(c,496,4,18,'255,192,47',.77);
    dot(c,496,4,5,'#ffd56b',3.2);
    dot(c,496.7,3.5,2.2,'#402812');
    dot(c,498,2.1,1.17,'#fff9cd');
    for(let i=0;i<7;i++) {
      dot(c,468-i*6,10+i*1.16,1.8-i*.13,'#ffdc87',.95);
    }
    c.restore();
    paint(c,back,null,'#84f9ddad',1.1);
    paint(c,ridge,null,'#befff6b7',2.1);
    c.globalCompositeOperation='destination-in';
    c.fillStyle=shade(c,80,0,124,0,'#fff0','#ffff');
    c.fillRect(0,-150,770,300);
  }
  function whaleFluke(c) {
    const f = 'M125 12 C88 12 93 -41 7 -64 C35 -42 51 -5 66 8 Q50 51 4 70 C82 65 86 25 125 21Z';
    paint(c,f,shade(c,65,-60,47,73,'#8dfff2','#249bafcb','#0b4768','#1888a7cc','#c0ffdb'),'#abffedce',1.4);
    for(let i=0;i<7;i++) {
      paint(c,`M${19+i*5} ${-57+i*3} Q${52+i*4} -28 86 13 Q${66+i*3} 47 ${14+i*6} ${67-i*2}`,null,'#6ad7d373',1);
    }
    paint(c,'M48 -32 C77 3 69 13 118 17 Q80 20 32 58 Q94 9 48 -32','#91ecdb45');
    for(let i=0;i<11;i++) dot(c,53+i*4,39-i*2,1.15,'#ffecac');
  }
  function whaleFin(c) {
    const d = 'M435 20 C421 5 384 20 352 43 C326 62 290 107 215 117 Q298 129 379 86 Q420 70 435 20Z';
    paint(c,d,shade(c,384,19,396,100,'#115377','#116c86','#1889a0e6','#44c5bfba','#acfff7a6'),'#88faf0a5');
    for(let i=0;i<10;i++) {
      paint(c,`M${386+i*4} ${31+i*.3} Q${325+i*6} ${88+i*1.8} ${238+i*6} ${116-i*.2}`,null,'#8bfff25d',.92);
    }
    paint(c,'M425 45 Q392 112 236 119 Q312 127 379 86 Q418 64 425 45Z','#ccfff3ac');
    for(let i=0;i<22;i++) dot(c,253+i*7,113-i*i*.117,1.7+i*.02,'#b6ffdc8f',.9);
    for(let i=0;i<17;i++) dot(c,276+i*8,103-i*3,1.21,'#ffe9a1');
  }
  function whale(c,t) {
    const a = sin(t*1.39);
    c.translate(-300,sin(.77*t)*6);
    hinge(c,110,16,.3*a,1,1,b=>plate(b,'fluke',0,-69,129,144,1.5,whaleFluke));
    hinge(c,426,18,.25*cos(t*1.36)-.21,.8,.82,b=>{
      b.globalAlpha*=.66;
      plate(b,'petal',209,6,235,122,1.5,whaleFin);
    });
    plate(c,'whale',5,-149,760,287,1.5,whaleSkin);
    for(let j=0;j<5;j++) {
      const line = new Path2D();
      for(let i=0;i<=28;i++) {
        const u=i/28, x=384-u*(290+j*17), y=48+u*(23+j*8-56*u)+sin(7*u+1.4*t+j*.27)*u*18;
        if (!i) line.moveTo(x,y);
        else line.lineTo(x,y);
        if ((i+2*j)%6===3) dot(c,x,y,1.36,'#c9ffe2a6');
      }
      paint(c,line,null,j===2?'#ffe79798':'#97ffe267',j===2?1:.83);
    }
    hinge(c,415,29,.235*cos(t*1.36)+.05,1,.92+.13*a,b=>plate(b,'petal',209,6,235,122,1.5,whaleFin));
    c.save();
    c.globalAlpha *= .52+.43*sin(t*1.97);
    star(c,406,-30,5); star(c,269,-8,3); star(c,480,-39,3.4);
    c.restore();
  }

  // Bell contractions send a progressive wave through the oral arms.
  function bell(c,rnd) {
    glow(c,0,0,112,'138,78,249',.6);
    const shell = 'M-72 19 C-66 -34 -41 -53 0 -53 C43 -54 69 -25 72 19 Q68 29 56 22 Q48 36 33 26 Q22 39 0 29 Q-22 38 -33 26 Q-48 36 -56 22 Q-68 29 -72 19Z';
    c.save();
    c.clip(paint(c,shell,shade(c,0,-54,0,34,'#eccafc','#a987f1d6','#5927a7a0','#46278eca','#b27ef0db','#77f7fd')));
    for(let i=-4;i<=4;i++) {
      const x = i*15;
      paint(c,`M${x*.2} -51 Q${x*1.34} -39 ${x} 25 Q${x*1.15} -31 ${x*.2} -51`,'#fec9ff38','#f8d2ff9e',1.17);
    }
    glow(c,0,6,47,'233,92,254',.91);
    for(let i=0;i<145;i++) {
      const x = rnd()*146-73, y = rnd()*66-52;
      dot(c,x,y,.3+rnd()**4*1.6,i%2?'#e1f4ff94':'#fee4ffa5');
    }
    for(let i=-5;i<=5;i++) {
      const x=i*12;
      dot(c,x,18-x*x*.0018,3.5,'#fec4ff',2);
      dot(c,x,17-x*x*.0018,1.6,'#f9faff',.91);
    }
    c.restore();
    paint(c,shell,null,'#f3ddff',1.52);
    paint(c,'M-61 -17 C-32 -66 35 -66 60 -18 Q16 -65 -61 -17','#fff5ffbc');
    glow(c,-17,-41,31,'243,204,255',.82);
    glow(c,0,25,44,'49,244,253',.8);
    dot(c,0,24,16,'#fffaffbf',3);
  }
  function jelly(c,t) {
    const phase=t*2.47, u = sin(phase);
    c.translate(0,6*cos(phase));
    const sx=1-.12*u, sy=1+.12*u;
    for(let j=0;j<13;j++) {
      const thick = j%3===2;
      const x = (j-6)*8.7*sx, h = 102+27*cos(j*.86)+44*cos(j*2.74);
      const line = new Path2D();
      line.moveTo(x,9);
      for(let i=1;i<=22;i++) {
        const k=i/22, yy=12+k*h, xx=x*(1-.45*k)+sin(phase-yy*.051+j*.48)*k*12+sin(1.22*t-yy*.032)*k*13;
        line.lineTo(xx,yy);
        if(thick) dot(c,xx+sin(i+phase)*3,yy,(1-k)*5+1,'#b285fd9e',h*.04);
        if(i===22 || (i+3*j)%11===0) dot(c,xx,yy,1.27,'#dafffc');
      }
      if (thick) {
        paint(c,line,null,'#747cf747',10);
        paint(c,line,null,'#67ccff52',5);
      }
      paint(c,line,null,thick?'#86fcfffa':'#9cd4fdc2',thick?2.1:1.12);
    }
    c.scale(sx,sy);
    plate(c,'bell',-114,-114,228,228,1.5,bell);
  }

  // A lantern behind a lattice of fossilised ribs.
  function fossilSkin(c,rnd) {
    glow(c,174,-5,114,'241,143,48',.41);
    const fan = 'M106 -9 Q110 -59 169 -81 Q159 -66 171 -30 L211 -83 Q199 -58 225 -32 Z';
    paint(c,fan,shade(c,167,-83,167,-14,'#fce191bf','#e98f4b9d','#98714c23'),'#fff2b8a8');
    for(let j=0;j<5;j++) {
      paint(c,`M${109+j*10} -16 L${125+j*11} ${-54-j*6}`,null,'#ffd989ab',1.74);
    }
    paint(c,'M104 22 Q98 44 61 50 Q106 60 153 33Z M193 29 Q169 99 115 74 Q149 66 152 30Z','#d788568e','#ffd489bd');
    const fish = 'M48 -6 C134 -9 137 -55 214 -46 Q270 -44 311 -5 L282 3 L301 9 Q275 30 240 33 C148 59 140 22 48 7Z';
    c.save();
    c.clip(paint(c,fish,shade(c,153,-40,161,44,'#ffcf81','#a46437','#502831','#2c192b','#6a4240','#fcc072')));
    for(let i=0;i<550;i++) {
      dot(c,69+rnd()*240,rnd()*99-50,.35+rnd()*1.2,i%2?'#fdb24a47':'#5739296b');
    }
    glow(c,175,1,71,'255,161,36',.81);
    glow(c,185,6,23,'255,228,108',.97);
    for(let i=0;i<12;i++) {
      const x = 58+i*15.3, r = 10+sin(i*.117)*38;
      const d = `M${x} -5 C${x-6} ${-r} ${x+18} ${-r-6} ${x+21} ${-r+3} C${x-1} -5 ${x+31} ${r-10} ${x-6} ${r} Q${x+12} ${r*.42} ${x} -5 Z`;
      paint(c,d,shade(c,x,-r,x+7,r,'#fffaad','#ca873d','#fff9c0','#ef9442','#ffe3ac'),'#fbce7994',1.14);
      dot(c,x+3.3,1,3.8,'#ffda89');
      dot(c,x+3.3,1,1.45,'#fff8c0');
    }
    paint(c,'M59 0 H230',null,'#fff6ba',1.6);
    paint(c,'M217 -46 Q243 4 211 49 L318 23 L319 -26Z',
      shade(c,259,-42,269,34,'#fedda8','#b48145','#593029','#8d5531','#ffd587'),'#ffe489',2);
    for(let i=0;i<3;i++) paint(c,`M${219+i*7} -35 Q${261+i*3} 9 ${214+i*6} 36`,null,'#ffd67ea3',2.63);
    paint(c,'M248 -17 Q262 -33 277 -20 L295 -11 Q267 -14 256 -5 Z','#542520');
    glow(c,265,-17,17,'255,144,29',.91);
    dot(c,265,-17,5,'#fff6a0');
    dot(c,266,-17,2.6,'#6a2e15');
    paint(c,'M253 6 Q272 0 293 3 L290 9 Z','#2a1720');
    c.restore();
    paint(c,fish,null,'#ffe79c',1.7);
    for(let i=0;i<8;i++) dot(c,150+i*9,-43+((i-6)**2)*.29,1.7,'#ffe390');
    star(c,172,0,3.8);
  }
  function fossilTail(c) {
    const d='M64 1 Q22 -46 0 -45 Q19 -10 14 5 Q16 24 6 38 Q32 34 64 1Z';
    paint(c,d,shade(c,32,-45,35,38,'#f3cc68bd','#d3964a8e','#a85c39a6','#ffc165ac'),'#ffe79c',1.58);
    for(let i=0;i<7;i++) paint(c,`M54 1 L${10+8*sin(i*.46)} ${-37+i*11}`,null,'#fff3a2bc',1.48);
  }
  function fossil(c,t) {
    c.translate(-157,sin(1.5*t)*3);
    hinge(c,57,1,.2*sin(4*t),1,.9+.1*cos(4*t),b=>plate(b,'amber-tail',-3,-50,73,93,1.5,fossilTail));
    plate(c,'amber',35,-122,287,239,1.5,fossilSkin);
    hinge(c,226,15,.19*sin(3.65*t),1,1,b=>{
      paint(b,'M225 11 Q199 45 145 56 Q197 66 225 32 Z','#df923fb7','#ffe587',1.56);
      paint(b,'M221 19 Q206 41 167 55',null,'#ffe7a3c7',1.3);
    });
  }

  // Furnace rays trail sparks from both tips of their wings.
  function mantaWing(c,rnd) {
    const d = 'M119 1 C186 18 208 101 74 120 C109 102 135 75 121 46 Q99 81 59 80 Q99 63 96 41 Q90 10 119 1 Z';
    c.save();
    c.clip(paint(c,d,shade(c,164,11,92,123,'#381831','#902229','#eb3521','#ffad22','#fff1af')));
    for(let j=0;j<13;j++) {
      const x=112+j*2.5;
      paint(c,`M${x} 13 Q${123+j*9} 70 ${61+j*4} ${110+j*2}`,null,j%3?'#ff9f399e':'#5a102cb2',1.74);
    }
    for(let j=0;j<60;j++) dot(c,84+rnd()*96,14+rnd()*87,.47+rnd()*2,'#ffef8e8c');
    c.restore();
    paint(c,d,null,'#ffc24c',1.66);
    paint(c,'M149 24 C184 52 160 107 76 119 Q194 75 149 24Z','#fff2a6');
    glow(c,99,109,40,'255,81,9',.56);
  }
  function mantaSkin(c,rnd) {
    glow(c,165,0,119,'242,42,6',.47);
    const body='M50 0 C92 -8 125 -39 165 -37 Q190 -38 248 -25 Q224 -21 225 -15 C258 -12 250 7 228 14 Q235 22 255 21 C188 43 161 42 134 31 Q96 4 50 0Z';
    paint(c,body,shade(c,179,-38,182,38,'#fd381c','#852032','#2e1326','#691827','#d93418','#ffb237'),'#fd982d',1.7);
    glow(c,191,5,46,'255,96,10',.55);
    for(let i=0;i<7;i++) {
      const x=114+i*11;
      paint(c,`M${x} -9 Q${x+17} 3 ${x} 16 Q${x+8} 5 ${x} -9`,'#fe992b');
    }
    for(let i=0;i<43;i++) dot(c,133+rnd()*74,rnd()*46-23,rnd()*1.3,'#ff9f21c9');
    paint(c,'M91 -12 Q162 -54 243 -25 Q173 -38 91 -12 M135 31 Q195 41 251 22 Q185 49 135 31','#ffe691');
    for(const y of [-16,13]) {
      glow(c,211,y,21,'255,133,5',.89);
      dot(c,211,y,5,'#ffeb7b',2.24);
      dot(c,212,y,2.33,'#fffee2',1.7);
    }
  }
  function manta(c,t) {
    c.translate(-142,6*cos(t*2.81));
    for(let i=0;i<3;i++) {
      const line = new Path2D();
      line.moveTo(117,0);
      for(let j=1;j<=16;j++){
        const k = j/16;
        line.lineTo(117-k*136, k*(sin(t*3.6-k*8+i*.38)*14+(i-1)*10));
      }
      paint(c,line,null,'#ff742993',4.88-i);
      paint(c,line,null,'#ffda61cc',1.4);
    }
    for(let j=0;j<19;j++) {
      const p=(j*.615+t*.47)%1;
      dot(c,111-p*164,cos(j*4)*67*sin(p*PI),.3+1.7*(1-p),'#ffb143b0');
    }
    const u=sin(t*2.81);
    const wing=b=>plate(b,'fire-fin',50,-5,151,157,1.5,mantaWing);
    hinge(c,126,4,u*.23,1,-.62+.34*u,wing);
    plate(c,'fire',36,-122,252,245,1.5,mantaSkin);
    hinge(c,126,4,.16-u*.23,1,.63+.33*u,wing);
  }
  function minnowSkin(c) {
    glow(c,51,0,38,'77,244,255',.34);
    paint(c,'M14 0 Q41 -25 73 -1 Q47 21 14 0Z',shade(c,48,-12,48,11,'#d7ffed','#48b7cc','#a7fae7','#fbffe6'),'#89f9f1',1);
    paint(c,'M17 0 Q39 -5 66 -2 Q37 -2 17 0 M47 -10 L27 -14 L33 -7','#defec4');
    dot(c,61,-3,3,'#0a4267');
    dot(c,62,-4,1.44,'#e7fec4');
  }
  function minnow(c,t) {
    c.translate(-36,1.5*sin(t*6.05));
    const y=sin(t*11.23)*5;
    c.fillStyle='#9af2e6c9';
    c.beginPath(); c.moveTo(18,0); c.lineTo(0,y-11); c.lineTo(4,y); c.lineTo(0,y+11); c.fill();
    plate(c,'minnow',10,-39,80,78,1,minnowSkin);
  }

  const life = [whale,jelly,fossil,manta,minnow], size = [600,144,311,274,73];
  window.drawFauna = (ctx,kind,x,y,width,flipLeft=false,t=0) => {
    if (!life[kind] || !(width>0)) return;
    const s = width / size[kind];
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(flipLeft?-s:s,s);
    ctx.lineJoin = ctx.lineCap = 'round';
    life[kind](ctx,t);
    ctx.restore();
  };
})();
