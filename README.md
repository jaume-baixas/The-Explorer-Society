# 🧭 The Explorer Society

Web app (PWA) que converteix el viatge familiar en una **aventura gamificada d'exploració i aprenentatge**, a l'estil Duolingo / Airbnb / Pokémon GO. En català, mobile-first, 100% offline.

Públic: famílies amb nens de 8 a 15 anys. To: divertit, modern, optimista i visual — mai escolar.

## Concepte

Ets un membre de **The Explorer Society** i la teva missió és arribar a **Master Explorer**. Cada ciutat és un nivell, cada lloc una missió, cada descobriment un segell, i cada país amaga una **relíquia cultural**.

## Funcionalitats

- **Repte familiar únic** — un sol progrés compartit per tot l'equip (sense perfils).
- **Mapa il·lustrat de la ruta** — mostra **on sou ara** (segons les dates del viatge), amb pins per estat: fet / on sou / per fer.
- **Cada destinació** — agenda **dia a dia** del que teniu previst fer, curiositats prèvies i mini-mapa de situació.
- **Missions en 3 fases** — *Abans* (curiositats, quiz, paraules locals, prediccions), *Durant* (foto-reptes, observació, cerca, tastos, aventures) i *Després* (reflexió). Cada prova explica l'objectiu abans de marcar-la.
- **Proves d'idioma amb veu** — botó "Escolta com sona" (síntesi de veu del dispositiu).
- **XP i rangs** — de Recluta a Master Explorer.
- **9 insígnies** — Explorer, Historiador, Fotògraf, Naturalista, Lingüista, Cartògraf, Gastrònom, Aventurer i Ciutadà del món.
- **Segells i relíquies** — un per destinació completada.
- **Col·leccions** — passaport gastronòmic (16 sabors amb valoració de picant/dolç/sorpresa, nota i "el repetiríeu?") i col·lecció d'animals (12, amb els Big Five de Borneo).
- **Repte del dia** de l'equip.
- **Microinteraccions** — confeti, so, animació de segell, XP que puja, insígnies noves. Mascota **Kiko**, el càlao rinoceront (usada amb moderació).

## Tecnologia

HTML/CSS/JS vanilla, sense build. Tipografies **Nunito + Poppins** incrustades localment (`fonts/`) per funcionar offline. PWA instal·lable amb service worker.

```
index.html          · shell
css/app.css         · sistema de disseny (tema clar "paper")
css/fonts.css       · @font-face locals
js/data.js          · TOT el contingut (ciutats, missions, badges, menjar)
js/ui.js            · icones SVG, mascota, avatars, confeti, so, modals
js/store.js         · progrés per explorador (localStorage)
js/app.js           · router + pantalles
fonts/ icons/       · recursos offline
```

## Provar-la

```bash
cd /Users/jaumebaixas/Claude/AppViatge && python3 -m http.server 4321
```
Obre http://localhost:4321/v2/

Tot el contingut és editable a `js/data.js`.
