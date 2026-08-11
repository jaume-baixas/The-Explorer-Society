/* =========================================================================
   UI — Il·lustracions vectorials (SVG inline), mascota, icones i efectes.
   Tot autocontingut: cap recurs extern, funciona offline.
   ========================================================================= */

const UI = (() => {

  /* ---------- Icones flat (line icons, stroke=currentColor) ------------- */
  const P = {
    compass:   '<circle cx="12" cy="12" r="9"/><path d="M16 8l-2.5 5.5L8 16l2.5-5.5z" fill="currentColor" stroke="none"/>',
    footprints:'<path d="M7 5c1.5 0 2 1.5 2 3s-.5 3-2 3-2-1.5-2-3 .5-3 2-3z"/><path d="M7 14c1 0 1.5.8 1.5 1.8S8 18 7 18"/><path d="M17 8c1.5 0 2 1.5 2 3s-.5 3-2 3-2-1.5-2-3 .5-3 2-3z"/><path d="M17 17c1 0 1.5.8 1.5 1.8S18 21 17 21"/>',
    map:       '<path d="M9 4L3 7v14l6-3 6 3 6-3V4l-6 3z"/><path d="M9 4v14M15 7v14"/>',
    gem:       '<path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3L6 9l6 12 6-12-3-6"/>',
    crown:     '<path d="M3 8l4 4 5-7 5 7 4-4v9a1 1 0 01-1 1H4a1 1 0 01-1-1z"/>',
    seedling:  '<path d="M12 21v-8"/><path d="M12 13C12 9 9 7 4 7c0 5 3 6 8 6z"/><path d="M12 11c0-3 3-5 8-5 0 4-3 5-8 5z"/>',
    scroll:    '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
    camera:    '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.3"/><path d="M8 7l1.5-3h5L16 7"/>',
    leaf:      '<path d="M4 20C4 10 12 4 20 4c0 8-6 16-16 16z"/><path d="M4 20c3.5-5.5 7.5-8 12-9"/>',
    chat:      '<path d="M4 5h16a2 2 0 012 2v7a2 2 0 01-2 2H9l-4 4v-4a2 2 0 01-2-2V7a2 2 0 012-2z"/><circle cx="9" cy="10.5" r="1" fill="currentColor" stroke="none"/><circle cx="13" cy="10.5" r="1" fill="currentColor" stroke="none"/><circle cx="17" cy="10.5" r="1" fill="currentColor" stroke="none"/>',
    bowl:      '<path d="M3 11h18a9 9 0 01-18 0z"/><path d="M9 4.5c0 1.2 1 1.2 1 2.4M13 3.5c0 1.2 1 1.2 1 2.4"/>',
    mountain:  '<path d="M3 20l6-12 3.5 6.5L15 9l6 11z"/><path d="M7.5 12.5l1.5 1 1.5-1.5"/>',
    globe:     '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    pearl:     '<circle cx="12" cy="13" r="6"/><path d="M8 6c1.5-2 6.5-2 8 0" /><circle cx="10" cy="11" r="1.4" fill="currentColor" stroke="none"/>',
    star:      '<path d="M12 3.5l2.6 5.6 6 .7-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.8l6-.7z"/>',
    brush:     '<path d="M14.5 5.5l4 4"/><path d="M15 6l3-3 3 3-3 3z"/><path d="M14.5 9.5L7 17l-3 3 1-4 6.5-7.5"/><path d="M4 20c2 .2 3.2-1 3-3"/>',
    coral:     '<path d="M12 21v-5"/><path d="M12 16c-1.2-1.8-3.2-1.8-3.2-4.5"/><path d="M12 16c1.2-1.8 3.4-1.8 3.4-5"/><path d="M8.8 11.5C7 11.5 6.8 9.8 7 8"/><path d="M15.4 11C17.2 11 17.4 9 17.6 7"/>',
    tree:      '<path d="M12 21V8"/><path d="M12 8c0-3.5 2-6 2-6M12 8c0-3.5-2-6-2-6"/><path d="M12 13c3.5 0 5.5-2.5 6.5-5M12 13c-3.5 0-5.5-2.5-6.5-5"/>',
    candy:     '<circle cx="12" cy="12" r="4"/><path d="M8.5 12L4 8.5v7zM15.5 12L20 8.5v7z"/>',
    cup:       '<path d="M6 8h12l-1.2 11.2a1 1 0 01-1 .8H8.2a1 1 0 01-1-.8z"/><path d="M9 8V5.5h6V8M13.5 3l-1.5 5"/>',
    fruit:     '<path d="M12 8c-4 0-6 3-6 6.5S9 21 12 21s6-3 6-6.5S16 8 12 8z"/><path d="M12 8V4M12 5c1.5-1.5 3.5-1.5 5-1"/>',
    spice:     '<path d="M6 7c5-.5 11 3 11 9 0 2.5-3 4.5-6 3C5 16 4.5 10 6 7z"/><path d="M6 7c-.3-2 1.5-3.5 3.5-2.5"/>',
    market:    '<path d="M4 9l2-4h12l2 4"/><path d="M3 9h18v2a2 2 0 01-2 2 2.2 2.2 0 01-3 0 2.2 2.2 0 01-3 0 2.2 2.2 0 01-3 0 2.2 2.2 0 01-3 0 2 2 0 01-2-2z"/><path d="M5 13.5V20h14v-6.5M10 20v-4h4v4"/>',
    lock:      '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
    check:     '<path d="M5 13l4 4L19 7"/>',
    play:      '<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
    arrow:     '<path d="M9 6l6 6-6 6"/>',
    flame:     '<path d="M12 3c4 4 5 7 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1.5 0 1-3-1-9z"/>',
    trophy:    '<path d="M7 4h10v4a5 5 0 01-10 0z"/><path d="M7 5H4v2a3 3 0 003 3M17 5h3v2a3 3 0 01-3 3M10 13h4v3h-4zM8 20h8M9 16h6"/>',
    eye:       '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    sound:     '<path d="M5 9v6h4l5 4V5L9 9z"/><path d="M17 9a4 4 0 010 6"/>',
    mute:      '<path d="M5 9v6h4l5 4V5L9 9z"/><path d="M22 9l-5 6M17 9l5 6"/>',
    pause:     '<rect x="7" y="5" width="3.4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.6" y="5" width="3.4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    heart:     '<path d="M12 20S4 14.5 4 9a4 4 0 018-1 4 4 0 018 1c0 5.5-8 11-8 11z"/>',
    plus:      '<path d="M12 5v14M5 12h14"/>',
    sparkle:   '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',
    transport: '<rect x="4" y="5" width="16" height="11" rx="2.5"/><path d="M4 11h16"/><path d="M8 5V3.5h8V5"/><circle cx="8" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/>',
    list:      '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.2" fill="currentColor" stroke="none"/>',
    route:     '<circle cx="6" cy="18" r="2.2"/><path d="M6 15.7C6 11 18 13 18 10.4" stroke-dasharray="0.6 2.6"/><path d="M18 3.4c2 0 3.6 1.6 3.6 3.6 0 2.4-3.6 5-3.6 5s-3.6-2.6-3.6-5c0-2 1.6-3.6 3.6-3.6z"/><circle cx="18" cy="7" r="1.15" fill="currentColor" stroke="none"/>',
    stamp:     '<circle cx="12" cy="12" r="9"/><path d="M12 7L13.18 10.38 16.76 10.45 13.9 12.62 14.94 16.05 12 14 9.06 16.05 10.1 12.62 7.24 10.45 10.82 10.38Z"/>',
  };

  function icon(name, size = 24, extra = "") {
    const inner = P[name] || P.sparkle;
    return `<svg class="ic ${extra}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"
      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true">${inner}</svg>`;
  }

  /* ---------- Mascota: Kiko, el càlao rinoceront ------------------------- */
  function mascot(size = 140, mood = "happy") {
    const eye = mood === "wink"
      ? '<path d="M62 62c3-3 8-3 11 0" stroke="#1f2a44" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : '<circle cx="67" cy="60" r="9" fill="#fff"/><circle cx="69" cy="61" r="5" fill="#1f2a44"/><circle cx="71" cy="59" r="1.8" fill="#fff"/>';
    return `
    <svg viewBox="0 0 160 160" width="${size}" height="${size}" aria-label="Kiko el càlao" class="mascot">
      <ellipse cx="80" cy="146" rx="42" ry="8" fill="#000" opacity="0.08"/>
      <!-- cos -->
      <path d="M46 78c0-24 18-40 40-40s38 18 38 44c0 30-22 52-42 52-22 0-36-18-36-40 0-6 0-10 0-16z" fill="#2b3350"/>
      <!-- panxa -->
      <path d="M60 96c0-14 9-24 22-24 12 0 20 10 20 24s-9 30-22 30-20-16-20-30z" fill="#f4ede0"/>
      <!-- ala -->
      <path d="M52 84c-8 6-10 20-4 34 8-2 16-10 18-22z" fill="#222a44"/>
      <!-- cua -->
      <path d="M118 92c14 2 26 10 30 22-12 4-24 2-34-6z" fill="#222a44"/>
      <path d="M120 100c8 1 15 5 19 12" stroke="#f4ede0" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- cap -->
      <circle cx="78" cy="58" r="30" fill="#2b3350"/>
      <!-- ull -->
      ${eye}
      <!-- bec -->
      <path d="M96 56c22-4 40 2 44 8 4 6-2 12-16 14-14 2-28-2-32-10z" fill="#ffb545"/>
      <path d="M96 62c18 2 34 2 42-2" stroke="#e08a1e" stroke-width="2.5" fill="none"/>
      <!-- casc (banya taronja) -->
      <path d="M100 44c18-6 34-4 40 2 3 3 2 8-2 9-6-6-24-9-38-4z" fill="#ff7a45"/>
      <path d="M104 44c12-3 24-2 30 3" stroke="#e0562a" stroke-width="2" fill="none"/>
      <!-- plomall -->
      <path d="M70 30c-2-8 2-14 6-16 2 6 2 12-1 17zM80 28c0-8 4-13 9-14 1 6-1 12-5 16z" fill="#222a44"/>
    </svg>`;
  }

  /* ---------- Avatars d'explorador (cara + accessori) -------------------- */
  function avatar(type = "explorer", color = "#2ec4b6", size = 56) {
    const acc = {
      explorer: '<path d="M14 30h32M18 30c0-9 5-14 12-14s12 5 12 14" fill="#8a5a2b"/><path d="M22 18c0-3 3-5 8-5s8 2 8 5" fill="#a06a34"/>',
      diver:    '<rect x="14" y="20" width="32" height="13" rx="6" fill="#5b8cff" opacity="0.85"/><path d="M30 33v6" stroke="#5b8cff" stroke-width="3"/>',
      hat:      '<path d="M16 28h28M20 28c0-8 4-12 10-12s10 4 10 12" fill="#3a7d5a"/>',
      camera:   '<rect x="18" y="16" width="24" height="9" rx="3" fill="#ff8a5b"/><circle cx="30" cy="20" r="3" fill="#fff"/>',
    }[type] || "";
    return `
    <svg viewBox="0 0 60 60" width="${size}" height="${size}" class="avatar-svg" aria-hidden="true">
      <circle cx="30" cy="30" r="29" fill="${color}"/>
      <circle cx="30" cy="30" r="29" fill="#fff" opacity="0.12"/>
      <circle cx="30" cy="38" r="18" fill="#f7e9d8"/>
      <circle cx="24" cy="36" r="2.4" fill="#3a2f28"/><circle cx="36" cy="36" r="2.4" fill="#3a2f28"/>
      <path d="M26 43c2 2 6 2 8 0" stroke="#3a2f28" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${acc}
    </svg>`;
  }

  /* ---------- Anell de progrés (SVG) ------------------------------------- */
  function ring(pct, size = 96, stroke = 9, color = "#2ec4b6", label = "") {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(1, pct)));
    return `
    <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="ring">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#eceae2" stroke-width="${stroke}"/>
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"
        transform="rotate(-90 ${size/2} ${size/2})" style="transition:stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)"/>
      ${label ? `<text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" class="ring-txt">${label}</text>` : ""}
    </svg>`;
  }

  /* ---------- So (WebAudio, sense fitxers) ------------------------------- */
  let actx = null, muted = localStorage.getItem("guild_mute") === "1";
  function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return actx; }
  function beep(freq, dur, when, type = "sine", vol = 0.12) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    o.connect(g); g.connect(a.destination);
    const t = a.currentTime + when;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  }
  const sound = {
    tap()      { if (muted) return; beep(520, 0.08, 0, "sine", 0.06); },
    complete() { if (muted) return; [523, 659, 784].forEach((f, i) => beep(f, 0.16, i * 0.08, "triangle", 0.12)); },
    xp()       { if (muted) return; beep(880, 0.1, 0, "sine", 0.08); beep(1175, 0.12, 0.08, "sine", 0.08); },
    badge()    { if (muted) return; [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.22, i * 0.1, "triangle", 0.14)); },
    stamp()    { if (muted) return; beep(180, 0.14, 0, "square", 0.14); beep(120, 0.18, 0.04, "sine", 0.12); },
    wrong()    { if (muted) return; beep(200, 0.18, 0, "sawtooth", 0.05); },
  };
  function toggleMute() { muted = !muted; localStorage.setItem("guild_mute", muted ? "1" : "0"); return muted; }
  function isMuted() { return muted; }

  /* ---------- Ambient subtil (vent/onatge) per a la intro cinematogràfica */
  let amb = null;
  const ambient = {
    start() {
      if (muted || amb) return;
      const a = ac(); if (!a) return;
      try {
        if (a.state === "suspended") a.resume();
        // soroll marró (vent suau)
        const buf = a.createBuffer(1, a.sampleRate * 3, a.sampleRate);
        const d = buf.getChannelData(0); let last = 0;
        for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
        const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
        const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 440;
        const g = a.createGain(); g.gain.value = 0;
        src.connect(lp); lp.connect(g); g.connect(a.destination);
        // moviment lent del vent (LFO sobre el tall del filtre)
        const lfo = a.createOscillator(); lfo.frequency.value = 0.07;
        const lfoG = a.createGain(); lfoG.gain.value = 170;
        lfo.connect(lfoG); lfoG.connect(lp.frequency);
        src.start(); lfo.start();
        g.gain.linearRampToValueAtTime(0.045, a.currentTime + 3.5);
        amb = { src, lfo, g };
      } catch (e) {}
    },
    stop() {
      if (!amb) return;
      try {
        const a = ac(), t = a.currentTime, node = amb;
        node.g.gain.cancelScheduledValues(t);
        node.g.gain.setValueAtTime(node.g.gain.value, t);
        node.g.gain.linearRampToValueAtTime(0, t + 1.2);
        setTimeout(() => { try { node.src.stop(); node.lfo.stop(); } catch (e) {} }, 1400);
      } catch (e) {}
      amb = null;
    },
  };

  /* ---------- Banda sonora èpica original (offline, WebAudio) -----------
     Peça orquestral sintetitzada de ~34s en Re menor, amb arc dramàtic:
     misteri → construcció → tema heroic → clímax al segell → resolució. */
  let scMaster = null, scNodes = [], scPlaying = false, scEnd = null;
  const score = {
    playing() { return scPlaying; },
    start() {
      if (muted || scPlaying) return;
      const a = ac(); if (!a) return;
      try {
        if (a.state === "suspended") a.resume();
        const now = a.currentTime + 0.1;
        const master = a.createGain(); master.gain.value = 0.5;
        let comp; try { comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3.5; comp.attack.value = 0.004; comp.release.value = 0.25; master.connect(comp); comp.connect(a.destination); }
        catch (e) { master.connect(a.destination); }
        const padBus = a.createBiquadFilter(); padBus.type = "lowpass"; padBus.frequency.value = 2100; padBus.Q.value = 0.3; padBus.connect(master);
        scMaster = master; scNodes = [];
        const reg = n => { scNodes.push(n); return n; };
        const adsr = (g, t0, atk, peak, dur) => {
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(peak, t0 + atk);
          g.gain.setValueAtTime(peak, Math.max(t0 + atk, t0 + dur - Math.max(atk, 0.6)));
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        };
        const tone = (f, t0, dur, type, peak, atk, dest) => {
          const o = reg(a.createOscillator()), g = a.createGain();
          o.type = type; o.frequency.value = f; o.connect(g); g.connect(dest || master);
          adsr(g, t0, atk, peak, dur); o.start(t0); o.stop(t0 + dur + 0.12);
        };
        const chord = (fs, t0, dur, peak) => fs.forEach((f, i) => {
          tone(f, t0, dur, "sawtooth", peak * (i === 0 ? 0.9 : 0.6), 0.9, padBus);
          tone(f * 1.006, t0, dur, "triangle", peak * 0.45, 0.9, padBus);
        });
        const bass = (f, t0, dur, peak) => tone(f, t0, dur, "sine", peak, 0.3, master);
        const mel = (f, t0, dur, peak) => { tone(f, t0, dur, "triangle", peak, 0.08, master); tone(f * 2, t0, dur, "sine", peak * 0.25, 0.08, master); };
        const timp = (t0, peak) => {
          const o = reg(a.createOscillator()), g = a.createGain();
          o.type = "sine"; o.frequency.setValueAtTime(95, t0); o.frequency.exponentialRampToValueAtTime(44, t0 + 0.2);
          g.gain.setValueAtTime(peak, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
          o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.6);
        };
        const swell = (t0, dur, peak) => {
          const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
          const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          const s = reg(a.createBufferSource()); s.buffer = buf;
          const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 6000; bp.Q.value = 0.6;
          const g = a.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          s.connect(bp); bp.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.05);
        };
        // Acords (Re menor): i – VI – III – VII ; V de tensió ; Re Major (picardia) triomfal
        const Dm = [146.83, 174.61, 220], Bb = [116.54, 174.61, 233.08], F = [174.61, 220, 261.63], C = [130.81, 196, 261.63], A = [220, 277.18, 329.63], Dj = [146.83, 220, 293.66, 369.99];
        // Intro — misteri (0–7.5)
        chord(Dm, now, 8, 0.10); bass(73.42, now, 8, 0.18);
        timp(now + 1.6, 0.26); timp(now + 3.6, 0.30); timp(now + 5.6, 0.34);
        // Construcció (7.5–13.5)
        chord(Bb, now + 7.5, 3.2, 0.12); bass(58.27, now + 7.5, 3.2, 0.20);
        chord(F, now + 10.5, 3.2, 0.12); bass(87.31, now + 10.5, 3.2, 0.20);
        timp(now + 9.5, 0.34); timp(now + 12, 0.38);
        // Tema heroic (13.5–23) + melodia
        chord(Dm, now + 13.5, 3.2, 0.14); bass(73.42, now + 13.5, 3.2, 0.24);
        chord(Bb, now + 16.7, 3.2, 0.14); bass(58.27, now + 16.7, 3.2, 0.24);
        chord(F, now + 19.9, 2.0, 0.15); bass(87.31, now + 19.9, 2.0, 0.26);
        chord(C, now + 21.9, 1.6, 0.15); bass(65.41, now + 21.9, 1.6, 0.26);
        mel(440, now + 13.8, 1.4, 0.12); mel(587.33, now + 15.2, 1.4, 0.12);
        mel(523.25, now + 16.9, 1.2, 0.11); mel(440, now + 18.1, 1.0, 0.10);
        mel(349.23, now + 19.9, 1.0, 0.11); mel(440, now + 20.9, 1.0, 0.11);
        for (let i = 0; i < 6; i++) timp(now + 20.4 + i * 0.42, 0.20 + i * 0.03);
        // Clímax (~23s, el segell)
        swell(now + 22.2, 1.4, 0.16); timp(now + 23.0, 0.6);
        chord(A, now + 23.0, 2.2, 0.18); bass(55, now + 23.0, 2.2, 0.30);
        mel(880, now + 23.1, 1.8, 0.14); mel(659.25, now + 23.1, 1.8, 0.10);
        // Resolució majestuosa (25–34)
        chord(Dj, now + 25.2, 5.0, 0.17); bass(73.42, now + 25.2, 5.0, 0.28); timp(now + 25.2, 0.48);
        mel(587.33, now + 25.4, 2.2, 0.13); mel(440, now + 27.6, 2.0, 0.12);
        chord(Dj, now + 30.2, 4.6, 0.15); bass(73.42, now + 30.2, 4.8, 0.24);
        mel(880, now + 30.4, 3.0, 0.12); swell(now + 30.0, 1.0, 0.10);
        scPlaying = true;
        scEnd = setTimeout(() => { scPlaying = false; }, 35500);
      } catch (e) {}
    },
    stop() {
      if (!scMaster) { scPlaying = false; return; }
      try {
        const a = ac(), t = a.currentTime, m = scMaster, nodes = scNodes;
        m.gain.cancelScheduledValues(t); m.gain.setValueAtTime(m.gain.value, t); m.gain.linearRampToValueAtTime(0.0001, t + 0.6);
        setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); }, 700);
      } catch (e) {}
      if (scEnd) clearTimeout(scEnd);
      scMaster = null; scNodes = []; scPlaying = false;
    },
  };

  /* ---------- Pista de música (MP3 lliure de drets) ---------------------- */
  let trackEl = null, trackFade = null;
  function fadeAudio(el, to, secs, done) {
    if (trackFade) { clearInterval(trackFade); trackFade = null; }
    const from = el.volume, steps = Math.max(1, Math.round(secs * 30)), dv = (to - from) / steps;
    let i = 0;
    trackFade = setInterval(() => {
      i++; el.volume = Math.min(1, Math.max(0, from + dv * i));
      if (i >= steps) { clearInterval(trackFade); trackFade = null; el.volume = Math.min(1, Math.max(0, to)); if (done) done(); }
    }, 1000 / 30);
  }
  const track = {
    vol: 0.85,
    // Clip ja retallat (comença al segon 75 del tema original) → es reprodueix
    // des de 0; el "drop" cau al segon 24 del clip, quan s'estampa el segell.
    preload() { if (!trackEl) { trackEl = new Audio("audio/adventures-begin.m4a"); trackEl.preload = "auto"; try { trackEl.load(); } catch (e) {} } return trackEl; },
    playing() { return !!trackEl && !trackEl.paused; },
    // onPlay() es crida quan la reproducció comença DE VERITAT (així qui truca
    // pot ancorar-hi la línia de temps i mantenir imatge i música sincronitzades).
    start(offset, onPlay) {
      if (muted) return;
      const a = this.preload(), self = this, target = offset || 0;
      let fired = false;
      const fire = () => { if (fired) return; fired = true; if (onPlay) onPlay(); };
      const go = () => {
        if (target) { try { a.currentTime = target; } catch (e) {} }
        a.volume = 0;
        const started = () => { fire(); fadeAudio(a, self.vol, 0.8); };
        const p = a.play();
        if (p && p.then) p.then(started).catch(() => fire());
        else a.addEventListener("playing", started, { once: true });
      };
      if (a.readyState >= 2 || !target) go();
      else a.addEventListener("canplay", go, { once: true });
    },
    stop(fade) {
      if (!trackEl) return;
      const a = trackEl;
      fadeAudio(a, 0, fade == null ? 0.6 : fade, () => { try { a.pause(); a.currentTime = 0; } catch (e) {} });
    },
  };

  /* ---------- Confeti ---------------------------------------------------- */
  function confetti(strong = false) {
    const c = document.createElement("div"); c.className = "confetti";
    const colors = ["#2ec4b6", "#ff5d73", "#ffb545", "#5b8cff", "#a06bff", "#35c46b", "#ff8a5b"];
    const n = strong ? 70 : 40;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.5) + "s";
      p.style.animationDuration = (1.6 + Math.random() * 1.2) + "s";
      if (i % 3 === 0) p.style.borderRadius = "50%";
      c.appendChild(p);
    }
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3200);
  }

  /* ---------- Toast ------------------------------------------------------ */
  function toast(html) {
    document.querySelector(".toast")?.remove();
    const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2400);
  }

  /* ---------- Modal de celebració --------------------------------------- */
  function modal(html, onClose) {
    document.querySelector(".modal-wrap")?.remove();
    const w = document.createElement("div"); w.className = "modal-wrap";
    w.innerHTML = `<div class="modal-bg"></div><div class="modal">${html}</div>`;
    document.body.appendChild(w);
    requestAnimationFrame(() => w.classList.add("show"));
    const close = () => { w.classList.remove("show"); setTimeout(() => w.remove(), 300); if (onClose) onClose(); };
    w.querySelector(".modal-bg").onclick = close;
    w.querySelectorAll("[data-close]").forEach(b => b.onclick = close);
    return close;
  }

  /* ---------- Veu: sentir com sona la llengua (offline, veus del sistema) */
  function speak(text, lang) {
    if (!("speechSynthesis" in window)) return false;
    try {
      const u = new SpeechSynthesisUtterance(text);
      if (lang) u.lang = lang;
      u.rate = 0.82; u.pitch = 1;
      const voices = speechSynthesis.getVoices();
      const v = voices.find(v => lang && v.lang && v.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0,2)));
      if (v) u.voice = v;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  // precarrega les veus (alguns navegadors les carreguen async)
  if ("speechSynthesis" in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch (e) {} }

  /* ---------- Mapa il·lustrat de la ruta (SVG land + pins HTML) --------- */
  return { icon, mascot, avatar, ring, sound, ambient, score, track, confetti, toast, modal, toggleMute, isMuted, speak };
})();
