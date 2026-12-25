const TITLE_COLOR    = '#ffffff';  // สี Merry Christmas
const TITLE_GLOW     = '#a8ccff';  // สีแสงรอบตัวอักษร
const SUBTITLE_COLOR = '#433417';  // สีข้อความบรรทัดเล็ก
const SPIN_SPEED     = 0.6;        // ความเร็วหมุนของต้นไม้

// =====================================================
// 2) เตรียมจอ
// =====================================================
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const FULL_CIRCLE = Math.PI * 2;

let width, height;   // ขนาดจอ
let treeSize;        // ขนาดต้นไม้
let centerX;         // กึ่งกลางต้นไม้ (ซ้าย-ขวา)
let bottomY;         // โคนต้นไม้ (บน-ล่าง)

function resize() {
  width = innerWidth;
  height = innerHeight;
  const sharpness = devicePixelRatio || 1;

  canvas.width = width * sharpness;
  canvas.height = height * sharpness;
  canvas.style.cssText = 'position:fixed; left:0; top:0; width:100%; height:100%';
  document.body.style.cssText = 'margin:0; overflow:hidden; background:#020a2c';
  ctx.setTransform(sharpness, 0, 0, sharpness, 0, 0);

  treeSize = Math.min(height * 0.76, width * 0.9);
  centerX = width * 0.44;
  bottomY = height / 2 + treeSize * 0.5;
}

// =====================================================
// 3) สร้างจุดแสง
// =====================================================
function random(min, max) {
  return min + Math.random() * (max - min);
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// วาดจุดเรืองแสงเก็บไว้ล่วงหน้า จะได้ไม่ต้องวาดใหม่ทุกเฟรม
function makeGlow(color) {
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const pen = dot.getContext('2d');
  const gradient = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(0.2, color);
  gradient.addColorStop(1, 'transparent');
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, 32, 32);
  return dot;
}

const blueDots = ['#7fb4ff', '#b9d8ff', '#5a7dff', '#8fe8ff', '#c6b4ff'].map(makeGlow);
const colorDots = ['#ffc933', '#ff4d6d', '#ffe9a8'].map(makeGlow);
const particles = [];

// level: 0 = โคนต้น, 1 = ยอด | radius และ size เทียบกับขนาดต้นไม้
function addParticle(level, radius, size, image) {
  particles.push({ level, radius, size, image,
    angle: random(0, FULL_CIRCLE), twinkle: random(0, FULL_CIRCLE) });
}

// ใบต้นไม้
for (let i = 0; i < 2600; i++) {
  const level = 1 - Math.sqrt(Math.random());
  const tier = (level * 10) % 1.8;   // ทำให้เห็นเป็นชั้น
  const radius = (1 - level) * 0.48 * (1 - tier * 0.25) * (0.35 + 0.55 * Math.sqrt(Math.random()));
  addParticle(level, radius, random(0.015, 0.016), pick(blueDots));
}
// ลูกบอลประดับ
for (let i = 5; i < 39; i++) {
  const level = random(0.6, 1);
  addParticle(level, (1 - level) * 0.38, 0.03, pick(colorDots));
}
// แสงที่พื้น
for (let i = 0; i < 500; i++) {
  addParticle(random(-0.02, 0.01), 0.1 + Math.random() * Math.random() * 0.35,
    random(0.008, 0.016), pick(blueDots));
}

const snowflakes = Array.from({ length: 140 }, () => ({
  x: Math.random(), y: Math.random(), size: random(1, 4),
  speed: random(0.04, 0.08), sway: random(0, FULL_CIRCLE)
}));

// =====================================================
// 4) ฉากหลัง
// =====================================================
function fillGradient(top, bottom, topColor, bottomColor) {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, topColor);
  gradient.addColorStop(1, bottomColor);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, top, width, bottom - top);
}

function drawShape(points, color) {
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// สร้างแถบแสงของแต่ละสีเก็บไว้ครั้งเดียว จะได้ไม่แลค
const auroraStrips = ['60,255,160', '50,190,255', '175,100,255'].map(rgb => {
  const strip = document.createElement('canvas');
  strip.width = 1;
  strip.height = 128;
  const pen = strip.getContext('2d');
  const g = pen.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, `rgba(${rgb},0)`);
  g.addColorStop(0.75, `rgba(${rgb},0.55)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  pen.fillStyle = g;
  pen.fillRect(0, 0, 1, 128);
  return strip;
});

const auroraBuffer = document.createElement('canvas');
auroraBuffer.width = 160;
auroraBuffer.height = 100;
const auroraPen = auroraBuffer.getContext('2d');

function drawAurora(time, horizon) {
  const W = auroraBuffer.width;
  const H = auroraBuffer.height;
  auroraPen.clearRect(0, 0, W, H);
  auroraPen.globalCompositeOperation = 'lighter';

  auroraStrips.forEach((strip, band) => {
    for (let i = 0; i < W; i++) {
      const p = i / W;
      const wave = Math.sin(p * 7 + time * 0.5 + band * 2) * 0.07
                 + Math.sin(p * 13 - time * 0.8 + band) * 0.025;
      const bottom = H * (0.45 + band * 0.17 + wave);
      const tall = H * (0.42 + Math.sin(p * 11 + time + band * 3) * 0.08);
      auroraPen.globalAlpha = 0.55 + Math.sin(p * 9 - time * 1.5 + band) * 0.2;
      auroraPen.drawImage(strip, i, bottom - tall, 1, tall);
    }
  });

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(auroraBuffer, 0, 0, width, horizon);
  ctx.restore();
}
const mountainImage = document.createElement('canvas');
let mountainKey = '';

function paintMountains(horizon) {
  const scale = devicePixelRatio || 1;
  const tall = horizon * 0.6;
  mountainImage.width = width * scale;
  mountainImage.height = tall * scale;
  const pen = mountainImage.getContext('2d');
  pen.scale(scale, scale);

  let seed = 7;   // สุ่มแบบคงที่ ภูเขาจะได้หน้าตาเดิม
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function polygon(points, color) {
    pen.beginPath();
    points.forEach(([x, y]) => pen.lineTo(x, y));
    pen.closePath();
    pen.fillStyle = color;
    pen.fill();
  }

  // ทำให้สันเขาหยักเป็นธรรมชาติ
  function rough(points) {
    for (let round = 0; round < 5; round++) {
      const next = [points[0]];
      for (let i = 1; i < points.length; i++) {
        const [ax, ay] = points[i - 1];
        const [bx, by] = points[i];
        next.push([(ax + bx) / 2, (ay + by) / 2 + (rnd() - 0.5) * Math.abs(bx - ax) * 0.22], points[i]);
      }
      points = next;
    }
    return points;
  }

  // shape: [ตำแหน่งซ้ายขวา 0-1, ความสูง 0-1]
  function range(shape, top, bottom, snow) {
    const ridge = rough(shape.map(([x, h]) => [x * width, tall * (1 - h)]));
    const outline = [[0, tall], ...ridge, [width, tall]];
    const g = pen.createLinearGradient(0, 0, 0, tall);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    polygon(outline, g);

       // หิมะคลุมยอด
    pen.save();
    pen.clip();
    const edge = ridge.map(([x, y], i) => {
      const height = Math.max(0, 1 - y / tall - 0.2);
      const wave = 1 + Math.sin(i * 0.45) * 0.3;
      return [x, y + tall * height * 0.28 * wave];
    });
    pen.globalAlpha = 0.92;
    polygon([...ridge, ...edge.reverse()], snow);

    // เศษหิมะเป็นจุดกลมเล็กๆ
    pen.fillStyle = snow;
    for (const [x, y] of ridge) {
      if (y > tall * 0.8) continue;
      for (let n = 0; n < 3; n++) {
        pen.globalAlpha = 0.6 + rnd() * 0.65;
        pen.beginPath();
                pen.arc(x + (rnd() - 0.02) * tall * 0.11, y + tall * (0.12 + rnd() * 0.48),
          tall * (0.0025 + rnd() * 0.012), 0, FULL_CIRCLE);
        pen.fill();
      }
    }
    pen.restore();
  }

  range([[0, .35], [.1, .5], [.2, .2], [.3, .55], [.42, .3], [.55, .72], [.68, .4],
    [.8, .6], [.9, .3], [1, .55]], '#4a5f92', '#27386a', '#c4d3f5');
  range([[0, .55], [.06, .3], [.16, .08], [.28, .2], [.38, .75], [.45, .58], [.52, .5],
    [.62, .62], [.72, .95], [.8, .65], [.88, .3], [.94, .12], [1, .45]],
    '#1c2747', '#0c1533', '#e9f1ff');

  // ลานหิมะเชิงเขา
  polygon([[0, tall], [0, tall * .94], [width * .25, tall * .9], [width * .5, tall * .95],
    [width * .8, tall * .89], [width, tall * .93], [width, tall]], '#b5c9ee');

  
}

function drawMountains(horizon) {
  const key = width + 'x' + Math.round(horizon);
  if (key !== mountainKey) {      // วาดใหม่เฉพาะตอนขนาดจอเปลี่ยน
    mountainKey = key;
    paintMountains(horizon);
  }
  ctx.drawImage(mountainImage, 0, horizon * 0.4, width, horizon * 0.6);
}

function drawBackground(time) {
  const horizon = bottomY - treeSize * 0.3;
  fillGradient(0, horizon, '#0a1f78', '#020a2c');        // ท้องฟ้า
  fillGradient(horizon, height, '#041248', '#0a3a9c');   // พื้น

  drawAurora(time, horizon);          // แสงเหนือ
   drawMountains(horizon);                            

  // แผ่นน้ำแข็ง
  const ice = (x, y) => [x * width, horizon + y * treeSize];
  drawShape([ice(0, .01), ice(.2, .05), ice(.13, .09), ice(.34, .11), ice(0, .2)], '#2a86d8');
  drawShape([ice(0, .13), ice(.26, .11), ice(.14, .17), ice(0, .25)], '#1765b8');
  drawShape([ice(1, 0), ice(.84, .06), ice(.92, .08), ice(.86, .09), ice(1, .15)], '#2a86d8');
}
(function () {
  const stars = Array.from({ length: 130 }, () => ({
    x: Math.random(), y: Math.random() * 0.35,
    r: random(0.4, 1.6), phase: random(0, FULL_CIRCLE)
  }));

  function circle(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, FULL_CIRCLE);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawSky(time) {
    ctx.save();

    // ดาวระยิบระยับ
    for (const star of stars) {
      ctx.globalAlpha = 0.55 + Math.sin(time * 2 + star.phase) * 0.4;
      circle(star.x * width, star.y * height, star.r, '#fff');
    }
    ctx.globalAlpha = 1;

    // พระจันทร์ (มุมซ้ายบน)
       // พระจันทร์ (มุมซ้ายบน)
    const x = width * 0.11;
    const y = height * 0.16;
    const r = Math.min(width, height) * 0.08;

    function sphere(cx, cy, inner, outer, stops) {
      const g = ctx.createRadialGradient(cx, cy, inner, x, y, outer);
      stops.forEach(([at, color]) => g.addColorStop(at, color));
      circle(x, y, outer, g);
    }

    // แสงเรืองรอบดวง
    sphere(x, y, r, r * 3.5, [[0, 'rgba(255,236,180,0.4)'],
      [0.3, 'rgba(190,215,255,0.15)'], [1, 'rgba(190,215,255,0)']]);

    // ตัวดวงจันทร์ มีแสงเงา
    sphere(x - r * 0.35, y - r * 0.35, r * 0.1, r,
      [[0, '#faf4c3'], [0.6, '#fae39d'], [1, '#d9b977']]);

    // หลุมอุกกาบาตแบบนุ่ม ๆ : [ซ้ายขวา, ขึ้นลง, ขนาด]
    for (const [dx, dy, size] of [[-0.35, -0.15, 0.28], [0.3, 0.35, 0.22], [0.2, -0.45, 0.13],
        [-0.15, 0.5, 0.11], [0.55, -0.05, 0.09], [-0.55, 0.3, 0.08]]) {
      const cx = x + dx * r;
      const cy = y + dy * r;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * r);
      g.addColorStop(0, 'rgba(180,145,85,0.45)');
      g.addColorStop(0.7, 'rgba(180,145,85,0.25)');
      g.addColorStop(1, 'rgba(180,145,85,0)');
      circle(cx, cy, size * r, g);
    }
    // ดาวตก ทุก 6 วินาที
    const p = (time % 6) / 1.2;
    if (p < 1) {
      const sx = width * (0.75 - p * 0.35);
      const sy = height * (0.05 + p * 0.22);
      const tail = ctx.createLinearGradient(sx, sy, sx + width * 0.09, sy - height * 0.055);
      tail.addColorStop(0, 'rgba(255,255,255,' + (1 - p) + ')');
      tail.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = tail;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + width * 0.09, sy - height * 0.055);
      ctx.stroke();
    }

    ctx.restore();
  }

  const previousDrawBackground = drawBackground;
  drawBackground = function (time) {
    previousDrawBackground(time);
    drawSky(time);
  };
})();

// =====================================================
// 5) ต้นไม้ เส้นไฟ และดาว
// =====================================================
// แปลงตำแหน่งบนต้นไม้ (3 มิติ) เป็นตำแหน่งบนจอ
function toScreen(level, angle, radius) {
  const depth = Math.sin(angle) * radius;   // บวก = อยู่ด้านหน้า
  return {
    x: centerX + Math.cos(angle) * radius * treeSize,
    y: bottomY - treeSize * (0.04 + level * 0.84 - depth * 0.22),
    depth
  };
}

function drawImageAt(image, x, y, w, h = w) {
  ctx.drawImage(image, x - w / 2, y - h / 2, w, h);
}

function drawParticles(time) {
  for (const p of particles) {
    const pos = toScreen(p.level, p.angle + time * SPIN_SPEED, p.radius);
    const brightness = 0.6 + pos.depth * 1.4 + Math.sin(time * 3 + p.twinkle) * 0.3;
    ctx.globalAlpha = Math.max(0.15, Math.min(1, brightness));
    drawImageAt(p.image, pos.x, pos.y, p.size * treeSize);
  }
}

function drawLine(from, to, color, thickness, alpha) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
}

function drawRibbon(time) {
  const STEPS = 420;
  let previous;
  ctx.lineCap = 'round';
  for (let i = 0; i <= STEPS; i++) {
    const progress = i / STEPS;
    const level = 0.02 + progress * 0.93;
    const angle = progress * FULL_CIRCLE * 6.5 + time * 1.4;
    const point = toScreen(level, angle, (1 - level) * 0.39 + 0.008);
    if (previous) {
      const alpha = point.depth > 0 ? 0.85 : 0.25;
      drawLine(previous, point, '#7fb4ff', treeSize * 0.012, alpha * 0.25);  // แสงฟุ้ง
      drawLine(previous, point, '#eef6ff', treeSize * 0.0025, alpha);        // เส้นกลาง
    }
    previous = point;
  }
}

function drawStar(time) {
  const y = bottomY - treeSize * 0.91;
  ctx.globalAlpha = 0.6 + Math.sin(time * 2) * 0.15;
    drawImageAt(makeGlow('#ead414'), centerX, y, treeSize * 0.36);

  const outer = treeSize * 0.045;
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5 - Math.PI / 2;
    const r = i % 2 ? outer * 0.45 : outer;
    points.push([centerX + Math.cos(angle) * r, y + Math.sin(angle) * r]);
  }
  ctx.globalAlpha = 1;
  drawShape(points, '#f4e005');
}

// =====================================================
// 6) กล่องของขวัญ
// =====================================================
const gifts = [
  // x, y = ตำแหน่ง | w, h = กว้าง สูง (กล่องแรกอยู่หลังสุด)
  { x: 0,      y: 0.025, w: 0.13, h: 0.12,  box: '#8f63e8', ribbon: '#fff6d8' },
  { x: -0.085, y: 0.045, w: 0.09, h: 0.075, box: '#e0528f', ribbon: '#ffd9ec' },
  { x: 0.08,   y: 0.045, w: 0.07, h: 0.055, box: '#3f83e0', ribbon: '#d8ecff' }
];

// วาดด้านหนึ่งของกล่อง shade = สีที่ทับเพื่อทำแสงเงา
function drawFace(points, color, shade) {
  drawShape(points, color);
  if (shade) {
    ctx.fillStyle = shade;
    ctx.fill();
  }
  ctx.stroke();
}

function drawGift(gift, time) {
  const w = gift.w * treeSize;
  const h = gift.h * treeSize;
  const left = centerX + gift.x * treeSize - w / 2;
  const right = left + w;
  const bottom = bottomY + gift.y * treeSize;
  const top = bottom - h;
  const middle = left + w / 2;
  const dx = w * 0.3;   // ความลึกของกล่อง
  const dy = w * 0.2;

  ctx.shadowColor = gift.ribbon;
  ctx.shadowBlur = 18 + Math.sin(time * 2 + gift.x * 20) * 8;
  ctx.strokeStyle = gift.ribbon;
  ctx.lineWidth = 1;

  const light = ctx.createLinearGradient(left, top, right, bottom);
  light.addColorStop(0, 'rgba(255,255,255,0.3)');
  light.addColorStop(1, 'rgba(0,0,30,0.25)');

  // ด้านหน้า ด้านข้าง ด้านบน
  drawFace([[left, top], [right, top], [right, bottom], [left, bottom]], gift.box, light);
  drawFace([[right, top], [right + dx, top - dy], [right + dx, bottom - dy], [right, bottom]],
    gift.box, 'rgba(0,0,30,0.5)');
  drawFace([[left, top], [left + dx, top - dy], [right + dx, top - dy], [right, top]],
    gift.box, 'rgba(255,255,255,0.4)');

  // ริบบิ้น
  const a = middle - w * 0.08;
  const b = middle + w * 0.08;
  drawFace([[a, top], [b, top], [b, bottom], [a, bottom]], gift.ribbon);
  drawFace([[a, top], [a + dx, top - dy], [b + dx, top - dy], [b, top]], gift.ribbon);

  // โบว์
  ctx.lineWidth = treeSize * 0.008;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(middle + dx / 2 + side * w * 0.14, top - dy / 2 - h * 0.11,
      w * 0.15, h * 0.11, side * 0.4, 0, FULL_CIRCLE);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
}
function drawSnowman() {
  const s = treeSize * 0.075;              // ขนาดสโนแมน
  const x = centerX - treeSize * 0.36;     // ซ้าย-ขวา
  const y = bottomY + treeSize * 0.01;     // ขึ้น-ลง
  const wave = Math.sin(performance.now() / 300) * 0.25;  // โบกมือ

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = ctx.lineJoin = 'round';

  function oval(cx, cy, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, FULL_CIRCLE);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // ลูกหิมะกลมมีแสงเงา
  function ball(cy, r) {
    const g = ctx.createRadialGradient(-r * 0.35, cy - r * 0.4, r * 0.1, 0, cy, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.65, '#e8f2ff');
    g.addColorStop(1, '#9fbfee');
    oval(0, cy, r, r, g);
  }

  function line(points, color, size) {
    ctx.beginPath();
    points.forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.stroke();
  }

  oval(0, 0, 1.8, 0.3, 'rgba(190,220,255,0.5)');   // กองหิมะ

  // แขนกิ่งไม้
  line([[-0.7, -2.4], [-1.5, -2.9 - wave], [-1.9, -3.2 - wave * 2]], '#9c6b43', 0.14);
  line([[-1.5, -2.9 - wave], [-1.85, -2.8 - wave]], '#9c6b43', 0.1);
  line([[0.7, -2.4], [1.55, -2.1], [2, -2.25]], '#9c6b43', 0.14);
  line([[1.55, -2.1], [1.85, -1.8]], '#9c6b43', 0.1);

  ball(-1, 1.15);
  ball(-2.45, 0.85);
  ball(-3.75, 0.75);

  // ตา แก้ม ยิ้ม
  for (const side of [-1, 1]) {
    oval(side * 0.26, -3.9, 0.1, 0.12, '#1d2233');
    oval(side * 0.26 - 0.03, -3.94, 0.03, 0.03, '#fff');
    oval(side * 0.45, -3.62, 0.15, 0.09, 'rgba(255,120,150,0.6)');
  }
  ctx.beginPath();
  ctx.arc(0, -3.62, 0.27, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.strokeStyle = '#1d2233';
  ctx.lineWidth = 0.06;
  ctx.stroke();
  drawShape([[0, -3.8], [0.6, -3.65], [0, -3.6]], '#ff8c1a');   // จมูก

  // ผ้าพันคอลายทาง
  line([[-0.55, -3.1], [0, -2.95], [0.55, -3.1]], '#e63950', 0.32);
  line([[0.35, -3], [0.55, -2.15]], '#e63950', 0.32);
  line([[0.41, -2.7], [0.52, -2.72]], '#fff', 0.26);
  line([[0.47, -2.42], [0.57, -2.44]], '#fff', 0.26);

  oval(0, -2.4, 0.09, 0.09, '#2b3350');   // กระดุม
  oval(0, -2.0, 0.09, 0.09, '#2b3350');

  // หมวกไหมพรม
  ctx.beginPath();
  ctx.moveTo(-0.65, -4.25);
  ctx.quadraticCurveTo(0, -5.6, 0.65, -4.25);
  ctx.fillStyle = '#d92f47';
  ctx.fill();
  line([[-0.66, -4.28], [0, -4.4], [0.66, -4.28]], '#fff', 0.28);
  oval(0, -4.98, 0.24, 0.24, '#fff');

  ctx.restore();
}

// วาดสโนแมนก่อนข้อความทุกเฟรม
const originalDrawTitle = drawTitle;
drawTitle = function () {
  drawSnowman();
  originalDrawTitle();
};
(function () {
  const SECONDS = 12;    // เวลาบินข้ามจอ 1 รอบ (น้อย = เร็ว)
  const HEIGHT = 0.2;   // ความสูง (0 = บนสุด)
  const SIZE = 0.026;    // ขนาด

  function oval(x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, FULL_CIRCLE);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(points, color, size) {
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.stroke();
  }
  function shade(y1, y2, top, bottom) {
    const g = ctx.createLinearGradient(0, y1, 0, y2);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
  }

function reindeer(x, y, run, leader) {
    const swing = Math.sin(run) * 0.6;

    function curve(a, b, c, color, size) {
      ctx.beginPath();
      ctx.moveTo(x + a[0], y + a[1]);
      ctx.quadraticCurveTo(x + b[0], y + b[1], x + c[0], y + c[1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.stroke();
    }
    function leg(start, move, color) {
      const knee = [start + move * 0.6, 0.95 - Math.abs(move) * 0.15];
      const foot = [start + move * 1.3, 1.75 - Math.abs(move) * 0.4];
      curve([start, 0.15], [start + move * 0.2, 0.6], knee, color, 0.28);
      curve(knee, knee, foot, color, 0.14);
      oval(x + foot[0], y + foot[1], 0.14, 0.11, '#2b1a10');
    }
    function antler(dx, color) {
      curve([1.55 + dx, -1.75], [0.8 + dx, -2.2], [1.1 + dx, -3.1], color, 0.15);
      curve([1.15 + dx, -2.3], [0.7 + dx, -2.3], [0.45 + dx, -2.75], color, 0.11);
      curve([1.05 + dx, -2.7], [1.4 + dx, -2.8], [1.5 + dx, -3.15], color, 0.11);
    }

    leg(-0.65, swing, '#7a4b2a');            // ขาคู่หลัง (สีเข้ม)
    leg(0.65, swing, '#7a4b2a');
    antler(0.4, '#c9a86a');

    oval(x, y, 1.2, 0.62, shade(y - 0.6, y + 0.6, '#dea066', '#8a552d'));
    oval(x - 0.75, y - 0.05, 0.6, 0.55, shade(y - 0.6, y + 0.5, '#d4955c', '#96602f'));
    oval(x + 0.1, y + 0.3, 0.75, 0.22, '#f3d9b8');                 // ท้อง
    oval(x - 1.25, y - 0.35, 0.2, 0.34, '#fff4e2', -0.7);          // หาง

    // คอ หัว ปาก
    curve([0.65, -0.1], [1.15, -0.5], [1.55, -1.25], '#bd8049', 0.65);
    curve([1, 0.05], [1.45, -0.4], [1.7, -1], '#f3d9b8', 0.2);
    oval(x + 1.72, y - 1.4, 0.55, 0.48, '#cf9258');
    oval(x + 2.15, y - 1.2, 0.45, 0.28, '#e8c29a', 0.3);
    oval(x + 1.25, y - 1.8, 0.16, 0.42, '#a86b3c', -0.85);         // หู
    oval(x + 1.25, y - 1.8, 0.07, 0.27, '#f0b4a0', -0.85);

    antler(0, '#f6e3b4');
    leg(-0.95, -swing, '#b57843');           // ขาคู่หน้า
    leg(0.95, -swing, '#b57843');

    // ตาและจมูก
    oval(x + 1.85, y - 1.52, 0.13, 0.15, '#1c120a');
    oval(x + 1.89, y - 1.57, 0.045, 0.045, '#fff');
    if (leader) oval(x + 2.55, y - 1.15, 0.42, 0.42, 'rgba(255,60,70,0.35)');
    oval(x + 2.55, y - 1.15, 0.18, 0.16, leader ? '#ff3344' : '#3b2314');

    // สายคาดและกระดิ่ง
    curve([0.8, -0.85], [0.9, -0.2], [1.45, -0.1], '#d92f47', 0.2);
    oval(x + 1.45, y - 0.05, 0.19, 0.19, '#ffd76a');
    curve([-0.2, -0.6], [0, 0], [-0.2, 0.6], '#d92f47', 0.2);
  }

  function santaAndSleigh(t) {
    // ถุงของขวัญ
    oval(-5, -1, 1.15, 1.3, shade(-2.3, 0.3, '#4fae72', '#1f5c3a'), -0.3);
    line([[-5.6, -2.05], [-4.8, -2.25]], '#ffd76a', 0.2);
    drawShape([[-4.9, -2.9], [-4.1, -2.8], [-4.3, -2], [-5, -2.1]], '#5ab0ff');

    // ตัว เข็มขัด
    oval(-3.3, -0.95, 0.95, 1.15, shade(-2.1, 0.2, '#ff4a55', '#a5121f'));
    line([[-4.15, -0.55], [-2.45, -0.55]], '#2a1a12', 0.3);
    drawShape([[-3.1, -0.75], [-2.7, -0.75], [-2.7, -0.35], [-3.1, -0.35]], '#ffd76a');

    // แขนโบกมือ
    const wave = Math.sin(t * 6) * 0.35;
    line([[-3.6, -1.5], [-4.3, -2.2], [-4.2 + wave, -3]], '#e32d3f', 0.42);
    oval(-4.18 + wave, -3.15, 0.27, 0.27, '#fff');
    line([[-2.9, -1.3], [-2, -0.75]], '#e32d3f', 0.42);
    oval(-1.95, -0.72, 0.24, 0.24, '#fff');

    // หน้า หนวด
    oval(-3.15, -2.35, 0.6, 0.6, '#ffd2b0');
    for (const [dx, dy, r] of [[-3.45, -1.9, 0.38], [-3, -1.72, 0.48], [-2.65, -1.95, 0.35]]) {
      oval(dx, dy, r, r, '#fff');
    }
    oval(-2.85, -2.45, 0.08, 0.1, '#222');
    oval(-2.55, -2.25, 0.17, 0.15, '#ff9c8f');
    oval(-2.8, -2.08, 0.38, 0.14, '#fff', 0.2);

    // หมวกปลิว
    ctx.beginPath();
    ctx.moveTo(-3.75, -2.75);
    ctx.quadraticCurveTo(-3.2, -4, -2.55, -2.8);
    ctx.quadraticCurveTo(-3.6, -3.1, -4.55, -3.05 + wave * 0.5);
    ctx.quadraticCurveTo(-4.1, -3.4, -3.75, -2.75);
    ctx.fillStyle = '#e32d3f';
    ctx.fill();
    line([[-3.75, -2.77], [-2.55, -2.83]], '#fff', 0.3);
    oval(-4.55, -3.05 + wave * 0.5, 0.27, 0.27, '#fff');

    // ตัวเลื่อน
    ctx.beginPath();
    ctx.moveTo(-6.2, -1.2);
    ctx.bezierCurveTo(-6.4, 0.8, -5, 1, -3.6, 0.95);
    ctx.lineTo(-2.4, 0.95);
    ctx.bezierCurveTo(-1.2, 0.9, -1, -0.2, -1.5, -0.7);
    ctx.bezierCurveTo(-2.4, 0.5, -5, 0.2, -6.2, -1.2);
    ctx.fillStyle = shade(-1, 1, '#e8263d', '#7d0c1c');
    ctx.fill();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 0.17;
    ctx.stroke();
    line([[-4.6, 0.55], [-3.9, 0.35], [-3.2, 0.55], [-2.5, 0.35]], '#ffd76a', 0.1);
    line([[-5.6, 1.7], [-1.6, 1.7], [-0.7, 1.35], [-0.75, 0.85], [-1.1, 0.95]], '#ffd76a', 0.22);
    line([[-4.7, 0.95], [-4.7, 1.7]], '#ffd76a', 0.16);
    line([[-2.4, 0.95], [-2.4, 1.7]], '#ffd76a', 0.16);
  }

  function drawSanta() {
    const t = performance.now() / 1000;
    const s = treeSize * SIZE;
    const progress = (t / SECONDS) % 1;
    const x = -13 * s + progress * (width + 29 * s);   // ซ้ายไปขวา
    const y = height * HEIGHT + Math.sin(t * 2) * s * 0.8;

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineCap = ctx.lineJoin = 'round';

    // ประกายดาวตามหลัง
    for (let i = 0; i < 16; i++) {
      const d = 6.5 + i * 0.55;
      const r = (0.26 - i * 0.012) * (0.6 + Math.abs(Math.sin(t * 7 + i * 2)));
      oval(-d, Math.sin(i * 1.7 + t * 4) * 0.7 + 0.8, r, r, i % 3 ? '#ffe9a8' : '#ffffff');
    }

    line([[-1.8, -0.6], [2.4, -0.1], [6.2, -0.45], [9.2, -0.5]], '#ffd76a', 0.09);
    santaAndSleigh(t);
    [1.3, 4.9, 8.5].forEach((px, i) =>
      reindeer(px, Math.sin(t * 5 + i) * 0.2 - i * 0.2, t * 10 + i * 1.3, i === 2));

    ctx.restore();
  }

    const previousDrawParticles = drawParticles;
  drawParticles = function (time) {
    drawSanta();
    previousDrawParticles(time);
  };
})();
// =====================================================
// 7) ข้อความ และหิมะ
// =====================================================
function drawTitle() {
  const fontSize = Math.min(width * 0.068, height * 0.11);
  const x = width * 0.96;
  const y = height * 0.16;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  ctx.font = `${fontSize}px 'Great Vibes', cursive`;
  ctx.fillStyle = TITLE_COLOR;
  ctx.shadowColor = TITLE_GLOW;
  ctx.shadowBlur = 18;
  ctx.fillText('Merry Christmas', x, y);

 ctx.font = `${fontSize * 0.58}px 'Parisienne', cursive`;
ctx.fillStyle = SUBTITLE_COLOR;
ctx.shadowBlur = 6;
ctx.shadowColor = '#f1eaeb';
ctx.textAlign = 'center';
ctx.fillText('To My Baby ♡',x - fontSize * 2.58, y + fontSize *0.88);
ctx.shadowBlur = 0;
}

function drawSnow(time) {
  ctx.globalAlpha = 0.6;
  for (const flake of snowflakes) {
    const x = flake.x * width + Math.sin(time + flake.sway) * 14;
    const y = ((flake.y + time * flake.speed) % 1) * height;
    drawImageAt(blueDots[1], x, y, flake.size * 2);
  }
}


// =====================================================
// 8) วาดทุกอย่างซ้ำไปเรื่อยๆ (ลำดับ = จากหลังมาหน้า)
// =====================================================
function animate(milliseconds) {
  const time = milliseconds / 1000;

  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  drawBackground(time);

  ctx.globalCompositeOperation = 'lighter';   // โหมดแสงซ้อนกันแล้วสว่างขึ้น
  drawParticles(time);
  drawRibbon(time);
  drawStar(time);

  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  gifts.forEach(gift => drawGift(gift, time));
  drawTitle();

  ctx.globalCompositeOperation = 'lighter';
  drawSnow(time);

  requestAnimationFrame(animate);
}

addEventListener('resize', resize);
resize();
requestAnimationFrame(animate);
// ===== บ้าน เพนกวิน ของขวัญร่วง =====
(function () {
  const SANTA_HEIGHT = 0.32;   // ต้องตรงกับ HEIGHT ของซานต้า

  function oval(x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, FULL_CIRCLE);
    ctx.fillStyle = color;
    ctx.fill();
  }
  const box = (x, y, w, h, color) => drawShape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color);

  function house(time) {
    const u = treeSize * 0.041;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.translate(width * 0.17, bottomY - treeSize * 0.3);
    ctx.scale(u, u);

    // ควันจากปล่องไฟ
    for (let i = 0; i < 7; i++) {
      const p = (time * 0.18 + i / 7) % 1;
      ctx.globalAlpha = (1 - p) * 0.6;
      oval(1.45 + Math.sin(p * 6 + time) * 0.4 + p * 1.2, -4.5 - p * 4, 0.25 + p * 0.7, 0.2 + p * 0.55, '#e6efff');
    }
    ctx.globalAlpha = 1;

    box(1.1, -4.4, 0.7, 1.8, '#7a3b32');                       // ปล่องไฟ
    box(1, -4.55, 0.9, 0.25, '#fff');
    box(-2.4, -2.4, 4.8, 2.4, '#a8453a');                      // ตัวบ้าน
    drawShape([[-3, -2.2], [0, -4.6], [3, -2.2]], '#5c2a3a');  // หลังคา
    drawShape([[-3.1, -2.2], [0, -4.75], [3.1, -2.2], [2.6, -2], [1.9, -2.5], [1.2, -2.9],
      [0, -4], [-1.2, -2.9], [-1.9, -2.5], [-2.6, -2]], '#f6f9ff');   // หิมะบนหลังคา

    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 15;
    box(-1.9, -1.8, 1.1, 1, '#ffd87a');                        // หน้าต่าง
    box(0.8, -1.8, 1.1, 1, '#ffd87a');
    oval(0, -2.85, 0.35, 0.35, '#ffd87a');
    ctx.shadowBlur = 0;
    for (const x of [-1.4, 1.3]) box(x, -1.8, 0.1, 1, '#6b2f28');
    box(-0.5, -1.6, 1, 1.6, '#4a2a22');                        // ประตู
    ctx.beginPath();
    ctx.arc(0, -1.15, 0.24, 0, FULL_CIRCLE);                   // พวงหรีด
    ctx.strokeStyle = '#2f9e5b';
    ctx.lineWidth = 0.14;
    ctx.stroke();
    oval(0, -0.91, 0.1, 0.1, '#ff3b4e');
    oval(0, 0, 3.4, 0.35, '#eaf2ff');                          // หิมะหน้าบ้าน
    ctx.restore();
  }

  function penguin(time, offset, size, baseY) {
    const phase = time * 0.25 + offset;
    const x = width * (0.60 + Math.sin(phase) * 0.18);
    const direction = Math.cos(phase) >= 0 ? 1 : -1;
    const step = Math.sin(time * 8 + offset);
    const u = treeSize * size;

    ctx.save();
    ctx.translate(x, height * baseY);
    ctx.scale(u * direction, u);
    oval(0, 0.05, 1.1, 0.18, 'rgba(0,0,40,0.3)');
    oval(-0.35, -0.08 - Math.max(0, step) * 0.2, 0.38, 0.15, '#ff9f1c');   // เท้า
    oval(0.35, -0.08 - Math.max(0, -step) * 0.2, 0.38, 0.15, '#ff9f1c');
    ctx.translate(0, -0.1);
    ctx.rotate(step * 0.1);                                    // เดินเตาะแตะ
    oval(-0.75, -1.2, 0.22, 0.75, '#141c36', 0.35 + step * 0.2);
    oval(0, -1.35, 0.85, 1.3, '#1d2747');
    oval(0.18, -1.1, 0.6, 0.95, '#f7fbff');
    oval(0.1, -2.45, 0.65, 0.6, '#1d2747');
    oval(0.3, -2.4, 0.4, 0.38, '#fff');
    oval(0.4, -2.5, 0.09, 0.11, '#111');
    drawShape([[0.55, -2.4], [1.15, -2.22], [0.55, -2.1]], '#ff9f1c');
    oval(0.1, -1.95, 0.62, 0.17, '#e63950');                   // ผ้าพันคอ
    drawShape([[-0.35, -2], [-0.95, -1.5 + step * 0.1], [-0.6, -1.3], [-0.1, -1.9]], '#e63950');
    ctx.restore();
  }

  function fallingGifts(now) {
    const s = treeSize * 0.026;
    const colors = ['#ff4d6d', '#4cc9f0', '#8ac926', '#b388ff'];
    const newest = Math.floor(now / 1.4);

    for (let n = newest; n > newest - 5; n--) {
      const born = n * 1.4;
      const age = now - born;
      const fromX = -13 * s + ((born / 12) % 1) * (width + 29 * s) - 4 * s;  // ตำแหน่งซานต้าตอนทิ้ง
      if (fromX < 0 || fromX > width) continue;
      const ground = height * 0.8;
      const y = Math.min(ground, height * SANTA_HEIGHT + age * age * height * 0.045);
      const size = s * 1.3;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, 7 - age));
      ctx.translate(fromX, y);
      ctx.rotate(y < ground ? age * 1.5 : 0);
      box(-size / 2, -size / 2, size, size, colors[((n % 4) + 4) % 4]);
      box(-size * 0.09, -size / 2, size * 0.18, size, '#fff3c4');
      box(-size / 2, -size * 0.09, size, size * 0.18, '#fff3c4');
      oval(-size * 0.17, -size * 0.6, size * 0.18, size * 0.11, '#fff3c4', 0.4);
      oval(size * 0.17, -size * 0.6, size * 0.18, size * 0.11, '#fff3c4', -0.4);
      ctx.restore();
    }
  }

  const oldParticles = drawParticles;
  drawParticles = function (time) {
    house(time);          // บ้านอยู่หลังต้นไม้
    oldParticles(time);
  };

  const oldTitle = drawTitle;
  drawTitle = function () {
    const now = performance.now() / 1000;
    ctx.save();
    ctx.globalAlpha = 1;
    fallingGifts(now);
    penguin(now, 0, 0.033, 0.86);
    penguin(now, -0.7, 0.024, 0.85);
    ctx.restore();
    oldTitle();
  };
})();
// ===== ต้นสนและสายไฟกระพริบ =====
(function () {
  const colors = ['#ff4d6d', '#ffd166', '#5ee6a8', '#6fc3ff', '#d9a0ff'];
  const glows = colors.map(makeGlow);

  // ขอบกิ่งโค้งหยัก ใช้ได้ทั้งใบและหิมะ
  function branch(x, top, half, base, color) {
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.quadraticCurveTo(x + half * 0.3, base - (base - top) * 0.35, x + half, base);
    for (let k = 1; k <= 5; k++) {
      const next = x + half - (half * 2 * k) / 5;
      ctx.quadraticCurveTo(next + half * 0.2, base - (base - top) * 0.22, next, base);
    }
    ctx.quadraticCurveTo(x - half * 0.3, base - (base - top) * 0.35, x, top);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function pine(x, y, size) {
    const s = treeSize * size;
    drawShape([[x - s * 0.06, y], [x + s * 0.06, y], [x + s * 0.06, y - s * 0.2],
      [x - s * 0.06, y - s * 0.2]], '#4a2f22');
    for (let i = 0; i < 4; i++) {
      const base = y - s * (0.14 + i * 0.22);
      const half = s * (0.44 - i * 0.08);
      const top = base - s * 0.4;
      const green = ctx.createLinearGradient(x - half, 0, x + half, 0);
      green.addColorStop(0, '#2f8f78');
      green.addColorStop(1, '#0a3038');
      branch(x, top, half, base, green);
      branch(x, top, half * 0.55, top + s * 0.2, '#f2f8ff');   // หิมะ
    }
    // ดาวบนยอด
    const cy = y - s * 1.22;
    drawImageAt(glows[1], x, cy, s * 0.35);
    drawShape(Array.from({ length: 10 }, (_, i) => {
      const a = i * Math.PI / 5 - Math.PI / 2;
      const r = s * (i % 2 ? 0.035 : 0.085);
      return [x + Math.cos(a) * r, cy + Math.sin(a) * r];
    }), '#ffe566');
  }

  function pineForest(time) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const ground = bottomY - treeSize * 0.27;
    // [จุดยึด, ระยะห่างจากจุดยึด (คิดเป็นเท่าของ treeSize), ขนาด]
    // จุดยึด: 0 = ขอบซ้าย, 0.5 = กลาง, 1 = ขอบขวา
     [[0,    0.10, 0.2],     // ต้นซ้าย
     [0,    0.22, 0.15],
     [1,   -0.22, 0.16],    // ต้นขวา
     [1,   -0.06, 0.23]]
.forEach(([anchor, offset, size], n) => {
      const x = width * anchor + treeSize * offset;
      pine(x, ground, size);
      for (let i = 0; i < 6; i++) {   // ไฟบนต้นสน
        ctx.globalAlpha = 0.6 + Math.sin(time * 3 + i + n) * 0.4;
        const s = treeSize * size;
        drawImageAt(glows[(i + n) % 5], x + Math.sin(i * 2.4) * s * (0.26 - i * 0.035),
          ground - s * (0.25 + i * 0.13), s * 0.13);
      }
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  }

  // หลอดทรงหยดน้ำ จุด (0, 0) คือจุดที่ห้อยกับสาย
  function bulb(color, bright) {
    ctx.fillStyle = '#d8b45a';
    ctx.fillRect(-3.5, 0, 7, 6);                  // ขั้วหลอด
    ctx.beginPath();
    ctx.moveTo(-3, 6);
    ctx.bezierCurveTo(-11, 12, -8, 24, 0, 27);
    ctx.bezierCurveTo(8, 24, 11, 12, 3, 6);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.globalAlpha = 0.35 + bright * 0.5;        // ไส้หลอดสว่าง
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.ellipse(0, 16, 3, 5.5, 0, 0, FULL_CIRCLE);
    ctx.fill();
    ctx.globalAlpha = 0.85;                       // เงาสะท้อนบนแก้ว
    ctx.beginPath();
    ctx.ellipse(-3.5, 13, 1.3, 3.5, 0.4, 0, FULL_CIRCLE);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function stringLights(time) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const u = treeSize / 500;   // ขนาดสายไฟ: เลข 500 น้อยลง = ใหญ่ขึ้น
    const span = 190;           // ความกว้างแต่ละช่วง
    const count = Math.ceil(width / 2 / u / span);
    ctx.translate(width / 2, 0); // ยึดกลางจอ
    ctx.scale(u, u);             // ย่อขยายพร้อมฉาก

    // สองชั้น: ชั้นหลังเป็นไฟเม็ดเล็ก ชั้นหน้าเป็นหลอดใหญ่
    for (let k = -count; k < count; k++) {
      const x0 = k * span;

      // ชั้นหลัง
      const backSag = 62;
      ctx.strokeStyle = 'rgba(120, 160, 180, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0 + span / 2, 0);
      ctx.quadraticCurveTo(x0 + span, backSag, x0 + span * 1.5, 0);
      ctx.stroke();
      for (let i = 1; i < 10; i++) {
        const p = i / 10;
        const x = x0 + span / 2 + p * span;
        const y = backSag * 2 * p * (1 - p);
        ctx.globalAlpha = 0.5 + Math.sin(time * 2.5 + i * 1.7 + k) * 0.45;
        drawImageAt(glows[1], x, y, 14);
        ctx.fillStyle = '#fff4c2';
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, FULL_CIRCLE);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // ชั้นหน้า
      const sag = 40;
      ctx.strokeStyle = '#24505f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.quadraticCurveTo(x0 + span / 2, sag, x0 + span, 0);
      ctx.stroke();
      for (let i = 1; i < 5; i++) {
        const p = i / 5;
        const x = x0 + p * span;
        const y = sag * 2 * p * (1 - p);
        const n = ((((i + k) % 5) + 5) % 5);
        // แสงไล่เป็นคลื่นไปตามสาย
        const bright = 0.5 + Math.sin(time * 3 - (k * 4 + i) * 0.6) * 0.5;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(time * 1.4 + i + k) * 0.12);   // แกว่งเบา ๆ
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.25 + bright * 0.6;
        drawImageAt(glows[n], 0, 16, 44 + bright * 26);    // แสงฟุ้ง
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        bulb(colors[n], bright);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  const beforeParticles = drawParticles;
  drawParticles = function (time) {
    const treeX = 0;     // บวก = ไปขวา, ลบ = ไปซ้าย
    const treeY = treeSize * 0.08;   // บวก = ลงล่าง, ลบ = ขึ้นบน

    ctx.save();
    ctx.translate(treeX, treeY);
    pineForest(time);
    ctx.restore();

    beforeParticles(time);
  };

  const beforeTitle = drawTitle;
  drawTitle = function () {
    stringLights(performance.now() / 1000);
    beforeTitle();
  };
})();