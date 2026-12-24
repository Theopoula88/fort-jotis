// Merkt sich die Punkte jeder Szene, solange das Fenster offen ist. Bei "Los geht's" beginnt alles wieder bei null.
const Punktestand = {
  lesen() { try { return JSON.parse(sessionStorage.getItem("western-punkte")) ?? {}; } catch { return {}; } },
  merken(szene, punkte) { try { sessionStorage.setItem("western-punkte", JSON.stringify({ ...this.lesen(), [szene]: punkte })); } catch { /* Dann zählt nur die laufende Szene. */ } },
  loeschen() { try { sessionStorage.removeItem("western-punkte"); } catch { /* nichts zu tun */ } },
  // Summe aller Szenen, auf Wunsch ohne die laufende
  summe(ohne) { return Object.entries(this.lesen()).reduce((s, [name, p]) => name === ohne ? s : s + p, 0); },
};
