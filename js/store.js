/* =========================================================================
   STORE v2 — Progrés ÚNIC de l'equip (repte familiar). Sense perfils.
   XP, rangs, badges, relíquies, col·leccions. Tot a localStorage → offline.
   ========================================================================= */

const Store = (() => {
  const KEY = "guild_fam";

  const defaults = () => ({
    onboarded: false,
    missions: {},      // id -> true
    reflections: {},   // id -> text
    foods: {},         // id -> {tasted, again, spicy, sweet, surprise, stars}
    animals: {},       // id -> true
    transports: {},    // id -> true
    words: {},         // id -> true
    checks: {},        // missionId -> { itemIndex: true }
    cards: {},         // dayKey -> { moment, photo }  (cartes de records)
    seenBadges: [],
    seenRelics: [],
  });

  let s = load();
  function load() {
    try { const r = localStorage.getItem(KEY); return r ? Object.assign(defaults(), JSON.parse(r)) : defaults(); }
    catch (e) { return defaults(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  function onboarded() { return s.onboarded; }
  function setOnboarded() { s.onboarded = true; save(); }

  const allMissions = () => GUILD.cities.flatMap(c => c.missions.map(m => ({ ...m, cityId: c.id })));
  function missionDone(id) { return !!s.missions[id]; }
  function cityById(id) { return GUILD.cities.find(c => c.id === id); }
  function cityProgress(cid) {
    const c = cityById(cid); if (!c) return { done: 0, total: 0, complete: false, pct: 0 };
    const done = c.missions.filter(m => missionDone(m.id)).length;
    return { done, total: c.missions.length, complete: done === c.missions.length, pct: done / (c.missions.length || 1) };
  }
  function citiesCompleted() { return GUILD.cities.filter(c => cityProgress(c.id).complete).length; }

  function xp() {
    let x = 0;
    allMissions().forEach(m => { if (s.missions[m.id]) x += m.xp; });
    Object.values(s.foods).forEach(f => { if (f && f.tasted) x += 10; });
    Object.keys(s.animals).forEach(id => { if (s.animals[id]) x += 12; });
    Object.keys(s.transports).forEach(id => { if (s.transports[id]) x += 8; });
    Object.keys(s.words).forEach(id => { if (s.words[id]) x += 6; });
    Object.values(s.cards).forEach(cd => { if (cd && cd.moment) x += 10; });
    return x;
  }
  function rank() {
    const x = xp(); let cur = GUILD.ranks[0], next = null;
    GUILD.ranks.forEach((r, i) => { if (x >= r.min) { cur = r; next = GUILD.ranks[i + 1] || null; } });
    return { cur, next, xp: x };
  }

  function catCounts() {
    const c = {};
    allMissions().forEach(m => { if (s.missions[m.id]) c[m.cat] = (c[m.cat] || 0) + 1; });
    c.gastronom = (c.gastronom || 0) + Object.values(s.foods).filter(f => f && f.tasted).length;
    c.naturalista = (c.naturalista || 0) + Object.keys(s.animals).filter(id => s.animals[id]).length;
    c.linguista = (c.linguista || 0) + Object.keys(s.words).filter(id => s.words[id]).length;
    return c;
  }
  function badgeHave(b) {
    if (b.id === "explorer") return citiesCompleted();
    return catCounts()[b.id] || 0;
  }
  function badgeProgress(b) {
    const have = badgeHave(b);
    return { have, need: b.need, done: have >= b.need, pct: Math.min(1, have / b.need) };
  }
  function earnedBadgeIds() { return GUILD.badges.filter(b => badgeProgress(b).done).map(b => b.id); }

  function complete(id) {
    if (s.missions[id]) return null;
    const before = new Set(earnedBadgeIds());
    s.missions[id] = true;
    const m = allMissions().find(x => x.id === id);
    const cid = m ? m.cityId : null;
    const cp = cid ? cityProgress(cid) : { complete: false };
    let relic = null;
    if (cp.complete && cid && !s.seenRelics.includes(cid)) { s.seenRelics.push(cid); relic = cityById(cid); }
    const newBadges = earnedBadgeIds().filter(x => !before.has(x)).map(x => GUILD.badges.find(b => b.id === x));
    newBadges.forEach(b => { if (!s.seenBadges.includes(b.id)) s.seenBadges.push(b.id); });
    save();
    return { xp: m ? m.xp : 0, cityId: cid, cityComplete: cp.complete, relic, newBadges };
  }
  function uncomplete(id) { delete s.missions[id]; save(); }

  function reflection(id) { return s.reflections[id] || ""; }
  function saveReflection(id, txt) { s.reflections[id] = txt; save(); return txt.trim() ? complete(id) : null; }

  function food(id) { return s.foods[id] || null; }
  function tasteFood(id) {
    if (!s.foods[id]) s.foods[id] = { tasted: true };
    else s.foods[id].tasted = !s.foods[id].tasted;
    save(); return s.foods[id].tasted;
  }
  function setFood(id, key, val) {
    if (!s.foods[id]) s.foods[id] = { tasted: true };
    s.foods[id][key] = val; s.foods[id].tasted = true; save();
  }

  function animalSeen(id) { return !!s.animals[id]; }
  function toggleAnimal(id) { if (s.animals[id]) delete s.animals[id]; else s.animals[id] = true; save(); return !!s.animals[id]; }
  function transportSeen(id) { return !!s.transports[id]; }
  function toggleTransport(id) { if (s.transports[id]) delete s.transports[id]; else s.transports[id] = true; save(); return !!s.transports[id]; }
  function wordLearned(id) { return !!s.words[id]; }
  function toggleWord(id) { if (s.words[id]) delete s.words[id]; else s.words[id] = true; save(); return !!s.words[id]; }

  // Checklist (caceres). Marca un element; si es completen tots, tanca la missió.
  function itemChecked(mid, i) { return !!(s.checks[mid] && s.checks[mid][i]); }
  function checklistCount(mid) { return s.checks[mid] ? Object.keys(s.checks[mid]).filter(k => s.checks[mid][k]).length : 0; }
  function toggleCheck(mid, i, total) {
    if (!s.checks[mid]) s.checks[mid] = {};
    if (s.checks[mid][i]) delete s.checks[mid][i]; else s.checks[mid][i] = true;
    save();
    if (checklistCount(mid) === total && !s.missions[mid]) return complete(mid);
    return null;
  }

  // Cartes de records: una per dia d'agenda (moment guardat + foto opcional)
  function dayCount() { return GUILD.cities.reduce((n, c) => n + ((c.agenda || []).length), 0); }
  function card(key) { return s.cards[key] || null; }
  function saveCard(key, moment, photo) {
    s.cards[key] = { moment: moment || "", photo: photo || null };
    save();
  }
  function deleteCard(key) { delete s.cards[key]; save(); }
  function cardCount() { return Object.values(s.cards).filter(c => c && c.moment).length; }

  // Dia global del viatge (1..16) o null si estem fora de dates
  function currentDayNum() {
    const now = new Date(); const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const start = new Date(GUILD.meta.startDate + "T00:00:00");
    const n = Math.round((t - start) / 86400000) + 1;
    return (n >= 1 && n <= 16) ? n : null;
  }
  // {city, day} de l'agenda que correspon a avui, o null
  function today() {
    const n = currentDayNum(); if (!n) return null;
    for (const c of GUILD.cities) {
      const d = (c.agenda || []).find(a => a.day === n);
      if (d) return { city: c, day: d };
    }
    return null;
  }

  function currentCityId() {
    // ciutat "on som avui" segons dates de la ruta; si estem fora, null
    const now = new Date(); const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let found = null;
    GUILD.cities.forEach(c => {
      (c.agenda || []).forEach(d => {
        // parseig aproximat via startDate + índex de dia global
      });
    });
    // millor: comparar amb dia global del viatge
    const start = new Date(GUILD.meta.startDate + "T00:00:00");
    const dayNum = Math.round((t - start) / 86400000) + 1; // 1..16
    if (dayNum < 1 || dayNum > 16) return null;
    // map dia->ciutat
    const map = { 1: "doha", 2: "doha", 3: "kl", 4: "borneo", 5: "borneo", 6: "kl", 7: "kl", 8: "cameron", 9: "ipoh", 10: "penang", 11: "penang", 12: "perhentian", 13: "perhentian", 14: "perhentian", 15: "singapore", 16: "singapore" };
    return map[dayNum] || null;
  }

  function stats() {
    const done = allMissions().filter(m => s.missions[m.id]);
    return {
      missions: done.length, totalMissions: allMissions().length,
      cities: citiesCompleted(), totalCities: GUILD.cities.length,
      countries: new Set(GUILD.cities.filter(c => cityProgress(c.id).done > 0).map(c => c.country)).size,
      animals: Object.keys(s.animals).filter(id => s.animals[id]).length, totalAnimals: GUILD.animals.length,
      transports: Object.keys(s.transports).filter(id => s.transports[id]).length, totalTransports: GUILD.transports.length,
      words: Object.keys(s.words).filter(id => s.words[id]).length, totalWords: GUILD.words.length,
      tastes: Object.values(s.foods).filter(f => f && f.tasted).length, totalFoods: GUILD.foods.length,
      photos: done.filter(m => m.type === "foto").length,
      badges: earnedBadgeIds().length, totalBadges: GUILD.badges.length,
      relics: s.seenRelics.length, xp: xp(),
      cards: cardCount(), totalCards: dayCount(),
    };
  }

  function resetAll() { s = defaults(); s.onboarded = true; save(); }

  return {
    onboarded, setOnboarded,
    allMissions, missionDone, cityById, cityProgress, citiesCompleted, currentCityId,
    xp, rank, catCounts, badgeProgress, earnedBadgeIds,
    complete, uncomplete, reflection, saveReflection,
    food, tasteFood, setFood, animalSeen, toggleAnimal,
    transportSeen, toggleTransport, wordLearned, toggleWord,
    itemChecked, checklistCount, toggleCheck,
    dayCount, card, saveCard, deleteCard, cardCount,
    currentDayNum, today, stats, resetAll,
  };
})();
