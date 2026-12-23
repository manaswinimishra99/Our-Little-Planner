export const SOUNDS = [
  { id: 'rain', label: 'Soft rain' }, { id: 'hush', label: 'Warm hush' }, { id: 'fire', label: 'Fireplace' },
  { id: 'lullaby', label: 'Lullaby hum' }, { id: 'silence', label: 'Silence' }];

let ctx, playing = null;
const buffers = {};
// call from a tap: phones only allow sound after a gesture
export function unlock() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state !== 'running') ctx.resume();
  return ctx;
}

function noise(kind) {
  if (buffers[kind]) return buffers[kind];
  const n = ctx.sampleRate * 6, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    d[i] = kind === 'brown' ? (last = (last + 0.02 * w) / 1.02) * 3.5 : w;
  }
  if (kind === 'brown') { // match the ends so the loop does not click
    const drift = d[n - 1] - d[0];
    for (let i = 0; i < n; i++) d[i] -= drift * i / (n - 1);
  }
  return (buffers[kind] = buf);
}
const gain = (value, to) => { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g; };
const filter = (type, freq, to) => {
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.connect(to); return f;
};

function build(id, out, sources) {
  const start = (node, to) => { node.connect(to); node.start(); sources.push(node); return node; };
  const loop = (kind, to) => { const s = ctx.createBufferSource(); s.buffer = noise(kind); s.loop = true; return start(s, to); };
  const tone = (type, freq, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; return start(o, to); };
  const lfo = (freq, depth, param) => { const g = ctx.createGain(); g.gain.value = depth; g.connect(param); tone('sine', freq, g); };

  if (id === 'rain') {
    const drops = gain(0.14, out);
    loop('white', filter('highpass', 500, filter('lowpass', 5000, drops)));
    loop('brown', filter('lowpass', 600, gain(0.25, out)));
    lfo(0.11, 0.035, drops.gain);
  } else if (id === 'hush') {
    const f = filter('lowpass', 450, gain(0.55, out));
    loop('brown', f);
    lfo(0.07, 160, f.frequency);
  } else if (id === 'fire') {
    loop('brown', filter('lowpass', 280, gain(0.5, out)));
    let next = ctx.currentTime;
    const crackle = () => {
      next = Math.max(next, ctx.currentTime);
      while (next < ctx.currentTime + 1.5) {
        const s = ctx.createBufferSource(), g = gain(0, out), len = 0.008 + Math.random() * 0.03;
        s.buffer = noise('white');
        s.connect(filter('bandpass', 1200 + Math.random() * 3000, g));
        g.gain.setValueAtTime(0.05 + Math.random() ** 3 * 0.45, next);
        g.gain.exponentialRampToValueAtTime(0.001, next + len);
        s.start(next, Math.random() * 5, len);
        s.onended = () => g.disconnect();
        next += 0.04 + Math.random() ** 2 * 0.5;
      }
    };
    crackle();
    return setInterval(crackle, 500);
  } else if (id === 'lullaby') {
    const pad = gain(0.8, filter('lowpass', 900, out));
    [130.81, 196, 261.63, 329.63].forEach((f, i) => {
      const voice = gain(0.07, pad);
      for (const cents of [-4, 4]) tone(i % 2 ? 'triangle' : 'sine', f, voice).detune.value = cents;
      lfo(0.05 + i * 0.023, 0.035, voice.gain);
    });
  }
}

export function stop() {
  if (!playing) return;
  const { out, sources, timer } = playing;
  playing = null;
  clearInterval(timer);
  const t = ctx.currentTime;
  out.gain.cancelScheduledValues(t);
  out.gain.setValueAtTime(out.gain.value, t);
  out.gain.linearRampToValueAtTime(0, t + 1);
  sources.forEach(s => s.stop(t + 1.1));
  sources.at(-1).onended = () => out.disconnect();
}

export function play(id) {
  stop();
  if (id === 'silence' || !SOUNDS.some(s => s.id === id)) return;
  unlock();
  const out = gain(0, ctx.destination), sources = [];
  out.gain.setValueAtTime(0, ctx.currentTime);
  out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
  playing = { out, sources, timer: build(id, out, sources) };
}

export function chime() {
  unlock();
  [[659.25, 0], [880, 0.45]].forEach(([freq, delay]) => {
    [[1, 0.28], [2.76, 0.07]].forEach(([mult, level]) => {
      const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = gain(0, ctx.destination);
      o.frequency.value = freq * mult;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
      o.connect(g); o.start(t); o.stop(t + 1.9);
      o.onended = () => g.disconnect();
    });
  });
}
