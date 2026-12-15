// Original slow 6/8 nocturne. Each chord spans six eighth notes.
const score = [
  [38, 50, 57, 61, 66, 69],
  [33, 52, 56, 61, 64, 71],
  [35, 50, 54, 57, 62, 69],
  [30, 49, 54, 57, 61, 64],
  [31, 50, 55, 59, 62, 69],
  [38, 50, 54, 57, 64, 69],
  [28, 47, 52, 55, 59, 66],
  [33, 52, 57, 59, 62, 64],
  [35, 50, 57, 62, 66, 69],
  [37, 52, 57, 61, 64, 68],
  [38, 50, 57, 61, 66, 69],
  [42, 54, 57, 61, 64, 69],
  [31, 50, 55, 59, 62, 66],
  [28, 47, 52, 55, 59, 64],
  [33, 52, 57, 59, 62, 64],
  [33, 49, 52, 57, 61, 64],
];
const phrases = [
  [
    [0, 76],
    [2, 74],
    [3, 69],
    [5, 66],
  ],
  [
    [1, 68],
    [3, 69],
  ],
  [
    [0, 71],
    [1.5, 73],
    [2, 74],
    [4, 78],
  ],
  [
    [1, 76],
    [3, 73],
  ],
  [
    [0, 71],
    [3, 69],
    [4, 66],
  ],
  [
    [1, 64],
    [3, 66],
    [5, 69],
  ],
  [
    [0, 71],
    [2, 69],
    [3, 64],
  ],
  [
    [2, 61],
    [5, 64],
  ],
  [
    [0, 66],
    [2, 69],
    [3, 74],
    [4.5, 76],
  ],
  [
    [0, 76],
    [3, 73],
    [5, 69],
  ],
  [
    [0, 78],
    [3, 81],
    [5, 78],
  ],
  [
    [1, 76],
    [2, 73],
    [4, 69],
  ],
  [
    [0, 71],
    [2, 74],
    [3, 78],
    [4.5, 76],
  ],
  [
    [0, 74],
    [2, 71],
    [4, 67],
  ],
  [
    [0, 69],
    [2, 71],
    [3, 64],
  ],
  [
    [1, 61],
    [3, 64],
  ],
];
const step = 0.425,
  barTime = step * 6;
function keySample(ctx, midi) {
  const f = 440 * Math.pow(2, (midi - 69) / 12),
    rate = 24000;
  const out = ctx.createBuffer(1, rate * 4, rate),
    samples = out.getChannelData(0);
  const life = 1.6 / (1 + f / 550);
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate,
      p = 2 * Math.PI * f * t;
    const body =
      Math.sin(p) +
      0.43 * Math.sin(1.0015 * p) +
      0.34 * Math.sin(2.0009 * p) * Math.exp(-1.9 * t);
    const hammer =
      (0.2 * Math.sin(3.004 * p) +
        0.127 * Math.sin(4.012 * p) +
        0.051 * Math.sin(6.03 * p)) *
      Math.exp(-5 * t);
    samples[i] =
      0.48 *
      (body + hammer) *
      (1 - Math.exp(-t * 94)) *
      Math.exp(-t / life) *
      Math.min(1, (4 - t) * 5);
  }
  return out;
}
export function nocturne(ctx, output) {
  const bank = new Map();
  const echo = ctx.createDelay(1),
    decay = ctx.createGain();
  echo.delayTime.value = step * 1.49;
  decay.gain.value = 0.21;
  echo.connect(decay);
  decay.connect(echo);
  decay.connect(output);
  function note(midi, start, volume, pan) {
    if (!bank.has(midi)) bank.set(midi, keySample(ctx, midi));
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      panner = ctx.createStereoPanner();
    source.buffer = bank.get(midi);
    panner.pan.value = pan;
    gain.gain.value = volume;
    source.connect(gain).connect(panner);
    panner.connect(output);
    panner.connect(echo);
    source.start(start);
  }
  return function schedule(bar, at) {
    const j = bar % 16,
      phrase = Math.floor(bar / 16) % 4,
      notes = score[j];
    const pattern = [
      [0, 2, 3, 4, 3, 2],
      [0, 1, 4, 2, 5, 3],
      [0, 2, 4, 3, 2, 1],
      [0, 2, 3, 5, 4, 3],
    ][phrase];
    pattern.forEach((index, i) => {
      if ((i === 5 && bar % 2) || (phrase === 2 && i % 2)) return;
      note(
        notes[index],
        at + i * step + 0.012 * Math.sin(bar + i),
        i === 0 ? 0.164 : 0.098 - 0.005 * i,
        -0.23,
      );
    });
    if (phrase !== 2 || j % 4 < 2)
      for (const [beat, pitch] of phrases[j]) {
        const m = phrase === 2 ? pitch - 12 : pitch;
        note(
          m,
          at + beat * step + 0.018,
          0.188 + 0.028 * Math.cos(j + beat),
          0.14,
        );
        if (phrase === 1 && beat === 0) note(m + 12, at + 0.034, 0.036, 0.41);
      }
  };
}
function rainfall(ctx, output) {
  const rate = 24000,
    len = rate * 18,
    buffer = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let distant = 0;
    for (let n = 0; n < len; n++) {
      distant = 0.84 * distant + 0.16 * (Math.random() - 0.5);
      data[n] = distant * 0.14;
    }
    // Hundreds of independent roof, stone and puddle impacts, with varying resonances.
    for (let n = 0; n < 2800; n++) {
      const start = Math.floor(Math.random() * len),
        freq = 340 + Math.random() ** 1.9 * 3040;
      const tau = 0.004 + Math.random() * 0.024,
        level = 0.007 + Math.random() ** 6 * 0.05;
      for (let k = 0; k < rate * tau * 5; k++) {
        const t = k / rate;
        const drop = Math.sin(2 * Math.PI * freq * t * (1 + t * 0.43));
        data[(start + k) % len] +=
          level * Math.exp(-t / tau) * (drop * 0.205 + Math.random() - 0.5);
      }
    }
  }
  const wet = ctx.createBufferSource();
  wet.buffer = buffer;
  wet.loop = true;
  wet.connect(output);
  wet.start();
}
export function setupSound() {
  let ctx,
    music,
    rain,
    schedule,
    bar = 0,
    next = 0;
  const buttons = ["music", "rain"].map((id) => document.getElementById(id));
  function pump() {
    if (
      !ctx ||
      ctx.state !== "running" ||
      buttons[0].getAttribute("aria-pressed") !== "true"
    )
      return;
    if (next < ctx.currentTime) next = ctx.currentTime + 0.06;
    while (next < ctx.currentTime + 1.5) {
      schedule(bar++, next);
      next += barTime;
    }
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = async () => {
        if (!ctx) {
          ctx = new AudioContext();
          music = ctx.createGain();
          rain = ctx.createGain();
          music.gain.value = rain.gain.value = 0;
          music.connect(ctx.destination);
          rain.connect(ctx.destination);
          schedule = nocturne(ctx, music);
          rainfall(ctx, rain);
          setInterval(pump, 340);
        }
        const enable = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(enable));
        await ctx.resume();
        const target = i ? rain : music;
        target.gain.setTargetAtTime(
          enable ? (i ? 1.12 : 0.82) : 0,
          ctx.currentTime,
          0.085,
        );
        if (!i && enable) pump();
      }),
  );
  return () => buttons[1].getAttribute("aria-pressed") === "true";
}
