// main.js — one job: boot the game and run its fixed-timestep loop.
// It wires state + input + audio + render together, walks Mara toward a
// clicked hotspot, types dialog out, and handles ?shot= staging for
// screenshots. No game rules live here — see puzzles.js.
import { FIELD_W, FIELD_H, TUNING } from './config.js';
import { createState, currentDialog } from './state.js';
import { AudioSys } from './audio.js';
import { render } from './render.js';
import { attachInput, testAction } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const state = createState();
const audio = new AudioSys();
const input = attachInput(canvas, state, audio);

// Local-only hooks: screenshot staging (?shot=) and the test driver live
// behind this gate, so the game as hosted on makefun.gg has no way to jump
// to the win screen or drive puzzles from the console. Locally the game is
// opened from file:// (screenshots, playthrough) or localhost (serve.ts).
const isLocal = window.location.protocol === 'file:'
  || window.location.hostname === 'localhost'
  || window.location.hostname === '127.0.0.1';
if (isLocal) {
  window.__game = { state, testAction: (action) => testAction(state, audio, action) };
}

const params = new URLSearchParams(window.location.search);
const shot = isLocal ? params.get('shot') : null;
if (shot) {
  stageShot(state, shot);
  state.startedAt = Date.now() - 1000 * 60 * 4;
}

let last = performance.now();
let acc = 0;
const STEP = 1000 / 60;
let timeSec = 0;

function update(dt) {
  timeSec += dt / 1000;
  const m = state.mara;
  if (m.walking) {
    const dist = m.targetX - m.x;
    const step = TUNING.walkSpeedPxPerSec * (dt / 1000);
    if (Math.abs(dist) <= step) {
      m.x = m.targetX;
      m.walking = false;
      input.runPending();
    } else {
      m.x += Math.sign(dist) * step;
      m.face = Math.sign(dist);
    }
  }
  const line = currentDialog(state);
  if (line && state.dialogShown < line.text.length) {
    state.dialogShown = Math.min(
      line.text.length,
      state.dialogShown + (TUNING.typewriterCharsPerSec * dt) / 1000,
    );
  }
  if (state.screen === 'win' && state.wonAt > 0) {
    // Best time lives in this session only: no storage is touched, so the
    // game works the same on a static host that forbids storage.
    const elapsed = state.wonAt - state.startedAt;
    if (elapsed > 0 && (state.bestMs === 0 || elapsed < state.bestMs)) {
      state.bestMs = elapsed;
    }
  }
}

function frame(now) {
  const elapsed = Math.min(now - last, 250);
  last = now;
  acc += elapsed;
  while (acc >= STEP) {
    update(STEP);
    acc -= STEP;
  }
  render(state, ctx, timeSec);
  if (statusLine) {
    const line = currentDialog(state);
    statusLine.textContent = state.screen === 'title'
      ? 'The Last Light of Tanjung Harap — klik untuk mulai.'
      : line
        ? `${line.speaker}: ${line.text}`
        : `${state.scene === 'lamp' ? 'Ruang Lampu' : 'Ruang Belajar'} — klik sebuah hotspot.`;
  }
  if (shot && !window.__shotReady) {
    // Paint twice so the staged frame is fully settled, then signal ready.
    render(state, ctx, timeSec);
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
