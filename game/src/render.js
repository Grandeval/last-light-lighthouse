// render.js — one job: paint everything the player sees on the canvas.
// Backgrounds are pre-painted once per scene onto offscreen canvases from a
// seeded RNG (deterministic brush dabs); each frame only adds the living
// parts: Mara walking, the lens glow, rain, the sweeping beam, dialog,
// inventory, journal, title, pause and win screens. 100% procedural art.
import { FIELD_W, FIELD_H, PALETTE, TUNING } from './config.js';
import { mulberry32, range } from './random.js';
import { DIALOGUE, ITEMS, PUZZLE_STEPS, SCENES, TITLE_BASE } from './data.js';
import { currentDialog, puzzleDoneCount } from './state.js';

const bgCache = {};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function skyGradient(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD_W, 460);
}

function brushDabs(ctx, rng, x0, y0, x1, y1, colors, count, rMin, rMax, alpha) {
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = alpha * (0.5 + rng() * 0.5);
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    ctx.beginPath();
    ctx.ellipse(range(rng, x0, x1), range(rng, y0, y1), range(rng, rMin, rMax), range(rng, rMin * 0.5, rMax * 0.6), rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function seaWaves(ctx, rng, yBase) {
  for (let w = 0; w < TUNING.seaWaveCount; w++) {
    const y = yBase + w * 26;
    ctx.strokeStyle = w % 2 === 0 ? PALETTE.seaLight : '#1d4a61';
    ctx.lineWidth = 5 + rng() * 4;
    ctx.beginPath();
    for (let x = 0; x <= FIELD_W; x += 32) {
      const yy = y + Math.sin(x * 0.02 + w * 1.7) * 6;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function paintLampBackground(ctx) {
  const rng = mulberry32(SCENES.lamp.seed);
  skyGradient(ctx, PALETTE.nightSkyTop, PALETTE.nightSkyBottom);
  // Storm clouds.
  brushDabs(ctx, rng, 0, 0, FIELD_W, 180, ['#16283a', '#1f3a52', '#0e1c2c'], 90, 30, 90, 0.5);
  // Sea through the big window band.
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(0, 300, FIELD_W, 160);
  seaWaves(ctx, rng, 320);
  // Wooden floor.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 460, FIELD_W, 260);
  ctx.fillStyle = PALETTE.wood;
  for (let y = 470; y < FIELD_H; y += 46) {
    ctx.fillRect(0, y, FIELD_W, 3);
    for (let x = 0; x < FIELD_W; x += 160) {
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(x + ((y / 46) % 2) * 80, y + 3, 2, 43);
    }
    ctx.fillStyle = PALETTE.wood;
  }
  brushDabs(ctx, rng, 0, 460, FIELD_W, FIELD_H, ['#5a3d24', '#7a5636'], 60, 20, 60, 0.35);
  // Window frame (left).
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(52, 72, 256, 276);
  ctx.fillStyle = '#0a1a28';
  ctx.fillRect(64, 84, 232, 252);
  const wg = ctx.createLinearGradient(64, 84, 64, 336);
  wg.addColorStop(0, '#274b63');
  wg.addColorStop(1, '#0d2f45');
  ctx.fillStyle = wg;
  ctx.fillRect(70, 90, 220, 240);
  seaWaves(ctx, rng, 250);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(180, 90); ctx.lineTo(180, 330); ctx.moveTo(70, 210); ctx.lineTo(290, 210); ctx.stroke();
  // Brass frame around the great lens.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(640, 255, 168, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(640, 255, 150, 0, Math.PI * 2); ctx.stroke();
  // Lens glass: dark prism rings.
  for (let r = 140; r > 10; r -= 18) {
    ctx.strokeStyle = r % 36 === 0 ? '#2c4a5e' : '#1b3245';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(640, 255, r, 0, Math.PI * 2); ctx.stroke();
  }
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    ctx.strokeStyle = 'rgba(120,160,190,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640 + Math.cos(ang) * 18, 255 + Math.sin(ang) * 18);
    ctx.lineTo(640 + Math.cos(ang) * 142, 255 + Math.sin(ang) * 142);
    ctx.stroke();
  }
  ctx.fillStyle = '#0a1826';
  ctx.beginPath(); ctx.arc(640, 255, 16, 0, Math.PI * 2); ctx.fill();
  // Oil lamp on its brass stand (left of lens).
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(376, 470, 16, 40);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.ellipse(384, 462, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath(); ctx.ellipse(384, 448, 10, 16, 0, 0, Math.PI * 2); ctx.fill();
  // Logbook lectern (right).
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1000, 470, 14, 60);
  ctx.save();
  ctx.translate(1007, 440);
  ctx.rotate(-0.25);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-55, -18, 110, 36);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(-46, -14, 92, 28);
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-40, -8 + i * 6); ctx.lineTo(40, -8 + i * 6); ctx.stroke();
  }
  ctx.restore();
  // Stairs down (right edge).
  ctx.fillStyle = PALETTE.woodDark;
  for (let i = 0; i < 5; i++) ctx.fillRect(1090 + i * 4, 640 - i * 26, 170 - i * 4, 22);
  // Oil-can hook (left wall).
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(235, 420, 14, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  // Gull on the window sill.
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath(); ctx.ellipse(145, 348, 34, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(172, 336, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath(); ctx.moveTo(182, 334); ctx.lineTo(196, 338); ctx.lineTo(182, 342); ctx.closePath(); ctx.fill();
  // Vignette.
  const v = ctx.createRadialGradient(640, 330, 240, 640, 330, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);
}

function paintStudyBackground(ctx) {
  const rng = mulberry32(SCENES.study.seed);
  skyGradient(ctx, '#241a12', '#3a2a1a');
  brushDabs(ctx, rng, 0, 0, FIELD_W, 200, ['#2e2115', '#4a3520', '#1c130b'], 70, 30, 80, 0.5);
  // Wooden floor.
  ctx.fillStyle = '#3d2a18';
  ctx.fillRect(0, 460, FIELD_W, 260);
  ctx.fillStyle = '#54371f';
  for (let y = 470; y < FIELD_H; y += 46) ctx.fillRect(0, y, FIELD_W, 3);
  brushDabs(ctx, rng, 0, 460, FIELD_W, FIELD_H, ['#4a3018', '#6b4a2a'], 50, 20, 60, 0.35);
  // Wall map (framed).
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(612, 102, 236, 186);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(622, 112, 216, 166);
  ctx.strokeStyle = '#7a6a45';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 260); ctx.lineTo(700, 180); ctx.lineTo(780, 220); ctx.lineTo(820, 140);
  ctx.stroke();
  ctx.fillStyle = '#8a5a2a';
  ctx.beginPath(); ctx.arc(700, 180, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(780, 220, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4a2a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('PETA TANJUNG HARAP', 648, 132);
  // Portrait in a gilt frame.
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(872, 112, 166, 206);
  ctx.fillStyle = '#2c3a4a';
  ctx.fillRect(882, 122, 146, 186);
  ctx.fillStyle = '#d9b48a';
  ctx.beginPath(); ctx.arc(955, 190, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a5a6a';
  ctx.beginPath(); ctx.ellipse(955, 268, 52, 34, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath(); ctx.ellipse(955, 210, 34, 10, 0, 0, Math.PI); ctx.fill();
  // Big desk.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(480, 470, 340, 24);
  ctx.fillRect(500, 494, 18, 130);
  ctx.fillRect(782, 494, 18, 130);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(480, 470, 340, 10);
  // Drawer front on the desk.
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(560, 420, 170, 52);
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 3;
  ctx.strokeRect(560, 420, 170, 52);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(645, 446, 9, 0, Math.PI * 2); ctx.fill();
  // Table lamp, warm.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(500, 420, 10, 50);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.moveTo(480, 420); ctx.lineTo(530, 420); ctx.lineTo(520, 388); ctx.lineTo(490, 388); ctx.closePath(); ctx.fill();
  // Radio on the desk.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(300, 400, 130, 70);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath(); ctx.arc(330, 435, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(360, 418, 56, 20);
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(420, 400); ctx.lineTo(452, 330); ctx.stroke();
  // Oil drum (left).
  ctx.fillStyle = '#3a4a55';
  ctx.beginPath(); ctx.ellipse(165, 590, 75, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(90, 420, 150, 172);
  ctx.fillStyle = '#2c3844';
  ctx.fillRect(90, 470, 150, 10);
  ctx.fillRect(90, 530, 150, 10);
  ctx.fillStyle = '#c9973f';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('MINYAK', 118, 512);
  // Coal stove (right).
  ctx.fillStyle = '#222222';
  ctx.fillRect(1080, 420, 140, 180);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.ellipse(1150, 500, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath(); ctx.ellipse(1150, 500, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111111';
  ctx.fillRect(1140, 380, 20, 44);
  // Stairs up (narrow strip at the left edge, clear of the oil drum).
  ctx.fillStyle = '#3d2a18';
  for (let i = 0; i < 4; i++) ctx.fillRect(8, 640 - i * 22, 84, 20);
  // Warm lamp glow wash.
  const glow = ctx.createRadialGradient(505, 400, 10, 505, 400, 320);
  glow.addColorStop(0, 'rgba(255, 200, 90, 0.28)');
  glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);
  // Vignette.
  const v = ctx.createRadialGradient(640, 330, 240, 640, 330, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);
}

function getBackground(sceneId) {
  if (bgCache[sceneId]) return bgCache[sceneId];
  const canvas = document.createElement('canvas');
  canvas.width = FIELD_W;
  canvas.height = FIELD_H;
  const ctx = canvas.getContext('2d');
  if (sceneId === 'study') paintStudyBackground(ctx);
  else paintLampBackground(ctx);
  bgCache[sceneId] = canvas;
  return canvas;
}

function drawMara(ctx, state, time) {
  const m = state.mara;
  const bob = m.walking ? Math.abs(Math.sin(time * 9)) * TUNING.walkBobPx : Math.sin(time * 2) * 1.2;
  const feetY = m.y - bob;
  const x = m.x;
  const swing = m.walking ? Math.sin(time * 9) * 9 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x, m.y + 4, 42, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.strokeStyle = '#2e2a20';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 10, feetY - 62); ctx.lineTo(x - 14 + swing, feetY - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 10, feetY - 62); ctx.lineTo(x + 14 - swing, feetY - 2); ctx.stroke();
  // Raincoat: yellow, flared.
  ctx.fillStyle = PALETTE.coatYellow;
  ctx.beginPath();
  ctx.moveTo(x - 26, feetY - 168);
  ctx.quadraticCurveTo(x - 46, feetY - 90, x - 38, feetY - 58);
  ctx.lineTo(x + 38, feetY - 58);
  ctx.quadraticCurveTo(x + 46, feetY - 90, x + 26, feetY - 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x - 38, feetY - 96, 76, 4);
  // Buttons.
  ctx.fillStyle = '#8a6420';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x, feetY - 146 + i * 26, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Red scarf.
  ctx.fillStyle = PALETTE.scarfRed;
  ctx.fillRect(x - 24, feetY - 176, 48, 14);
  ctx.save();
  ctx.translate(x + 18, feetY - 166);
  ctx.rotate(0.5 + Math.sin(time * 2.4) * 0.08);
  ctx.fillRect(0, -5, 34, 10);
  ctx.restore();
  // Hooded head.
  ctx.fillStyle = PALETTE.coatYellow;
  ctx.beginPath(); ctx.arc(x, feetY - 190, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(x + m.face * 4, feetY - 188, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.beginPath(); ctx.arc(x + m.face * 12, feetY - 190, 2.4, 0, Math.PI * 2); ctx.fill();
  // Hand lantern, warm glow.
  const lx = x + m.face * 40;
  const ly = feetY - 96;
  const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 46);
  lg.addColorStop(0, 'rgba(255, 214, 106, 0.75)');
  lg.addColorStop(1, 'rgba(255, 214, 106, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(lx, ly, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.coatYellow;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + m.face * 22, feetY - 130); ctx.lineTo(lx, ly - 8); ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 8, ly - 12, 16, 24);
  ctx.fillStyle = PALETTE.lampCore;
  ctx.fillRect(lx - 5, ly - 8, 10, 16);
}

function drawLensGlow(ctx, state, time) {
  if (!state.lampLit) return;
  const flicker = 0.85 + Math.sin(time * 7) * 0.06 + Math.sin(time * 13) * 0.04;
  const g = ctx.createRadialGradient(640, 255, 10, 640, 255, 260);
  g.addColorStop(0, `rgba(255, 243, 196, ${0.95 * flicker})`);
  g.addColorStop(0.45, `rgba(255, 215, 106, ${0.55 * flicker})`);
  g.addColorStop(1, 'rgba(255, 215, 106, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(640, 255, 260, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.lampCore;
  ctx.beginPath(); ctx.arc(640, 255, 26 + Math.sin(time * 5) * 3, 0, Math.PI * 2); ctx.fill();
  // Lamp flame.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(384, 438, 9, 18 + Math.sin(time * 9) * 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.lampCore;
  ctx.beginPath(); ctx.ellipse(384, 442, 4, 9, 0, 0, Math.PI * 2); ctx.fill();
}

function drawBeam(ctx, state, time) {
  if (state.screen !== 'win') return;
  const angle = state.beamFrozen ? state.beamAngle : -0.45 + Math.sin(time * 0.5) * 0.5;
  ctx.save();
  ctx.translate(640, 255);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 900, 0);
  beam.addColorStop(0, 'rgba(255, 240, 180, 0.85)');
  beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(900, -150);
  ctx.lineTo(900, 150);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Ship in the distance, caught by the beam.
  const shipX = 180 + Math.sin(time * 0.4) * 12;
  ctx.fillStyle = '#101c28';
  ctx.fillRect(shipX - 46, 330, 92, 16);
  ctx.fillRect(shipX - 8, 300, 8, 32);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(shipX - 30, 312, 8, 8);
  ctx.fillRect(shipX + 18, 312, 8, 8);
}

function drawRain(ctx, time, seed) {
  const rng = mulberry32(seed);
  ctx.strokeStyle = 'rgba(180, 210, 235, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < TUNING.rainDrops; i++) {
    const x0 = rng() * FIELD_W;
    const y0 = rng() * FIELD_H;
    const speed = 420 + rng() * 160;
    const y = (y0 + time * speed) % FIELD_H;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x0 - 6, y + 16);
    ctx.stroke();
  }
}

function drawHotspotGlow(ctx, state, time) {
  if (state.screen !== 'play' || state.journalOpen || state.paused) return;
  const scene = SCENES[state.scene];
  const pulse = 0.22 + 0.14 * Math.sin((time / TUNING.hotspotPulseSec) * Math.PI * 2);
  for (const h of scene.hotspots) {
    const hovered = state.hover === h.id;
    ctx.strokeStyle = hovered ? 'rgba(255, 215, 106, 0.95)' : `rgba(255, 215, 106, ${pulse})`;
    ctx.lineWidth = hovered ? 3.5 : 2;
    roundRect(ctx, h.x, h.y, h.w, h.h, 14);
    ctx.stroke();
    if (hovered) {
      ctx.fillStyle = 'rgba(255, 215, 106, 0.12)';
      roundRect(ctx, h.x, h.y, h.w, h.h, 14);
      ctx.fill();
    }
  }
}

function drawItemIcon(ctx, itemId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (itemId === 'canEmpty' || itemId === 'canFull') {
    ctx.fillStyle = itemId === 'canFull' ? '#8a7a55' : '#9aa4ab';
    roundRect(ctx, -14, -10, 28, 30, 4);
    ctx.fill();
    ctx.strokeStyle = '#5a646b';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(-20, -18); ctx.lineTo(-6, -18); ctx.stroke();
    if (itemId === 'canFull') {
      ctx.fillStyle = '#c9973f';
      ctx.fillRect(-10, 2, 20, 6);
    }
  } else if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-6, 0, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(18, 0); ctx.moveTo(12, 0); ctx.lineTo(12, 8); ctx.moveTo(18, 0); ctx.lineTo(18, 8); ctx.stroke();
  } else if (itemId === 'flint') {
    ctx.fillStyle = '#6a6a72';
    ctx.beginPath(); ctx.moveTo(-12, 10); ctx.lineTo(-4, -12); ctx.lineTo(12, -6); ctx.lineTo(10, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.moveTo(14, -14); ctx.lineTo(20, -4); ctx.lineTo(10, -8); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  if (state.inventory.length === 0) return;
  const slot = TUNING.inventorySlot;
  const labelW = 72;
  const x0 = FIELD_W - 24 - state.inventory.length * (slot + 8);
  const y0 = 16;
  ctx.fillStyle = 'rgba(12, 24, 38, 0.85)';
  roundRect(ctx, x0 - labelW - 6, y0 - 8, labelW + state.inventory.length * (slot + 8) + 12, slot + 16, 10);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('BARANG', x0 - labelW + 2, y0 + slot / 2 + 4);
  state.inventory.forEach((itemId, i) => {
    const x = x0 + i * (slot + 8);
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = selected ? 'rgba(255, 215, 106, 0.35)' : 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, x, y0, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.hintGold : 'rgba(232, 220, 192, 0.5)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, y0, slot, slot, 8);
    ctx.stroke();
    drawItemIcon(ctx, itemId, x + slot / 2, y0 + slot / 2 + 4);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${i + 1}`, x + slot - 7, y0 + 14);
    ctx.textAlign = 'left';
  });
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawDialog(ctx, state) {
  const line = currentDialog(state);
  if (!line) return;
  const boxY = FIELD_H - TUNING.dialogBoxH - 8;
  ctx.fillStyle = PALETTE.dialogBg;
  roundRect(ctx, 24, boxY, FIELD_W - 48, TUNING.dialogBoxH, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, 24, boxY, FIELD_W - 48, TUNING.dialogBoxH, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.hintGold;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(line.speaker, 48, boxY + 30);
  ctx.fillStyle = PALETTE.dialogLine;
  ctx.font = '19px Georgia, serif';
  const shown = line.text.slice(0, state.dialogShown);
  const lines = wrapText(ctx, shown, FIELD_W - 120);
  lines.forEach((l, i) => ctx.fillText(l, 48, boxY + 60 + i * 26));
  if (state.dialogShown >= line.text.length) {
    ctx.fillStyle = PALETTE.hintGold;
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('klik / spasi untuk lanjut ▼', FIELD_W - 48, boxY + TUNING.dialogBoxH - 12);
    ctx.textAlign = 'left';
  }
}

function drawTooltip(ctx, state) {
  if (!state.hover || state.screen !== 'play') return;
  const scene = SCENES[state.scene];
  const h = scene.hotspots.find((x) => x.id === state.hover);
  if (!h) return;
  const item = state.selectedItem ? ITEMS[state.selectedItem] : null;
  const text = item ? `Gunakan ${item.name} pada ${h.name}` : h.name;
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(text).width + 28;
  const x = Math.min(Math.max(20, (state.mouseX || 640) - w / 2), FIELD_W - w - 20);
  ctx.fillStyle = 'rgba(12, 24, 38, 0.92)';
  roundRect(ctx, x, 52, w, 34, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, 52, w, 34, 8);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, 75);
  ctx.textAlign = 'left';
}

function drawHintButton(ctx, state) {
  ctx.fillStyle = 'rgba(12, 24, 38, 0.85)';
  roundRect(ctx, 16, 16, 108, 34, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 16, 16, 108, 34, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.hintGold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Hint (H)', 28, 39);
}

function drawJournal(ctx, state) {
  ctx.fillStyle = 'rgba(5, 10, 18, 0.72)';
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);
  ctx.fillStyle = '#f3e8cf';
  roundRect(ctx, 290, 70, 700, 560, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 70, 700, 560, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Jurnal Mara', 330, 116);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Petunjuk', 330, 152);
  const clues = [];
  if (state.logRead) clues.push('Buku Log: kunci laci ada di balik potret ayah.');
  if (state.flags['open-drawer']) clues.push('Catatan Mara: pemantik itu warisan ayah.');
  if (state.lampLit) clues.push('Lampu menyala — putar engkol untuk menyapu laut.');
  if (clues.length === 0) clues.push('Belum ada petunjuk. Baca Buku Log di mimbar.');
  ctx.font = '16px Georgia, serif';
  let clueY = 182;
  for (const c of clues) {
    const lines = wrapText(ctx, `• ${c}`, 620);
    lines.forEach((l, j) => ctx.fillText(l, 330, clueY + j * 22));
    clueY += lines.length * 22 + 4;
  }
  const clueBlockH = Math.max(60, clueY - 182);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`Rantai Puzzle — ${puzzleDoneCount(state)}/7`, 330, 182 + clueBlockH + 24);
  ctx.font = '16px Georgia, serif';
  PUZZLE_STEPS.forEach((step, i) => {
    const y = 182 + clueBlockH + 54 + i * 30;
    const done = !!state.flags[step.id];
    ctx.fillStyle = done ? '#2e7d32' : '#8a7a55';
    ctx.fillText(done ? '☑' : '☐', 330, y);
    ctx.fillStyle = done ? '#2e7d32' : PALETTE.ink;
    ctx.fillText(step.label, 358, y);
  });
  ctx.fillStyle = '#8a7a55';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Tekan J atau klik di luar jurnal untuk menutup.', 330, 606);
}

function drawTitle(ctx, state, time) {
  ctx.drawImage(getBackground('lamp'), 0, 0);
  drawRain(ctx, time, 7);
  // Lighthouse silhouette.
  ctx.fillStyle = '#0a1826';
  ctx.beginPath();
  ctx.moveTo(150, 640); ctx.lineTo(190, 220); ctx.lineTo(230, 220); ctx.lineTo(270, 640);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0a1826';
  ctx.fillRect(176, 180, 68, 44);
  const glow = ctx.createRadialGradient(210, 200, 6, 210, 200, 130);
  glow.addColorStop(0, 'rgba(255, 230, 140, 0.9)');
  glow.addColorStop(1, 'rgba(255, 230, 140, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(210, 200, 130, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(5, 10, 18, 0.55)';
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hintGold;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(TITLE_BASE, 640, 240);
  ctx.fillStyle = '#f3e8cf';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('7 Puzzles  •  2 Rooms  •  ' + DIALOGUE.length + ' Dialogues', 640, 292);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#cfe0ea';
  ctx.fillText('Malam badai di mercusuar Tanjung Harap. Lampu besar padam,', 640, 350);
  ctx.fillText('dan kapal Merpati sebentar lagi sampai di karang.', 640, 380);
  const pulse = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.fillStyle = `rgba(255, 215, 106, ${pulse})`;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Klik untuk mulai —', 640, 470);
  ctx.fillStyle = '#9fb4c4';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Klik hotspot untuk berjalan & memakai  •  1–4 pilih barang  •  H hint  •  J jurnal  •  Esc jeda', 640, 520);
  ctx.textAlign = 'left';
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(5, 12, 20, 0.45)';
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);
  ctx.fillStyle = '#f3e8cf';
  roundRect(ctx, 340, 150, 600, 380, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 150, 600, 380, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8a6420';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('LAMPU MENYALA!', 640, 214);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Sorot menyapu laut badai — kapal Merpati selamat.', 640, 254);
  ctx.font = '18px Georgia, serif';
  const seconds = Math.max(0, Math.round((state.wonAt - state.startedAt) / 1000));
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  ctx.fillText(`Waktu: ${mm}:${ss}   •   Klik: ${state.clicks}   •   Puzzle: ${puzzleDoneCount(state)}/7`, 640, 306);
  if (state.bestMs > 0) {
    const b = Math.round(state.bestMs / 1000);
    ctx.fillText(`Waktu terbaik: ${String(Math.floor(b / 60)).padStart(2, '0')}:${String(b % 60).padStart(2, '0')}`, 640, 340);
  }
  ctx.fillStyle = '#2e7d32';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Mara tersenyum. Tanjung Harap bercahaya lagi.', 640, 392);
  ctx.fillStyle = '#8a6420';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Klik di mana saja atau tekan R untuk main lagi', 640, 470);
  ctx.textAlign = 'left';
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(5, 10, 18, 0.7)';
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e8cf';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('Jeda', 640, 340);
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Tekan Esc untuk lanjut bermain', 640, 384);
  ctx.textAlign = 'left';
}

export function render(state, ctx, time) {
  ctx.clearRect(0, 0, FIELD_W, FIELD_H);
  if (state.screen === 'title') {
    drawTitle(ctx, state, time);
    return;
  }
  ctx.drawImage(getBackground(state.scene), 0, 0);
  if (state.scene === 'lamp') drawRain(ctx, time, 7);
  drawBeam(ctx, state, time);
  drawLensGlow(ctx, state, time);
  // The oil can hangs on its hook until taken.
  if (state.scene === 'lamp' && !state.flags['take-can']) {
    ctx.fillStyle = '#9aa4ab';
    roundRect(ctx, 222, 428, 28, 30, 4);
    ctx.fill();
    ctx.strokeStyle = '#5a646b';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(222, 428); ctx.lineTo(216, 420); ctx.lineTo(230, 420); ctx.stroke();
  }
  // The portrait slides aside once the key is found.
  if (state.scene === 'study' && state.portraitMoved) {
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(1006, 112, 166, 206);
    ctx.fillStyle = '#1c130b';
    ctx.fillRect(1016, 122, 146, 186);
    ctx.fillStyle = '#c9973f';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('Kunci di sini!', 1022, 220);
  }
  // The drawer stands open once unlocked.
  if (state.scene === 'study' && state.drawerOpen) {
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(580, 472, 130, 40);
    ctx.strokeStyle = '#2e1f10';
    ctx.lineWidth = 3;
    ctx.strokeRect(580, 472, 130, 40);
    ctx.fillStyle = '#f3e8cf';
    ctx.fillRect(600, 482, 90, 20);
  }
  drawMara(ctx, state, time);
  drawHotspotGlow(ctx, state, time);
  drawInventory(ctx, state);
  drawHintButton(ctx, state);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(SCENES[state.scene].name, 640, 36);
  ctx.textAlign = 'left';
  drawTooltip(ctx, state);
  drawDialog(ctx, state);
  if (state.journalOpen) drawJournal(ctx, state);
  if (state.screen === 'win') drawWin(ctx, state);
  if (state.paused) drawPause(ctx);
}
