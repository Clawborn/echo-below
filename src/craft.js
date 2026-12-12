/* 探潜器「萤火」 — hand-drawn in 400 × 280 local units, bow to starboard. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  let hulls;
  function stops(gradient, colors) {
    colors.forEach((c, i) => gradient.addColorStop(i / (colors.length - 1), c));
    return gradient;
  }
  function glow(g, x, y, rx, ry, colors) {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    g.fillStyle = stops(g.createRadialGradient(0, 0, 0, 0, 0, 1), colors);
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  function makeHull() {
    const sheet = document.createElement('canvas');
    sheet.width = 1200;
    sheet.height = 840;
    const g = sheet.getContext('2d');
    g.scale(3, 3);
    g.lineJoin = g.lineCap = 'round';
    const black = '#081923';
    const metal = '#264555';
    const shine = '#a0d2cc';
    const white = '#fff9d6';
    const lin = (x, y, u, v, ...colors) => stops(g.createLinearGradient(x, y, u, v), colors);
    const rad = (x, y, r, ...colors) => stops(g.createRadialGradient(x, y, 0, x, y, r), colors);
    function paint(shape, fill, stroke, width = 1) {
      if (fill) {
        g.fillStyle = fill;
        g.fill(shape);
      }
      if (stroke) {
        g.lineWidth = width;
        g.strokeStyle = stroke;
        g.stroke(shape);
      }
    }
    const path = (d, ...args) => paint(new Path2D(d), ...args);
    function ellipse(x, y, rx, ry, ...args) {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, 0, 0, TAU);
      paint(p, ...args);
    }
    const line = (d, color, width = 1) => path(d, null, color, width);
    function tube(d, size, color, rim = shine) {
      line(d, black, size + 4);
      line(d, color, size);
      g.save();
      g.translate(-0.6, -size * .28);
      line(d, rim, size * .2);
      g.restore();
    }
    function stud(x, y, size = 2.6) {
      ellipse(x, y + .7, size + .6, size + .8, '#080e1fcc');
      ellipse(x, y, size, size, lin(x, y - size, x, y + size, '#f7ffdf', '#6a8f95', '#24313a'));
    }
    let rng = 391;
    function random() {
      rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
      return rng / 4294967296;
    }
    function patina(shape, x, y, w, h, count) {
      g.save();
      g.clip(new Path2D(shape));
      for (let i = 0; i < count; i++) {
        const x0 = x + random() * w, y0 = y + random() * h;
        const length = random() ** 4 * 7 + .4;
        const rise = random() * 2 - 1;
        line('M' + x0 + ' ' + y0 + 'l' + length + ' ' + rise,
          random() < .32 ? '#fff1b249' : '#46262e38', random() * 1.6 + .3);
      }
      g.restore();
    }
    const gunmetal = lin(0, 55, 0, 235, '#6ba5a6', '#253f54', '#131e2d', '#08101c');
    const amber = lin(0, 70, 0, 210, '#fff28c', '#ffbb16', '#fa8a0a', '#913719');
    const copper = lin(0, 53, 0, 83, '#fedb7f', '#f99a19', '#9f3920');

    // Antenna, a stalk-mounted beacon and protective rail around the hatch.
    line('M145 80L125 24', black, 5);
    line('M145 80L125 24', '#8bb1ae', 1.5);
    ellipse(125, 24, 3.8, 3.8, shine, black, 1.5);
    tube('M174 61V17', 5, '#426877');
    path('M164 58L166 42L173 36L182 41L184 55Z', metal, black, 3);
    path('M166 22V13Q173 2 182 13V22Z', '#ee472a', black, 3);
    line('M164 22H184', black, 5);
    line('M167 20H181', '#ffaf62', 1.8);
    tube('M204 51V39Q204 34 210 34H254Q261 34 261 41V54', 6, metal);
    path('M194 60L199 45H265L277 62Z', gunmetal, black, 3);
    line('M202 45H264', '#c6dad2', 3);
    line('M223 43H245', '#f7ba50', 5);
    tube('M65 88L89 68H126L147 78', 8, metal);

    // Landing skids and lower pressure lines.
    path('M192 216H215L222 245H201ZM298 221L319 212L331 241H309Z', metal, black, 4);
    tube('M171 244H338L353 233', 9, '#315563');
    path('M124 183L329 180L346 221L322 239H166Q146 238 124 213Z', gunmetal, black, 4);
    path('M149 228L172 229L152 261H130ZM257 232L280 231L297 262H274Z', '#2b4556', black, 4);
    line('M149 231L135 256M277 236L290 257', '#85b3b8', 3);
    tube('M100 253L116 264H301L324 248', 13, '#294352', '#a3c9c7');
    line('M113 261L123 266H157M280 266H302L316 255', '#eb8a19', 6);
    line('M121 263H151M283 263H300', '#ffda7c', 2);
    for (const x of [134, 285]) stud(x, 260, 3);
    tube('M166 215L185 240H244L258 222', 7, '#475c60', '#ecac60');

    // Thruster assembly, heat sink, and the yellow rim of the duct.
    path('M35 108L97 91L132 115V169L83 195L37 183Z',
      lin(0, 103, 0, 187, '#72b7bf', '#253f55', '#131e31', '#426175'), black, 4);
    for (let x = 53; x < 103; x += 10) tube('M' + x + ' 110v69', 5, '#254559', '#8098a2');
    path('M55 122L74 84L115 87L91 128ZM49 161L80 165L113 199L72 208Z', amber, black, 4);
    line('M74 85H113', '#fff7b7', 4);
    path('M37 76L62 80Q73 85 74 104V176Q74 197 61 204L37 211Q7 203 7 142Q7 88 37 76Z',
      amber, black, 4);
    path('M47 85L61 87Q68 90 68 103V113H48ZM48 173H68V182L60 194L48 197Z', metal);
    ellipse(30, 143, 27.5, 66.6, lin(0, 75, 0, 205, '#fff485', '#f1a320', '#994621'), black, 4);
    ellipse(28, 143, 21.3, 58, gunmetal, '#071924', 4);
    ellipse(25, 143, 14.5, 49, '#052336', '#6a9091', 3);
    ellipse(22, 142, 8, 39, '#1defef', '#127489', 3);
    ellipse(20, 142, 4, 33, '#e8ffff');
    tube('M11 135H28L32 143L28 151H10', 6, '#275261');
    ellipse(11, 143, 8, 11, '#284050', black, 3);
    ellipse(10, 141, 4, 6, '#98ebdc');
    line('M15 87Q23 73 41 77L57 80', '#fff6af', 3);
    stud(62, 96); stud(62, 184);

    // Pressure vessel, oxidized seams, raised back plating.
    const shell = 'M83 129Q92 86 136 66Q182 45 255 52C325 56 374 86 380 142Q383 179 352 207Q316 237 235 235L165 228Q107 223 87 179Q77 156 83 129Z';
    path(shell, gunmetal, black, 6);
    line('M151 61Q187 46 249 52', shine, 5);
    const back = 'M82 166Q73 96 132 68Q151 56 182 54L152 95L145 186L118 212Q87 196 82 166Z';
    path(back, amber, black, 4);
    path('M77 111Q82 95 102 88L118 89L104 160L110 185H90L80 175Z',
      lin(81, 90, 96, 184, '#476673', '#233849', '#071625'), black, 3);
    for (let i = 0; i < 5; i++) {
      const y = 109 + i * 11;
      line('M84 ' + y + 'h24', black, 6);
      line('M84 ' + (y + 3) + 'h18', '#638995', 1.8);
    }
    line('M100 89Q120 63 165 58', '#fff397', 4);
    const coat = 'M109 176Q100 135 118 101Q140 57 188 51Q242 42 308 61C361 78 378 117 379 142L365 167L337 181L303 204L221 215L153 204L136 185Z';
    path(coat, rad(230, 68, 158, '#fff69d', '#ffd434', '#ffb109', '#ed6c08', '#7a2b17'), black, 4);
    path('M112 161L119 177L144 187L158 201L191 211H230L218 189L163 177Z', '#b44613');
    line('M133 80Q158 52 201 51Q253 46 302 60', '#fff3ad', 4);
    line('M181 55L206 56L228 54', '#fffee2', 2.8);
    line('M123 99L161 90L198 91L218 104M144 186Q171 183 210 195L237 184M217 53L202 73L198 91', '#72351c', 3);
    line('M123 102L161 93L198 94L217 107', '#ffe365', 1.8);
    line('M154 71L174 64', '#fff9cb', 4);
    path('M227 65L264 63L243 87L208 104L200 92L210 76Z', '#2d3740', black, 2);
    for (let i = 0; i < 3; i++) {
      line('M' + (217 + 10 * i) + ' 74l-8 14', '#071c24', 5.5);
      line('M' + (219 + 10 * i) + ' 74l-8 14', '#6c7772', 1.4);
    }
    patina(coat, 102, 44, 276, 184, 660);
    // A white two-chevron descent insignia, deliberately legible at navigation scale.
    path('M143 121L165 133L188 121V131L165 144L143 131ZM143 138L165 150L188 138V148L165 161L143 148Z', '#ffefc3');
    line('M154 184L176 187', '#873517', 3.5);
    for (const [x, y] of [[135, 109], [193, 102], [133, 172], [195, 179], [189, 68], [117, 90]]) stud(x, y, 2.4);
    for (const d of ['M116 144l1 12 6 4', 'M190 174l6 1', 'M169 82l7 -2', 'M138 182l12 3']) {
      line(d, '#985426', 2.7);
    }
    tube('M72 178L85 191L114 193L141 218L202 221L216 204', 9, '#365467', '#90adb0');
    line('M131 210L143 219L188 221', '#c1662a', 4);
    for (const d of ['M93 187v12', 'M151 212v14', 'M190 214v14']) line(d, black, 4);
    path('M196 133Q201 113 215 103L241 108L251 184L223 209L201 199Z', gunmetal, black, 4);

    // The porthole: thick retaining ring, multiple reflective panes and bent highlights.
    const cx = 288, cy = 134;
    ellipse(cx, cy, 78, 80, lin(242, 50, 316, 191, '#fff088', '#ffc520', '#d85a13', '#9a401a'), '#642918', 3);
    ellipse(cx, cy, 72, 74, lin(254, 65, 315, 199, '#b2dad1', '#537787', '#24394e', '#0b1e29', '#52666a'), black, 4);
    ellipse(cx + 1, cy, 61, 63, '#071827', '#091725', 3);
    for (let i = 0; i < 12; i++) {
      const a = (i + .5) * TAU / 12;
      stud(cx + 66.3 * Math.cos(a), cy + 68 * Math.sin(a), 3);
    }
    line('M227 101Q247 67 282 63', '#ecfaf1', 2.8);
    const glass = rad(301, 156, 83, '#eaffd4', '#73fff7', '#24d8e8', '#08709a', '#002041');
    ellipse(cx + 2, cy, 55.5, 57.5, glass, '#1c4655', 2);
    g.save();
    g.beginPath();
    g.ellipse(cx + 2, cy, 55.5, 57.5, 0, 0, TAU);
    g.clip();
    path('M227 163Q250 134 278 155T349 135V200H230Z', '#17659445');
    path('M246 79L300 70L230 180ZM328 68L349 72L259 189L246 183Z', '#86e6ff22');
    path('M244 157Q285 182 338 166L331 189L272 201Z', '#03557948');
    line('M249 164Q276 188 320 170', '#4acbde', 4);
    line('M247 155Q250 167 259 174', '#5adef8', 2.5);
    path('M243 127Q249 93 281 86Q311 80 322 103Q287 94 260 124Q250 139 243 127Z', '#94f8ff7d');
    line('M252 111Q266 91 289 90', '#d3fffe', 6.5);
    line('M247 122L249 119', '#edffff', 5.2);
    line('M320 97Q336 110 337 129', '#98fff4', 3.5);
    line('M322 149Q326 145 328 140', '#eeffffce', 2.1);
    ellipse(302, 94, 4.5, 3, '#d6ffffcc');
    g.restore();
    line('M264 186Q292 199 319 184', '#b0fff5', 2.1);
    line('M230 177Q244 198 267 203', '#5c8493', 2);

    // Under-chin fairing, safety stripes and paired searchlights.
    const chin = 'M214 203L231 189Q261 212 307 209L360 183L367 196Q356 219 324 229L259 238Q236 237 215 226Z';
    path(chin, lin(278, 198, 287, 238, '#ffcb28', '#f0820c', '#8d3519'), black, 4);
    for (let i = 0; i < 3; i++) {
      const u = 244 + 18 * i;
      path('M' + u + ' ' + (207 + i * 3) + 'l9 3 -6 19 -9 -2Z', '#293138');
    }
    line('M232 194Q260 215 303 212', '#ffdf56', 2.8);
    patina(chin, 215, 195, 146, 46, 190);
    path('M333 163L366 155Q384 154 391 177Q393 198 374 203L342 208Q332 206 325 190Z',
      gunmetal, black, 4);
    line('M338 166L368 158', '#ffda66', 5);
    ellipse(374, 181, 23, 25, lin(374, 156, 374, 205, '#ffed95', '#fda415', '#ba5417'), black, 4);
    ellipse(379, 181, 16.5, 19.5, black, '#ced6bd', 2);
    ellipse(380, 181, 12.7, 15, '#ffffda', '#f9b648', 3);
    line('M379 169Q370 182 379 191', '#ffffff', 5);
    ellipse(321, 218, 15, 13, metal, black, 4);
    ellipse(324, 218, 9, 8, '#fffecc', '#ffa324', 3);
    glow(g, 374, 182, 26, 37, ['#ffffa888', '#ffc05d00']);
    // Halve in stages so thin metal edges don't shimmer as the craft pitches.
    const levels = [sheet];
    while (levels[0].width > 100) {
      const next = document.createElement('canvas');
      next.width = levels[0].width / 2;
      next.height = Math.round(levels[0].height / 2);
      next.getContext('2d').drawImage(levels[0], 0, 0, next.width, next.height);
      levels.unshift(next);
    }
    return levels;
  }

  function thrustTrail(g, t, level) {
    const s = 1 + Math.sin(t * 23) * .035 + Math.sin(t * 37) * .025;
    const len = (28 + 115 * level) * s;
    g.save();
    g.translate(19, 143);
    g.globalCompositeOperation = 'lighter';
    glow(g, -len * .38, 0, len * .98, 44 + level * 32, ['#43fff578', '#1485ed32', '#0071bb00']);
    for (let i = -1; i <= 1; i += 2) {
      g.beginPath();
      g.moveTo(0, 34 * i);
      g.quadraticCurveTo(-len * .47, 28 * i, -len, i * 15 + 4 * Math.cos(t * 17));
      g.quadraticCurveTo(-len * .35, 8 * i, 0, 10 * i);
      g.fillStyle = stops(g.createLinearGradient(0, 0, -len, 0), ['#d4fff5dd', '#28ddd96b', '#416cff00']);
      g.fill();
    }
    g.restore();
  }
  function drill(g, t) {
    g.save();
    g.translate(371, 137);
    glow(g, 46, 0, 81, 54, ['#ff9b44b0', '#e4782100']);
    g.fillStyle = '#163046';
    g.strokeStyle = '#091420';
    g.lineWidth = 4;
    g.lineJoin = 'round';
    g.fillRect(-7, -17, 40, 34);
    g.strokeRect(-7, -17, 40, 34);
    g.fillStyle = stops(g.createLinearGradient(0, -28, 0, 28), ['#fff0ab', '#889d9a', '#293640', '#404751']);
    g.beginPath();
    g.moveTo(14, -27); g.lineTo(101, 0); g.lineTo(14, 27); g.closePath();
    g.fill(); g.stroke();
    g.save();
    g.clip();
    for (let i = -1; i < 6; i++) {
      const x = (i + (t * 7) % 1) * 19 + 14;
      g.beginPath();
      g.moveTo(x - 24, 38); g.lineTo(x + 22, -38);
      g.lineWidth = 13; g.strokeStyle = '#492e26'; g.stroke();
      g.lineWidth = 8; g.strokeStyle = '#ff961d'; g.stroke();
      g.lineWidth = 3.5; g.strokeStyle = '#fff6ae'; g.stroke();
    }
    g.restore();
    g.fillStyle = '#ffbf1e';
    g.fillRect(1, -24, 13, 48);
    g.strokeRect(1, -24, 13, 48);
    glow(g, 92, 0, 36, 30, ['#fffcc8f0', '#ffbe4066', '#ff7a0100']);
    g.restore();
  }
  window.drawPod = function drawPod(ctx, x, y, width, angle = 0, flipLeft = false, t = 0, thrust = 0, drilling = false) {
    if (!hulls) hulls = makeHull();
    const transform = ctx.getTransform();
    const screenWidth = width * Math.hypot(transform.a, transform.b);
    const hull = hulls.find(level => level.width >= screenWidth * .83) || hulls[hulls.length - 1];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flipLeft ? -1 : 1, 1);
    ctx.rotate(angle);
    ctx.scale(width / 400, width / 400);
    ctx.translate(-200, -140);
    ctx.imageSmoothingEnabled = true;
    thrustTrail(ctx, t, Math.max(0, Math.min(1, thrust)));
    glow(ctx, 279, 98, 170, 126, ['#6affed2e', '#04aeee00']);
    ctx.drawImage(hull, 0, 0, 400, 280);
    if (drilling) drill(ctx, t);
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 23, 144, 54, 71, ['#61fffd6e', '#00dfee00']);
    glow(ctx, 291, 140, 99, 97, ['#66ffee35', '#00d9ff00']);
    glow(ctx, 380, 181, 58, 58, ['#ffffd4df', '#ffcd5c5e', '#ff994500']);
    glow(ctx, 325, 218, 30, 25, ['#fff2a998', '#ffac3200']);
    const pulse = Math.pow(Math.max(0, Math.cos(t * 3.8)), 10);
    ctx.globalAlpha *= .29 + pulse * .71;
    glow(ctx, 174, 15, 35, 35, ['#ffeebb', '#ff40066f', '#fa270400']);
    ctx.restore();
  };
})();
