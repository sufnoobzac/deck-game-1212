import { endTurn, playCard } from './battle.js';
import { frameFor } from './frames.js';
import { enterRoom, loseRun, mend, onward, skipOffer, startRun, takeOffer, winBattle } from './run.js';
import { blip, resumeAudio } from './sound.js';
import { render } from './view.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = Number(params.get('seed') || '1') || 1;
let run = shot ? frameFor(shot, seed) : startRun(seed);
const stage = document.getElementById('stage');

function fit() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

function draw() {
  render(stage, run);
  fit();
}

function afterAct(status) {
  if (status === 'win') {
    blip('win');
    winBattle(run);
  } else if (status === 'defeat') {
    blip('hit');
    loseRun(run);
  }
  draw();
}

function onAct(act, index, id) {
  if (!shot) resumeAudio();
  if (act === 'play') {
    const status = playCard(run, index);
    if (status === 'no') return;
    blip('play');
    afterAct(status);
    return;
  }
  if (act === 'target') {
    const foe = run.foes[index];
    if (foe && foe.hp > 0) run.target = index;
    draw();
    return;
  }
  if (act === 'end') {
    const status = endTurn(run);
    if (status === 'no') return;
    blip('end');
    afterAct(status);
    return;
  }
  if (act === 'enter') {
    enterRoom(run, id);
    blip('play');
    draw();
    return;
  }
  if (act === 'take') {
    takeOffer(run, index);
    blip('play');
    draw();
    return;
  }
  if (act === 'skip') {
    skipOffer(run);
    draw();
    return;
  }
  if (act === 'mend') {
    mend(run);
    blip('play');
    draw();
    return;
  }
  if (act === 'onward') {
    onward(run);
    draw();
    return;
  }
  if (act === 'restart') {
    seed = (seed + 1) >>> 0;
    run = startRun(seed || 1);
    draw();
  }
}

stage.addEventListener('click', (ev) => {
  const target = ev.target.closest('[data-act]');
  if (!target || !stage.contains(target)) return;
  const index = Number(target.dataset.i || '0');
  onAct(target.dataset.act, index, target.dataset.id || '');
});

window.addEventListener('keydown', (ev) => {
  if (ev.key >= '1' && ev.key <= '8') {
    ev.preventDefault();
    onAct('play', Number(ev.key) - 1, '');
    return;
  }
  if (ev.key === 'e' || ev.key === 'E') {
    ev.preventDefault();
    onAct('end', 0, '');
    return;
  }
  if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
    ev.preventDefault();
    const live = run.foes.map((foe, i) => (foe.hp > 0 ? i : -1)).filter((i) => i >= 0);
    if (!live.length) return;
    const at = Math.max(0, live.indexOf(run.target));
    const next = ev.key === 'ArrowRight' ? (at + 1) % live.length : (at - 1 + live.length) % live.length;
    run.target = live[next];
    draw();
    return;
  }
  if ((ev.key === 'r' || ev.key === 'R') && run.screen === 'end') {
    onAct('restart', 0, '');
  }
});

window.addEventListener('resize', fit);
draw();
