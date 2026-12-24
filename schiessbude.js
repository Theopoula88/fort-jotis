// Das Bonusspiel: Dosen, Blechrosen auf dem Laufband und die Zielscheibe ganz oben.
// Jede Dose steht hier mit links, oben, rechts, unten. Gruppen aus sechs Dosen sind Pyramiden: oben 1, Mitte 2, unten 3.
const DOSEN = [
  [[332, 345, 372, 381], [316, 380, 350, 414], [355, 380, 391, 414], [296, 412, 331, 445], [336, 412, 370, 445], [374, 412, 410, 445]],
  [[468, 392, 505, 444], [508, 392, 541, 444], [544, 392, 578, 444], [582, 392, 615, 444], [618, 392, 656, 444]],
  [[366, 518, 394, 557], [396, 518, 427, 557], [429, 518, 460, 557]],
  [[511, 456, 545, 487], [496, 486, 529, 518], [532, 486, 565, 518], [481, 516, 514, 558], [517, 516, 550, 558], [552, 516, 584, 558]],
  [[607, 516, 641, 558], [643, 516, 675, 558], [678, 516, 710, 558]],
  [[407, 579, 441, 610], [393, 608, 424, 639], [427, 608, 458, 639], [376, 636, 408, 669], [411, 636, 443, 669], [445, 636, 475, 669]],
  [[493, 623, 520, 669], [521, 623, 547, 669], [547, 623, 573, 669], [574, 623, 602, 669]],
  [[650, 581, 681, 610], [635, 608, 665, 638], [667, 608, 698, 638], [619, 635, 649, 669], [651, 635, 680, 669], [682, 635, 711, 669]]
];
const STUETZEN = { 0: [1, 2], 1: [3, 4], 2: [4, 5] };         // Welche Dosen eine Pyramidendose tragen
const BAND = { von: 785, bis: 1355, unten: 587, b: 85, h: 156 };
const SCHEIBE = { x: 765, y: 62, r: 50 };
const BUDE = {
  normal: { neu: 3, wieder: 2.5, rosen: 120, alle: 7, leuchtet: 2.2 },     // neu, wieder: Sekunden, bis Dosen und Rosen wieder stehen. rosen: Tempo des Bands
  schnell: { neu: 1.5, wieder: 1.2, rosen: 290, alle: 4.5, leuchtet: 1.1 },
  dose: 50, rose: 100, scheibe: 200, abgeraeumt: 100,
};
const bude = {};

function budeStart(wahl) {
  Object.assign(bude, { art: BUDE[wahl], dosen: 0, rosenTreffer: 0, scheiben: 0, naechste: 3, an: 0 });
  bude.gruppen = DOSEN.map(liste => ({ warten: 0, dosen: liste.map(([x0, y0, x1, y1]) => {
    const el = document.createElement("div"), b = x1 - x0, h = y1 - y0;
    el.className = "dose";
    // Die Dose ist ein Ausschnitt aus dem ursprünglichen Bild.
    el.style.cssText = `left:${x0 / BREITE * 100}%;top:${y0 / HOEHE * 100}%;width:${b / BREITE * 100}%;height:${h / HOEHE * 100}%;background-size:${BREITE / b * 100}% ${HOEHE / h * 100}%;background-position:${x0 / (BREITE - b) * 100}% ${y0 / (HOEHE - h) * 100}%`;
    ziele.append(el);
    return { el, x0, y0, x1, y1, steht: true };
  }) }));
  const abstand = (BAND.bis - BAND.von) / 5;
  bude.rosen = [0, 1, 2, 3, 4].map(i => {
    const el = document.createElement("img");
    el.src = "bilder/blechrose.webp"; el.alt = ""; el.className = "rose";
    el.style.width = BAND.b / BREITE * 100 + "%"; el.style.height = BAND.h / HOEHE * 100 + "%"; el.style.top = (BAND.unten - BAND.h) / HOEHE * 100 + "%";
    ziele.append(el);
    return { el, x: BAND.von + abstand * i, steht: true };
  });
  bude.scheibe = document.createElement("div"); bude.scheibe.className = "scheibe"; setze(bude.scheibe, SCHEIBE.x, SCHEIBE.y); ziele.append(bude.scheibe);
  rosenFahren(0);
}
function rosenFahren(dt) {
  for (const r of bude.rosen) {
    r.x += bude.art.rosen * dt;
    if (!r.steht && (r.liegt -= dt) <= 0) r.steht = true;
    if (r.x > BAND.bis) { r.x -= BAND.bis - BAND.von; r.steht = true; }
    r.offen = r.steht ? Math.max(0, Math.min(1, (r.x - BAND.von) / 30, (BAND.bis - r.x) / 30)) : .08;   // An den Enden klappen sie auf und zu.
    r.el.style.left = (r.x - BAND.b / 2) / BREITE * 100 + "%"; r.el.style.transform = `scaleY(${r.offen})`;
  }
}
function budeTakt(dt) {
  const b = bude; rosenFahren(dt);
  for (const g of b.gruppen) if (g.warten > 0 && (g.warten -= dt) <= 0) for (const d of g.dosen) { d.steht = true; d.el.classList.remove("faellt"); }
  if (b.an > 0) { if ((b.an -= dt) <= 0) { b.scheibe.classList.remove("an"); b.naechste = b.art.alle * (.7 + Math.random() * .6); } }
  else if ((b.naechste -= dt) <= 0) { b.an = b.art.leuchtet; b.scheibe.classList.add("an"); geraeusch("zieh"); }
  if (zeit <= 0) schluss();
}
function doseFaellt(g, i) {
  const d = g.dosen[i]; if (!d.steht) return 0;
  d.steht = false; d.el.style.setProperty("--x", (Math.random() - .5) * 9 + "cqw"); d.el.style.setProperty("--r", (Math.random() - .5) * 500 + "deg"); d.el.classList.add("faellt");
  bude.dosen++; let n = 1;
  if (g.dosen.length === 6) for (const [oben, unten] of Object.entries(STUETZEN)) if (unten.includes(i)) n += doseFaellt(g, +oben);
  return n;                                          // So viele sind zusammen gefallen.
}
function budeSchuss(x, y) {
  const b = bude;
  for (const g of b.gruppen) {
    const i = g.dosen.findIndex(d => d.steht && x >= d.x0 && x <= d.x1 && y >= d.y0 && y <= d.y1);
    if (i < 0) continue;
    geraeusch("blech"); let n = doseFaellt(g, i) * BUDE.dose;
    if (g.dosen.every(d => !d.steht)) { g.warten = b.art.neu; n += BUDE.abgeraeumt; }
    werte(n, x, y);
    return true;
  }
  const oben = BAND.unten - BAND.h;
  const rose = b.rosen.find(r => r.steht && r.offen > .5 && ((x - r.x) / 40) ** 2 + ((y - oben - 26) / 30) ** 2 <= 1
    || r.steht && r.offen > .5 && Math.abs(x - r.x) < 34 && y > oben + 45 && y < BAND.unten);
  if (rose) { rose.steht = false; rose.liegt = b.art.wieder; b.rosenTreffer++; geraeusch("blech"); werte(BUDE.rose, x, oben); return true; }
  if (b.an > 0 && Math.hypot(x - SCHEIBE.x, y - SCHEIBE.y) <= SCHEIBE.r + 6) {
    b.scheiben++; b.an = .001; geraeusch("glocke"); werte(BUDE.scheibe, x, y + 60); return true;
  }
  return false;
}
const REGIE = {
  start: budeStart, takt: budeTakt, schuss: budeSchuss,
  statistik: () => `Dosen: ${bude.dosen}. Blechrosen: ${bude.rosenTreffer}. Zielscheibe: ${bude.scheiben}. Falsch getroffen: ${zaehler.falsch}.`,
};
