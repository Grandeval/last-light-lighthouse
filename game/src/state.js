// state.js — one job: the mutable game state and the small helpers that read it.
// No rendering, no input, no puzzle rules here — puzzles.js owns the rules.
import { PUZZLE_STEPS } from './data.js';

export function createState() {
  return {
    screen: 'title', // title | play | win
    scene: 'lamp',
    flags: {}, // puzzle flags, e.g. { 'take-can': true }
    inventory: [], // item ids in order, e.g. ['canEmpty', 'key']
    selectedItem: null, // item id the player picked to use, or null
    mara: { x: 620, y: 632, walking: false, targetX: 620, face: 1, bob: 0 },
    pendingAction: null, // { kind, hotspotId, itemId } run when Mara arrives
    dialog: [], // queued dialogue lines { speaker, text }
    dialogShown: 0, // typewriter chars shown of the current line
    dialogDone: false,
    journalOpen: false,
    paused: false,
    muted: false,
    hover: null, // hotspot id under the cursor, or null
    clicks: 0,
    startedAt: 0, // ms timestamp when play began
    wonAt: 0,
    lampLit: false,
    lampFueled: false,
    drawerOpen: false,
    portraitMoved: false,
    logRead: false,
    crankTurns: 0,
    beamAngle: -0.5,
    beamFrozen: false,
    bestMs: 0,
  };
}

export function hasFlag(state, flag) {
  return !!state.flags[flag];
}

export function setFlag(state, flag) {
  state.flags[flag] = true;
}

export function puzzleDoneCount(state) {
  return PUZZLE_STEPS.filter((s) => state.flags[s.id]).length;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function replaceItem(state, oldId, newId) {
  const i = state.inventory.indexOf(oldId);
  if (i >= 0) state.inventory[i] = newId;
  else state.inventory.push(newId);
  if (state.selectedItem === oldId) state.selectedItem = newId;
}

export function queueDialog(state, lines) {
  for (const line of lines) state.dialog.push(line);
  if (state.dialog.length > 0 && state.dialogShown === 0 && state.dialogDone) {
    state.dialogDone = false;
  }
}

export function currentDialog(state) {
  return state.dialog.length > 0 ? state.dialog[0] : null;
}

export function advanceDialog(state) {
  const line = currentDialog(state);
  if (!line) return false;
  if (state.dialogShown < line.text.length) {
    state.dialogShown = line.text.length;
    return true;
  }
  state.dialog.shift();
  state.dialogShown = 0;
  state.dialogDone = state.dialog.length === 0;
  return true;
}
