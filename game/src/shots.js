// shots.js — one job: stage a deterministic state for each screenshot.
// main.js reads ?shot=<name>, calls stageShot, paints twice and sets
// window.__shotReady so the screenshot script knows the frame is settled.
// The staged states are real game states, never a separate mock scene.
import { dialogueById } from './data.js';
import { queueDialog, setFlag } from './state.js';

function setDialogNow(state, ids) {
  state.dialog = [];
  state.dialogShown = 0;
  state.dialogDone = false;
  queueDialog(state, ids.map(dialogueById).filter(Boolean));
  // Show the first line fully typed in the shot.
  if (state.dialog.length > 0) state.dialogShown = state.dialog[0].text.length;
}

export function stageShot(state, name) {
  state.screen = 'play';
  state.startedAt = Date.now() - 1000 * 60 * 4;
  state.journalOpen = false;
  state.paused = false;
  state.muted = true;
  state.hover = null;
  state.selectedItem = null;
  state.mara.walking = false;

  if (name === 'cover') {
    // The densest moment: lamp room, Mara before the lens, two items in the
    // inventory (oil can + brass key), a dialogue line, glowing hotspots.
    state.scene = 'lamp';
    setFlag(state, 'take-can');
    setFlag(state, 'fill-can');
    setFlag(state, 'read-log');
    setFlag(state, 'find-key');
    state.logRead = true;
    state.portraitMoved = true;
    state.inventory = ['canFull', 'key'];
    state.mara.x = 640;
    state.mara.y = 632;
    state.mara.face = -1;
    state.hover = 'lens';
    setDialogNow(state, ['mara-oil']);
    return;
  }
  if (name === 'study') {
    // Study: drawer open, key just used, flint in hand, a dialogue line.
    state.scene = 'study';
    setFlag(state, 'take-can');
    setFlag(state, 'fill-can');
    setFlag(state, 'read-log');
    setFlag(state, 'find-key');
    setFlag(state, 'open-drawer');
    state.logRead = true;
    state.portraitMoved = true;
    state.drawerOpen = true;
    state.inventory = ['canFull', 'flint'];
    state.mara.x = 520;
    state.mara.y = 632;
    state.mara.face = 1;
    state.hover = 'drawer';
    setDialogNow(state, ['note']);
    return;
  }
  if (name === 'light') {
    // The lamp lit, the lens glowing, the striker's spark just spent.
    state.scene = 'lamp';
    setFlag(state, 'take-can');
    setFlag(state, 'fill-can');
    setFlag(state, 'read-log');
    setFlag(state, 'find-key');
    setFlag(state, 'open-drawer');
    setFlag(state, 'light-lamp');
    state.logRead = true;
    state.portraitMoved = true;
    state.drawerOpen = true;
    state.lampLit = true;
    state.lampFueled = true;
    state.inventory = ['canEmpty'];
    state.mara.x = 480;
    state.mara.y = 632;
    state.mara.face = 1;
    state.hover = 'lens';
    setDialogNow(state, ['mara-lit']);
    return;
  }
  if (name === 'finale') {
    // The beam sweeping the storm sea, the ship in the distance, win banner.
    state.scene = 'lamp';
    for (const step of ['take-can', 'fill-can', 'read-log', 'find-key', 'open-drawer', 'light-lamp', 'turn-crank']) {
      setFlag(state, step);
    }
    state.logRead = true;
    state.portraitMoved = true;
    state.drawerOpen = true;
    state.lampLit = true;
    state.lampFueled = true;
    state.inventory = [];
    state.mara.x = 700;
    state.mara.y = 632;
    state.mara.face = -1;
    state.screen = 'win';
    state.wonAt = state.startedAt + 1000 * 60 * 6 + 32000;
    state.clicks = 47;
    state.bestMs = 1000 * 60 * 6 + 32000;
    // Freeze the beam pointing left, onto the ship in the storm sea.
    state.beamFrozen = true;
    state.beamAngle = 2.95;
    // A real win always queues Mara's win line under the panel — so does this shot.
    setDialogNow(state, ['mara-win']);
    return;
  }
  // Unknown ?shot= value: plain lamp room, no dialog.
  state.scene = 'lamp';
}

export const SHOT_NAMES = ['cover', 'study', 'light', 'finale'];
