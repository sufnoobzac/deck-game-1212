import { preview } from './cards.js';
import { incomingDamage } from './battle.js';
import { kindLabel, rowsOf, roomState } from './rooms.js';

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function nodeState(run, room) {
  if (run.screen === 'battle' && room.id === run.currentId) return 'here';
  const state = roomState(run, room.id);
  if (state === 'done' && room.id === run.currentId) return 'stood';
  return state;
}

function nodeHtml(run, room, link) {
  const state = nodeState(run, room);
  const boss = room.kind === 'boss' ? ' boss' : '';
  const kind = `<span class="kind">${esc(kindLabel(room))}</span>`;
  const name = `<span class="rname">${esc(room.name)}</span>`;
  const cls = `node ${state}${boss}`;
  if (link && state === 'open') {
    return `<button type="button" class="${cls}" data-act="enter" data-id="${room.id}">${kind}${name}</button>`;
  }
  return `<div class="${cls}">${kind}${name}</div>`;
}

function bandHtml(run) {
  const steps = rowsOf(run.rooms).map((group) => {
    const spine = group[0];
    const branch = group[1] || null;
    const branchHtml = branch ? nodeHtml(run, branch, false) : '<div class="node ghost"></div>';
    return `<div class="step">${branchHtml}${nodeHtml(run, spine, false)}</div>`;
  });
  return steps.join('');
}

function wellHtml(run, link) {
  const rows = rowsOf(run.rooms).map((group) => {
    const nodes = group.map((room) => nodeHtml(run, room, link)).join('');
    return `<div class="well-row">${nodes}</div>`;
  });
  return rows.join('');
}

function cardHtml(card, run, mode, index) {
  const face = preview(card, run);
  const locked = mode === 'play' && run.energy < card.cost;
  const hot = face.hot ? ' hot' : '';
  const raised = mode === 'play' && run.focus === card.uid ? ' raised' : '';
  const lockCls = locked ? ' locked' : '';
  let act = '';
  if (mode === 'play' && !locked) act = ` data-act="play" data-i="${index}"`;
  if (mode === 'take') act = ` data-act="take" data-i="${index}"`;
  return `<button type="button" class="card${hot}${raised}${lockCls}"${act}>
    <span class="cost">${card.cost}</span>
    <span class="cname">${esc(card.name)}</span>
    <span class="art art-${esc(card.art)}"></span>
    <span class="verb-row"><span class="verb">${esc(face.verb)}</span><span class="big ${face.tone}">${esc(face.big)}</span></span>
    <span class="rule">${esc(card.rule)}</span>
  </button>`;
}

function intentClass(kind) {
  if (kind === 'guard') return 'intent guard';
  if (kind === 'scorch' || kind === 'brand') return 'intent burn';
  if (kind === 'dazed') return 'intent daze';
  return 'intent hit';
}

function foeHtml(run, foe, index) {
  const pct = Math.max(0, Math.min(100, Math.round((foe.hp / foe.maxHp) * 100)));
  const target = index === run.target && foe.hp > 0 ? ' target' : '';
  const dead = foe.hp <= 0 ? ' dead' : '';
  const floats = run.floats.filter((item) => item.id === foe.uid).map((item) => `<span class="dmg">${esc(item.text)}</span>`).join('');
  const ember = foe.ember > 0 ? `<p class="ember">Ember ${foe.ember}</p>` : '';
  const block = foe.block > 0 ? `<p class="foe-block">Block ${foe.block}</p>` : '';
  return `<article class="foe${target}${dead}" data-act="target" data-i="${index}">
    <p class="${intentClass(foe.intent.kind)}">${esc(foe.intent.label)}</p>
    <div class="sprite sprite-${esc(foe.key)}"></div>
    ${floats}
    <h2 class="foe-name">${esc(foe.name)}</h2>
    ${ember}${block}
    <p class="hpbar"><span style="width:${pct}%"></span></p>
    <p class="hpnum">${Math.max(0, foe.hp)}/${foe.maxHp}</p>
  </article>`;
}

function backs(count) {
  const n = Math.min(3, count);
  let html = '';
  for (let i = 0; i < n; i++) html += '<span class="back"></span>';
  return html;
}

function laneHtml(run) {
  if (!run.lane.length) return '';
  const cards = run.lane.map((card) => `<div class="lane-card"><span class="cost">${card.cost}</span><span>${esc(card.name)}</span></div>`).join('');
  return `<p class="lane-label">Lane</p>${cards}`;
}

function setText(root, id, text) {
  const node = root.querySelector(id);
  if (node) node.textContent = text;
}

function showSection(root, id) {
  const overlay = root.querySelector('#overlay');
  overlay.classList.toggle('open', Boolean(id));
  for (const section of overlay.querySelectorAll('section')) {
    section.hidden = section.id !== id;
  }
}

export function render(root, run) {
  root.classList.toggle('is-battle', run.screen === 'battle');
  const room = run.rooms.find((item) => item.id === run.currentId);
  setText(root, '#place', room ? room.name : '');
  const energy = root.querySelector('#energy');
  energy.innerHTML = `<span class="word">Energy</span><span class="num">${run.energy}/${run.energyMax}</span>`;
  setText(root, '#hp', `HP ${Math.max(0, run.hp)}/${run.maxHp}`);
  const block = root.querySelector('#block');
  block.textContent = run.block > 0 ? `Block ${run.block}` : '';
  block.hidden = run.block <= 0;
  const heat = root.querySelector('#heat');
  heat.textContent = `Heat ${run.heat}`;
  const incoming = root.querySelector('#incoming');
  if (run.screen === 'battle') {
    const inc = incomingDamage(run.foes);
    incoming.textContent = inc > 0 ? `Incoming ${inc}` : '';
    incoming.hidden = inc <= 0;
  } else {
    incoming.textContent = '';
    incoming.hidden = true;
  }
  const keeperNote = root.querySelector('#deck-size');
  const keeper = run.floats.filter((item) => item.id === 'keeper');
  keeperNote.textContent = keeper.length
    ? `${run.cards.length} cards · ${keeper.map((item) => item.text).join(' ')}`
    : `${run.cards.length} cards`;

  root.querySelector('#band').innerHTML = bandHtml(run);
  root.querySelector('#deck-backs').innerHTML = backs(run.draw.length);
  setText(root, '#deck-count', String(run.draw.length));
  root.querySelector('#discard-backs').innerHTML = backs(run.discard.length);
  setText(root, '#discard-count', String(run.discard.length));
  root.querySelector('#foe-row').innerHTML = run.foes.map((foe, index) => foeHtml(run, foe, index)).join('');
  root.querySelector('#lane').innerHTML = laneHtml(run);
  root.querySelector('#hand').innerHTML = run.hand.map((card, index) => cardHtml(card, run, 'play', index)).join('');

  const battle = run.screen === 'battle';
  root.querySelector('#room-map').hidden = !battle;
  root.querySelector('#deck').hidden = !battle;
  root.querySelector('#foes').hidden = !battle;
  root.querySelector('#discard').hidden = !battle;
  root.querySelector('#hand-row').hidden = !battle;

  if (run.screen === 'map') {
    showSection(root, 'map-screen');
    setText(root, '#map-lead', 'Choose the next room. Hearth Seal ends the run.');
    root.querySelector('#well').innerHTML = `<div class="well">${wellHtml(run, true)}</div>`;
    return;
  }
  if (run.screen === 'end') {
    showSection(root, 'end-screen');
    setText(root, '#end-line', run.outcome === 'victory' ? 'The hearth holds.' : 'The wick goes out.');
    root.querySelector('#end-map').innerHTML = `<h3>Map</h3><div class="well">${wellHtml(run, false)}</div>`;
    const faces = run.cards.map((card) => cardHtml(card, run, 'show', 0)).join('');
    root.querySelector('#end-deck').innerHTML = `<h3>Deck <b>${run.cards.length}</b></h3><div class="deck-row">${faces}</div>`;
    return;
  }
  if (run.screen === 'reward') {
    showSection(root, 'reward-screen');
    root.querySelector('#reward-cards').innerHTML = run.offer.map((card, index) => cardHtml(card, run, 'take', index)).join('');
    return;
  }
  if (run.screen === 'rest') {
    showSection(root, 'rest-screen');
    const line = run.mended ? `Mended. HP ${run.hp}/${run.maxHp}.` : `HP ${run.hp}/${run.maxHp}. Mend 16, then go onward.`;
    setText(root, '#rest-line', line);
    return;
  }
  if (run.screen === 'cache') {
    showSection(root, 'cache-screen');
    root.querySelector('#cache-cards').innerHTML = run.offer.map((card, index) => cardHtml(card, run, 'take', index)).join('');
    return;
  }
  showSection(root, '');
}
