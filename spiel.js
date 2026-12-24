// Der Ablauf für alle Schießszenen. Welche Szene läuft, steht in der Seite bei data-szene, die Orte stehen in szenen.js.
const BREITE = 1536, HOEHE = 1024;
const SPIELZEIT = 90;        // Sekunden, also 1 Minute 30
// Die zwei Stufen: Bei "Schnell" bleiben die Gauner kürzer stehen, kommen schneller nach und sind mehr auf einmal.
const STUFEN = {
  normal: { name: "Normal", stehen: 1, pause: 1, zugleich: 3 },
  schnell: { name: "Schnell", stehen: .6, pause: .6, zugleich: 4 },
};
const PUNKTE = { gauner: 100, flasche: 150, abzug: -50, sache: 50 };

const NAME = document.body.dataset.szene, SZENE = SZENEN[NAME];
// Duell, Finale und Schießbude haben eigene Regeln in einer eigenen Datei (duell.js, finale.js, schiessbude.js).
const regie = typeof REGIE === "undefined" ? {} : REGIE;

const HOCHKANT = matchMedia("(pointer: coarse) and (orientation: portrait) and (max-width: 600px)");

const $ = id => document.getElementById(id);
const buehne = $("buehne"), ziele = $("ziele"), effekte = $("effekte");
let stufe = STUFEN.normal;
let mitgebracht = Punktestand.summe(NAME);     // Punkte aus den anderen Szenen
let laeuft = false, punkte = 0, zeit, naechster, gauner = [], kaputt, zaehler, freundFrei, letzterTakt, meldungBis;

buehne.style.backgroundImage = `url("bilder/${SZENE.bild}.webp")`;
if (SZENE.held) {
  $("held").style.left = SZENE.held.links + "%";
  $("held").style.height = SZENE.held.hoehe + "%";
  if (SZENE.held.nachLinks) $("held").style.scale = "-1 1";
} else $("held").hidden = true;
// Bildteile, die vor den Gaunern stehen, zum Beispiel Geländer und Türflügel.
for (const t of SZENE.vorne ?? []) {
  const el = document.createElement("img");
  el.src = `bilder/${t.bild}.webp`; el.alt = ""; el.className = "vorne" + (t.fluegel ? " fluegel " + t.fluegel : "");
  el.style.cssText = `left:${t.x / BREITE * 100}%;top:${t.y / HOEHE * 100}%;width:${t.b / BREITE * 100}%;height:${t.h / HOEHE * 100}%;z-index:${t.ebene}`;
  buehne.insertBefore(el, ziele);
}
function schwingtuer(offen) {
  for (const f of document.querySelectorAll(".fluegel")) f.classList.toggle("offen", offen);
  geraeusch("knarren");
}
// Alle Figuren vorab laden, damit nichts flackert.
for (const nr of [1, 2, 3, 4, 5, 6]) new Image().src = `bilder/gauner-${nr}.webp`;
for (const nr of [4, 5, 6]) new Image().src = `bilder/gauner-${nr}-ohne-flasche.webp`;

/* ---------- Geräusche, direkt im Browser erzeugt ---------- */
let audio, tonAn = true;
function geraeusch(art) {
  if (!tonAn) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
    if (art === "knarren") {
      const ton = audio.createOscillator(), leise = audio.createGain(), t = audio.currentTime;
      ton.type = "sawtooth"; ton.frequency.setValueAtTime(260, t); ton.frequency.linearRampToValueAtTime(420, t + .18); ton.frequency.linearRampToValueAtTime(300, t + .35);
      leise.gain.setValueAtTime(.05, t); leise.gain.linearRampToValueAtTime(0, t + .35);
      ton.connect(leise).connect(audio.destination); ton.start(t); ton.stop(t + .35);
      return;
    }
    if (art === "glocke" || art === "zieh") {
      const t = audio.currentTime, lang = art === "glocke" ? 1.6 : .25;
      for (const [hz, laut] of art === "glocke" ? [[392, .3], [784, .14], [1080, .08]] : [[880, .25]]) {
        const ton = audio.createOscillator(), leise = audio.createGain();
        ton.frequency.value = hz; leise.gain.setValueAtTime(laut, t); leise.gain.exponentialRampToValueAtTime(.001, t + lang);
        ton.connect(leise).connect(audio.destination); ton.start(t); ton.stop(t + lang);
      }
      return;
    }
    const [dauer, frequenz, filterart, laut] = {
      schuss: [.28, 1400, "lowpass", .5], pappe: [.12, 420, "lowpass", .6], glas: [.35, 4200, "highpass", .3], blech: [.18, 2600, "bandpass", 1.2],
    }[art];
    const puffer = audio.createBuffer(1, audio.sampleRate * dauer, audio.sampleRate), d = puffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    const quelle = audio.createBufferSource(), filter = audio.createBiquadFilter(), regler = audio.createGain();
    quelle.buffer = puffer; filter.type = filterart; filter.frequency.value = frequenz; regler.gain.value = laut;
    quelle.connect(filter).connect(regler).connect(audio.destination);
    quelle.start(audio.currentTime + (art === "schuss" ? 0 : .05));
  } catch { /* Ohne Ton läuft das Spiel trotzdem. */ }
}

/* ---------- Kleine Helfer ---------- */
const zufall = liste => liste[Math.floor(Math.random() * liste.length)];
function setze(el, x, y) { el.style.left = x / BREITE * 100 + "%"; el.style.top = y / HOEHE * 100 + "%"; }
function effekt(klasse, x, y, dauer, text = "") {
  const el = document.createElement("div");
  el.className = klasse; el.textContent = text; setze(el, x, y); el.style.setProperty("--oben", y / HOEHE * 100 + "%");
  effekte.append(el);
  if (dauer) setTimeout(() => el.remove(), dauer);
  return el;
}
function scherben(x, y, farbe) {
  for (let i = 0; i < 12; i++) {
    const s = effekt("scherbe", x, y, 700);
    s.style.background = farbe;
    s.style.setProperty("--x", (Math.random() - .5) * 16 + "cqw");
    s.style.setProperty("--y", Math.random() * 14 - 2 + "cqw");
    s.style.setProperty("--r", Math.random() * 700 + "deg");
  }
}
function werte(n, x, y) {
  punkte = Math.max(-mitgebracht, punkte + n);   // Zusammen geht es nie unter null.
  Punktestand.merken(NAME, punkte);
  $("punkte").textContent = mitgebracht + punkte;
  effekt("zahl" + (n < 0 ? " minus" : ""), x, y, 1000, n > 0 ? "+" + n : String(n));
}
function melde(text, sekunden = 2) { $("meldung").textContent = text; meldungBis = zeit - sekunden; }

/* ---------- Gauner ---------- */
// Zwei Aufsteller stören sich, wenn sie sich auf dem Bild verdecken würden.
function stoeren(a, b) {
  return Math.abs(a.x - b.x) < (a.h + b.h) * .26 && a.y > b.y - b.h && b.y > a.y - a.h;
}
function klappHoch() {
  const freiePlaetze = SZENE.plaetze.filter(p => gauner.every(g => !stoeren(g.platz, p)));
  const nummern = [1, 2, 3, 4, 5].concat(freundFrei ? [6] : []).filter(n => gauner.every(g => g.nr !== n) && (regie.darf?.(n) ?? true));
  if (!freiePlaetze.length || !nummern.length) return;
  aufstellen(zufall(nummern), zufall(freiePlaetze));
}
function aufstellen(nr, platz) {
  const daten = GAUNER[nr], el = document.createElement("div"), bild = document.createElement("img");
  const b = platz.h * daten.b / daten.h;
  el.className = "gauner"; el.dataset.nr = nr; el.style.zIndex = platz.y;
  el.style.left = (platz.x - b / 2) / BREITE * 100 + "%"; el.style.top = (platz.y - platz.h) / HOEHE * 100 + "%";
  el.style.width = b / BREITE * 100 + "%"; el.style.height = platz.h / HOEHE * 100 + "%";
  bild.src = `bilder/gauner-${nr}.webp`; bild.alt = "";
  el.append(bild); ziele.append(el);
  const tempo = zeit / SPIELZEIT;                    // Gegen Ende bleiben sie kürzer stehen.
  const g = { nr, platz, daten, el, bild, bleibt: (1.5 + 1.3 * tempo + (daten.flasche ? .4 : 0)) * stufe.stehen, aktiv: true, b };
  gauner.push(g);
  el.getBoundingClientRect();                        // Startlage merken, damit das Hochklappen sichtbar ist.
  el.classList.add("steht");
  if (platz.tuer) schwingtuer(true);
}
function klappUm(g, warten = 0) {
  g.aktiv = false;
  setTimeout(() => {
    g.el.classList.add("faellt"); g.el.classList.remove("steht");
    if (g.platz.tuer) schwingtuer(false);
    setTimeout(() => { g.el.remove(); gauner = gauner.filter(a => a !== g); }, 320);
  }, warten);
}

/* ---------- Schießen ---------- */
function schuss(e) {
  if (!laeuft || e.button > 0) return;
  e.preventDefault();
  const r = buehne.getBoundingClientRect();
  // Am hochkant gehaltenen Handy liegt das Spiel um 90 Grad gedreht, siehe spiel.css.
  const [x, y] = HOCHKANT.matches
    ? [(e.clientY - r.top) / r.height * BREITE, (r.right - e.clientX) / r.width * HOEHE]
    : [(e.clientX - r.left) / r.width * BREITE, (e.clientY - r.top) / r.height * HOEHE];
  geraeusch("schuss"); effekt("blitz", x, y, 150);
  const held = $("held"); held.classList.remove("schuss"); held.getBoundingClientRect(); held.classList.add("schuss");
  zaehler.schuesse++;

  if (regie.schuss?.(x, y)) return;
  // Wer weiter vorne steht, wird zuerst getroffen.
  for (const g of [...gauner].sort((a, b) => b.platz.y - a.platz.y)) {
    const u = (x - g.platz.x + g.b / 2) / g.b, v = (y - g.platz.y + g.platz.h) / g.platz.h;
    if (!(g.aktiv || g.ruecken) || u < 0 || u >= 1 || v < 0 || v >= 1) continue;
    const f = g.daten.flasche, maske = g.daten.maske;
    const figur = q => maske[Math.floor(v * maske.length)][Math.min(23, Math.floor(q * maske[0].length))] === "1";
    if (g.ruecken) { if (!figur(1 - u)) continue; return duellZuFrueh(x, y); }   // Die Rückseite ist seitenverkehrt.
    if (f && u >= f[0] && u <= f[2] && v >= f[1] && v <= f[3]) {
      g.bild.src = `bilder/gauner-${g.nr}-ohne-flasche.webp`;
      geraeusch("glas"); scherben(x, y, "#c9a227"); werte(PUNKTE.flasche, x, y); zaehler.flaschen++; g.richtig = true; regie.treffer?.(g);
      return klappUm(g, 550);
    }
    if (!figur(u)) continue;
    geraeusch("pappe");
    if (f) { werte(PUNKTE.abzug, x, y); zaehler.falsch++; }
    else { werte(PUNKTE.gauner, x, y); zaehler.gauner++; g.richtig = true; regie.treffer?.(g); }
    return klappUm(g);
  }
  const drin = s => ((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2 <= 1;
  const i = SZENE.sachen.findIndex(drin);
  if (i >= 0 && !kaputt.has(i)) {
    const s = SZENE.sachen[i]; kaputt.add(i); zaehler.sachen++;
    geraeusch(s.dunkel ? "glas" : "pappe"); scherben(x, y, s.farbe); werte(PUNKTE.sache, x, y);
    if (!s.dunkel) return effekt("loch", x, y);
    const aus = effekt("aus", s.x, s.y);
    aus.style.cssText += `width:${s.rx * 2.4 / BREITE * 100}%;height:${s.ry * 2.4 / HOEHE * 100}%;transform:translate(-50%,-50%)`;
    return;
  }
  const unschuldig = i < 0 && SZENE.geschuetzt.find(drin);
  if (unschuldig) { werte(PUNKTE.abzug, x, y); zaehler.falsch++; return melde(unschuldig.warnung ?? SZENE.warnung, 2); }
  const loch = effekt("loch", x, y); setTimeout(() => loch.remove(), 6000);
}

/* ---------- Ablauf ---------- */
function takt(jetzt) {
  if (!laeuft) return;
  const dt = Math.min(.1, (jetzt - letzterTakt) / 1000); letzterTakt = jetzt;   // Im Hintergrund steht die Uhr still.
  zeit -= dt; naechster -= dt;
  const rest = Math.max(0, Math.ceil(zeit));
  $("zeit").textContent = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, "0")}`;
  if (regie.takt) {                                  // Duell und Schießbude haben ihren eigenen Ablauf.
    if (zeit <= meldungBis) $("meldung").textContent = "";
    regie.takt(dt);
    return requestAnimationFrame(takt);
  }
  if (zeit <= meldungBis) $("meldung").textContent = "";
  if (!freundFrei && zeit <= SZENE.freundFrei) {
    freundFrei = true; melde("Der sechste Gauner ist frei!", 2.5);
    for (const g of gauner) if (g.aktiv && stoeren(g.platz, SZENE.freundPlatz)) klappUm(g);
    aufstellen(6, SZENE.freundPlatz);
  }
  for (const g of gauner) if (g.aktiv && (g.bleibt -= dt) <= 0) klappUm(g);
  if (naechster <= 0 && zeit > 1.2) { if (gauner.length < stufe.zugleich) klappHoch(); naechster = (.45 + .65 * zeit / SPIELZEIT) * stufe.pause; }
  if (zeit <= 0) return schluss();
  requestAnimationFrame(takt);
}
function start(wahl = "normal") {
  stufe = STUFEN[wahl];
  punkte = 0; zeit = SPIELZEIT; naechster = .5; freundFrei = !SZENE.freundFrei; meldungBis = -1; kaputt = new Set();
  zaehler = { schuesse: 0, gauner: 0, flaschen: 0, falsch: 0, sachen: 0 };
  gauner = []; ziele.replaceChildren(); document.querySelectorAll(".offen").forEach(f => f.classList.remove("offen")); effekte.replaceChildren(); $("meldung").textContent = "";
  mitgebracht = Punktestand.summe(NAME); Punktestand.merken(NAME, 0); $("punkte").textContent = mitgebracht; $("anfang").hidden = $("ende").hidden = true;
  if (regie.takt) meldungBis = -Infinity;
  regie.start?.(wahl);
  laeuft = true; buehne.classList.add("laeuft"); letzterTakt = performance.now(); requestAnimationFrame(takt);
}
function schluss() {
  laeuft = false; buehne.classList.remove("laeuft"); $("meldung").textContent = "";
  for (const g of gauner) if (g.aktiv) klappUm(g);
  const z = zaehler;
  $("endpunkte").textContent = punkte;
  $("stufe").textContent = `auf Stufe ${stufe.name}`;
  $("zusammen").textContent = mitgebracht + punkte;
  $("statistik").textContent = regie.statistik ? regie.statistik() : `Gauner umgeschossen: ${z.gauner}. Flaschen getroffen: ${z.flaschen}. Sachen zerschossen: ${z.sachen}. Falsch getroffen: ${z.falsch}.`;
  $("ende").hidden = false;
}

buehne.addEventListener("pointerdown", schuss);
$("start").addEventListener("click", () => start("normal"));
$("schnell").addEventListener("click", () => start("schnell"));
// "Nochmal" führt zurück zur Auswahl, damit man die Stufe wechseln kann.
$("nochmal").addEventListener("click", () => { $("ende").hidden = true; $("anfang").hidden = false; });
$("ton").addEventListener("click", () => {
  tonAn = !tonAn; $("ton").textContent = tonAn ? "Ton an" : "Ton aus"; $("ton").setAttribute("aria-pressed", tonAn);
});
$("punkte").textContent = mitgebracht;
// Vollbild gibt es nur, wo der Browser es erlaubt (auf dem iPhone zum Beispiel nicht).
if (document.fullscreenEnabled) {
  const knopf = document.createElement("button"); knopf.type = "button"; knopf.id = "vollbild"; knopf.textContent = "Vollbild";
  knopf.addEventListener("click", () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}));
  document.addEventListener("fullscreenchange", () => { knopf.textContent = document.fullscreenElement ? "Vollbild aus" : "Vollbild"; });
  $("ton").after(knopf);
}
