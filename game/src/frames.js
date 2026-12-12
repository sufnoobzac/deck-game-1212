import { makeCard } from './cards.js';
import { makeFoe } from './foes.js';
import { startRun } from './run.js';

function pile(run, keys) {
  return keys.map((key) => makeCard(key, run.nextUid()));
}

function coverFrame(seed) {
  const run = startRun(seed);
  run.cards = pile(run, [
    'spark', 'spark', 'spark', 'spark',
    'ashguard', 'ashguard', 'ashguard',
    'kindle', 'bank', 'soot', 'braid', 'flare',
  ]);
  run.hp = 48;
  run.heat = 2;
  run.energy = 3;
  run.block = 0;
  run.currentId = 'soot-gate';
  run.cleared = ['ember-step'];
  run.screen = 'battle';
  const soot = makeFoe('sootmote', run.nextUid());
  const eel = makeFoe('glass-eel', run.nextUid());
  run.foes = [soot, eel];
  run.target = 0;
  run.hand = pile(run, ['spark', 'ashguard', 'braid', 'flare', 'bank']);
  run.draw = pile(run, ['spark', 'spark', 'spark', 'ashguard', 'ashguard', 'kindle', 'soot']);
  run.discard = [];
  run.lane = [];
  run.floats = [];
  return run;
}

function playFrame(seed) {
  const run = startRun(seed);
  run.cards = pile(run, [
    'spark', 'spark', 'spark', 'spark',
    'ashguard', 'ashguard', 'ashguard',
    'kindle', 'bank', 'soot', 'braid', 'flare', 'glasscut',
  ]);
  run.hp = 48;
  run.heat = 2;
  run.energy = 1;
  run.block = 5;
  run.currentId = 'soot-gate';
  run.cleared = ['ember-step'];
  run.screen = 'battle';
  const soot = makeFoe('sootmote', run.nextUid());
  soot.hp = 24;
  const eel = makeFoe('glass-eel', run.nextUid());
  run.foes = [soot, eel];
  run.target = 0;
  run.lane = pile(run, ['spark', 'ashguard']);
  run.hand = pile(run, ['braid', 'flare', 'glasscut', 'bank']);
  run.focus = run.hand[0].uid;
  run.draw = pile(run, ['spark', 'spark', 'ashguard', 'ashguard', 'kindle']);
  run.discard = pile(run, ['spark', 'soot']);
  run.floats = [
    { id: soot.uid, text: '−6' },
    { id: 'keeper', text: '+5 Block' },
  ];
  return run;
}

function mapFrame(seed) {
  const run = startRun(seed);
  run.hp = 40;
  run.heat = 3;
  run.currentId = 'ember-rest';
  run.cleared = ['ember-step', 'soot-gate', 'ember-rest'];
  run.screen = 'map';
  run.cards = pile(run, [
    ...['spark', 'spark', 'spark', 'spark'],
    ...['ashguard', 'ashguard', 'ashguard'],
    'kindle', 'bank', 'soot', 'braid', 'flare',
  ]);
  return run;
}

function endFrame(seed) {
  const run = startRun(seed);
  run.hp = 22;
  run.heat = 4;
  run.outcome = 'victory';
  run.screen = 'end';
  run.currentId = 'hearth-seal';
  run.cleared = ['ember-step', 'soot-gate', 'ember-rest', 'quiet-kiln', 'ash-crossing', 'hearth-seal'];
  run.cards = pile(run, [
    'spark', 'spark', 'spark', 'spark',
    'ashguard', 'ashguard', 'ashguard',
    'kindle', 'bank', 'soot',
    'braid', 'flare', 'glasscut', 'hearth', 'lantern',
  ]);
  return run;
}

export function frameFor(name, seed) {
  if (name === 'cover') return coverFrame(seed);
  if (name === 'play') return playFrame(seed);
  if (name === 'map') return mapFrame(seed);
  if (name === 'end') return endFrame(seed);
  return startRun(seed);
}
