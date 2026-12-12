import { makeCard, OFFER_KEYS, START_KEYS } from './cards.js';
import { beginBattle } from './battle.js';
import { makeRand, shuffle } from './random.js';
import { buildWell, findRoom, reachable } from './rooms.js';

export function startRun(seed) {
  const rand = makeRand(seed);
  let uid = 1;
  const nextUid = () => uid++;
  const run = {
    seed,
    rand,
    nextUid,
    hp: 56,
    maxHp: 56,
    heat: 0,
    ember: 0,
    block: 0,
    energy: 3,
    energyMax: 3,
    cards: START_KEYS.map((key) => makeCard(key, nextUid())),
    draw: [],
    discard: [],
    hand: [],
    lane: [],
    exhaust: [],
    foes: [],
    target: 0,
    floats: [],
    focus: 0,
    rooms: buildWell(),
    currentId: 'ember-step',
    cleared: [],
    screen: 'map',
    offer: [],
    outcome: null,
    mended: false,
  };
  return run;
}

function markCleared(run) {
  if (!run.cleared.includes(run.currentId)) run.cleared.push(run.currentId);
}

function offer(run) {
  const bag = shuffle(OFFER_KEYS, run.rand);
  run.offer = bag.slice(0, 3).map((key) => makeCard(key, run.nextUid()));
}

export function enterRoom(run, id) {
  if (run.screen !== 'map') return;
  if (!reachable(run).includes(id)) return;
  const room = findRoom(run, id);
  if (!room) return;
  run.currentId = id;
  run.mended = false;
  if (room.kind === 'combat' || room.kind === 'boss') {
    beginBattle(run, room.foes);
    return;
  }
  if (room.kind === 'rest') {
    run.screen = 'rest';
    return;
  }
  offer(run);
  run.screen = 'cache';
}

export function winBattle(run) {
  markCleared(run);
  const room = findRoom(run, run.currentId);
  if (room && room.kind === 'boss') {
    run.outcome = 'victory';
    run.screen = 'end';
    return;
  }
  offer(run);
  run.screen = 'reward';
}

export function loseRun(run) {
  run.outcome = 'defeat';
  run.screen = 'end';
}

export function takeOffer(run, index) {
  const card = run.offer[index];
  if (!card) return;
  run.cards.push(card);
  run.offer = [];
  if (run.screen === 'cache') markCleared(run);
  run.screen = 'map';
}

export function skipOffer(run) {
  run.offer = [];
  if (run.screen === 'cache' || run.screen === 'reward') markCleared(run);
  run.screen = 'map';
}

export function mend(run) {
  if (run.screen !== 'rest' || run.mended) return;
  run.hp = Math.min(run.maxHp, run.hp + 16);
  run.mended = true;
}

export function onward(run) {
  if (run.screen !== 'rest') return;
  markCleared(run);
  run.screen = 'map';
}
