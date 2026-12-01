// ===== Programma delle feste (unica fonte dei dati) =====
// Dopo una modifica, rigenera i file del calendario con:  node tools/genera-calendario.js
const DAYS = [
  { d: [2026, 11, 7], label: "Si comincia", title: "Vigilia", icon: "candle", items: [
    ["", "Cena dalla nonna con spaghetti aglio e olio"],
    ["", "Apertura delle danze con i giochi della tradizione"],
  ]},
  { d: [2026, 11, 8], label: "Gita in città", title: "Immacolata", icon: "sparkle", items: [
    ["12:30", "Visita della città vecchia con il cicerone"],
    ["13:30", "Pranzo alla “Locanda di San Giuseppe”"],
    ["", "Passeggiata per le vie del centro tra le luminarie"],
    ["", "Ritorno alla base per una partita a carte"],
    ["", "Cena con aperitivo e stuzzichini"],
  ]},
  { d: [2026, 11, 19], label: "Compleanno", title: "Manu e Zia Rosa", icon: "cake", bday: true, items: [
    ["", "Pizza per tutti"],
  ]},
  { d: [2026, 11, 24], label: "Aspettando la mezzanotte", title: "Vigilia di Natale", icon: "star", items: [
    ["", "Cena a buffet"],
  ]},
  { d: [2026, 11, 25], label: "Il giorno più atteso", title: "Natale", icon: "tree", feature: true, items: [
    ["", "Outfit natalizio per tutti"],
    ["", "Pranzo by Nonna"],
    ["", "Foto di famiglia, canti di Natale, poesie e tombolate alternative"],
    ["", "Pomeriggio con Babbo Natale"],
    ["", "Cena con il buffet residuo"],
  ]},
  { d: [2026, 11, 26], label: "La festa continua", title: "Santo Stefano", icon: "bowl", items: [
    ["", "Pranzo by Nonna con il brodo della tradizione"],
    ["", "Cena: aperitivo e Ciobar"],
  ]},
  { d: [2026, 11, 28], label: "Compleanno", title: "Zio Tonio", icon: "gift", bday: true, items: [
    ["", "Cena in cui ognuno porta qualcosa di buono che inizi con l’iniziale del proprio nome"],
  ]},
  { d: [2026, 11, 31], label: "L’ultima sera dell’anno", title: "Vigilia di Capodanno", icon: "glasses", items: [
    ["", "Il cenone by Nonna"],
  ]},
  { d: [2027, 0, 1], label: "Anno nuovo", title: "Capodanno", icon: "firework", items: [
    ["", "Pranzo fuori", "da definire"],
    ["", "Cena con dolci e dolcetti"],
  ]},
];

// Nome del file .ics di un giorno, es. "natale-2026-12-07.ics"
const icsName = d => `natale-${d.d[0]}-${String(d.d[1] + 1).padStart(2, "0")}-${String(d.d[2]).padStart(2, "0")}.ics`;

if (typeof module !== "undefined") module.exports = { DAYS, icsName };
