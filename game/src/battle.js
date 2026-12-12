import { makeFoe } from './foes.js';
import { shuffle } from './random.js';

export function beginBattle(run, foeKeys) {
  run.foes = foeKeys.map((key) => makeFoe(key, run.nextUid()));
  const copies = run.cards.map((card) => ({ ...card, uid: run.nextUid() }));
  run.draw = shuffle(copies, run.rand);
  run.discard = [];
  run.hand = [];
  run.lane = [];
  run.exhaust = [];
  run.floats = [];
  run.target = 0;
  run.block = 0;
  run.energy = run.energyMax;
  run.focus = 0;
  run.screen = 'battle';
  drawCards(run, 5);
}

export function drawCards(run, n) {
  for (let i = 0; i < n; i++) {
    if (run.hand.length >= 8) return;
    if (run.draw.length === 0) {
      if (run.discard.length === 0) return;
      run.draw = shuffle(run.discard, run.rand);
      run.discard = [];
    }
    run.hand.push(run.draw.pop());
  }
}

export function incomingDamage(foes) {
  let sum = 0;
  for (const foe of foes) {
    if (foe.hp <= 0) continue;
    const kind = foe.intent.kind;
    if (kind === 'strike' || kind === 'scorch' || kind === 'cleave' || kind === 'brand') sum += foe.intent.value;
  }
  return sum;
}

function hurt(unit, amount) {
  let left = amount;
  const soaked = Math.min(unit.block || 0, left);
  unit.block = (unit.block || 0) - soaked;
  left -= soaked;
  unit.hp -= left;
  return left;
}

function livingFoe(run) {
  const chosen = run.foes[run.target];
  if (chosen && chosen.hp > 0) return chosen;
  const foe = run.foes.find((item) => item.hp > 0);
  if (!foe) return null;
  run.target = run.foes.indexOf(foe);
  return foe;
}

function strikeFoe(run, amount) {
  const foe = livingFoe(run);
  if (!foe) return;
  const dealt = hurt(foe, amount);
  run.floats.push({ id: foe.uid, text: dealt > 0 ? `−${dealt}` : 'Blocked' });
}

function addBlock(run, amount) {
  run.block += amount;
  run.floats.push({ id: 'keeper', text: `+${amount} Block` });
}

function resolveCard(run, card) {
  switch (card.key) {
    case 'spark':
      strikeFoe(run, 6);
      break;
    case 'ashguard':
      addBlock(run, 5);
      break;
    case 'braid': {
      const guarded = run.lane.some((item) => item.key === 'ashguard');
      strikeFoe(run, guarded ? 8 : 4);
      break;
    }
    case 'flare': {
      const amount = 3 + 3 * run.heat;
      run.heat = 0;
      strikeFoe(run, amount);
      break;
    }
    case 'bank':
      run.heat += 1;
      run.floats.push({ id: 'keeper', text: '+1 Heat' });
      break;
    case 'kindle':
      drawCards(run, 2);
      run.floats.push({ id: 'keeper', text: 'Draw 2' });
      break;
    case 'snuff': {
      const foe = livingFoe(run);
      if (foe) {
        foe.intent = { kind: 'dazed', value: 0, label: 'Intent · Dazed' };
        run.floats.push({ id: foe.uid, text: 'Dazed' });
      }
      break;
    }
    case 'glasscut':
      strikeFoe(run, 14);
      break;
    case 'hearth':
      addBlock(run, 7);
      run.heat += 1;
      break;
    case 'soot': {
      const foe = livingFoe(run);
      if (foe) {
        foe.ember += 3;
        run.floats.push({ id: foe.uid, text: 'Ember 3' });
      }
      break;
    }
    case 'wicklash':
      strikeFoe(run, 5);
      if (run.heat >= 1) drawCards(run, 1);
      break;
    case 'lantern':
      run.energy += 1;
      run.floats.push({ id: 'keeper', text: '+1 Energy' });
      break;
    default:
      break;
  }
}

export function playCard(run, index) {
  if (run.screen !== 'battle') return 'no';
  const card = run.hand[index];
  if (!card || run.energy < card.cost) return 'no';
  run.energy -= card.cost;
  run.hand.splice(index, 1);
  run.floats = [];
  if (card.key === 'lantern') run.exhaust.push(card);
  else run.lane.push(card);
  resolveCard(run, card);
  if (run.foes.length > 0 && run.foes.every((foe) => foe.hp <= 0)) return 'win';
  return 'ok';
}

function applyIntent(run, foe) {
  const intent = foe.intent;
  if (intent.kind === 'dazed') return;
  if (intent.kind === 'guard') {
    foe.block += intent.value;
    run.floats.push({ id: foe.uid, text: `+${intent.value} Guard` });
    return;
  }
  if (intent.kind === 'strike' || intent.kind === 'cleave' || intent.kind === 'scorch' || intent.kind === 'brand') {
    const dealt = hurt(run, intent.value);
    run.floats.push({ id: 'keeper', text: dealt > 0 ? `−${dealt}` : 'Blocked' });
    if (intent.kind === 'scorch' || intent.kind === 'brand') run.ember += intent.ember ?? 2;
  }
}

export function endTurn(run) {
  if (run.screen !== 'battle') return 'no';
  run.floats = [];
  run.discard.push(...run.hand, ...run.lane);
  run.hand = [];
  run.lane = [];
  if (run.ember > 0) {
    const burn = run.ember;
    run.hp -= burn;
    run.ember -= 1;
    run.floats.push({ id: 'keeper', text: `−${burn}` });
    if (run.hp <= 0) return 'defeat';
  }
  for (const foe of run.foes) {
    if (foe.hp <= 0) continue;
    if (foe.ember > 0) {
      const burn = foe.ember;
      foe.hp -= burn;
      foe.ember = Math.max(0, foe.ember - 1);
      run.floats.push({ id: foe.uid, text: `−${burn}` });
      if (foe.hp <= 0) continue;
    }
    foe.block = 0;
    applyIntent(run, foe);
    foe.step = (foe.step + 1) % foe.pattern.length;
    foe.intent = { ...foe.pattern[foe.step] };
    if (run.hp <= 0) return 'defeat';
  }
  if (run.foes.every((foe) => foe.hp <= 0)) return 'win';
  run.block = 0;
  run.energy = run.energyMax;
  drawCards(run, 5);
  return 'go';
}
