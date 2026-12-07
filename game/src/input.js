// input.js — one job: turn mouse and keyboard events into game actions.
// It knows the canvas geometry and the click targets (hotspots, inventory
// slots, hint button); the rules of what a click DOES live in puzzles.js.
import { FIELD_W, FIELD_H, TUNING } from './config.js';
import { HINTS, SCENES } from './data.js';
import { advanceDialog, currentDialog, hasFlag, queueDialog } from './state.js';
import { combineItems, useHotspot, useItemOn } from './puzzles.js';

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = FIELD_W / rect.width;
  const scaleY = FIELD_H / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function hotspotAt(state, x, y) {
  if (state.screen !== 'play') return null;
  const scene = SCENES[state.scene];
  for (const h of scene.hotspots) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function inventorySlotAt(state, x, y) {
  const slot = TUNING.inventorySlot;
  const x0 = FIELD_W - 24 - state.inventory.length * (slot + 8);
  if (y < 16 || y > 16 + slot) return -1;
  if (x < x0) return -1;
  const i = Math.floor((x - x0) / (slot + 8));
  if (i < 0 || i >= state.inventory.length) return -1;
  if (x - x0 - i * (slot + 8) > slot) return -1;
  return i;
}

function hintAt(x, y) {
  return x >= 16 && x <= 124 && y >= 16 && y <= 50;
}

export function showHint(state) {
  const done = HINTS.filter((h) => h.when.every((f) => hasFlag(state, f)));
  const hint = done[done.length - 1];
  if (!hint) return;
  // Append behind any dialog already showing — never discard queued lines.
  queueDialog(state, [{ speaker: 'Hint', text: hint.text }]);
}

export function attachInput(canvas, state, audio) {
  function startWalk(hotspot, action) {
    const mara = state.mara;
    mara.walking = true;
    mara.targetX = hotspot.walkTo;
    mara.face = hotspot.walkTo >= mara.x ? 1 : -1;
    state.pendingAction = action;
  }

  function runPending() {
    const action = state.pendingAction;
    state.pendingAction = null;
    if (!action) return;
    let result;
    if (action.kind === 'use-item') result = useItemOn(state, action.itemId, action.hotspotId);
    else result = useHotspot(state, action.hotspotId);
    if (result && result.sound) audio.play(result.sound);
  }

  function clickHotspot(hotspot) {
    state.clicks += 1;
    if (state.selectedItem) {
      const itemId = state.selectedItem;
      state.selectedItem = null;
      startWalk(hotspot, { kind: 'use-item', itemId, hotspotId: hotspot.id });
    } else {
      startWalk(hotspot, { kind: 'hotspot', hotspotId: hotspot.id });
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPos(canvas, event);
    state.mouseX = pos.x;
    state.mouseY = pos.y;
    const h = hotspotAt(state, pos.x, pos.y);
    state.hover = h ? h.id : null;
    // A hotspot only looks clickable when a click would actually use it:
    // not while dialog is open, paused, or the journal covers the screen.
    const clickable = !!h && !currentDialog(state) && !state.paused && !state.journalOpen;
    canvas.style.cursor = clickable ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    audio.ensure();
    const pos = canvasPos(canvas, event);
    if (state.screen === 'title') {
      state.screen = 'play';
      state.startedAt = Date.now();
      audio.startStorm();
      audio.play('click');
      return;
    }
    if (state.screen === 'win') {
      // Let the win line finish first; only a click with no dialog left restarts.
      if (currentDialog(state)) {
        advanceDialog(state);
        audio.play('click');
        return;
      }
      restart(state);
      audio.startStorm();
      return;
    }
    if (state.paused) return;
    if (state.journalOpen) {
      state.journalOpen = false;
      return;
    }
    if (currentDialog(state)) {
      advanceDialog(state);
      audio.play('click');
      return;
    }
    if (hintAt(pos.x, pos.y)) {
      showHint(state);
      audio.play('click');
      return;
    }
    const slot = inventorySlotAt(state, pos.x, pos.y);
    if (slot >= 0) {
      const itemId = state.inventory[slot];
      if (state.selectedItem && state.selectedItem !== itemId) {
        combineItems(state, state.selectedItem, itemId);
        state.selectedItem = null;
        audio.play('click');
      } else {
        state.selectedItem = state.selectedItem === itemId ? null : itemId;
        audio.play('click');
      }
      return;
    }
    const hotspot = hotspotAt(state, pos.x, pos.y);
    if (hotspot) clickHotspot(hotspot);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (state.screen === 'play') {
        state.paused = !state.paused;
        state.journalOpen = false;
      }
      return;
    }
    if (state.screen === 'title' && (event.key === ' ' || event.key === 'Enter')) {
      state.screen = 'play';
      state.startedAt = Date.now();
      audio.ensure();
      audio.startStorm();
      return;
    }
    if (state.screen === 'win') {
      // Space / Enter advance the win line like a click does; R restarts,
      // but only once the win line has been read — never skipping it.
      if (event.key === ' ' || event.key === 'Enter') {
        if (currentDialog(state)) advanceDialog(state);
        event.preventDefault();
        return;
      }
      if (event.key === 'r' || event.key === 'R') {
        if (currentDialog(state)) {
          advanceDialog(state);
          return;
        }
        restart(state);
        audio.startStorm();
        return;
      }
      return;
    }
    if (state.screen !== 'play' || state.paused) return;
    if (event.key === ' ') {
      if (currentDialog(state)) advanceDialog(state);
      event.preventDefault();
      return;
    }
    if (event.key === 'Enter') {
      if (currentDialog(state)) advanceDialog(state);
      return;
    }
    if (event.key === 'h' || event.key === 'H') {
      showHint(state);
      return;
    }
    if (event.key === 'j' || event.key === 'J') {
      state.journalOpen = !state.journalOpen;
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      return;
    }
    const num = Number.parseInt(event.key, 10);
    if (num >= 1 && num <= 4 && state.inventory[num - 1]) {
      const itemId = state.inventory[num - 1];
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      audio.play('click');
    }
  });

  return { runPending };
}

export function restart(state) {
  const keepBest = state.bestMs;
  const fresh = {
    screen: 'play',
    scene: 'lamp',
    flags: {},
    inventory: [],
    selectedItem: null,
    mara: { x: 620, y: 632, walking: false, targetX: 620, face: 1, bob: 0 },
    pendingAction: null,
    dialog: [],
    dialogShown: 0,
    dialogDone: false,
    journalOpen: false,
    paused: false,
    muted: state.muted,
    hover: null,
    clicks: 0,
    startedAt: Date.now(),
    wonAt: 0,
    lampLit: false,
    lampFueled: false,
    drawerOpen: false,
    portraitMoved: false,
    logRead: false,
    crankTurns: 0,
    beamAngle: -0.5,
    beamFrozen: false,
    bestMs: keepBest,
  };
  Object.assign(state, fresh);
}

// Exposed for the automated playthrough: run one puzzle action directly,
// bypassing the walk, so the test can drive the whole chain deterministically.
export function testAction(state, audio, action) {
  let result;
  if (action.kind === 'use-item') result = useItemOn(state, action.itemId, action.hotspotId);
  else result = useHotspot(state, action.hotspotId);
  if (result && result.sound) audio.play(result.sound);
  return result;
}
