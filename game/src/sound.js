let ctx = null;

export function resumeAudio() {
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    ctx = null;
  }
}

export function blip(kind) {
  if (!ctx) return;
  const pitch = kind === 'hit' ? 150 : kind === 'end' ? 280 : kind === 'win' ? 520 : 640;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = kind === 'hit' ? 'sawtooth' : 'triangle';
  osc.frequency.value = pitch;
  gain.gain.value = 0.04;
  osc.connect(gain);
  gain.connect(ctx.destination);
  const stopAt = ctx.currentTime + 0.09;
  gain.gain.exponentialRampToValueAtTime(0.001, stopAt);
  osc.start();
  osc.stop(stopAt);
}
