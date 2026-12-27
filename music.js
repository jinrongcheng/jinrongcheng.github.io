// An original slow piano piece, played live in the browser. Off until the visitor turns it on.
(() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const header = document.querySelector('.header .wrap');
  if (!Audio || !header) return;
  const store = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };

  const beat = 60 / 76;
  // one bar each: bass note, three chord notes, then the melody as [note, start beat, length]
  const bars = [
    [41, [57, 60, 65], [[69, 0, 1.5], [72, 1.5, 0.5], [76, 2, 2]]],
    [40, [55, 60, 64], [[74, 0, 1], [72, 1, 1], [67, 2, 2]]],
    [38, [53, 57, 62], [[65, 0, 1], [69, 1, 1], [72, 2, 1.5], [74, 3.5, 0.5]]],
    [46, [58, 62, 65], [[72, 0, 3], [70, 3, 1]]],
    [43, [55, 58, 62], [[70, 0, 1.5], [69, 1.5, 0.5], [67, 2, 2]]],
    [45, [57, 60, 64], [[72, 0, 1], [76, 1, 1], [79, 2, 2]]],
    [46, [58, 62, 65], [[77, 0, 1.5], [74, 1.5, 0.5], [70, 2, 2]]],
    [48, [55, 58, 64], [[72, 0, 2], [67, 2, 1], [70, 3, 1]]],
  ];

  let ctx, out, timer, bar = Number(store('music-bar')) || 0, at = 0, on = false;
  const setup = () => {
    ctx = new Audio();
    out = ctx.createGain();
    out.gain.value = 0;
    const soften = ctx.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 2600;
    const echo = ctx.createDelay();
    echo.delayTime.value = beat * 0.75;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.24;
    out.connect(soften).connect(ctx.destination);
    soften.connect(echo).connect(feedback).connect(echo);
    feedback.connect(ctx.destination);
  };
  // a piano-like tone: a few harmonics, quick attack, long fade
  const note = (midi, when, length, loud) => {
    const freq = 440 * 2 ** ((midi - 69) / 12);
    [[1, 1], [2, 0.34], [3, 0.12], [4, 0.05]].forEach(([harmonic, level]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const end = when + length * beat + 1.2 / harmonic;
      osc.frequency.value = freq * harmonic * (1 + harmonic * 0.0004);
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(loud * level, when + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain).connect(out);
      osc.start(when);
      osc.stop(end);
    });
  };
  const schedule = () => {
    while (at < ctx.currentTime + 0.6) {
      const [bass, chord, tune] = bars[bar % bars.length];
      note(bass, at, 4, 0.16);
      [0, 1, 2, 1, 2, 1, 0, 1].forEach((n, i) => note(chord[n], at + (i * beat) / 2, 0.9, i ? 0.045 : 0.06));
      tune.forEach(([midi, start, length]) => note(midi, at + start * beat, length, 0.13));
      at += beat * 4;
      store('music-bar', String(++bar % bars.length));
    }
  };

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'music';
  button.setAttribute('aria-label', 'Music');
  button.innerHTML = '<span class="music-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>Music</span>';
  button.setAttribute('aria-pressed', 'false');
  header.insertBefore(button, header.querySelector('.menu-button'));

  const play = async () => {
    if (!ctx) setup();
    await ctx.resume();
    if (on || ctx.state !== 'running') return;
    on = true;
    at = ctx.currentTime + 0.05;
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setTargetAtTime(0.8, ctx.currentTime, 0.3);
    schedule();
    timer = setInterval(schedule, 200);
    button.setAttribute('aria-pressed', 'true');
  };
  const stop = () => {
    on = false;
    clearInterval(timer);
    button.setAttribute('aria-pressed', 'false');
    if (!ctx) return;
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
    setTimeout(() => { if (!on) ctx.suspend(); }, 700);
  };
  button.addEventListener('click', () => {
    const wanted = !on;
    store('music', wanted ? 'on' : 'off');
    if (wanted) play(); else stop();
  });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) stop(); else if (store('music') === 'on') play();
  });
  // keep playing on the next page: straight away if the browser allows it, otherwise on the first tap
  if (store('music') === 'on') {
    play();
    const resume = e => { if (!e.target.closest('.music') && store('music') === 'on' && !on) play(); };
    document.addEventListener('pointerdown', resume, { once: true });
  }
})();
