// Hier steht für jede Szene, wo etwas passiert. Alle Angaben sind Bildpunkte im Hintergrundbild (1536 x 1024).
// plaetze:    Punkt am Boden (x, y) und Größe (h) der Pappaufsteller
// sachen:     Dinge, die man treffen kann (Mitte und halbe Größe). dunkel = geht aus oder zerbricht, sonst bleibt ein Loch
// geschuetzt: wer hier trifft, bekommt Punktabzug
// held:       Lage und Größe des Cowboys in Prozent, nachLinks = er zielt nach links
// vorne:      Bildteile, hinter denen Gauner stehen (Lage, Breite b, Höhe h, ebene = wie weit vorne)
// tuer:       auf diesem Platz geht die Schwingtür auf
// freundFrei: so viele Sekunden vor Schluss kommt der sechste Gauner dazu (0 = von Anfang an dabei)
const SZENEN = {
  "hinter-gittern": {
    bild: "sheriff-innen", freundFrei: 36, freundPlatz: { x: 905, y: 690, h: 305 },
    held: { links: 25, hoehe: 68 },
    plaetze: [
      { x: 900, y: 610, h: 275 }, { x: 910, y: 745, h: 325 }, { x: 1085, y: 748, h: 325 },
      { x: 1257, y: 752, h: 325 }, { x: 1429, y: 756, h: 325 },
    ],
    sachen: [
      { x: 569, y: 95, rx: 36, ry: 68, farbe: "#ffe9a8", dunkel: true },
      { x: 1240, y: 95, rx: 36, ry: 68, farbe: "#ffe9a8", dunkel: true },
      { x: 833, y: 262, rx: 26, ry: 48, farbe: "#ffe9a8", dunkel: true },
      { x: 437, y: 335, rx: 24, ry: 68, farbe: "#ffe9a8", dunkel: true },
      { x: 392, y: 160, rx: 57, ry: 57, farbe: "#f3ead6", dunkel: true },
      { x: 414, y: 588, rx: 28, ry: 27, farbe: "#f3ead6", dunkel: true },
    ],
    geschuetzt: [
      { x: 240, y: 490, rx: 130, ry: 125, warnung: "He! Nicht auf den Sheriff!" },
      { x: 1310, y: 495, rx: 145, ry: 70, warnung: "Pst! Der schläft doch nur!" },
    ],
  },
  "bankraub": {
    bild: "bank", freundFrei: 0,
    held: { links: 20.8, hoehe: 64 },
    plaetze: [
      { x: 800, y: 645, h: 265 }, { x: 565, y: 214, h: 185 }, { x: 965, y: 214, h: 185 },
      { x: 255, y: 590, h: 265 }, { x: 880, y: 785, h: 335 }, { x: 1185, y: 592, h: 250 },
    ],
    sachen: [
      { x: 760, y: 368, rx: 85, ry: 34, farbe: "#cfe3df", dunkel: true },
      { x: 1018, y: 445, rx: 46, ry: 85, farbe: "#cfe3df", dunkel: true },
      { x: 168, y: 642, rx: 40, ry: 38, farbe: "#6b4526" },
      { x: 1083, y: 608, rx: 26, ry: 23, farbe: "#4a3a30" },
      { x: 1318, y: 670, rx: 54, ry: 44, farbe: "#e8d3a0" },
    ],
    geschuetzt: [
      { x: 165, y: 830, rx: 155, ry: 190 }, { x: 410, y: 770, rx: 130, ry: 165 },
      { x: 1100, y: 760, rx: 112, ry: 155 }, { x: 1350, y: 835, rx: 185, ry: 195 },
      { x: 1290, y: 500, rx: 85, ry: 105 }, { x: 1455, y: 505, rx: 80, ry: 100 },
    ],
    warnung: "He! Nur auf die Gauner schießen!",
  },
  "schwingtuer": {
    bild: "saloon-aussen", freundFrei: 0,
    held: { links: 4.6, hoehe: 68 },
    vorne: [
      { bild: "saloon-tuer-innen", x: 717, y: 553, b: 110, h: 106, ebene: 1 },
      { bild: "saloon-fluegel-links", x: 715, y: 554, b: 57, h: 103, ebene: 700, fluegel: "links" },
      { bild: "saloon-fluegel-rechts", x: 772, y: 554, b: 58, h: 103, ebene: 700, fluegel: "rechts" },
      { bild: "saloon-gelaender", x: 490, y: 362, b: 558, h: 100, ebene: 470 },
      { bild: "dach-links", x: 0, y: 288, b: 490, h: 152, ebene: 440 },
      { bild: "dach-rechts", x: 1056, y: 276, b: 480, h: 164, ebene: 440 },
      { bild: "dach-saloon", x: 590, y: 94, b: 358, h: 146, ebene: 220 },
    ],
    plaetze: [
      { x: 772, y: 684, h: 168, tuer: true },
      { x: 592, y: 447, h: 180 }, { x: 772, y: 447, h: 180 }, { x: 950, y: 447, h: 180 },
      { x: 125, y: 412, h: 210 }, { x: 370, y: 390, h: 215 }, { x: 1180, y: 425, h: 210 }, { x: 1410, y: 378, h: 215 },
      { x: 690, y: 206, h: 195 }, { x: 860, y: 206, h: 195 },
      { x: 628, y: 756, h: 270 }, { x: 935, y: 756, h: 270 },
      { x: 1160, y: 760, h: 270 }, { x: 1410, y: 756, h: 270 },
    ],
    sachen: [
      { x: 32, y: 537, rx: 16, ry: 30, farbe: "#ffe9a8", dunkel: true },
      { x: 458, y: 537, rx: 16, ry: 30, farbe: "#ffe9a8", dunkel: true },
      { x: 649, y: 535, rx: 16, ry: 32, farbe: "#ffe9a8", dunkel: true },
      { x: 896, y: 535, rx: 16, ry: 32, farbe: "#ffe9a8", dunkel: true },
      { x: 1516, y: 537, rx: 16, ry: 30, farbe: "#ffe9a8", dunkel: true },
      { x: 1265, y: 550, rx: 17, ry: 52, farbe: "#c9483a" },
      { x: 548, y: 652, rx: 27, ry: 37, farbe: "#9a6a3c" },
      { x: 998, y: 654, rx: 24, ry: 34, farbe: "#9a6a3c" },
    ],
    geschuetzt: [],
  },
  "krawall": {
    bild: "saloon-innen", freundFrei: 0,
    held: { links: 18.9, hoehe: 62 },
    vorne: [
      { bild: "saloon-galerie", x: 282, y: 148, b: 868, h: 127, ebene: 300 },
      { bild: "saloon-theke", x: 486, y: 514, b: 414, h: 148, ebene: 600 },
    ],
    plaetze: [
      { x: 347, y: 250, h: 165 }, { x: 655, y: 250, h: 165 }, { x: 927, y: 250, h: 165 },
      { x: 612, y: 545, h: 215 }, { x: 1402, y: 425, h: 205 },
      { x: 825, y: 780, h: 300 }, { x: 985, y: 930, h: 345 }, { x: 785, y: 960, h: 350 },
    ],
    sachen: [
      { x: 437, y: 90, rx: 34, ry: 68, farbe: "#ffe9a8", dunkel: true },
      { x: 1085, y: 90, rx: 34, ry: 68, farbe: "#ffe9a8", dunkel: true },
      { x: 175, y: 300, rx: 22, ry: 46, farbe: "#ffe9a8", dunkel: true },
      { x: 480, y: 370, rx: 20, ry: 44, farbe: "#ffe9a8", dunkel: true },
      { x: 972, y: 370, rx: 20, ry: 44, farbe: "#ffe9a8", dunkel: true },
      { x: 560, y: 376, rx: 42, ry: 21, farbe: "#7fae8e", dunkel: true },
      { x: 560, y: 425, rx: 42, ry: 21, farbe: "#d9892b", dunkel: true },
      { x: 560, y: 473, rx: 42, ry: 21, farbe: "#7fae8e", dunkel: true },
      { x: 890, y: 376, rx: 42, ry: 21, farbe: "#7fae8e", dunkel: true },
      { x: 890, y: 425, rx: 42, ry: 21, farbe: "#d9892b", dunkel: true },
      { x: 890, y: 473, rx: 42, ry: 21, farbe: "#7fae8e", dunkel: true },
      { x: 672, y: 395, rx: 28, ry: 45, farbe: "#dfe8e4", dunkel: true },
    ],
    geschuetzt: [
      { x: 765, y: 450, rx: 78, ry: 78, warnung: "He! Lass den Wirt in Ruhe!" },
      { x: 125, y: 575, rx: 75, ry: 125 }, { x: 235, y: 530, rx: 95, ry: 92 },
      { x: 950, y: 545, rx: 60, ry: 95 }, { x: 1055, y: 595, rx: 95, ry: 165 },
      { x: 1150, y: 510, rx: 55, ry: 78 }, { x: 1240, y: 565, rx: 72, ry: 110 },
    ],
    warnung: "He! Die Gäste haben nichts getan!",
  },
  "bahnhof": {
    bild: "bahnhof", freundFrei: 0,
    held: { links: 65.8, hoehe: 62, nachLinks: true },
    vorne: [
      { bild: "bahnhof-kisten-hinten", x: 418, y: 510, b: 278, h: 192, ebene: 700 },
      { bild: "bahnhof-kisten-vorne", x: 630, y: 698, b: 212, h: 190, ebene: 890 },
    ],
    plaetze: [
      { x: 560, y: 650, h: 300 }, { x: 772, y: 850, h: 330 }, { x: 395, y: 505, h: 190 },
      { x: 480, y: 216, h: 155 }, { x: 890, y: 640, h: 290 }, { x: 945, y: 800, h: 330 },
      { x: 960, y: 445, h: 170 }, { x: 1060, y: 245, h: 165 }, { x: 1275, y: 250, h: 180 },
    ],
    sachen: [
      { x: 149, y: 355, rx: 52, ry: 57, farbe: "#f3ead6", dunkel: true },
      { x: 227, y: 350, rx: 18, ry: 42, farbe: "#ffe9a8", dunkel: true },
      { x: 606, y: 250, rx: 24, ry: 28, farbe: "#ffe9a8", dunkel: true },
      { x: 547, y: 215, rx: 18, ry: 22, farbe: "#d9a53a" },
      { x: 545, y: 578, rx: 72, ry: 32, farbe: "#c79a5f" },
      { x: 585, y: 780, rx: 52, ry: 62, farbe: "#c79a5f" },
      { x: 195, y: 915, rx: 150, ry: 85, farbe: "#c79a5f" },
    ],
    geschuetzt: [
      { x: 660, y: 875, rx: 75, ry: 90, warnung: "He! Nicht auf den Hund!" },
      { x: 1400, y: 500, rx: 105, ry: 105, warnung: "He! Nicht auf das Pferd!" },
      { x: 215, y: 625, rx: 125, ry: 185 }, { x: 350, y: 590, rx: 110, ry: 180 },
      { x: 1105, y: 440, rx: 45, ry: 88 }, { x: 1165, y: 445, rx: 45, ry: 82 },
    ],
    warnung: "He! Die Reisenden haben nichts getan!",
  },
  // Beim Duell stehen die Gegner auf den plaetzen in der Straße. An den verstecken tauchen Störenfriede auf, siehe duell.js.
  "duell": {
    bild: "strasse", freundFrei: 0, duell: true,
    held: { links: 4.6, hoehe: 68 },
    vorne: [
      { bild: "duell-ziegeldach", x: 425, y: 179, b: 137, h: 220, ebene: 310 },
      { bild: "duell-gruenes-dach", x: 552, y: 298, b: 94, h: 145, ebene: 402 },
      { bild: "duell-saloondach", x: 1127, y: 46, b: 409, h: 287, ebene: 330 },
      { bild: "duell-balkon", x: 1102, y: 291, b: 319, h: 138, ebene: 410 },
    ],
    plaetze: [
      { x: 800, y: 645, h: 210 }, { x: 900, y: 690, h: 280 }, { x: 1010, y: 735, h: 350 }, { x: 1150, y: 785, h: 420 },
    ],
    verstecke: [
      { x: 485, y: 300, h: 190 }, { x: 602, y: 400, h: 175 },
      { x: 1175, y: 312, h: 190 }, { x: 1370, y: 185, h: 170 }, { x: 1480, y: 210, h: 175 },
      { x: 1165, y: 405, h: 160 }, { x: 1262, y: 382, h: 165 }, { x: 1370, y: 365, h: 170 },
      { x: 1288, y: 612, h: 170 }, { x: 1105, y: 612, h: 150 }, { x: 1440, y: 765, h: 280 },
      { x: 640, y: 625, h: 150 }, { x: 735, y: 585, h: 95 },
    ],
    sachen: [
      { x: 240, y: 150, rx: 36, ry: 45, farbe: "#e0b33c" },
      { x: 1161, y: 471, rx: 16, ry: 29, farbe: "#ffe9a8", dunkel: true },
      { x: 1373, y: 455, rx: 18, ry: 32, farbe: "#ffe9a8", dunkel: true },
      { x: 1478, y: 495, rx: 40, ry: 62, farbe: "#cfe3df", dunkel: true },
    ],
    geschuetzt: [],
  },
  // Das Finale: Jeder Gauner muss mehrmals getroffen werden, siehe finale.js.
  "schlucht": {
    bild: "schlucht", freundFrei: 0,
    held: { links: 68, hoehe: 62, nachLinks: true },
    vorne: [
      { bild: "schlucht-wagen", x: 18, y: 271, b: 571, h: 397, ebene: 650 },
      { bild: "schlucht-zackenstein", x: 598, y: 359, b: 184, h: 194, ebene: 560 },
      { bild: "schlucht-brocken", x: 798, y: 412, b: 125, h: 79, ebene: 490 },
      { bild: "schlucht-stein-hinten", x: 1024, y: 380, b: 119, h: 73, ebene: 452 },
      { bild: "schlucht-platte", x: 1032, y: 468, b: 203, h: 95, ebene: 562 },
      { bild: "schlucht-flachstein", x: 0, y: 732, b: 488, h: 231, ebene: 962 },
    ],
    plaetze: [
      { x: 308, y: 600, h: 350 }, { x: 590, y: 645, h: 300 }, { x: 230, y: 870, h: 370 },
      { x: 240, y: 145, h: 140 }, { x: 555, y: 265, h: 135 },
      { x: 708, y: 520, h: 250 }, { x: 860, y: 470, h: 160 }, { x: 1085, y: 440, h: 140 }, { x: 1120, y: 535, h: 175 },
      { x: 880, y: 625, h: 230 }, { x: 780, y: 780, h: 350 }, { x: 590, y: 900, h: 410 }, { x: 930, y: 930, h: 410 },
    ],
    sachen: [
      { x: 160, y: 335, rx: 62, ry: 48, farbe: "#8a5b33" },
      { x: 440, y: 393, rx: 58, ry: 40, farbe: "#8a5b33" },
      { x: 378, y: 665, rx: 72, ry: 32, farbe: "#8a5b33" },
    ],
    geschuetzt: [],
  },
  // Das Bonusspiel: Dosen, Rosen und Zielscheibe stehen in schiessbude.js.
  "schiessbude": {
    bild: "schiessbude-leer", freundFrei: 0, plaetze: [],
    sachen: [
      { x: 112, y: 395, rx: 22, ry: 52, farbe: "#ffe9a8", dunkel: true },
      { x: 1445, y: 395, rx: 22, ry: 52, farbe: "#ffe9a8", dunkel: true },
    ],
    geschuetzt: [
      { x: 200, y: 450, rx: 75, ry: 65, warnung: "He! Nicht auf den Budenmann!" },
      { x: 200, y: 630, rx: 155, ry: 145, warnung: "He! Nicht auf den Budenmann!" },
      { x: 210, y: 865, rx: 120, ry: 115 }, { x: 465, y: 860, rx: 130, ry: 115 },
    ],
    warnung: "He! Die Kinder spielen doch nur!",
  },
};
