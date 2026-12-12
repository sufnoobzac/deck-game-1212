const PATTERN = {
  sootmote: {
    name: 'Sootmote',
    hp: 30,
    pattern: [
      { kind: 'strike', value: 8, label: 'Intent · Strike 8' },
      { kind: 'guard', value: 7, label: 'Intent · Guard 7' },
      { kind: 'strike', value: 6, label: 'Intent · Strike 6' },
    ],
  },
  'glass-eel': {
    name: 'Glass Eel',
    hp: 22,
    pattern: [
      { kind: 'scorch', value: 5, ember: 2, label: 'Intent · Scorch 5' },
      { kind: 'strike', value: 7, label: 'Intent · Strike 7' },
      { kind: 'scorch', value: 4, ember: 2, label: 'Intent · Scorch 4' },
    ],
  },
  'cinder-mite': {
    name: 'Cinder Mite',
    hp: 15,
    pattern: [
      { kind: 'strike', value: 4, label: 'Intent · Strike 4' },
      { kind: 'strike', value: 5, label: 'Intent · Strike 5' },
      { kind: 'guard', value: 4, label: 'Intent · Guard 4' },
    ],
  },
  'ash-warden': {
    name: 'Ash Warden',
    hp: 64,
    pattern: [
      { kind: 'cleave', value: 11, label: 'Intent · Cleave 11' },
      { kind: 'guard', value: 10, label: 'Intent · Guard 10' },
      { kind: 'brand', value: 8, ember: 3, label: 'Intent · Brand 8' },
      { kind: 'strike', value: 9, label: 'Intent · Strike 9' },
    ],
  },
};

export function makeFoe(key, uid) {
  const src = PATTERN[key];
  const pattern = src.pattern.map((step) => ({ ...step }));
  return {
    uid,
    key,
    name: src.name,
    hp: src.hp,
    maxHp: src.hp,
    block: 0,
    ember: 0,
    step: 0,
    pattern,
    intent: { ...pattern[0] },
  };
}
