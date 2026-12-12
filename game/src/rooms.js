export function buildWell() {
  return [
    { id: 'ember-step', name: 'Ember Step', kind: 'combat', row: 0, col: 1, next: ['soot-gate', 'glass-bend'], foes: ['sootmote'] },
    { id: 'soot-gate', name: 'Soot Gate', kind: 'combat', row: 1, col: 0, next: ['ember-rest'], foes: ['sootmote', 'glass-eel'] },
    { id: 'glass-bend', name: 'Glass Bend', kind: 'combat', row: 1, col: 2, next: ['ember-rest'], foes: ['glass-eel', 'glass-eel'] },
    { id: 'ember-rest', name: 'Ember Rest', kind: 'rest', row: 2, col: 1, next: ['quiet-kiln', 'shard-cache'] },
    { id: 'quiet-kiln', name: 'Quiet Kiln', kind: 'combat', elite: true, row: 3, col: 0, next: ['ash-crossing'], foes: ['cinder-mite', 'glass-eel'] },
    { id: 'shard-cache', name: 'Shard Cache', kind: 'cache', row: 3, col: 2, next: ['ash-crossing'] },
    { id: 'ash-crossing', name: 'Ash Crossing', kind: 'combat', row: 4, col: 1, next: ['hearth-seal'], foes: ['sootmote', 'cinder-mite'] },
    { id: 'hearth-seal', name: 'Hearth Seal', kind: 'boss', row: 5, col: 1, next: [], foes: ['ash-warden'] },
  ];
}

export function kindLabel(room) {
  if (room.kind === 'boss') return 'Ends the run';
  if (room.kind === 'rest') return 'Rest';
  if (room.kind === 'cache') return 'Cache';
  if (room.elite) return 'Elite';
  return 'Combat';
}

export function rowsOf(rooms) {
  const rows = [];
  for (const room of rooms) {
    if (!rows[room.row]) rows[room.row] = [];
    rows[room.row].push(room);
  }
  return rows.filter(Boolean).map((group) => group.slice().sort((a, b) => a.col - b.col));
}

export function reachable(run) {
  if (!run.cleared.includes(run.currentId)) return [run.currentId];
  const room = run.rooms.find((item) => item.id === run.currentId);
  return room ? room.next.slice() : [];
}

export function roomState(run, id) {
  if (run.cleared.includes(id)) return 'done';
  const open = reachable(run);
  if (open.includes(id)) return 'open';
  const seen = new Set(run.cleared);
  const stack = open.slice();
  while (stack.length > 0) {
    const cur = stack.pop();
    if (seen.has(cur)) continue;
    seen.add(cur);
    const room = run.rooms.find((item) => item.id === cur);
    if (!room) continue;
    for (const next of room.next) stack.push(next);
  }
  return seen.has(id) ? 'ahead' : 'skipped';
}

export function findRoom(run, id) {
  return run.rooms.find((room) => room.id === id);
}
