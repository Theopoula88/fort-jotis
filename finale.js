// Das Finale "Die Schlucht der sechs Gauner": Jeder Gauner muss mehrmals getroffen werden, dann ist er gefasst.
// Oben im Bild zählen sechs Steckbriefe mit. Sind alle gefasst, gibt es für jede übrige Sekunde Punkte.
const FINALE = { normal: 7, schnell: 14, bonus: 200, proSekunde: 20 };
const finale = { rest: {}, uebrig: 0 };

function steckbriefeZeigen() {
  let leiste = $("steckbriefe");
  if (!leiste) { leiste = document.createElement("div"); leiste.id = "steckbriefe"; buehne.append(leiste); }
  leiste.replaceChildren(...[1, 2, 3, 4, 5, 6].map(nr => {
    const karte = document.createElement("div"), bild = document.createElement("img"), text = document.createElement("b");
    const n = finale.rest[nr];
    bild.src = `bilder/gauner-${nr}.webp`; bild.alt = ""; text.textContent = n ? `noch ${n}` : "gefasst";
    if (!n) karte.className = "gefasst";
    karte.append(bild, text); return karte;
  }));
}
const REGIE = {
  start(wahl) {
    for (let nr = 1; nr <= 6; nr++) finale.rest[nr] = FINALE[wahl];
    finale.uebrig = 0; steckbriefeZeigen();
  },
  // Wer gefasst ist, taucht nicht mehr auf.
  darf: nr => finale.rest[nr] > 0,
  treffer(g) {
    if (!finale.rest[g.nr]) return;
    finale.rest[g.nr]--; steckbriefeZeigen();
    if (finale.rest[g.nr]) return;
    werte(FINALE.bonus, g.platz.x, g.platz.y - g.platz.h - 30); melde("Gefasst!", 1.5);
    if (Object.values(finale.rest).some(n => n)) return;
    finale.uebrig = Math.max(0, Math.ceil(zeit));
    if (finale.uebrig) werte(finale.uebrig * FINALE.proSekunde, 768, 300);
    melde("Alle sechs sind gefasst!", 3); laeuft = false; setTimeout(schluss, 1600);
  },
  statistik() {
    const n = Object.values(finale.rest).filter(n => !n).length;
    return (n === 6 ? `Alle sechs Gauner gefasst, ${finale.uebrig} Sekunden vor Schluss.` : `Gefasst: ${n} von 6. Den Rest hat der Sheriff am Ende der Schlucht erwischt.`)
      + ` Falsch getroffen: ${zaehler.falsch}.`;
  },
};
