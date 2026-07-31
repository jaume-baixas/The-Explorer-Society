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

  /* ===================== ONBOARDING ===================== */
  let obStep = 0, forceOnboard = false;
  function viewOnboard() {
    const it = GUILD_INTRO[obStep];
    const last = obStep === GUILD_INTRO.length - 1;
    return `
      <div class="ob">
        <div class="ob-skip" onclick="App.skipOnboard()">Salta</div>
        <div class="ob-art"><div class="ob-ic" style="--c:${["#5f7d2a","#4e9d4e","#2c5220"][obStep]}">${UI.icon(it.icon, 76)}</div></div>
        <div class="ob-body">
          <div class="ob-kicker">THE EXPLORER SOCIETY</div>
          <h1 class="ob-title">${esc(it.title)}</h1>
          <p class="ob-text">${esc(it.text)}</p>
        </div>
        <div class="ob-dots">${GUILD_INTRO.map((_, i) => `<i class="${i === obStep ? "on" : ""}"></i>`).join("")}</div>
        <button class="btn btn-lg" onclick="App.nextOnboard()">${last ? "Comença l'aventura" : "Següent"} ${UI.icon("arrow", 20)}</button>
      </div>`;
  }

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
        <div class="today-go">Veure el dia sencer ${UI.icon("arrow", 16)}</div>
      </a>`;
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
        ${here ? `<div class="ch-here">${UI.icon("compass",14)} ARA SOU AQUÍ</div>` : ""}
        <div class="ch-flag">${c.flag}</div>
        <div class="ch-name">${esc(c.name)}</div>
        <div class="ch-tag">${esc(c.tagline)} · ${esc(c.dates)}</div>
        <p class="ch-intro">${esc(c.intro)}</p>
        <div class="ch-prog">${bar(cp.pct, "light")}<span>${cp.done}/${cp.total}</span></div>
      </div>
      <div class="pad">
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
  let quizPick = null, lastMission = null;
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
            let cls = ""; if (quizPick !== null) { if (k === q.answer) cls = "correct"; else if (k === quizPick) cls = "wrong"; else cls = "dim"; }
            return `<button class="q-opt ${cls}" ${quizPick !== null ? "disabled" : ""} onclick="App.quizPick('${m.id}',${k})">${esc(op)}</button>`;
          }).join("")}
        </div>
        ${quizPick !== null ? `<div class="q-exp ${quizPick === q.answer ? "ok" : "no"}">${quizPick === q.answer ? "Correcte. " : "Gairebé. "}${esc(q.exp)}</div>` : ""}`;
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
  function viewFoodInner() {
    const cats = GUILD.foodCategories;
    const list = GUILD.foods.filter(f => f.cat === foodCat);
    return `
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
          <div class="fcard-info"><b>${esc(f.name)} ${tasted ? "✓" : ""}</b><span>📍 ${esc(f.city)}</span><em>${esc(f.curiosity)}</em></div>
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
    nextOnboard() { if (obStep < GUILD_INTRO.length - 1) { obStep++; UI.sound.tap(); render(); } else { Store.setOnboarded(); forceOnboard = false; location.hash = "#/"; render(); } },
    skipOnboard() { Store.setOnboarded(); forceOnboard = false; location.hash = "#/"; render(); },
    showOnboarding() { forceOnboard = true; obStep = 0; UI.sound.tap(); window.scrollTo(0, 0); render(); },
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
      if (quizPick !== null) return;
      const m = Store.allMissions().find(x => x.id === id); quizPick = k;
      if (k === m.quiz.answer) { const res = Store.complete(id); rerender(); setTimeout(() => { if (res) celebrate(res); }, 600); }
      else { UI.sound.wrong(); rerender(); }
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
    if (!Store.onboarded() || forceOnboard) { view.innerHTML = viewOnboard(); nav.innerHTML = ""; document.body.className = "screen-plain"; return; }
    document.body.className = "";
    const { seg, arg } = parse(); let html, tab = "#/";
    if (["", "ruta", "passport", "collec", "equip"].includes(seg)) lastList = location.hash || "#/";
    switch (seg) {
      case "": html = viewHome(); tab = "#/"; break;
      case "ruta": html = viewRuta(); tab = "#/ruta"; break;
      case "city": html = viewCity(arg); tab = "#/ruta"; break;
      case "mission": if (lastMission !== arg) { quizPick = null; lastMission = arg; } html = viewMission(arg); tab = "#/ruta"; break;
      case "passport": html = viewPassport(); tab = "#/passport"; break;
      case "collec": html = viewCollec(arg); tab = "#/collec"; break;
      case "records": html = viewRecords(); tab = "#/passport"; break;
      case "equip": html = viewEquip(); tab = "#/equip"; break;
      default: html = viewHome();
    }
    view.innerHTML = html;
    nav.innerHTML = tabbar(tab);
    window.scrollTo(0, 0);
  }
  function rerender() { const y = window.scrollY; render(); window.scrollTo(0, y); }

  function start() { window.addEventListener("hashchange", render); render(); }

  return { start, render, rerender, openMoment, momentPhoto, saveMoment, deleteMoment, ...A };
})();

window.addEventListener("DOMContentLoaded", App.start);
