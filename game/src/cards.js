export const CARDS = {
  spark: { name: 'Spark', cost: 1, rule: 'Deal 6 damage.' },
  ashguard: { name: 'Ash Guard', cost: 1, rule: 'Gain 5 block.' },
  braid: { name: 'Braid', cost: 1, rule: 'Deal 4. Deal 8 if a Guard is in the lane.' },
  flare: { name: 'Flare', cost: 1, rule: 'Deal 3 plus 3 for each Heat. Spend Heat.' },
  bank: { name: 'Bank', cost: 0, rule: 'Gain 1 Heat.' },
  kindle: { name: 'Kindle', cost: 1, rule: 'Draw 2 cards.' },
  snuff: { name: 'Snuff', cost: 1, rule: 'Set the foe’s intent to Dazed.' },
  glasscut: { name: 'Glass Cut', cost: 2, rule: 'Deal 14 damage.' },
  hearth: { name: 'Hearth', cost: 2, rule: 'Gain 7 block and 1 Heat.' },
  soot: { name: 'Soot', cost: 1, rule: 'Apply 3 Ember to the foe.' },
  wicklash: { name: 'Wicklash', cost: 1, rule: 'Deal 5. Draw 1 if you have Heat.' },
  lantern: { name: 'Lantern', cost: 0, rule: 'Gain 1 Energy. Exhaust.' },
};

export const START_KEYS = [
  'spark', 'spark', 'spark', 'spark',
  'ashguard', 'ashguard', 'ashguard',
  'kindle', 'bank', 'soot',
];

export const OFFER_KEYS = [
  'braid', 'flare', 'snuff', 'glasscut', 'hearth', 'soot',
  'wicklash', 'lantern', 'kindle', 'bank', 'ashguard', 'spark',
];

export function makeCard(key, uid) {
  const src = CARDS[key];
  return { uid, key, name: src.name, cost: src.cost, rule: src.rule, art: key };
}

export function preview(card, run) {
  const lane = run.lane || [];
  const guarded = lane.some((c) => c.key === 'ashguard');
  const heat = run.heat || 0;
  switch (card.key) {
    case 'spark':
      return { verb: 'Deal', big: '6', tone: 'harm' };
    case 'ashguard':
      return { verb: 'Block', big: '5', tone: 'block' };
    case 'braid':
      return { verb: 'Deal', big: guarded ? '8' : '4', tone: 'harm', hot: guarded };
    case 'flare':
      return { verb: 'Deal', big: String(3 + 3 * heat), tone: 'harm', hot: heat > 0 };
    case 'bank':
      return { verb: 'Heat', big: '+1', tone: 'heat' };
    case 'kindle':
      return { verb: 'Draw', big: '2', tone: 'draw' };
    case 'snuff':
      return { verb: 'Intent', big: 'Dazed', tone: 'daze' };
    case 'glasscut':
      return { verb: 'Deal', big: '14', tone: 'harm' };
    case 'hearth':
      return { verb: 'Block', big: '7', tone: 'block' };
    case 'soot':
      return { verb: 'Ember', big: '3', tone: 'heat' };
    case 'wicklash':
      return { verb: 'Deal', big: '5', tone: 'harm' };
    case 'lantern':
      return { verb: 'Energy', big: '+1', tone: 'heat' };
    default:
      return { verb: 'Card', big: '?', tone: 'harm' };
  }
}
