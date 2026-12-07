// config.js — one job: the game's fixed sizes, palette and tuning numbers.
// Nothing here knows about scenes, puzzles or input.
export const FIELD_W = 1280;
export const FIELD_H = 720;

export const PALETTE = {
  nightSkyTop: '#0b1e33',
  nightSkyBottom: '#274b63',
  seaDeep: '#0d2f45',
  seaLight: '#2e6b84',
  stormCloud: '#1a2f42',
  brass: '#c9973f',
  brassDark: '#8a6420',
  brassLight: '#f2c96b',
  wood: '#6b4a2f',
  woodDark: '#4a2f1d',
  woodLight: '#8a6238',
  lampGlow: '#ffd76a',
  lampCore: '#fff3c4',
  coatYellow: '#f2c230',
  scarfRed: '#c0392b',
  ink: '#1c2733',
  paper: '#f3e8cf',
  paperDark: '#d9c9a3',
  dialogBg: 'rgba(12, 24, 38, 0.92)',
  dialogLine: '#e8dcc0',
  hintGold: '#ffd76a',
};

export const TUNING = {
  walkSpeedPxPerSec: 260,
  walkBobPx: 3,
  typewriterCharsPerSec: 55,
  rainDrops: 90,
  seaWaveCount: 5,
  hotspotPulseSec: 1.6,
  beamSweepDegPerSec: 28,
  dialogBoxH: 118,
  inventorySlot: 64,
};
