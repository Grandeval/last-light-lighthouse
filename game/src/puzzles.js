// puzzles.js — one job: the use/combine rules and the win check.
// Every hotspot click flows through here after Mara walks over. Each rule
// returns { lines, sound } where lines are DIALOGUE ids to queue and sound
// names the effect audio.js should play. A rule never draws anything.
import { dialogueById, ITEMS } from './data.js';
import { addItem, hasFlag, queueDialog, removeItem, replaceItem, setFlag } from './state.js';

function say(state, ids) {
  const lines = ids.map(dialogueById).filter(Boolean);
  queueDialog(state, lines);
  return lines;
}

// Plain click on a hotspot (no inventory item selected).
export function useHotspot(state, hotspotId) {
  switch (hotspotId) {
    case 'mara': {
      if (hasFlag(state, 'turn-crank')) { say(state, ['mara-win']); return { sound: 'talk' }; }
      if (hasFlag(state, 'light-lamp')) { say(state, ['mara-lit']); return { sound: 'talk' }; }
      if (hasFlag(state, 'open-drawer')) { say(state, ['mara-striker']); return { sound: 'talk' }; }
      if (hasFlag(state, 'fill-can')) { say(state, ['mara-oil']); return { sound: 'talk' }; }
      if (!hasFlag(state, 'met-mara')) {
        setFlag(state, 'met-mara');
        say(state, ['mara-greet', 'mara-mission']);
        return { sound: 'talk' };
      }
      say(state, ['mara-mission']);
      return { sound: 'talk' };
    }
    case 'can-hook': {
      if (hasFlag(state, 'take-can')) { say(state, ['narr-lamp-room']); return { sound: 'talk' }; }
      setFlag(state, 'take-can');
      addItem(state, ITEMS.canEmpty.id);
      say(state, ['take-can']);
      return { sound: 'pickup', lines: ['take-can'] };
    }
    case 'logbook': {
      if (!hasFlag(state, 'read-log')) {
        setFlag(state, 'read-log');
        state.logRead = true;
        say(state, ['log-1', 'log-2', 'log-3']);
        return { sound: 'page', lines: ['read-log'] };
      }
      say(state, ['log-3']);
      return { sound: 'page' };
    }
    case 'portrait': {
      if (hasFlag(state, 'find-key')) { say(state, ['narr-study']); return { sound: 'talk' }; }
      if (!hasFlag(state, 'read-log')) {
        say(state, ['narr-study']);
        return { sound: 'talk' };
      }
      setFlag(state, 'find-key');
      state.portraitMoved = true;
      addItem(state, ITEMS.key.id);
      say(state, ['log-3']);
      return { sound: 'pickup', lines: ['find-key'] };
    }
    case 'drawer': {
      if (hasFlag(state, 'open-drawer')) { say(state, ['note']); return { sound: 'talk' }; }
      say(state, ['drawer-locked']);
      return { sound: 'locked' };
    }
    case 'crank': {
      if (hasFlag(state, 'turn-crank')) return { sound: 'talk' };
      if (!hasFlag(state, 'light-lamp')) {
        say(state, ['crank-stuck']);
        return { sound: 'clank' };
      }
      setFlag(state, 'turn-crank');
      state.crankTurns += 1;
      state.wonAt = Date.now();
      state.screen = 'win';
      say(state, ['mara-win']);
      return { sound: 'win', lines: ['turn-crank'] };
    }
    case 'radio': {
      if (hasFlag(state, 'light-lamp')) { say(state, ['radio-2']); return { sound: 'radio' }; }
      say(state, ['radio-1']);
      return { sound: 'radio' };
    }
    case 'stairs-down': {
      state.scene = 'study';
      say(state, ['narr-study']);
      return { sound: 'steps' };
    }
    case 'stairs-up': {
      state.scene = 'lamp';
      say(state, ['narr-lamp-room']);
      return { sound: 'steps' };
    }
    case 'gull': {
      say(state, ['gull']);
      return { sound: 'gull' };
    }
    case 'lens': {
      if (hasFlag(state, 'light-lamp')) { say(state, ['mara-lit']); return { sound: 'talk' }; }
      say(state, ['narr-lamp-room']);
      return { sound: 'talk' };
    }
    case 'lamp': {
      if (hasFlag(state, 'light-lamp')) { say(state, ['mara-lit']); return { sound: 'talk' }; }
      if (state.lampFueled) { say(state, ['lamp-fueled']); return { sound: 'talk' }; }
      say(state, ['lamp-empty']);
      return { sound: 'talk' };
    }
    case 'window': {
      say(state, ['window']);
      return { sound: 'storm' };
    }
    case 'drum': {
      say(state, ['narr-study']);
      return { sound: 'talk' };
    }
    case 'stove': {
      say(state, ['narr-study']);
      return { sound: 'talk' };
    }
    case 'map': {
      say(state, ['narr-study']);
      return { sound: 'talk' };
    }
    default:
      return { sound: 'click' };
  }
}

// An inventory item used on a hotspot.
export function useItemOn(state, itemId, hotspotId) {
  // Fill the can at the drum.
  if (itemId === ITEMS.canEmpty.id && hotspotId === 'drum') {
    if (!hasFlag(state, 'take-can')) return { sound: 'talk' };
    setFlag(state, 'fill-can');
    replaceItem(state, ITEMS.canEmpty.id, ITEMS.canFull.id);
    say(state, ['mara-oil']);
    return { sound: 'pour', lines: ['fill-can'] };
  }
  // Unlock the drawer with the brass key.
  if (itemId === ITEMS.key.id && hotspotId === 'drawer') {
    if (hasFlag(state, 'open-drawer')) { say(state, ['note']); return { sound: 'talk' }; }
    setFlag(state, 'open-drawer');
    state.drawerOpen = true;
    addItem(state, ITEMS.flint.id);
    removeItem(state, ITEMS.key.id);
    say(state, ['note', 'mara-striker']);
    return { sound: 'unlock', lines: ['open-drawer'] };
  }
  // Pour the filled can into the oil lamp.
  if (itemId === ITEMS.canFull.id && hotspotId === 'lamp') {
    if (state.lampFueled) { say(state, ['mara-oil']); return { sound: 'talk' }; }
    state.lampFueled = true;
    replaceItem(state, ITEMS.canFull.id, ITEMS.canEmpty.id);
    say(state, ['mara-oil']);
    return { sound: 'pour' };
  }
  // Light the fueled lamp with the flint striker.
  if (itemId === ITEMS.flint.id && hotspotId === 'lamp') {
    if (!state.lampFueled) {
      say(state, ['lamp-empty']);
      return { sound: 'talk' };
    }
    if (hasFlag(state, 'light-lamp')) { say(state, ['mara-lit']); return { sound: 'talk' }; }
    setFlag(state, 'light-lamp');
    state.lampLit = true;
    removeItem(state, ITEMS.flint.id);
    say(state, ['mara-lit']);
    return { sound: 'ignite', lines: ['light-lamp'] };
  }
  // Funny wrong-item quips.
  if (itemId === ITEMS.key.id && hotspotId === 'lens') {
    say(state, ['quip-key-lens']);
    return { sound: 'talk' };
  }
  if (itemId === ITEMS.flint.id && hotspotId === 'drum') {
    say(state, ['quip-flint-drum']);
    return { sound: 'talk' };
  }
  if (itemId === ITEMS.canEmpty.id && hotspotId === 'lamp') {
    say(state, ['quip-can-lamp-empty']);
    return { sound: 'talk' };
  }
  // Generic fallback: the item does nothing here; Mara describes the room
  // the player is actually standing in, never the other one.
  say(state, [state.scene === 'study' ? 'narr-study' : 'narr-lamp-room']);
  return { sound: 'talk' };
}

// Combine two inventory items (item-on-item in the inventory strip).
export function combineItems(state, itemA, itemB) {
  const pair = [itemA, itemB].sort().join('+');
  if (pair === 'canEmpty+flint' || pair === 'canFull+flint') {
    say(state, ['quip-can-flint']);
    return { sound: 'talk' };
  }
  // Any other pair: a plain shrug in the room the player is standing in.
  say(state, [state.scene === 'study' ? 'narr-study' : 'narr-lamp-room']);
  return { sound: 'talk' };
}
