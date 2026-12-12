// A small generative score. The same falling, rising four-note call is heard
// through different harmonies as the capsule travels deeper into the planet.
(() => {
  'use strict';
  const scores = [
    // MIDI tonic, seconds per pulse, scale, chord roots (scale degrees), cave wind Hz
    [50, .84, [0, 2, 3, 5, 7, 9, 10],  [0, 3, 5, 4],  480],
    [50, .94, [0, 2, 3, 5, 7, 8, 10],  [0, 5, 2, 6],  620],
    [53, .79, [0, 2, 4, 6, 7, 9, 11],  [0, 1, 5, 4], 1000],
    [48, .92, [0, 2, 4, 5, 7, 9, 11],  [0, 4, 5, 3],  560],
    [45, .64, [0, 1, 3, 5, 7, 8, 10],  [0, 1, 0, 5],  280],
    [50, .76, [0, 2, 3, 5, 7, 9, 10],  [0, 3, 6, 0],  370],
    [50, .91, [0, 2, 4, 5, 7, 9, 11],  [0, 5, 3, 0],  740]
  ];
  const hz = note => 440 * Math.pow(2, (note - 69) / 12);
  const random = (a, b) => a + Math.random() * (b - a);
  const lastPlayed = Object.create(null);
  let ctx, output, hall, music, noise, breeze, engine, drill, rotor;
  let recording, playback;
  let disabled = false, muted = false, requested = false, scene = -1;
  let pulse = 0, next = 0, lastFlight = -1, throttle = -1, drilling = false;

  function gain(value, dest) {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(dest);
    return g;
  }

  function filter(type, freq, q, dest) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.connect(dest);
    return f;
  }

  function hiss(loop) {
    const n = ctx.createBufferSource();
    n.buffer = noise;
    n.loop = loop;
    return n;
  }

  function build() {
    const master = ctx.createDynamicsCompressor();
    master.threshold.value = -16;
    master.knee.value = 8;
    master.ratio.value = 5;
    master.attack.value = .003;
    master.release.value = .23;
    master.connect(ctx.destination);
    output = gain(.78, master);
    hall = gain(1, output);

    // Stereo cave response with a short interval before the first reflection.
    const rate = ctx.sampleRate;
    const ir = ctx.createBuffer(2, Math.ceil(rate * 3.2), rate);
    noise = ctx.createBuffer(1, Math.ceil(rate * 4.17), rate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
    for (let ch = 0; ch < 2; ch++) {
      const a = ir.getChannelData(ch);
      let s = 0;
      for (let i = Math.ceil(rate * (.036 + .008 * ch)); i < a.length; i++) {
        s = s * .72 + random(-1, 1);
        a[i] = s * Math.pow(1 - i / a.length, 3.8);
      }
    }
    const reverb = ctx.createConvolver();
    reverb.buffer = ir;
    hall.connect(reverb);
    reverb.connect(filter('highpass', 135, .5, gain(.72, output)));
    const echo = ctx.createDelay(1);
    echo.delayTime.value = .427;
    hall.connect(echo);
    const reflection = filter('lowpass', 1900, .5, gain(.18, output));
    echo.connect(reflection);
    reflection.connect(gain(.28, echo));

    // The air, propulsion and moving drill use continuous, ramped sources.
    breeze = filter('lowpass', scores[scene + 1][4], .68, gain(.054, output));
    engine = gain(0, output);
    drill = gain(0, output);
    const air = hiss(true);
    air.connect(breeze);
    air.connect(filter('lowpass', 460, 1, gain(2.5, engine)));
    air.connect(filter('bandpass', 970, .8, gain(.92, drill)));
    air.start();
    rotor = ctx.createOscillator();
    rotor.type = 'triangle';
    rotor.frequency.value = 57;
    rotor.connect(engine);
    rotor.start();
    const teeth = ctx.createOscillator();
    teeth.type = 'sawtooth';
    teeth.frequency.value = 91;
    teeth.connect(filter('lowpass', 420, .8, drill));
    teeth.start();
    resetScore();
    window.setInterval(schedule, 160);
  }

  function envelope(source, t, level, attack, duration, dest, pan) {
    const bus = gain(.0001, dest);
    bus.gain.setValueAtTime(.0001, t);
    bus.gain.linearRampToValueAtTime(level, t + attack);
    bus.gain.exponentialRampToValueAtTime(.0001, t + duration);
    if (pan && ctx.createStereoPanner) {
      const position = ctx.createStereoPanner();
      position.pan.value = pan;
      position.connect(bus);
      source.connect(position);
    } else source.connect(bus);
  }

  function note(t, pitch, level, duration, attack = .01, type = 'sine', to = pitch, dest = hall, pan = 0) {
    const s = ctx.createOscillator();
    s.type = type;
    s.frequency.setValueAtTime(pitch, t);
    if (to !== pitch) s.frequency.exponentialRampToValueAtTime(to, t + duration * .66);
    envelope(s, t, level, attack, duration, dest, pan);
    if (recording) recording.push(s);
    s.start(t);
    s.stop(t + duration + .015);
  }

  function rush(t, band, level, duration, onset = .012, bus = hall) {
    const n = hiss(false);
    const f = filter('bandpass', band, .9, bus);
    envelope(n, t, level, onset, duration, f);
    if (recording) recording.push(n);
    n.start(t, random(0, Math.min(2, n.buffer.duration - duration)));
    n.stop(t + duration);
  }

  function bell(t, pitch, level, length, dest = hall, pan = 0) {
    note(t, pitch, level, length, .012, 'sine', pitch * .999, dest, pan);
    note(t, pitch * 2.008, level * .24, length * .61, .005, 'sine', pitch * 2, dest, pan);
    note(t, pitch * 3.019, level * .08, length * .24, .003, 'sine', pitch * 3, dest, pan);
  }

  // Recalled sounds live on their own bus, including the reflected sound.
  // Replaying a shell cuts off its previous sequence, even queued future notes.
  function stopMemory() {
    if (!playback) return;
    const now = ctx.currentTime;
    const {bus, voices} = playback;
    playback = null;
    bus.gain.setTargetAtTime(0, now, .006);
    for (const s of voices) s.stop(now + .035);
    window.setTimeout(() => bus.disconnect(), 90);
    music.gain.cancelScheduledValues(now);
    music.gain.setTargetAtTime(1, now, .25);
  }

  // Four variations on a descending fourth, a step down, and an answer.
  const shells = [
    [69, 64, 62, 66], [76, 71, 69, 73], [66, 61, 59, 62], [74, 69, 67, 66]
  ];
  function stanza(index, t, bus, finale) {
    const accents = gain(finale ? .54 : 1, bus);
    const melody = shells[index];
    if (index === 0) {
      // Two taps on a hollow wooden hull, followed by the swish of paper.
      for (const offset of [0, .27]) {
        const n = t + offset;
        rush(n, 1800, .18, .08, .003, accents);
        note(n, 309, .155, .27, .003, 'triangle', 286, accents, -.23);
        note(n, 871, .083, .14, .002, 'sine', 774, accents, -.23);
      }
      rush(t + .38, 1750, .073, 1.52, .28, accents);
    } else if (index === 1) {
      rush(t, 4200, .118, 2.94, .36, accents);
      rush(t + .14, 1100, .076, 2.58, .92, accents);
      for (let i = 0; i < 14; i++) {
        const drop = t + i * .146 + random(0, .081);
        const f = hz(melody[i % 4]) * (i % 3 ? 2 : 1);
        note(drop, f * .71, random(.013, .046), .2, .009, 'sine', f, accents, random(-.86, .86));
      }
    } else if (index === 2) {
      // A distant whale, its octave moving slightly out of unison.
      for (const octave of [1, 2]) {
        note(t, 94 * octave, .149 / octave, 2.24, .67, 'sine', 150 * octave, accents, -.32);
        note(t + .91, 144 * octave, .139 / octave, 2.52, .58, 'sine', 120 * octave, accents, .35);
      }
    } else {
      rush(t, 2190, .116, .38, .037, accents);
      rush(t + .37, 1860, .058, 1.55, .05, accents);
      for (const [i, offset] of [0, .091, .237, .438, 1.24, 1.36].entries()) {
        note(t + offset, i % 2 ? 1174 : 880, .047, .16, .008, 'triangle', 1174, accents, .27);
      }
    }
    const beat = finale ? .43 : .39;
    melody.forEach((m, i) => {
      const n = t + .51 + beat * [0, 1, 2, 3.5][i];
      bell(n, hz(m), [.114, .073, .094, .106][i], i === 3 ? 1.85 : 1.46, bus, i % 2 ? -.2 : .22);
      if (finale) bell(n + .009, hz(m + 12), .028, 1.07, bus, .31);
    });
    if (finale) {
      const bass = [50, 45, 47, 50][index];
      [0, 7, 12].forEach((delta, i) =>
        bell(t + i * beat, hz(bass + delta), .069 - i * .013, 2.62, bus, -.35));
    }
  }

  function memory(t, index) {
    stopMemory();
    const finale = index === 4;
    const start = finale ? Math.max(t, (lastPlayed.win ?? -2) + 1.52) : t;
    const bus = gain(1, output);
    const echo = ctx.createDelay(.5);
    echo.delayTime.value = .318;
    const send = gain(1, bus);
    send.connect(echo);
    echo.connect(filter('lowpass', 1800, .55, gain(.18, bus)));
    music.gain.cancelScheduledValues(t);
    music.gain.setTargetAtTime(finale ? .1 : .24, t, .09);
    music.gain.setTargetAtTime(1, start + (finale ? 11.4 : 3.15), .82);
    recording = [];
    playback = {bus, voices: recording};
    if (finale) {
      for (let i = 0; i < 4; i++) stanza(i, start + i * 2.58, send, true);
      bell(start + 10.32, hz(62), .112, 2.05, send);
      bell(start + 10.34, hz(74), .068, 1.83, send, .25);
    } else stanza(index, start, send, false);
    recording = null;
  }

  function resetScore() {
    stopMemory();
    const now = ctx.currentTime;
    if (music) {
      const old = music;
      old.gain.setTargetAtTime(0, now, .45);
      window.setTimeout(() => old.disconnect(), 2900);
    }
    music = gain(0, hall);
    music.gain.setTargetAtTime(1, now, .32);
    breeze.frequency.setTargetAtTime(scores[scene + 1][4], now, 1.2);
    pulse = 0;
    next = now + .035;
  }

  function schedule() {
    if (!ctx || muted || document.hidden || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const [tonic, step, scale, chords] = scores[scene + 1];
    if (next < now - .2) next = now + .025;
    while (next < now + .35) {
      const bar = Math.floor(pulse / 12);
      const beat = pulse % 12;
      const root = chords[bar % chords.length];
      const voice = degree => hz(tonic + scale[degree % 7] + 12 * Math.floor(degree / 7));
      if (beat === 0) {
        // Fade chords across bar lines. A detuned fifth moves between ears.
        const fundamental = voice(root);
        const fifth = voice(root + 4);
        const length = step * 21;
        note(next, fundamental / 2, .047, length, step * 3, 'triangle', fundamental / 2, music);
        note(next, fundamental, .036, length, step * 4, 'sine', fundamental, music, -.26);
        note(next, fifth, .026, length, step * 2, 'sine', fifth * .998, music, -.69);
        note(next, fifth * 1.004, .023, length, step * 3, 'sine', fifth * 1.002, music, .69);
        const high = voice(root + (bar % 3 === 1 ? 8 : 9));
        note(next, high, .014, length, step * 4, 'sine', high, music, .25);
      }
      const phrase = bar % 3 === 0 ? [11, 8, 7, 9] : bar % 3 === 1 ? [9, 11, 14, 12] : [11, 7, 6, 7];
      const i = [1, 3, 4, 7].indexOf(beat);
      if (i >= 0 && (bar === 0 || Math.random() > (scene === 3 ? .75 : .28))) {
        const pitch = voice(root + phrase[i]);
        bell(next + random(0, .035), pitch, random(.027, .052), step * 5, music, random(-.6, .6));
      }
      if (scene === 1 && beat % 3 === 2 && Math.random() > .37) {
        bell(next + step * .5, voice(root + 14 + (beat % 2 ? 2 : 4)), .019, 1.9, music, random(-.87, .87));
      } else if (scene === 3 && beat % 3 === 0) {
        note(next, 102, .093, .69, .023, 'sine', 42, music);
        note(next + .26, 92, .058, .48, .021, 'sine', 45, music);
        rush(next, 390, .14, 1.4, .23, music);
      } else if (scene === 0 && beat === 10 && Math.random() < .7) {
        note(next, 142, .031, 2.75, .92, 'sine', 240, music, random(-.8, .8));
      }
      pulse++;
      next += step;
    }
  }

  function fx(name) {
    if (!ctx || muted || document.hidden) return;
    const t = ctx.currentTime + .007;
    const gap = name === 'heartbeat' ? 1.5 : name === 'collect' ? .046 : .082;
    if (t - lastPlayed[name] + .00001 < gap) return;
    lastPlayed[name] = t;
    const chord = (notes, speed, level, length) => notes.forEach((m, i) =>
      bell(t + i * speed, hz(m), level / (1 + .13 * i), length, hall, i % 2 ? .21 : -.21));
    switch (name) {
      case 'memory0': case 'memory1': case 'memory2': case 'memory3':
        memory(t, Number(name[6]));
        break;
      case 'lullaby':
        memory(t, 4);
        break;
      case 'heartbeat':
        note(t, 114, .17, .56, .017, 'sine', 47, music);
        note(t + .231, 94, .123, .48, .024, 'sine', 44, music);
        note(t + .013, 201, .049, .24, .012, 'triangle', 89, music);
        break;
      case 'ui':
        note(t, 720, .062, .12, .004, 'sine', 607);
        break;
      case 'start':
        rush(t, 750, .32, 1.7, .28);
        note(t, 167, .165, 2.3, .12, 'triangle', 48);
        chord([74, 69, 62], .16, .106, 1.8);
        break;
      case 'sonar':
        note(t, 580, .15, 1.55, .024, 'sine', 527);
        note(t + .14, 1150, .049, 1.8, .035, 'sine', 1054, hall, .61);
        note(t + .54, 548, .046, 1.5, .04, 'sine', 523, hall, -.6);
        break;
      case 'collect':
        chord([81, 86], .068, .087, .64);
        break;
      case 'memory':
        chord([74, 69, 67, 72, 81], .158, .105, 2.26);
        rush(t, 2550, .085, 1.8, .65);
        break;
      case 'hurt':
        rush(t, 890, .46, .39);
        note(t, 186, .185, .49, .006, 'triangle', 44);
        note(t + .09, 130, .11, .44, .007, 'triangle', 65);
        break;
      case 'boost':
        note(t, 76, .115, .62, .048, 'triangle', 222);
        rush(t, 1380, .28, .91, .061);
        break;
      case 'gate':
        note(t, 64, .15, 2.9, .37, 'triangle', 73.4);
        rush(t, 460, .45, 1.62, .34);
        chord([50, 57, 62, 64, 69], .173, .124, 2.71);
        break;
      case 'upgrade':
        chord([62, 69, 74, 78], .084, .13, 1.49);
        break;
      case 'shield':
        note(t, 256, .138, .74, .024, 'sine', 768);
        bell(t + .13, 880, .08, .96);
        break;
      case 'death':
        rush(t, 370, .48, 1.6);
        note(t, 203, .165, 2.46, .042, 'triangle', 32);
        chord([57, 53, 50, 45], .31, .098, 2);
        break;
      case 'win':
        note(t, 73.4, .139, 5.8, .44, 'triangle');
        chord([62, 69, 66, 74, 76, 81, 86], .21, .131, 3.77);
        rush(t, 1800, .142, 2.4, .55);
        break;
    }
  }

  function flight(speed, active) {
    if (!ctx || muted || document.hidden) return;
    speed = Math.min(1, Math.max(0, Number(speed) || 0));
    active = !!active;
    const now = ctx.currentTime;
    if (active === drilling && (speed === throttle ||
        (speed > 0 && throttle > 0 && now - lastFlight < .04))) return;
    lastFlight = now;
    throttle = speed;
    drilling = active;
    engine.gain.setTargetAtTime(speed * .045, now, .095);
    rotor.frequency.setTargetAtTime(54 + speed * 40, now, .107);
    drill.gain.setTargetAtTime(active ? .056 : 0, now, .036);
  }

  function sync() {
    if (!ctx) return;
    if (muted || document.hidden) {
      if (muted) stopMemory();
      engine.gain.setTargetAtTime(0, ctx.currentTime, .035);
      drill.gain.setTargetAtTime(0, ctx.currentTime, .035);
      throttle = -1;
      drilling = false;
      output.gain.setTargetAtTime(0, ctx.currentTime, .009);
      if (document.hidden) ctx.suspend().catch(() => {});
    } else {
      output.gain.setTargetAtTime(.78, ctx.currentTime, .047);
      if (ctx.state !== 'running') ctx.resume().then(schedule).catch(() => {});
      else schedule();
    }
  }

  function unlock() {
    requested = true;
    if (disabled || muted || document.hidden || ctx?.state === 'running') return;
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        build();
      }
      sync();
    } catch (_) {
      disabled = true;
      if (ctx) ctx.close().catch(() => {});
      ctx = null;
    }
  }

  document.addEventListener('visibilitychange', sync);
  window.Sonic = {
    unlock, fx, flight,
    mute(value) {
      muted = !!value;
      if (ctx) sync();
      else if (requested && !muted) unlock();
    },
    scene(index) {
      if (!Number.isInteger(index) || index < -1 || index > 5 || scene === index) return;
      scene = index;
      if (ctx) resetScore();
    }
  };
})();
