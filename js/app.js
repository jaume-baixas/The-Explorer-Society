/* =========================================================================
   APP v2 — The Explorer Society (repte familiar). Router + pantalles.
   ========================================================================= */

const App = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const catColor = (cat) => (GUILD.badges.find(b => b.id === cat) || {}).color || "#17b3a3";
  const TYPE = {
    paraula:   { ic: "chat",     label: "Paraula local" },
    quiz:      { ic: "scroll",   label: "Quiz" },
    prediccio: { ic: "sparkle",  label: "Predicció" },
    mapa:      { ic: "map",      label: "Al mapa" },
    curiositat:{ ic: "sparkle",  label: "Descobriment" },
    foto:      { ic: "camera",   label: "Repte de foto" },
    observa:   { ic: "eye",      label: "Observació" },
    aventura:  { ic: "mountain", label: "Aventura" },
    troba:     { ic: "compass",  label: "Cerca" },
    cerca:     { ic: "list",     label: "Cacera" },
    so:        { ic: "sound",    label: "Escolta" },
    planta:    { ic: "leaf",     label: "Natura" },
    menjar:    { ic: "bowl",     label: "Tast" },
    local:     { ic: "chat",     label: "Connecta" },
    reflexio:  { ic: "heart",    label: "Reflexió" },
  };
  const PHASE = { before: "Abans d'anar", during: "Durant la visita", after: "Després de la visita" };

  function greeting() { const h = new Date().getHours(); return h < 6 ? "Bona nit" : h < 13 ? "Bon dia" : h < 20 ? "Bona tarda" : "Bona nit"; }
  function daysUntil() { const start = new Date(GUILD.meta.startDate + "T00:00:00"); const n = new Date(); const t = new Date(n.getFullYear(), n.getMonth(), n.getDate()); return Math.round((start - t) / 86400000); }
  function bar(pct, cls = "", color) { const c = color ? `;background:${color}` : ""; return `<div class="bar ${cls}"><span style="width:${Math.round(pct * 100)}%${c}"></span></div>`; }

  // llista ordenada de dies del viatge (per a les cartes de records)
  function dayEntries() {
    const out = [];
    GUILD.cities.forEach(c => (c.agenda || []).forEach(d => {
      out.push({ key: c.id + "_d" + d.day, cityId: c.id, city: c.name, color: c.color, day: d.day, date: d.date, plan: d.plan });
    }));
    out.sort((a, b) => a.day - b.day || (Store.cityById(a.cityId).order - Store.cityById(b.cityId).order));
    return out;
  }
  // llegeix una foto i la redueix (per estalviar espai offline)
  function readPhoto(file, cb) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 720; let w = img.width, h = img.height;
        const sc = Math.min(1, max / Math.max(w, h)); w = Math.round(w * sc); h = Math.round(h * sc);
        const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
        cv.getContext("2d").drawImage(img, 0, 0, w, h);
        try { cb(cv.toDataURL("image/jpeg", 0.62)); } catch (e) { cb(r.result); }
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  /* ===================== ONBOARDING CINEMATOGRÀFIC =====================
     Cerimònia d'iniciació (~50s). Brúixola → llum daurada → escenes →
     arxius d'exploradors → el passaport s'obre → noms + segell → missatge
     de la Society → el passaport es tanca → pantalla final amb la família. */
  let forceOnboard = false, cinTimers = [];

  // --- Brúixola de llautó (SVG) ---
  function cinCompass() {
    let ticks = "";
    for (let i = 0; i < 24; i++) {
      const a = i * 15 * Math.PI / 180, r1 = 77, r2 = i % 6 === 0 ? 60 : (i % 2 ? 71 : 67);
      ticks += `<line x1="${(100 + r1 * Math.sin(a)).toFixed(1)}" y1="${(100 - r1 * Math.cos(a)).toFixed(1)}" x2="${(100 + r2 * Math.sin(a)).toFixed(1)}" y2="${(100 - r2 * Math.cos(a)).toFixed(1)}"/>`;
    }
    return `<svg viewBox="0 0 200 200" class="cmp" aria-hidden="true">
      <defs>
        <radialGradient id="brass" cx="50%" cy="34%" r="72%"><stop offset="0%" stop-color="#f6e2a4"/><stop offset="46%" stop-color="#d9b45b"/><stop offset="100%" stop-color="#7e5f27"/></radialGradient>
        <radialGradient id="dial" cx="50%" cy="42%" r="66%"><stop offset="0%" stop-color="#22332b"/><stop offset="100%" stop-color="#0b1310"/></radialGradient>
      </defs>
      <circle cx="100" cy="100" r="95" fill="url(#brass)"/>
      <circle cx="100" cy="100" r="84" fill="#0b1310"/>
      <circle cx="100" cy="100" r="80" fill="url(#dial)" stroke="#d9b45b" stroke-width="1.2"/>
      <g stroke="#d9b45b" stroke-width="1.3" opacity=".85">${ticks}</g>
      <g fill="#ecdca8" font-family="Poppins,sans-serif" font-size="15" font-weight="700" text-anchor="middle">
        <text x="100" y="35">N</text><text x="171" y="106">E</text><text x="100" y="177">S</text><text x="31" y="106">O</text>
      </g>
      <g class="cmp-rose" opacity=".5" stroke="#d9b45b" stroke-width="1"><path d="M100 46 L108 100 L100 154 L92 100 Z" fill="none"/><path d="M46 100 L100 92 L154 100 L100 108 Z" fill="none"/></g>
      <g class="cmp-needle">
        <polygon points="100,44 109,100 100,110 91,100" fill="#c65241"/>
        <polygon points="100,156 109,100 100,90 91,100" fill="#ecdca8"/>
      </g>
      <circle cx="100" cy="100" r="7.5" fill="#d9b45b" stroke="#0b1310" stroke-width="2.5"/>
    </svg>`;
  }

  // --- Escenes il·lustrades (silueta flat sobre nit càlida) ---
  // Escena adaptativa: cel = gradient CSS, sol = blob CSS, silueta = banda SVG
  // ancorada a baix a tota l'amplada (mai es retalla en pantalles altes).
  function cinScene(kind) {
    const S = {
      jungle:   { sky: ["#e0ecc9", "#eef1da"], sun: "#e9c765", sx: "73%", sy: "19%" },
      desert:   { sky: ["#f3e2bf", "#f6edd4"], sun: "#f0b45f", sx: "27%", sy: "22%" },
      mountain: { sky: ["#d8e6ea", "#eef1e2"], sun: "#ecdfad", sx: "71%", sy: "17%" },
      temple:   { sky: ["#e7dced", "#f2ecdd"], sun: "#e9b06a", sx: "50%", sy: "21%" },
      ocean:    { sky: ["#cfe6e0", "#ebf1de"], sun: "#f1d488", sx: "74%", sy: "19%" },
    }[kind];
    let sil = "";
    if (kind === "jungle") sil = `
      <path d="M0 200 L0 118 Q95 90 205 116 Q320 142 400 106 L400 200Z" fill="#8aa459"/>
      <path d="M0 200 L0 150 Q110 126 235 152 Q335 172 400 150 L400 200Z" fill="#5f7d2a"/>
      <path d="M0 200 L0 178 Q130 162 262 180 Q345 191 400 176 L400 200Z" fill="#3f5a20"/>
      <path d="M60 200 Q52 132 74 96 Q92 132 80 200Z" fill="#4e6a25"/>
      <path d="M338 200 Q350 128 326 92 Q302 132 320 200Z" fill="#4e6a25"/>`;
    else if (kind === "desert") sil = `
      <path d="M0 200 L0 138 Q150 100 280 140 Q350 162 400 146 L400 200Z" fill="#dcb87d"/>
      <path d="M0 200 L0 168 Q160 138 300 172 Q360 186 400 172 L400 200Z" fill="#c69a58"/>
      <path d="M0 200 L0 188 Q150 174 300 190 L400 186 L400 200Z" fill="#a87f42"/>`;
    else if (kind === "mountain") sil = `
      <path d="M0 200 L108 66 L196 200Z" fill="#93a7ac"/>
      <path d="M150 200 L284 46 L400 200Z" fill="#728d90"/>
      <path d="M108 66 L136 112 L92 118 L122 88Z" fill="#f5f0e3"/>
      <path d="M284 46 L318 98 L262 106 L296 74Z" fill="#f5f0e3"/>
      <path d="M0 200 L0 178 Q120 166 240 178 Q340 188 400 178 L400 200Z" fill="#5f7d2a" opacity=".85"/>`;
    else if (kind === "temple") sil = `
      <path d="M0 200 L0 168 L400 168 L400 200Z" fill="#9a7c4a"/>
      <rect x="172" y="120" width="56" height="48" fill="#8a6a38"/>
      <path d="M200 74 L146 122 L254 122Z" fill="#b58a4e"/>
      <path d="M200 104 L176 124 L224 124Z" fill="#caa063"/>
      <rect x="194" y="52" width="12" height="26" rx="4" fill="#e8b06a"/>
      <circle cx="200" cy="48" r="6" fill="#e8b06a"/>`;
    else sil = `
      <path d="M0 200 L0 150 Q100 138 200 150 Q300 162 400 148 L400 200Z" fill="#84b3aa"/>
      <path d="M0 172 Q55 162 110 172 T220 172 T330 172 T440 172" fill="none" stroke="#5f948c" stroke-width="5" stroke-linecap="round"/>
      <path d="M0 188 Q55 178 110 188 T220 188 T330 188 T440 188" fill="none" stroke="#4d7f77" stroke-width="5" stroke-linecap="round"/>`;
    return `<div class="cin-scene" style="background:linear-gradient(180deg, ${S.sky[0]} 0%, ${S.sky[1]} 55%, var(--bg) 100%)">
      <span class="cin-sun" style="left:${S.sx};top:${S.sy};background:radial-gradient(circle, ${S.sun} 0%, ${S.sun}00 68%)"></span>
      <svg class="cin-sil" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${sil}</svg>
    </div>`;
  }

  // --- Segell de cera daurat ---
  function cinSeal() {
    return `<svg viewBox="0 0 120 120" class="seal-svg" aria-hidden="true">
      <defs><radialGradient id="wax" cx="42%" cy="36%" r="70%"><stop offset="0%" stop-color="#f4dd9c"/><stop offset="55%" stop-color="#d3a642"/><stop offset="100%" stop-color="#9a7526"/></radialGradient></defs>
      <path d="${Array.from({length:24},(_,i)=>{const a=i*15*Math.PI/180,r=i%2?58:50;return (i?"L":"M")+(60+r*Math.cos(a)).toFixed(1)+" "+(60+r*Math.sin(a)).toFixed(1);}).join(" ")}Z" fill="url(#wax)"/>
      <circle cx="60" cy="60" r="42" fill="none" stroke="#8a6a2a" stroke-width="1.4" opacity=".6"/>
      <path d="M60 30 L66 60 L60 90 L54 60Z M30 60 L60 54 L90 60 L60 66Z" fill="#7c5f24" opacity=".8"/>
      <circle cx="60" cy="60" r="6" fill="#7c5f24"/>
    </svg>`;
  }

  // --- Diari d'expedició (pergamí amb ruta, croquis, fulla premsada) ---
  function cinJournal() {
    return `<svg viewBox="0 0 340 260" class="jbook" aria-hidden="true">
      <defs><linearGradient id="pap" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5ecd2"/><stop offset="100%" stop-color="#e6d7b0"/></linearGradient></defs>
      <rect x="5" y="5" width="330" height="250" rx="12" fill="url(#pap)" stroke="#cbb680" stroke-width="1.5"/>
      <line x1="170" y1="18" x2="170" y2="242" stroke="#cdbb8b" stroke-width="1" opacity=".7"/>
      <!-- croquis de brúixola -->
      <g transform="translate(56,74)" stroke="#9a7c3c" fill="none" stroke-width="1.4">
        <circle r="26"/><circle r="19" opacity=".6"/>
        <path d="M0 -30 L6 0 L0 30 L-6 0Z" fill="#9a7c3c" stroke="none"/>
        <path d="M-30 0 L0 -6 L30 0 L0 6Z" fill="#b99a52" stroke="none" opacity=".8"/>
      </g>
      <!-- línies manuscrites -->
      <g stroke="#8a774a" stroke-width="1.5" stroke-linecap="round" opacity=".55" fill="none">
        <path d="M26 132 q12 -5 24 0 t24 0 t24 0 t20 0"/>
        <path d="M26 150 q12 -5 24 0 t24 0 t18 0"/>
        <path d="M26 168 q12 -5 24 0 t24 0 t24 0 t24 0"/>
        <path d="M26 186 q12 -5 24 0 t20 0"/>
      </g>
      <!-- fulla premsada -->
      <g transform="translate(70,216)">
        <path d="M0 0 Q22 -26 48 -16 Q26 10 0 0Z" fill="#88a05a" opacity=".85"/>
        <path d="M6 -3 L40 -15" stroke="#5f7d2a" stroke-width="1.4"/>
        <path d="M14 -2 l6 -6 M22 -4 l6 -6 M30 -7 l6 -6" stroke="#5f7d2a" stroke-width="1" opacity=".7"/>
      </g>
      <!-- mapa: ruta amb pins -->
      <path d="M196 60 Q252 70 232 116 Q214 156 288 178" fill="none" stroke="#b8894a" stroke-width="2.4" stroke-dasharray="1 7" stroke-linecap="round"/>
      <g fill="#b8552f"><circle cx="196" cy="60" r="4.5"/><circle cx="232" cy="116" r="4.5"/><circle cx="288" cy="178" r="4.5"/></g>
      <!-- segell rectangular -->
      <g transform="translate(250,66) rotate(-11)">
        <rect x="-30" y="-17" width="60" height="34" rx="5" fill="none" stroke="#a2762f" stroke-width="1.8"/>
        <text x="0" y="4" text-anchor="middle" font-family="Poppins,sans-serif" font-size="12" font-weight="800" fill="#a2762f" letter-spacing="1">1887</text>
      </g>
      <!-- petit croquis d'estrella/planta -->
      <g transform="translate(214,212)" stroke="#8a774a" stroke-width="1.5" fill="none" opacity=".6">
        <path d="M0 8 Q-2 -6 0 -12 Q2 -6 0 8Z"/><path d="M0 -2 q-8 -4 -12 -12 M0 -2 q8 -4 12 -12"/>
      </g>
    </svg>`;
  }

  // --- Passaport (portada + doble pàgina oberta) ---
  function cinPassport() {
    const names = (GUILD.meta.team || []).map(n => `<span>${esc(n)}</span>`).join("");
    return `<div class="pp" id="cinPass">
      <div class="pp-cover">
        <div class="pp-emboss">
          ${cinCompass()}
          <div class="pp-cover-t">THE EXPLORER<br>SOCIETY</div>
          <div class="pp-cover-s">PASSAPORT D'EXPLORADOR</div>
        </div>
      </div>
      <div class="pp-spread">
        <div class="pp-page pp-left">
          <div class="pp-watermark">${cinCompass()}</div>
          <div class="pp-stampmark">EXPEDICIÓ · 2026</div>
        </div>
        <div class="pp-page pp-right">
          <div class="pp-hdr">MEMBRES DE L'EXPEDICIÓ</div>
          <div class="pp-names">${names}</div>
          <div class="pp-meta">
            <div><b>Rang</b><span>Exploradors</span></div>
            <div><b>Explorer ID</b><span>#04821</span></div>
            <div><b>Estat</b><span>Nous membres</span></div>
          </div>
          <div class="pp-seal">${cinSeal()}</div>
        </div>
      </div>
    </div>`;
  }

  const CIN_TEAM = (GUILD.meta.team || []).join(" · ");

  function viewOnboard() {
    return `<div class="cin" id="cin">
      <div class="cin-flash" id="cinFlash"></div>
      <div class="cin-mute ${UI.isMuted() ? "off" : ""}" onclick="App.cinMute(event)">${UI.icon("sound", 19)}</div>
      <div class="cin-skip" onclick="App.skipOnboard()">Salta</div>

      <section class="cin-stage" data-s="1">
        <div class="cin-hero-cmp">${cinCompass()}</div>
        <div class="cin-hint">Toca per començar</div>
      </section>

      <section class="cin-stage" data-s="2">
        <div class="cin-glow"></div>
        <div class="cin-lines">
          <p class="cl" data-l="0">Durant segles…</p>
          <p class="cl" data-l="1">…els membres de The Explorer Society</p>
          <p class="cl" data-l="2">…han recorregut el món.</p>
        </div>
      </section>

      <section class="cin-stage" data-s="3">
        <div class="cin-scenes">
          ${cinScene("jungle")}${cinScene("desert")}${cinScene("mountain")}${cinScene("temple")}${cinScene("ocean")}
        </div>
        <div class="cin-scrim"></div>
        <div class="cin-lines cin-lines-scene">
          <p class="cl" data-l="0">No buscaven tresors.</p>
          <p class="cl cl-gold" data-l="1">Buscaven històries.</p>
        </div>
      </section>

      <section class="cin-stage" data-s="4">
        <div class="cin-journal">${cinJournal()}<div class="jseal">${cinSeal()}</div></div>
        <div class="cin-lines cin-lines-b"><p class="cl" data-l="0">Cada expedició ampliava el coneixement del món.</p></div>
      </section>

      <section class="cin-stage" data-s="5">
        <div class="cin-pass-wrap">${cinPassport()}</div>
        <div class="cin-lines cin-lines-b">
          <p class="cl" data-l="0">Encara queda molt per descobrir.</p>
          <p class="cl" data-l="1">La següent pàgina…</p>
          <p class="cl cl-gold" data-l="2">…és la vostra.</p>
        </div>
      </section>

      <section class="cin-stage" data-s="6">
        <div class="cin-glow"></div>
        <div class="cin-lines">
          <p class="cl" data-l="0">Avui entreu a formar part de…</p>
          <p class="cl cl-title" data-l="1">The Explorer Society</p>
          <p class="cl" data-l="2">No viatgem per col·leccionar llocs.</p>
          <p class="cl cl-gold" data-l="3">Explorem per entendre el món.</p>
        </div>
      </section>

      <section class="cin-stage" data-s="7">
        <div class="cin-close">
          <div class="cin-close-cmp">${cinCompass()}</div>
          <div class="cin-cover-final">
            <div class="pp-emboss">${cinSeal()}<div class="pp-cover-t">THE EXPLORER<br>SOCIETY</div></div>
          </div>
        </div>
      </section>

      <section class="cin-stage" data-s="8">
        <div class="cin-final">
          <div class="cin-final-seal">${cinSeal()}</div>
          <div class="cin-final-team">${esc(CIN_TEAM)}</div>
          <p class="cin-final-l1">La vostra expedició està preparada.</p>
          <p class="cin-final-l2">Malàisia us espera.</p>
          <div class="cin-cta-wrap"><button class="btn btn-lg" onclick="App.finishOnboard()">Comença la primera expedició ${UI.icon("arrow", 20)}</button></div>
          <p class="cin-final-note">El món està ple d'històries. És hora de descobrir-les.</p>
        </div>
      </section>
    </div>`;
  }

  function cinClear() { cinTimers.forEach(t => clearTimeout(t)); cinTimers = []; }

  // El clip de música ja està retallat perquè el "drop" caigui al segon 24,
  // exactament quan s'estampa el segell. Es reprodueix des de 0.
  let cinStarted = false, cinBeginAt = 0;
  // Prepara la intro: mostra la brúixola i espera el primer toc (necessari per
  // reproduir àudio al mòbil). En tocar, arrenca música + línia de temps.
  function startCinematic() {
    cinClear();
    cinStarted = false;
    const root = document.getElementById("cin");
    if (!root) return;
    try { UI.track.preload(); } catch (err) {}
    requestAnimationFrame(() => document.querySelector('.cin-stage[data-s="1"]')?.classList.add("on"));
    cinTimers.push(setTimeout(() => { if (!cinStarted) root.classList.add("cin-armed"); }, 1500));
    const begin = (e) => {
      if (cinStarted) return;
      if (e && e.target && e.target.closest && (e.target.closest(".cin-skip") || e.target.closest(".cin-mute"))) return;
      cinStarted = true;
      root.classList.remove("cin-armed"); root.classList.add("cin-begun");
      root.removeEventListener("pointerdown", begin);
      // Ancora la línia de temps a l'inici REAL de la música (evita que el
      // "drop" es desincronitzi pel temps de buffering). Sense so, arrenca ja.
      let launched = false;
      const launch = () => { if (launched) return; launched = true; cinBeginAt = (window.performance || Date).now(); runCinTimeline(); };
      if (UI.isMuted()) { launch(); return; }
      try { UI.track.start(0, launch); } catch (err) { launch(); }
      cinTimers.push(setTimeout(launch, 1800));   // xarxa de seguretat si l'àudio no arrenca
    };
    root.addEventListener("pointerdown", begin);
  }

  function runCinTimeline() {
    if (!document.getElementById("cin")) return;
    const T = (ms, fn) => cinTimers.push(setTimeout(fn, ms));
    const stage = n => document.querySelectorAll(".cin-stage").forEach(s => s.classList.toggle("on", s.dataset.s === String(n)));
    const line = (n, i) => { const el = document.querySelector(`.cin-stage[data-s="${n}"] .cl[data-l="${i}"]`); if (el) el.classList.add("show"); };
    const scene = i => document.querySelectorAll('.cin-stage[data-s="3"] .cin-scene').forEach((s, k) => s.classList.toggle("on", k === i));
    const pass = cls => { const p = document.getElementById("cinPass"); if (p) p.classList.add(cls); };
    const flash = () => { const f = document.getElementById("cinFlash"); if (f) { f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); } };

    // Sincronitzat amb "Adventures Begin" (80 BPM, compàs de 3s). Els canvis
    // cauen en temps musicals; el segell s'estampa al DROP del tema.
    // 2 — llum daurada (compassos 1–2)
    T(3000, () => stage(2));
    T(3000, () => line(2, 0)); T(4500, () => line(2, 1)); T(6000, () => line(2, 2));
    // 3 — escenes (comença el "breakdown" tranquil)
    T(9000, () => { stage(3); scene(0); });
    T(10500, () => { scene(1); line(3, 0); });
    T(12000, () => scene(2)); T(13500, () => scene(3));
    T(15000, () => { scene(4); line(3, 1); });
    // 4 — arxius d'exploradors
    T(16500, () => { stage(4); line(4, 0); });
    // 5 — el passaport s'obre + noms (tensió del breakdown)
    T(18000, () => { stage(5); pass("open"); });
    T(18300, () => line(5, 0)); T(19500, () => line(5, 1)); T(21000, () => line(5, 2));
    T(22200, () => pass("named"));
    // DROP del tema (música 99s) → s'estampa el segell
    T(24000, () => { pass("sealed"); flash(); });
    // 6 — missatge de la Society (secció triomfal)
    T(26000, () => stage(6));
    T(27000, () => line(6, 0)); T(28500, () => line(6, 1)); T(30000, () => line(6, 2)); T(31500, () => line(6, 3));
    // 7 — el passaport es tanca, brúixola al nord
    T(34000, () => stage(7));
    // 8 — pantalla final
    T(37000, () => stage(8));
    // Fosa de la música quan la pantalla final ja respira
    T(41500, () => { try { UI.track.stop(4); } catch (e) {} });
  }

  function cinGoFinal() { cinClear(); document.querySelectorAll(".cin-stage").forEach(s => s.classList.toggle("on", s.dataset.s === "8")); }

  /* ===================== TOPBAR ===================== */
  function topbar(title, back) {
    const r = Store.rank();
    return `<div class="topbar2">
      ${back ? `<a class="tb-back" href="${back}">${UI.icon("arrow", 22, "flip")}</a>` : "<span class='tb-sp'></span>"}
      <div class="tb-title">${esc(title)}</div>
      <a class="tb-xp" href="#/equip">${UI.icon(r.cur.icon, 16)}<b>${r.xp}</b></a>
    </div>`;
  }

  /* ===================== HOME ===================== */
  function dayCardHTML(city, day, label) {
    const w = (typeof WEATHER !== "undefined") ? WEATHER[city.id] : null;
    return `
      <div class="section-lbl">${esc(label)}</div>
      <a class="today-card" href="#/city/${city.id}" style="--c:${city.color}">
        <div class="today-head">
          <span class="today-flag">${city.flag}</span>
          <div class="today-hd"><b>${esc(city.name)}</b><span>${esc(day.date)}</span></div>
          ${w ? `<div class="today-wx"><span class="wx-emoji">${w.emoji}</span><span class="wx-temp">${esc(w.temp)}</span></div>` : ""}
        </div>
        ${w ? `<div class="today-wxcond">${w.emoji} ${esc(w.cond)}</div>` : ""}
        <ul class="today-plan">${day.plan.slice(0, 4).map(p => `<li>${esc(p)}</li>`).join("")}</ul>
        ${day.stay ? `<div class="today-stay">🛏️ Nit a: ${esc(day.stay)}</div>` : ""}
        <div class="today-go">Veure el dia sencer ${UI.icon("arrow", 16)}</div>
      </a>`;
  }
  /* ===================== BRIEFING (àudio de missió) ===================== */
  let brAudio = null, brCur = null, brKey = null, brLastHash = null;
  function stopBriefing() { if (brAudio && !brAudio.paused) { try { brAudio.pause(); brAudio.currentTime = 0; } catch (e) {} } }
  function brFmt(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function brTick() {
    if (!brAudio || !brKey) return;
    const fill = $("br-fill-" + brKey), time = $("br-time-" + brKey);
    if (fill) fill.style.width = (brAudio.duration ? brAudio.currentTime / brAudio.duration * 100 : 0) + "%";
    if (time) time.textContent = brFmt((brAudio.duration || 0) - brAudio.currentTime);
  }
  function brSync() {
    document.querySelectorAll(".brief-ic").forEach(e => e.innerHTML = UI.icon("play", 20));
    document.querySelectorAll(".brief").forEach(e => e.classList.remove("playing"));
    if (brAudio && brKey && !brAudio.paused) {
      const ic = $("br-ic-" + brKey); if (ic) ic.innerHTML = UI.icon("pause", 20);
      $("br-" + brKey)?.classList.add("playing");
    }
    brTick();
  }
  function briefingCard(key, src, title, subtitle) {
    return `
      <div class="brief" id="br-${key}">
        <button class="brief-play" onclick="App.briefing('${src}','${key}')" aria-label="Reprodueix el briefing">
          <span class="brief-ic" id="br-ic-${key}">${UI.icon("play", 20)}</span>
        </button>
        <div class="brief-info">
          <div class="brief-kicker">${UI.icon("sound", 12)} Briefing de missió</div>
          <b>${esc(title)}</b>
          <span>${esc(subtitle)}</span>
          <div class="brief-bar"><i id="br-fill-${key}"></i></div>
        </div>
        <span class="brief-time" id="br-time-${key}"></span>
      </div>`;
  }

  function viewHome() {
    const r = Store.rank(), st = Store.stats(), dleft = daysUntil();
    const here = Store.currentCityId(); const hereCity = here ? Store.cityById(here) : null;
    const t = Store.today();
    const rankPct = r.next ? (r.xp - r.cur.min) / (r.next.min - r.cur.min) : 1;
    let dayCard;
    if (t) dayCard = dayCardHTML(t.city, t.day, "Avui · Dia " + t.day.day);
    else if (dleft > 0) dayCard = dayCardHTML(GUILD.cities[0], GUILD.cities[0].agenda[0], "L'aventura comença · Dia 1");
    else dayCard = `<div class="done-all"><div class="done-ic">${UI.icon("crown", 40)}</div><b>Quin viatge!</b><span>Heu completat l'aventura</span></div>`;

    return `
      <div class="home-hero" style="--rc:${r.cur.color}">
        <div class="hh-top">
          <div>
            <div class="hh-hi">${greeting()}, <b>exploradors</b></div>
            <div class="hh-sub">${hereCity ? `Sou a <b>${esc(hereCity.name)}</b> ${hereCity.flag}` : dleft > 0 ? `Falten <b>${dleft} dies</b> per l'aventura` : "L'aventura ha començat"}</div>
          </div>
          <a href="#/equip" class="hh-rankbadge" style="background:${r.cur.color}">${UI.icon(r.cur.icon, 22)}</a>
        </div>
        <div class="hh-rank">
          <div class="hh-rank-row"><b>${esc(r.cur.title)}</b><span>${r.xp} XP</span></div>
          ${bar(rankPct, "light", r.cur.color)}
          <div class="hh-rank-hint">${r.next ? `${r.next.min - r.xp} XP per ser ${esc(r.next.title)}` : "Rang màxim assolit"}</div>
        </div>
      </div>

      <div class="pad">
        ${briefingCard("intro", "audio/briefings/00-intro.mp3", "Benvinguts a la Society", "Les claus de Malàisia i els objectius · 3 min")}
        ${dayCard}
        ${t ? (() => { const k = t.city.id + "_d" + t.day; const done = Store.card(k) && Store.card(k).moment;
          return `<button class="today-moment ${done ? "done" : ""}" onclick="App.openMoment('${k}')">${UI.icon("heart", 18)} ${done ? "Moment d'avui guardat" : "Guardar el moment d'avui"}</button>`; })() : ""}

        <a class="map-teaser" href="#/records">
          <div class="mt-txt">
            <div class="section-lbl nomargin">Els records</div>
            <b>${st.cards}/${st.totalCards} cartes guardades</b>
            <span>Guarda un moment de cada dia →</span>
          </div>
          <div class="mt-ring">${UI.ring(st.cards / st.totalCards, 70, 8, "#e8607d", st.cards + "/" + st.totalCards)}</div>
        </a>

        <a class="map-teaser" href="#/ruta">
          <div class="mt-txt">
            <div class="section-lbl nomargin">La ruta</div>
            <b>${st.cities}/${st.totalCities} destinacions completades</b>
            <span>Veure totes les etapes →</span>
          </div>
          <div class="mt-ring">${UI.ring(st.cities / st.totalCities, 70, 8, "#7a9c2a", st.cities + "/" + st.totalCities)}</div>
        </a>

        <div class="mini-grid">
          <a class="mini" href="#/equip"><div class="mini-ic" style="--c:#8a63ff">${UI.icon("trophy", 22)}</div><b>${st.badges}/${st.totalBadges}</b><span>Insígnies</span></a>
          <a class="mini" href="#/collec/animals"><div class="mini-ic" style="--c:#2fae5f">${UI.icon("leaf", 22)}</div><b>${st.animals}/${st.totalAnimals}</b><span>Animals</span></a>
          <a class="mini" href="#/collec/food"><div class="mini-ic" style="--c:#ff5a5f">${UI.icon("bowl", 22)}</div><b>${st.tastes}/${st.totalFoods}</b><span>Sabors</span></a>
        </div>

        <div class="section-lbl">Segells de l'expedició</div>
        <div class="stamp-row">
          ${GUILD.cities.map(c => {
            const done = Store.cityProgress(c.id).complete;
            return `<a class="stamp-mini ${done ? "on" : ""}" href="#/city/${c.id}" style="--c:${c.color}">
              <span class="sm-flag">${c.flag}</span>${done ? `<span class="sm-check">${UI.icon("check", 12)}</span>` : ""}
            </a>`;
          }).join("")}
        </div>
      </div>`;
  }

  /* ===================== RUTA ===================== */
  function viewRuta() {
    const here = Store.currentCityId();
    const hereCity = here ? Store.cityById(here) : null;
    const dleft = daysUntil();
    return `
      ${topbar("La ruta", "#/")}
      <div class="pad">
        <div class="ruta-title">
          <h1>${esc(GUILD.meta.adventure)}</h1>
          <p>${hereCity ? `Ara sou a ${esc(hereCity.name)} ${hereCity.flag}` : dleft > 0 ? `${esc(GUILD.meta.subtitle)} · comença en ${dleft} dies` : esc(GUILD.meta.subtitle)}</p>
        </div>
        <div class="ruta-list">
          ${GUILD.cities.slice().sort((a, b) => a.order - b.order).map(c => {
            const cp = Store.cityProgress(c.id);
            const state = cp.complete ? "done" : (c.id === here ? "here" : "todo");
            return `<a class="rt-row ${state}" href="#/city/${c.id}" style="--c:${c.color}">
              <div class="rt-num">${cp.complete ? UI.icon("check", 18) : c.order}</div>
              <div class="rt-body">
                <div class="rt-top"><b>${esc(c.name)}</b> <span class="rt-flag">${c.flag}</span>${state === "here" ? '<span class="rt-here">ARA</span>' : ""}</div>
                <div class="rt-tag">${esc(c.tagline)} · ${esc(c.dates)}</div>
                <div class="rt-meta">${bar(cp.pct)}<span>${cp.done}/${cp.total}</span></div>
              </div>
            </a>`;
          }).join("")}
        </div>
      </div>`;
  }

  /* ===================== CIUTAT ===================== */
  let cityPhase = "before";
  function viewCity(id) {
    const c = Store.cityById(id); if (!c) return viewMap();
    const cp = Store.cityProgress(id);
    const phases = ["before", "during", "after"];
    const counts = {}; phases.forEach(p => counts[p] = c.missions.filter(m => m.phase === p).length);
    const list = c.missions.filter(m => m.phase === cityPhase);
    const unlocked = cp.complete;
    const here = Store.currentCityId() === id;

    return `
      ${topbar(c.name, lastList)}
      <div class="city-hero" style="--c:${c.color}">
        ${here ? `<div class="ch-here">${UI.icon("compass",13)} ARA SOU AQUÍ</div>` : ""}
        <div class="ch-row">
          <span class="ch-flag">${c.flag}</span>
          <div class="ch-head">
            <div class="ch-name">${esc(c.name)}</div>
            <div class="ch-tag">${esc(c.tagline)} · ${esc(c.dates)}</div>
          </div>
        </div>
        <div class="ch-prog">${bar(cp.pct, "light")}<span>${cp.done}/${cp.total}</span></div>
      </div>
      <div class="pad">
        ${c.intro ? `<p class="city-intro">${esc(c.intro)}</p>` : ""}
        ${c.briefing ? briefingCard(c.id, c.briefing, c.name, "El briefing d'aquesta etapa · àudio") : ""}
        <div class="relic ${unlocked ? "on" : ""}" style="--c:${c.color}">
          <div class="relic-ic">${unlocked ? UI.icon(c.relic.icon, 28) : UI.icon("lock", 24)}</div>
          <div class="relic-body">
            <div class="relic-kick">${unlocked ? "TRESOR CONSEGUIT" : "TRESOR A DESCOBRIR"}</div>
            <b>${esc(c.relic.name)}</b>
            <span>${unlocked ? esc(c.relic.desc) : "Completa totes les missions per aconseguir-lo."}</span>
          </div>
        </div>

        <div class="section-lbl">Agenda del viatge</div>
        <div class="agenda">
          ${(c.agenda || []).map(d => `
            <div class="ag-day">
              <div class="ag-head"><span class="ag-num">Dia ${d.day}</span><span class="ag-date">${esc(d.date)}</span></div>
              <ul class="ag-list">${d.plan.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
              ${d.stay ? `<div class="ag-stay">🛏️ Nit a: <b>${esc(d.stay)}</b></div>` : ""}
            </div>`).join("")}
        </div>

        <div class="section-lbl">Sabies què?</div>
        <div class="curio-slider" onscroll="App.curioScroll(this)">
          ${(c.curiosities || []).map((f) => `<div class="curio-card">
            <div class="curio-ic">${UI.icon("sparkle", 24)}</div>
            <p>${esc(f)}</p>
          </div>`).join("")}
        </div>
        <div class="curio-dots">${(c.curiosities || []).map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("")}</div>

        <div class="section-lbl">Missions</div>
        <div class="phase-tabs">
          ${phases.map(p => `<button class="phase-tab ${cityPhase === p ? "on" : ""}" onclick="App.setPhase('${p}')">
            ${esc(PHASE[p].split(" ")[0])}<span>${c.missions.filter(m => m.phase === p && Store.missionDone(m.id)).length}/${counts[p]}</span>
          </button>`).join("")}
        </div>
        <div class="phase-note">${esc(PHASE[cityPhase])}</div>
        ${cityPhase === "during"
          ? renderDuring(c)
          : `<div class="mlist">${list.length ? list.map(m => missionRow(m)).join("") : `<div class="empty">Cap missió en aquesta fase.</div>`}</div>`}
      </div>`;
  }

  function renderDuring(c) {
    const during = c.missions.filter(m => m.phase === "during");
    if (!during.length) return `<div class="empty">Cap missió en aquesta fase.</div>`;
    const days = [...new Set(during.map(m => m.day || 0))].sort((a, b) => a - b);
    return days.map(dn => {
      const info = (c.agenda || []).find(a => a.day === dn);
      const rows = during.filter(m => (m.day || 0) === dn).map(missionRow).join("");
      return `<div class="mday">
        <div class="mday-head"><span class="mday-badge">Dia ${dn}</span>${info ? `<span class="mday-date">${esc(info.date)}</span>` : ""}</div>
        <div class="mlist">${rows}</div>
      </div>`;
    }).join("");
  }

  function missionRow(m) {
    const done = Store.missionDone(m.id);
    return `<a class="mrow ${done ? "done" : ""}" style="--c:${catColor(m.cat)}" href="#/mission/${m.id}">
      <div class="mrow-ic">${done ? UI.icon("check", 22) : UI.icon(TYPE[m.type].ic, 22)}</div>
      <div class="mrow-body"><div class="mrow-kick">${TYPE[m.type].label}</div><div class="mrow-title">${esc(m.title)}</div></div>
      <div class="mrow-xp">${done ? "✓" : "+" + m.xp}</div>
    </a>`;
  }

  /* ===================== MISSIÓ ===================== */
  let quizPick = null, quizWrong = [], lastMission = null;
  function viewMission(id) {
    const m = Store.allMissions().find(x => x.id === id); if (!m) return viewHome();
    const c = Store.cityById(m.cityId);
    const done = Store.missionDone(m.id);
    const col = catColor(m.cat);

    let body = "";
    if (m.quiz) {
      const q = m.quiz;
      body = `
        <div class="q-question">${esc(q.q)}</div>
        <div class="q-opts">
          ${q.options.map((op, k) => {
            let cls = "";
            if (quizPick !== null) cls = k === q.answer ? "correct" : "dim";
            else if (quizWrong.includes(k)) cls = "wrong";
            const dis = quizPick !== null || quizWrong.includes(k);
            return `<button class="q-opt ${cls}" ${dis ? "disabled" : ""} onclick="App.quizPick('${m.id}',${k})">${esc(op)}</button>`;
          }).join("")}
        </div>
        ${quizPick !== null
          ? `<div class="q-exp ok">Correcte! ${esc(q.exp)}</div>`
          : (quizWrong.length ? `<div class="q-exp no">Ups, aquesta no. Torna-ho a provar! 💪</div>` : "")}`;
    } else if (m.word) {
      body = `
        <div class="word-card" style="--c:${col}">
          <div class="word-local">${esc(m.word.local)}</div>
          <div class="word-say">${esc(m.word.say)}</div>
          <button class="word-listen" onclick="App.say(${JSON.stringify(m.word.local).replace(/"/g,'&quot;')}, '${m.word.lang}')">${UI.icon("sound", 20)} Escolta com sona</button>
          <div class="word-ca">${esc(m.word.ca)}</div>
        </div>
        ${!done ? `<button class="btn" onclick="App.finish('${m.id}')">Ja la sé dir ${UI.icon("check", 18)}</button>` : ""}`;
    } else if (m.reflect) {
      const val = Store.reflection(m.id);
      body = `
        <div class="reflect-q">${esc(m.reflect)}</div>
        <textarea id="reflectBox" class="reflect-box" rows="4" placeholder="Escriviu aquí...">${esc(val)}</textarea>
        <button class="btn" onclick="App.saveReflect('${m.id}')">${done ? "Desar canvis" : "Desar i completar"} ${UI.icon("check", 18)}</button>`;
    } else if (m.learn) {
      body = `
        <div class="learn-card">${UI.icon("sparkle", 22)}<p>${esc(m.learn)}</p></div>
        ${!done ? `<button class="btn" onclick="App.finish('${m.id}')">Ho hem descobert ${UI.icon("sparkle", 18)}</button>` : ""}`;
    } else if (m.checklist) {
      const total = m.checklist.length;
      const found = Store.checklistCount(m.id);
      body = `
        <div class="chk-prog">${done ? total : found}/${total} trobats</div>
        ${bar((done ? total : found) / total)}
        <div class="checklist">
          ${m.checklist.map((it, i) => { const ck = done || Store.itemChecked(m.id, i);
            return `<button class="chk-item ${ck ? "on" : ""}" onclick="App.checkItem('${m.id}',${i},${total})">
              <span class="chk-box">${ck ? UI.icon("check", 15) : ""}</span><span class="chk-txt">${esc(it)}</span></button>`;
          }).join("")}
        </div>
        ${done ? `<div class="done-pill" style="margin-top:16px">${UI.icon("check", 16)} Completada · +${m.xp} XP</div>` : ""}`;
    } else {
      body = `${!done
        ? `<div class="obj-box">${UI.icon("check", 18)} Quan ho hàgiu fet de veritat, marqueu-ho aquí.</div>
           <button class="btn btn-lg" onclick="App.finish('${m.id}')">Ho hem aconseguit ${UI.icon("check", 20)}</button>`
        : `<button class="btn btn-ghost" onclick="App.undo('${m.id}')">Desfer</button>`}`;
    }

    return `
      ${topbar(TYPE[m.type].label, "#/city/" + c.id)}
      <div class="pad mission">
        <div class="mission-badge" style="--c:${col}">${UI.icon(TYPE[m.type].ic, 38)}</div>
        <div class="mission-kick">${c.flag} ${esc(c.name)} · ${esc(PHASE[m.phase])}</div>
        <h1 class="mission-title">${esc(m.title)}</h1>
        <p class="mission-desc">${esc(m.desc)}</p>
        ${done && !m.reflect ? `<div class="done-pill">${UI.icon("check", 16)} Completada · +${m.xp} XP</div>` : `<div class="xp-pill" style="--c:${col}">+${m.xp} XP</div>`}
        <div class="mission-body">${body}</div>
      </div>`;
  }

  /* ===================== COL·LECCIONS (Sabors + Animals) ===================== */
  let collecTab = "food", foodCat = "plats";
  function viewCollec(sub) {
    if (["food", "animals", "transports", "words"].includes(sub)) collecTab = sub;
    const st = Store.stats();
    const T = [
      ["food", "bowl", "Sabors", `${st.tastes}/${st.totalFoods}`],
      ["animals", "leaf", "Animals", `${st.animals}/${st.totalAnimals}`],
      ["transports", "transport", "Transports", `${st.transports}/${st.totalTransports}`],
      ["words", "chat", "Paraules", `${st.words}/${st.totalWords}`],
    ];
    const body = collecTab === "food" ? viewFoodInner()
      : collecTab === "animals" ? viewAnimalsInner()
      : collecTab === "transports" ? viewTransportsInner()
      : viewWordsInner();
    return `
      ${topbar("Col·leccions", "#/")}
      <div class="pad">
        <div class="collec-switch">
          ${T.map(([id, ic, l, c]) => `<button class="cs ${collecTab === id ? "on" : ""}" onclick="App.setCollec('${id}')">${UI.icon(ic, 18)} ${l} <em>${c}</em></button>`).join("")}
        </div>
        ${body}
      </div>`;
  }
  function viewTransportsInner() {
    return `<div class="animal-list">
      ${GUILD.transports.map(t => {
        const seen = Store.transportSeen(t.id);
        return `<div class="acard ${seen ? "on" : ""}" onclick="App.toggleTransport('${t.id}')">
          <div class="acard-emoji">${t.emoji}</div>
          <div class="acard-info"><b>${esc(t.name)} ${seen ? "✓" : ""}</b><span>📍 ${esc(t.where)}</span><em>${esc(t.fact)}</em></div>
          <div class="acard-toggle ${seen ? "on" : ""}">${seen ? UI.icon("check", 18) : UI.icon("plus", 18)}</div>
        </div>`;
      }).join("")}
    </div>`;
  }
  function viewWordsInner() {
    return `<div class="word-list">
      ${GUILD.words.map(w => {
        const got = Store.wordLearned(w.id);
        return `<div class="wcard ${got ? "on" : ""}">
          <div class="wcard-main" onclick="App.toggleWord('${w.id}')">
            <div class="wcard-info"><b>${esc(w.local)} ${got ? "✓" : ""}</b><span class="wcard-say">${esc(w.say)} · ${esc(w.ca)}</span><em>${esc(w.where)}</em></div>
            <div class="wcard-toggle ${got ? "on" : ""}">${got ? UI.icon("check", 18) : UI.icon("plus", 18)}</div>
          </div>
          <button class="wcard-listen" onclick="App.say(${JSON.stringify(w.local).replace(/"/g, "&quot;")}, '${w.lang}')">${UI.icon("sound", 16)} Escoltar</button>
        </div>`;
      }).join("")}
    </div>`;
  }
  const GF_LABEL = { safe: "Sense gluten", care: "Pregunta-ho", avoid: "Amb gluten" };
  const GF_ICON = { safe: "✓", care: "⚠", avoid: "✕" };
  function gfBadge(f) {
    if (!f.gf) return "";
    return `<span class="gfpill gf-${f.gf}">${GF_ICON[f.gf] || ""} ${GF_LABEL[f.gf] || ""}</span>${f.gfnote ? `<span class="gfnote">${esc(f.gfnote)}</span>` : ""}`;
  }
  function viewFoodInner() {
    const cats = GUILD.foodCategories;
    const list = GUILD.foods.filter(f => f.cat === foodCat);
    return `
      <div class="gf-advice"><b>🌾 Sense gluten:</b> el que porti «mee» (blat), salsa de soja o d'ostres en sol portar. Els plats d'arròs i llenties del sud de l'Índia solen ser segurs. Confirmeu-ho sempre amb el cambrer.</div>
      <div class="food-tabs">
        ${cats.map(c => `<button class="ftab ${foodCat === c.id ? "on" : ""}" onclick="App.setFoodCat('${c.id}')">${UI.icon(c.icon, 16)} ${esc(c.name)}</button>`).join("")}
      </div>
      <div class="food-list">${list.map(f => foodCard(f)).join("")}</div>`;
  }
  function foodCard(f) {
    const st = Store.food(f.id) || {}; const tasted = st.tasted;
    const scale = (key, emoji, label) => `<div class="fr-scale"><span class="fr-lbl">${emoji} ${label}</span>
      <span class="fr-dots">${[1,2,3,4,5].map(n => `<i class="${(st[key]||0)>=n?"on":""}" onclick="event.stopPropagation();App.rateFood('${f.id}','${key}',${n})"></i>`).join("")}</span></div>`;
    return `
      <div class="fcard ${tasted ? "on" : ""}">
        <div class="fcard-head" onclick="App.tasteFood('${f.id}')">
          <div class="fcard-emoji">${f.emoji}</div>
          <div class="fcard-info"><b>${esc(f.name)} ${tasted ? "✓" : ""}</b><span>📍 ${esc(f.city)}</span><em>${esc(f.curiosity)}</em>${gfBadge(f)}</div>
          <div class="fcard-toggle ${tasted ? "on" : ""}">${tasted ? UI.icon("check", 18) : UI.icon("plus", 18)}</div>
        </div>
        ${tasted ? `<div class="fcard-rate">
          ${scale("spicy","🌶️","Picant")}${scale("sweet","🍯","Dolç")}${scale("surprise","✨","Sorpresa")}
          <div class="fr-stars"><span class="fr-lbl">La vostra nota</span><span class="fr-star">${[1,2,3,4,5].map(n=>`<i class="${(st.stars||0)>=n?"on":""}" onclick="App.rateFood('${f.id}','stars',${n})">★</i>`).join("")}</span></div>
          <button class="fr-again ${st.again?"on":""}" onclick="App.foodAgain('${f.id}')">${st.again?"😋 El repetiríem":"El tornaríeu a menjar?"}</button>
        </div>` : ""}
      </div>`;
  }
  function viewAnimalsInner() {
    const big5 = GUILD.animals.filter(a => a.big5);
    const got5 = big5.filter(a => Store.animalSeen(a.id)).length;
    return `
      <div class="big5-banner">${UI.icon("trophy",18)} <b>Big Five de Borneo:</b> ${got5}/5 trobats</div>
      <div class="animal-list">
        ${GUILD.animals.map(a => {
          const seen = Store.animalSeen(a.id);
          return `<div class="acard ${seen ? "on" : ""}" onclick="App.toggleAnimal('${a.id}')">
            <div class="acard-emoji">${a.emoji}${a.big5 ? '<span class="big5tag">BIG 5</span>' : ""}</div>
            <div class="acard-info"><b>${esc(a.name)} ${seen ? "✓" : ""}</b><span>📍 ${esc(a.where)} · <i>${esc(a.sci)}</i></span><em>${esc(a.fact)}</em></div>
            <div class="acard-toggle ${seen ? "on" : ""}">${seen ? UI.icon("check", 18) : UI.icon("eye", 18)}</div>
          </div>`;
        }).join("")}
      </div>`;
  }

  /* ===================== PASSAPORT (segells) ===================== */
  function viewPassport() {
    const st = Store.stats();
    return `
      ${topbar("Passaport de l'equip", "#/")}
      <div class="pad">
        <div class="pp-cover">
          <div class="pp-cover-ic">${UI.icon("stamp", 30)}</div>
          <div><b>The Explorer Society</b><span>${st.relics}/${st.totalCities} tresors · ${st.countries} països</span></div>
        </div>
        <a class="rec-link" href="#/records">${UI.icon("heart", 18)} <span>Els records del viatge · ${st.cards}/${st.totalCards} cartes</span> ${UI.icon("arrow", 16)}</a>
        <div class="pp-pages">
          ${GUILD.cities.map(c => {
            const cp = Store.cityProgress(c.id);
            return `<a class="pp-page ${cp.complete ? "on" : ""}" href="#/city/${c.id}" style="--c:${c.color}">
              <div class="pp-stamp"><div class="pp-stamp-inner">${cp.complete ? UI.icon(c.relic.icon, 28) : UI.icon("lock", 20)}<span>${c.flag}</span></div></div>
              <div class="pp-page-name">${esc(c.name)}</div>
              <div class="pp-page-meta">${cp.complete ? "Completat" : cp.done + "/" + cp.total}</div>
            </a>`;
          }).join("")}
        </div>
      </div>`;
  }

  /* ===================== EQUIP (stats + badges) ===================== */
  function viewEquip() {
    const r = Store.rank(), st = Store.stats();
    return `
      ${topbar("La nostra expedició", "#/")}
      <div class="pad">
        <div class="equip-hero" style="--rc:${r.cur.color}">
          <div class="eq-rank-ic" style="background:${r.cur.color}">${UI.icon(r.cur.icon, 34)}</div>
          <div class="eq-rank-title">${esc(r.cur.title)}</div>
          <div class="eq-rank-xp">${r.xp} XP${r.next ? ` · ${r.next.min - r.xp} per ${esc(r.next.title)}` : ""}</div>
          ${bar(r.next ? (r.xp - r.cur.min) / (r.next.min - r.cur.min) : 1, "", r.cur.color)}
        </div>
        <div class="team-row">${GUILD.meta.team.map(n => `<span class="team-chip">${esc(n)}</span>`).join("")}</div>

        <div class="section-lbl">Tots els nivells</div>
        <div class="levels">
          ${GUILD.ranks.map(rk => {
            const reached = r.xp >= rk.min;
            const current = rk.title === r.cur.title;
            return `<div class="lv ${reached ? "reached" : ""} ${current ? "current" : ""}" style="--lc:${rk.color}">
              <div class="lv-ic">${reached ? UI.icon(rk.icon, 20) : UI.icon("lock", 16)}</div>
              <div class="lv-body"><b>${esc(rk.title)}</b><span>${rk.min} XP</span></div>
              ${current ? '<span class="lv-tag">Ara</span>' : reached ? `<span class="lv-check">${UI.icon("check", 16)}</span>` : ""}
            </div>`;
          }).join("")}
        </div>

        <div class="stat-grid">
          ${[["compass",st.cities+"/"+st.totalCities,"Destins"],["scroll",st.missions,"Missions"],["gem",st.relics,"Tresors"],
             ["leaf",st.animals,"Animals"],["bowl",st.tastes,"Sabors"],["camera",st.photos,"Fotos"],
             ["globe",st.countries,"Països"],["trophy",st.badges+"/"+st.totalBadges,"Insígnies"]].map(([ic,n,l]) =>
            `<div class="pstat"><div class="pstat-ic">${UI.icon(ic,22)}</div><b>${n}</b><span>${l}</span></div>`).join("")}
        </div>

        <div class="section-lbl">Insígnies de la Society</div>
        <div class="badge-grid">
          ${GUILD.badges.map(b => {
            const p = Store.badgeProgress(b);
            return `<div class="badge ${p.done ? "on" : ""}" style="--c:${b.color}">
              <div class="badge-ic">${UI.icon(b.icon, 30)}${p.done ? `<span class="badge-star">${UI.icon("check",13)}</span>` : ""}</div>
              <div class="badge-name">${esc(b.name)}</div>
              <div class="badge-desc">${esc(b.desc)}</div>
              ${bar(p.pct)}
              <div class="badge-prog">${p.have}/${p.need} ${esc(b.unit)}</div>
            </div>`;
          }).join("")}
        </div>

        <button class="sound-toggle" onclick="App.showOnboarding()">${UI.icon("compass",18)} Reveure la introducció</button>
        <button class="sound-toggle" onclick="App.toggleSound()">${UI.icon(UI.isMuted()?"mute":"sound",18)} So ${UI.isMuted()?"desactivat":"activat"}</button>
        <button class="reset-link" onclick="App.resetAll()">Reiniciar el progrés de l'equip</button>
      </div>`;
  }

  /* ===================== RECORDS (cartes) ===================== */
  let momentPhotoData = null;
  function viewRecords() {
    const st = Store.stats();
    const entries = dayEntries();
    return `
      ${topbar("Els records", "#/")}
      <div class="pad">
        <div class="records-hero">
          <div class="rec-hero-ic">${UI.icon("heart", 26)}</div>
          <div><b>${st.cards}/${st.totalCards} cartes</b><span>Cada dia, guarda un moment. Al final del viatge tindràs el record de tota l'aventura.</span></div>
        </div>
        <div class="records-slider" onscroll="App.recScroll(this)">
          ${entries.map(e => recordCard(e)).join("")}
        </div>
        <div class="rec-pos"><span id="recPos">1</span> / ${entries.length} · llisca per passar les cartes</div>
      </div>`;
  }
  function recordCard(e) {
    const cd = Store.card(e.key);
    const label = `Dia ${e.day} · ${esc(e.city)}`;
    if (cd && cd.moment) {
      const top = cd.photo
        ? `<div class="rec-top" style="background-image:url('${cd.photo}')"></div>`
        : `<div class="rec-top nophoto" style="--c:${e.color}">${UI.icon("heart", 26)}</div>`;
      return `<div class="rec-card done" style="--c:${e.color}" onclick="App.openMoment('${e.key}')">
        ${top}
        <div class="rec-body"><div class="rec-day">${label}</div><div class="rec-moment">${esc(cd.moment)}</div></div>
      </div>`;
    }
    return `<div class="rec-card empty" style="--c:${e.color}" onclick="App.openMoment('${e.key}')">
      <div class="rec-top empty" style="--c:${e.color}">${UI.icon("plus", 24)}</div>
      <div class="rec-body"><div class="rec-day">${label}</div><div class="rec-empty-txt">Afegir un moment</div></div>
    </div>`;
  }
  function openMoment(key) {
    const e = dayEntries().find(x => x.key === key); if (!e) return;
    const cd = Store.card(key) || {};
    momentPhotoData = cd.photo || null;
    const isCustom = cd.moment && !e.plan.includes(cd.moment);
    const opts = e.plan.map((p, i) =>
      `<label class="mo-opt"><input type="radio" name="mo" value="${i}" ${cd.moment === p ? "checked" : ""}><span>${esc(p)}</span></label>`).join("");
    UI.modal(`<div class="mo">
      <div class="mo-title">Quin moment guardaràs?</div>
      <div class="mo-sub" style="--c:${e.color}">Dia ${e.day} · ${esc(e.date)} · ${esc(e.city)}</div>
      <div class="mo-opts">
        ${opts}
        <label class="mo-opt"><input type="radio" name="mo" value="custom" ${isCustom ? "checked" : ""}><span>Un altre moment...</span></label>
        <input id="moCustom" class="mo-custom" placeholder="Escriu el teu moment" value="${isCustom ? esc(cd.moment) : ""}">
      </div>
      <div class="mo-photo">
        <img id="moPreview" class="mo-preview ${momentPhotoData ? "on" : ""}" ${momentPhotoData ? `src="${momentPhotoData}"` : ""}>
        <label class="mo-photobtn">${UI.icon("camera", 18)} <span>${momentPhotoData ? "Canviar foto" : "Afegir foto"}</span>
          <input type="file" accept="image/*" onchange="App.momentPhoto(this)" hidden></label>
      </div>
      <button class="btn btn-lg" onclick="App.saveMoment('${key}')">Guardar la carta ${UI.icon("check", 18)}</button>
      ${cd.moment ? `<button class="btn btn-ghost" onclick="App.deleteMoment('${key}')">Esborrar la carta</button>` : ""}
    </div>`);
  }
  function scrollRecordsTo(key) {
    const idx = dayEntries().findIndex(e => e.key === key);
    const sl = document.querySelector(".records-slider");
    if (!sl || idx < 0) return;
    const card = sl.querySelector(".rec-card");
    const w = (card ? card.offsetWidth : sl.clientWidth) + 16;
    sl.scrollLeft = idx * w;
    const p = document.getElementById("recPos"); if (p) p.textContent = idx + 1;
  }
  function momentPhoto(input) {
    const f = input.files && input.files[0]; if (!f) return;
    readPhoto(f, (durl) => {
      momentPhotoData = durl;
      const img = document.getElementById("moPreview");
      if (img) { img.src = durl; img.classList.add("on"); }
    });
  }
  function saveMoment(key) {
    const e = dayEntries().find(x => x.key === key); if (!e) return;
    const sel = document.querySelector('input[name="mo"]:checked');
    let moment = "";
    if (sel) moment = sel.value === "custom" ? ((document.getElementById("moCustom") || {}).value || "") : (e.plan[+sel.value] || "");
    if (!moment.trim()) { UI.toast("Tria o escriu un moment"); return; }
    const was = !!(Store.card(key) && Store.card(key).moment);
    Store.saveCard(key, moment.trim(), momentPhotoData);
    document.querySelector(".modal-wrap")?.remove();
    momentPhotoData = null;
    UI.confetti(); UI.sound.complete();
    UI.toast(was ? "Carta actualitzada" : "Carta guardada · +10 XP");
    rerender();
    scrollRecordsTo(key);
  }
  function deleteMoment(key) {
    Store.deleteCard(key); momentPhotoData = null;
    document.querySelector(".modal-wrap")?.remove();
    UI.sound.tap(); rerender();
    scrollRecordsTo(key);
  }

  /* ===================== CELEBRACIÓ ===================== */
  function celebrate(res) {
    UI.confetti(!!res.relic || res.newBadges.length > 0);
    if (res.relic || res.newBadges.length) UI.sound.badge(); else UI.sound.complete();
    setTimeout(() => UI.sound.xp(), 220);
    let extra = "";
    if (res.relic) extra += `<div class="cel-relic" style="--c:${Store.cityById(res.cityId).color}"><div class="cel-relic-ic">${UI.icon(res.relic.relic.icon, 30)}</div><div><div class="cel-kick">TRESOR CONSEGUIT</div><b>${esc(res.relic.relic.name)}</b></div></div>`;
    res.newBadges.forEach(b => extra += `<div class="cel-badge" style="--c:${b.color}"><div class="cel-badge-ic">${UI.icon(b.icon, 28)}</div><div><div class="cel-kick">NOVA INSÍGNIA</div><b>${esc(b.name)}</b></div></div>`);
    UI.modal(`<div class="cel">
      <div class="cel-tick">${UI.icon("check", 44)}</div>
      <div class="cel-title">Missió completada</div>
      <div class="cel-xp">+${res.xp} XP</div>
      ${extra}
      <button class="btn btn-lg" data-close>Genial ${UI.icon("sparkle", 18)}</button>
    </div>`);
  }

  /* ===================== ACCIONS ===================== */
  const A = {
    skipOnboard() { try { UI.track.stop(0.8); } catch (e) {} cinGoFinal(); },
    finishOnboard() { cinClear(); try { UI.track.stop(0.8); } catch (e) {} Store.setOnboarded(); forceOnboard = false; location.hash = "#/"; render(); },
    showOnboarding() { forceOnboard = true; window.scrollTo(0, 0); render(); },
    cinMute(e) {
      if (e) e.stopPropagation();
      const m = UI.toggleMute();
      if (m) { try { UI.track.stop(0.4); } catch (err) {} }       // silencia
      else if (cinStarted) {                                       // reprèn sincronitzat amb la imatge
        const el = (window.performance || Date).now();
        const off = Math.max(0, (el - cinBeginAt) / 1000);          // temps del clip = temps de la intro
        try { UI.track.start(off); } catch (err) {}
      }
      document.querySelector(".cin-mute")?.classList.toggle("off", m);
    },
    setPhase(p) { cityPhase = p; UI.sound.tap(); rerender(); },
    recScroll(el) {
      const card = el.querySelector(".rec-card"); if (!card) return;
      const idx = Math.max(0, Math.round(el.scrollLeft / (card.offsetWidth + 16)));
      const p = document.getElementById("recPos"); if (p) p.textContent = idx + 1;
    },
    curioScroll(el) {
      const dots = el.nextElementSibling;
      if (!dots || !dots.classList.contains("curio-dots")) return;
      const card = el.querySelector(".curio-card");
      if (!card) return;
      const step = card.offsetWidth + 12;
      const idx = Math.max(0, Math.round(el.scrollLeft / step));
      dots.querySelectorAll("i").forEach((d, k) => d.classList.toggle("on", k === idx));
    },
    say(text, lang) { UI.sound.tap(); UI.speak(text, lang); },
    finish(id) { const res = Store.complete(id); if (res) celebrate(res); rerender(); },
    undo(id) { Store.uncomplete(id); UI.sound.tap(); rerender(); },
    quizPick(id, k) {
      if (quizPick !== null || quizWrong.includes(k)) return;
      const m = Store.allMissions().find(x => x.id === id);
      if (k === m.quiz.answer) { quizPick = k; const res = Store.complete(id); rerender(); setTimeout(() => { if (res) celebrate(res); }, 600); }
      else { quizWrong.push(k); UI.sound.wrong(); rerender(); }
    },
    saveReflect(id) { const v = ($("reflectBox") || {}).value || ""; const was = Store.missionDone(id); const res = Store.saveReflection(id, v); if (!was && res) celebrate(res); else UI.toast("Desat"); rerender(); },
    tasteFood(id) { const on = Store.tasteFood(id); if (on) { UI.confetti(); UI.sound.complete(); UI.toast("Tastat · +10 XP"); } rerender(); },
    rateFood(id, key, n) { Store.setFood(id, key, n); UI.sound.tap(); rerender(); },
    foodAgain(id) { const f = Store.food(id) || {}; Store.setFood(id, "again", !f.again); UI.sound.tap(); rerender(); },
    toggleAnimal(id) { const on = Store.toggleAnimal(id); if (on) { UI.confetti(); UI.sound.complete(); UI.toast("Animal vist · +12 XP"); } rerender(); },
    toggleTransport(id) { const on = Store.toggleTransport(id); if (on) { UI.confetti(); UI.sound.complete(); UI.toast("Transport provat · +8 XP"); } rerender(); },
    toggleWord(id) { const on = Store.toggleWord(id); if (on) { UI.sound.complete(); UI.toast("Paraula apresa · +6 XP"); } rerender(); },
    checkItem(mid, i, total) { const res = Store.toggleCheck(mid, i, total); UI.sound.tap(); if (res) celebrate(res); rerender(); },
    setCollec(t) { collecTab = t; UI.sound.tap(); if (location.hash.indexOf("/collec") >= 0) history.replaceState(null, "", "#/collec/" + t); rerender(); },
    setFoodCat(c) { foodCat = c; UI.sound.tap(); rerender(); },
    toggleSound() { UI.toggleMute(); if (!UI.isMuted()) UI.sound.tap(); rerender(); },
    briefing(src, key) {
      if (!brAudio) {
        brAudio = new Audio();
        brAudio.addEventListener("timeupdate", brTick);
        brAudio.addEventListener("play", brSync);
        brAudio.addEventListener("pause", brSync);
        brAudio.addEventListener("ended", brSync);
      }
      try { UI.track && UI.track.stop && UI.track.stop(0.3); } catch (e) {}
      if (brCur === src) {
        if (brAudio.paused) brAudio.play().catch(() => {}); else brAudio.pause();
      } else {
        brCur = src; brKey = key; brAudio.src = src;
        try { brAudio.currentTime = 0; } catch (e) {}
        brAudio.play().catch(() => {});
      }
      brSync();
    },
    resetAll() { UI.modal(`<div class="cel"><div class="cel-title">Reiniciar el progrés?</div><p style="text-align:center;color:#6b7280;margin:10px 0 18px">S'esborrarà tot el progrés de l'equip. No es pot desfer.</p><button class="btn" onclick="App.resetConfirm()">Sí, reiniciar</button><button class="btn btn-ghost" data-close>Cancel·lar</button></div>`); },
    resetConfirm() { Store.resetAll(); document.querySelector(".modal-wrap")?.remove(); UI.toast("Progrés reiniciat"); location.hash = "#/"; rerender(); },
  };

  /* ===================== TABBAR ===================== */
  const TABS = [
    { h: "#/", ic: "compass", l: "Inici" },
    { h: "#/ruta", ic: "route", l: "Ruta" },
    { h: "#/passport", ic: "stamp", l: "Passaport" },
    { h: "#/collec", ic: "bowl", l: "Col·lecc." },
    { h: "#/equip", ic: "trophy", l: "Equip" },
  ];
  function tabbar(active) { return `<nav class="tabbar2">${TABS.map(t => `<a href="${t.h}" class="tb2 ${active === t.h ? "on" : ""}">${UI.icon(t.ic, 24)}<span>${t.l}</span></a>`).join("")}</nav>`; }

  /* ===================== ROUTER ===================== */
  let lastList = "#/ruta"; // darrera pàgina de llista visitada (per al botó enrere de ciutat)
  function parse() { const p = (location.hash || "#/").replace(/^#\//, "").split("/").filter(Boolean); return { seg: p[0] || "", arg: p[1] || "" }; }

  function render() {
    const view = $("view"), nav = $("nav");
    if (!Store.onboarded() || forceOnboard) { view.innerHTML = viewOnboard(); nav.innerHTML = ""; document.body.className = "screen-plain cin-body"; startCinematic(); return; }
    document.body.className = "";
    const curHash = location.hash || "#/";
    if (curHash !== brLastHash) { stopBriefing(); brLastHash = curHash; }   // atura el briefing en canviar de pantalla
    const { seg, arg } = parse(); let html, tab = "#/";
    if (["", "ruta", "passport", "collec", "equip"].includes(seg)) lastList = location.hash || "#/";
    switch (seg) {
      case "": html = viewHome(); tab = "#/"; break;
      case "ruta": html = viewRuta(); tab = "#/ruta"; break;
      case "city": html = viewCity(arg); tab = "#/ruta"; break;
      case "mission": if (lastMission !== arg) { quizPick = null; quizWrong = []; lastMission = arg; } html = viewMission(arg); tab = "#/ruta"; break;
      case "passport": html = viewPassport(); tab = "#/passport"; break;
      case "collec": html = viewCollec(arg); tab = "#/collec"; break;
      case "records": html = viewRecords(); tab = "#/passport"; break;
      case "equip": html = viewEquip(); tab = "#/equip"; break;
      default: html = viewHome();
    }
    view.innerHTML = html;
    nav.innerHTML = tabbar(tab);
    window.scrollTo(0, 0);
    brSync();
  }
  function rerender() { const y = window.scrollY; render(); window.scrollTo(0, y); }

  function start() { window.addEventListener("hashchange", render); render(); }

  return { start, render, rerender, openMoment, momentPhoto, saveMoment, deleteMoment, ...A };
})();

window.addEventListener("DOMContentLoaded", App.start);
