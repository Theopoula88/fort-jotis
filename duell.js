// Das Duell "Zwölf Uhr mittags": Die Gauner treten nacheinander an, bis die Zeit um ist.
// Ablauf je Duell: Gegner steht mit dem Rücken da, zwei Glockenschläge, Pause, "ZIEH!", Gegner dreht sich um.
// Währenddessen tauchen überall Störenfriede auf, auf die man jederzeit schießen darf.
const DUELL = {
  // frist: Sekunden zum Ziehen. flink: so schnell muss man für den Bonus sein.
  // stoerer: höchstens so viele zugleich, alle: Sekunden bis zum nächsten, bleiben: so lange stehen sie.
  normal: { frist: 2.2, flink: .9, stoerer: 2, alle: 1.1, bleiben: 2 },
  schnell: { frist: 1.1, flink: .6, stoerer: 4, alle: .45, bleiben: 1.15 },
  bonus: 50, frueh: -50,
};
const duell = {};
const mischen = liste => liste.map(w => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

function duellStart(wahl) {
  Object.assign(duell, { art: DUELL[wahl], reihe: mischen([1, 2, 3, 4, 5, 6]), runde: 0, schlag: 0, gewonnen: 0, beste: Infinity, zuFrueh: 0, phase: "pause", uhr: 1.2, naechster: .3, g: null, platz: null });
}
function duellTakt(dt) {
  const d = duell; d.uhr -= dt; d.naechster -= dt;
  stoerenfriede(dt);
  if (d.phase === "zieht") {
    d.dauer += dt;
    if (!d.g.aktiv) {                                 // Getroffen, richtig oder falsch
      if (d.g.richtig) {
        d.gewonnen++; d.beste = Math.min(d.beste, d.dauer);
        if (d.dauer <= d.art.flink) { werte(DUELL.bonus, d.platz.x, d.platz.y - d.platz.h - 45); melde("Blitzschnell gezogen!", 1.5); }
      }
      Object.assign(d, { phase: "pause", uhr: 1.1 });
    } else if (d.uhr <= 0) {                          // Der Gauner war schneller.
      geraeusch("schuss"); effekt("blitz", d.platz.x, d.platz.y - d.platz.h * .6, 150);
      const held = $("held"); held.classList.remove("schuss", "wackelt"); held.getBoundingClientRect(); held.classList.add("wackelt");
      melde("Zu langsam!", 1.5); klappUm(d.g, 500);
      Object.assign(d, { phase: "pause", uhr: 1.4 });
    }
  } else if (d.uhr > 0) return;
  else if (d.phase === "pause") {
    if (zeit <= 0) return schluss();                  // Ein angefangenes Duell darf noch zu Ende gehen.
    if (zeit < 6) return;                             // Für ein neues reicht die Zeit nicht mehr, die Störenfriede bleiben.
    if (d.runde === d.reihe.length) d.reihe.push(...mischen([1, 2, 3, 4, 5, 6].filter(n => n !== d.reihe.at(-1))));
    const nr = d.reihe[d.runde];
    d.platz = zufall(SZENE.plaetze.filter(p => p !== d.platz));
    // Wer im Weg steht oder selbst an der Reihe ist, macht Platz.
    const weg = gauner.filter(g => g.nr === nr || stoeren(g.platz, d.platz));
    if (weg.length) { for (const g of weg) if (g.aktiv) klappUm(g); d.uhr = .1; if (weg.some(g => g.nr === nr)) return; }
    d.runde++; aufstellen(nr, d.platz);
    d.g = gauner.at(-1); d.g.aktiv = false; d.g.ruecken = true; d.g.el.classList.add("ruecken");
    Object.assign(d, { phase: "glocke", uhr: .5 });
  } else if (d.phase === "glocke") {
    d.schlag++; geraeusch("glocke"); effekt("dong", 768, 110, 850, `Dong! ${(d.schlag - 1) % 12 + 1}`);
    if (d.schlag % 2) d.uhr = .9; else Object.assign(d, { phase: "warten", uhr: 1 + Math.random() * 2.2 });
  } else if (d.phase === "warten") {
    effekt("zieh", 768, 130, 900, "ZIEH!"); geraeusch("zieh");
    d.g.el.classList.remove("ruecken"); d.g.ruecken = false; d.g.aktiv = true;
    Object.assign(d, { phase: "zieht", dauer: 0, uhr: d.art.frist + (d.g.daten.flasche ? .4 : 0) });
  }
}
// Die übrige Bande funkt dazwischen: auf Dächern, dem Balkon, in Eingängen und zwischen den Häusern.
function stoerenfriede(dt) {
  const d = duell, da = gauner.filter(g => g.stoert);
  for (const g of da) if (g.aktiv && (g.bleibt -= dt) <= 0) klappUm(g);
  if (d.naechster > 0 || da.length >= d.art.stoerer || zeit < 1) return;
  d.naechster = d.art.alle * (.7 + Math.random() * .6);
  const kommt = d.phase === "pause" ? d.reihe[d.runde] : 0;      // Der nächste Gegner wird nicht noch schnell als Störer verbraucht.
  const nummern = [1, 2, 3, 4, 5, 6].filter(n => n !== kommt && gauner.every(g => g.nr !== n));
  const orte = SZENE.verstecke.filter(p => p !== d.versteck && gauner.every(g => !stoeren(g.platz, p)));
  if (!nummern.length || !orte.length) return;
  d.versteck = zufall(orte); aufstellen(zufall(nummern), d.versteck);
  const g = gauner.at(-1); g.stoert = true; g.bleibt = d.art.bleiben + (g.daten.flasche ? .3 : 0);
}
// Wer dem Gegner in den Rücken schießt, bevor "ZIEH!" erscheint, verliert Punkte und muss neu warten.
function duellZuFrueh(x, y) {
  geraeusch("pappe"); duell.zuFrueh++; zaehler.falsch++; werte(DUELL.frueh, x, y); melde("Zu früh! Warte auf ZIEH!", 1.5);
  if (duell.phase === "warten") duell.uhr = 1.2 + Math.random() * 1.8;
}
function duellStatistik() {
  const d = duell, z = zaehler, beste = d.beste < Infinity ? ` Schnellster Treffer: ${d.beste.toFixed(1).replace(".", ",")} Sekunden.` : "";
  return `Duelle gewonnen: ${d.gewonnen} von ${d.runde}.${beste} Störenfriede erwischt: ${z.gauner + z.flaschen - d.gewonnen}. Zu früh geschossen: ${d.zuFrueh}.`;
}
const REGIE = { start: duellStart, takt: duellTakt, statistik: duellStatistik };
