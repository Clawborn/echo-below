/* Local geology. Stone and growth are painted once per seam and shared across the field. */
(() => {
  'use strict';
  const {PI, sin, cos} = Math;
  const shelves = new Map();
  // Deep shadow, rock face, exposed plane, rim light and fluorescence.
  const palette = [
    ['#010d16', '#092532', '#195166', '#69d8de', '#24f9ee'],
    ['#09081a', '#211936', '#4f396d', '#bd8feb', '#f78bff'],
    ['#060f13', '#192827', '#545137', '#f2c275', '#ffbf52'],
    ['#100b16', '#291b22', '#63302c', '#ed6944', '#ff3b11']
  ];
  function makeRock(k, variant, fragile) {
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = 512;
    const g = sheet.getContext('2d');
    g.scale(2,2);
    g.translate(128,128);
    g.lineJoin = g.lineCap = 'round';
    let state = 5315 + (variant + 1) * 93503 + k * 2879 + (fragile ? 3131 : 0);
    const rand = () => (state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296;
    const between = (a,b) => a + (b-a) * rand();
    const [deep, face, plane, rim, light] = palette[k];
    const gradient = (x,y,u,v,...colors) => {
      const grad = g.createLinearGradient(x,y,u,v);
      colors.forEach((col,i) => grad.addColorStop(i/(colors.length-1),col));
      return grad;
    };
    function poly(pts, fill, stroke, thickness = 1) {
      g.beginPath();
      g.moveTo(...pts[0]);
      for(let i=1; i<pts.length; i++) g.lineTo(...pts[i]);
      if (fill) {
        g.closePath(); g.fillStyle = fill; g.fill();
      }
      if (stroke) {
        g.lineWidth = thickness; g.strokeStyle = stroke; g.stroke();
      }
    }
    const line = (pts, c, width) => poly(pts,null,c,width);
    function dot(x,y,r,c,ry = r) {
      g.beginPath();
      g.ellipse(x,y,r,ry,0,0,2*PI);
      g.fillStyle = c; g.fill();
    }
    function glow(x,y,r,c) {
      const fog = g.createRadialGradient(x,y,0,x,y,r);
      fog.addColorStop(0,c+'9a'); fog.addColorStop(.37,c+'40'); fog.addColorStop(1,c+'00');
      g.fillStyle = fog; g.fillRect(x-r,y-r,2*r,2*r);
    }
    const polar = (a,r) => [r*cos(a),r*sin(a)];
    const count = 31, shell = [];
    for(let n=0; n<count; n++) {
      const a = (n+rand()*.32)*2*PI/count;
      const r = between(94.7,106);
      shell.push(polar(a,r));
      const step = a + between(.06,.125);
      shell.push(polar(step,r+between(-1.5,1)));
      shell.push(polar(step+.022,between(94,106)));
    }
    poly(shell, deep, deep, 2);
    g.save();
    g.clip();
    // Tilted, sheared plates with broken edges. Vary bedding between neighboring stones.
    g.save();
    g.rotate(k === 3 ? 1.44+rand()*.23 : between(-.8,.6));
    const pitch = between(-.48,.43);
    g.transform(1,0,pitch,1,0,0);
    for(let y=-122; y<112;) {
      const h = between(15,44), base = y+h;
      for(let x=-180; x<163;) {
        const w = between(20,74), end = x+w;
        const a = y-between(2,12), b = y-between(0,8), mid = x + between(.26,.71)*w;
        const border = [[x-3,a+3],[x+w*.22,a],[mid,b+3],[end-7,b-1],[end,b+2]];
        const u = between(2,8);
        poly([...border,[end-3,base],[x-3,base]],
          gradient(x,a,x+rand()*42,base+10,rand()<.28 ? plane:face,rand()<.55?deep:face,deep), deep+'aa',1.6);
        poly([...border,[end-5,b+4],[mid-6,b+u+3],[x,a+u+3]],
          rand()<.6 ? plane+'96':rim+'2b');
        poly([[end-7,b],[end+1,b+3],[end-2,base],[end-w*.31,base],[end-10,y+9]],deep+'a1');
        if (rand()<.7) line(border, rim+'4a',between(.4,1.3));
        for(let i=0; i<6; i++) {
          const s = between(x,end-6), z = between(y+1,base-2);
          const d = between(1,16);
          poly([[s,z],[s+d,z+between(-3,1)],[s+d*.4,z+between(.2,4)]],rand()<.65 ? deep+'63':rim+'22');
        }
        if(rand()<.5) line([[mid-3,b+4],[mid+1,y+8],[mid-5,y+15],[mid-2,base]],deep+'ae',between(.5,1.6));
        x = end;
      }
      y = base;
    }
    for(let i=0; i<1150; i++) {
      const x = between(-102,102), y = between(-102,102), w = .4+rand()**3*5;
      g.fillStyle = rand()<.57 ? deep+'92':rim+'24';
      g.fillRect(x,y,w,rand()*1.9+.2);
    }
    g.restore();
    // Inner mass falls off into black. A cool bounced light still catches the lower rim.
    const shadow = g.createRadialGradient(-7,20,7,0,8,111);
    shadow.addColorStop(0,deep+'bd'); shadow.addColorStop(.53,deep+'86');
    shadow.addColorStop(.83,deep+'54'); shadow.addColorStop(1,deep+'00');
    g.fillStyle = shadow; g.fillRect(-115,-115,230,230);
    g.fillStyle = gradient(0,-105,0,102,plane+'53',deep+'05',deep+'4a',deep+'90');
    g.fillRect(-115,-115,230,230);
    // Hairline fractures across the major slabs.
    for(let i=0; i<11; i++) {
      const angle=between(0,2*PI), pts=[polar(angle,108)];
      for(let j=0; j<6; j++) pts.push(polar(angle+between(-.11,.11),97-j*between(7,13)));
      line(pts,deep+'eb',between(.8,2.4));
      line(pts.slice(0,3),plane+'a6',.75);
    }
    for(let i=0; i<shell.length; i++) {
      const a=shell[i], b=shell[(i+1)%shell.length];
      const f=between(.81,.97), l=between(.81,.98);
      const hi = a[1]<-35 || (k===3 && a[1]>44);
      const shift=between(-11,9);
      poly([a,b,[b[0]*l+shift,b[1]*l],[a[0]*f+shift*.6,a[1]*f]],
        hi ? (rand()<.49 ? plane+'85':rim+'2c') : (rand()<.6?deep+'99':plane+'55'));
      if(rand()<.62) line([a,b],hi ? rim+'ba':rim+'47',between(.5,1.7));
      if (hi && rand()<.52) {
        for(let j=0; j<9; j++) {
          const s=rand(), t=between(.91,1.02);
          dot((a[0]*s+b[0]*(1-s))*t,(a[1]*s+b[1]*(1-s))*t,between(.3,1.3),rim+'56');
        }
      }
    }
    if (fragile) {
      // Mineral inclusions band the fault. Keep the main branching gold crack readable at 70 px.
      g.save();
      g.rotate(between(-.74,.74));
      if (variant%2) g.scale(-1,1);
      const top = between(-30,30);
      const fault=[[top,-114],[top+16,-76],[-3,-51],[15,-34],[-10,0],[13,17],[-8,51],[4,64],[-28,109]];
      const branches = [
        [[-10,0],[-33,-11],[-56,5],[-79,-2],[-111,17]],
        [[13,17],[29,6],[45,11],[60,-11],[78,-16],[105,-47]],
        [[-8,51],[-36,45],[-49,56],[-78,51],[-92,73]],
        [[15,-34],[42,-45],[48,-62],[63,-64],[75,-84]]
      ];
      for (const coarse of [fault,...branches]) {
        const size = coarse===fault ? 1 : between(.35,.63);
        const pts=[coarse[0]];
        for (let j=1; j<coarse.length; j++) {
          const [x,y]=coarse[j-1], [u,v]=coarse[j], f=between(.31,.71);
          pts.push([x+(u-x)*f+between(-5,5),y+(v-y)*f+between(-5,5)],coarse[j]);
        }
        line(pts,'#fd791219',28*size);
        line(pts,'#f6761237',17*size);
        line(pts,'#ff912481',8*size);
        line(pts,'#ffb322',4.6*size);
        line(pts,'#fff5ae',2.1*size);
        for(const [x,y] of pts) {
          glow(x,y,14*size,'#ff761e');
          const dx=between(-6,6)*size, dy=between(-7,7)*size;
          poly([[x-1.4*size,y],[x+dx,y+dy],[x+2*size,y+1.5*size]],'#fff6ab');
          if (rand()>.64)
            line([[x,y],[x+dx*2,y+dy*2],[x+dx*2.5,y+dy*4]],'#ffac3ea9',1.1*size);
          for(let j=0; j<2; j++)
            dot(x+between(-10,10), y+between(-8,8), between(.28,1.4)*size, '#ffcf60');
        }
      }
      g.restore();
    }
    if(!fragile && k===3) {
      for(let i=0; i<5; i++) {
        let x=between(-95,95), y=between(16,99);
        const vein=[[x,111]];
        for(let j=0; j<4; j++) {
          vein.push([x,y]);
          x+=between(-9,9); y-=between(0,10);
          vein.push([x,y]);
        }
        line(vein,'#fc270d36',5);
        line(vein,'#de3110ba',1.5);
        line(vein.slice(0,2),'#ff8243',.9);
        glow(vein[0][0],91,26,'#d4230c');
      }
    }
    g.restore();
    // Faceted quartz with a translucent edge, clusters rooted just inside the lip.
    function quartz(h, angle) {
      g.save();
      g.rotate(angle);
      const w=h*between(.12,.23);
      const d=h*.74;
      poly([[-w*.8,2],[-w,-d],[0,-h],[w,-d],[w*.8,1]],
        gradient(0,2,0,-h,'#053440','#0796aa','#18e4ea'), '#86ffff',.7);
      poly([[-w,-d],[0,-h],[w,-d],[0,-d+2]],'#9ffff9');
      poly([[-w,-d],[0,-d+2],[0,2],[-w*.8,2]],'#12778ecb');
      line([[0,-d+2],[0,-2]],'#6afaf1',.7);
      line([[w*.2,-d+3],[w*.76,-d]],'#f0fffa',1);
      g.restore();
    }
    function mushroom(h, angle) {
      g.save();
      g.rotate(angle);
      const w = h*between(.34,.58);
      const y = -h*.72;
      glow(0,y,w*2.4,'#c236ff');
      poly([[-3,1],[-1,y*.55],[-1.8,y],[2,y],[1.3,y*.55],[2.4,0]],gradient(-3,0,2,0,'#542779','#ffacf9','#9137d2'));
      g.beginPath(); g.moveTo(-w,y+1); g.bezierCurveTo(-w*.65,-h*1.15,w*.7,-h*1.15,w,y+1); g.closePath();
      g.fillStyle = gradient(0,-h,0,y,'#f0a5ff','#8933de','#512477'); g.fill();
      g.strokeStyle='#ff9cf7'; g.lineWidth=.7; g.stroke();
      dot(0,y+1,w,'#ed6fff',w*.18);
      line([[-w*.7,y+1],[0,y+2],[w*.56,y+1]],'#fff2ff',.85);
      for(let i=0; i<7; i++) dot(between(-.62,.62)*w,y-between(.4,2.5),between(.3,.8),'#ffe0ff');
      g.restore();
    }
    function fan(x,y,bend,r,depth) {
      const dx=x+sin(bend)*r, dy=y-cos(bend)*r;
      line([[x,y],[dx,dy]],depth<2 ? '#eec371':'#9b743c',depth*.54);
      if (depth>1) {
        fan(dx,dy,bend-between(.12,.58),r*.75,depth-1);
        fan(dx,dy,bend+between(.11,.65),r*.74,depth-1);
      } else dot(dx,dy,.73,'#ffe4a1');
    }
    function fossil(x,y,size) {
      g.save(); g.translate(x,y); g.scale(size,size); g.rotate(between(-1,1));
      const point = (a,r) => [cos(a)*r,sin(a)*r];
      dot(0,0,4.2,'#523b24');
      for(let j=0; j<60; j++) {
        const a=j*.29, r=3.9*Math.exp(a*.102);
        const p=point(a,r*.51), q=point(a-.2,r), u=point(a+.1,r*1.04);
        poly([p,q,u,point(a+.31,r*.54)],gradient(...p,...q,'#453222','#907144','#c29a5c'),deep,.65);
        line([q,u], '#ecd39b8a',.9);
      }
      g.restore();
    }
    if (!fragile) {
      if(k===2 && variant%3!==2)
        fossil(between(-46,44),between(-47,40),between(.83,1.44));
      if (k===0 || k===1) {
        const a=between(.74,2.41);
        for(let i=0; i<4; i++) {
          const [x,y]=polar(a+rand()*.26,93);
          const len=between(12,29);
          line([[x,y],[x+2,y+len*.53],[x-1,y+len]],face,between(.6,1.6));
          line([[x,y],[x+2,y+len*.53]],plane,.54);
          if(k===1 || rand()<.5) {
            glow(x-1,y+len,6,light);
            dot(x-1,y+len,1,light,1.7);
          }
        }
      }
      const offset = between(-.72,.16);
      for(let group=0; group<2; group++) {
        const a=-PI/2+offset+group*between(.68,1.12);
        const [x,y]=polar(a,94);
        g.save(); g.translate(x,y); g.rotate(a+PI/2);
        const size = group===0 ? between(.76,1.12):between(.4,.72);
        g.scale(size,size);
        if(k<3) glow(0,-6,26,light);
        if(k===0 || k===1) {
          const sprout = k===0?quartz:mushroom;
          g.save(); g.translate(-4,0); sprout(between(12,19),-.55); g.restore();
          sprout(between(21,28),between(-.2,.23));
          g.translate(6,0); sprout(between(9,17),.61);
        } else if (k===2) {
          fan(0,2,.15,8,4);
          fan(-4,1,-.51,6,3);
        } else {
          for(let j=0; j<4; j++) {
            const x=j*7-14, h=between(9,28);
            poly([[x,-h],[x+6,-h-1],[x+6,7],[x,9]],gradient(x,-h,x+6,-h,deep,face,plane),deep,.65);
            line([[x,-h],[x+6,-h-1]],rim,.8);
          }
        }
        for(let j=0; j<17; j++) {
          const u=between(-18,18), v=between(-6,4);
          dot(u,v,between(.5,2.6),rand()<.4?plane:face,between(.4,2.4));
          if(rand()>.5) dot(u,v-2,between(.33,1.1),rim);
        }
        g.restore();
      }
    }
    return sheet;
  }
  window.drawRock = function drawRock(ctx,x,y,radius,biomeIndex,seedInteger,breakableBool) {
    const k = Math.min(3, Math.max(0,biomeIndex|0));
    let shelf = shelves.get(k);
    if (!shelf) {
      if(shelves.size >= 2) shelves.delete(shelves.keys().next().value);
      shelves.set(k,shelf = []);
    }
    const variant=Math.abs(seedInteger|0)%6;
    const slot=variant+(breakableBool ? 6:0);
    if (!shelf[slot]) shelf[slot]=makeRock(k,variant,breakableBool);
    const extent=radius*1.28;
    ctx.drawImage(shelf[slot],x-extent,y-extent,extent*2,extent*2);
  };
})();
