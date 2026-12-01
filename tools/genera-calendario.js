// Genera i file .ics (uno per giorno + uno con tutte le feste) nella cartella ics/
// Uso: node tools/genera-calendario.js
const fs = require("fs");
const path = require("path");
const { DAYS, icsName } = require("../js/data.js");

const out = path.join(__dirname, "..", "ics");
fs.mkdirSync(out, { recursive: true });

const pad = n => String(n).padStart(2, "0");
const ymd = dt => `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}`;
const esc = s => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");

// righe lunghe spezzate a max 73 byte UTF-8 (lo standard ne vuole ≤ 75), senza rompere emoji o accenti
const fold = line => {
  const parts = [];
  let cur = "", bytes = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > 73) { parts.push(cur); cur = " "; bytes = 1; }
    cur += ch; bytes += b;
  }
  parts.push(cur);
  return parts.join("\r\n");
};

function vevent(day) {
  const date = new Date(...day.d);
  const next = new Date(date); next.setDate(date.getDate() + 1);
  const timed = day.items.find(([t]) => t);
  const desc = day.items.map(([t, text, tbd]) => `${t ? t + " – " : "• "}${text}${tbd ? " (" + tbd + ")" : ""}`).join("\n");
  const lines = [
    "BEGIN:VEVENT",
    `UID:${ymd(date)}-famiglia-russo-natale@natale.local`,
    `DTSTAMP:${stamp}`,
  ];
  if (timed) {
    const [h, m] = timed[0].split(":");
    lines.push(`DTSTART:${ymd(date)}T${h}${m}00`, `DTEND:${ymd(date)}T230000`);
  } else {
    lines.push(`DTSTART;VALUE=DATE:${ymd(date)}`, `DTEND;VALUE=DATE:${ymd(next)}`);
  }
  lines.push(
    `SUMMARY:${esc(`🎄 ${day.title} – Famiglia Russo`)}`,
    `DESCRIPTION:${esc(desc)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(day.title)}`,
    timed ? "TRIGGER:-PT2H" : "TRIGGER:-PT15H",   // 2 ore prima / alle 9 del giorno prima
    "END:VALARM",
    "END:VEVENT",
  );
  return lines;
}

const wrap = events => [
  "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Famiglia Russo//Natale 2026//IT",
  "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Natale Famiglia Russo",
  ...events.flat(), "END:VCALENDAR",
].map(fold).join("\r\n") + "\r\n";

for (const day of DAYS) fs.writeFileSync(path.join(out, icsName(day)), wrap([vevent(day)]));
fs.writeFileSync(path.join(out, "natale-tutte-le-feste.ics"), wrap(DAYS.map(vevent)));
console.log(`Creati ${DAYS.length + 1} file in ${out}`);
