// ===== Sito: timeline, barra, countdown (dati in js/data.js) =====
const days = DAYS;

const fmt = o => new Intl.DateTimeFormat("it-IT", o);
const fWeek = fmt({ weekday: "long" }), fMonthY = fmt({ month: "long", year: "numeric" }), fFull = fmt({ day: "numeric", month: "long" });
const fShort = fmt({ month: "short" });
const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
days.forEach(d => { d.date = new Date(...d.d); d.t = d.date.getTime(); });
const nextDay = days.find(d => d.t > today);
const todayDay = days.find(d => d.t === today);

// ===== Timeline =====
const tl = document.getElementById("timeline");
const nav = document.getElementById("days");
let lastMonth = "";
// Su iPhone/iPad il link al file .ics apre direttamente "Aggiungi al calendario";
// sugli altri dispositivi il file viene scaricato e si apre con l'app calendario.
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const calAttr = day => isIOS ? "" : `download="${icsName(day)}"`;
let html = "", navHtml = "";

days.forEach((day, i) => {
  const month = fMonthY.format(day.date);
  if (month !== lastMonth) {
    const [m, y] = month.split(" ");
    html += `<h3 class="month">${m} <small>${y}</small></h3>`;
    lastMonth = month;
  }
  const status = day.t < today ? "done" : day.t === today ? "today" : day === nextDay ? "next" : "";
  const tag = { done: '<span class="tag done">Festeggiato</span>', today: '<span class="tag today">Oggi</span>', next: '<span class="tag">Prossimo</span>' }[status] || "";
  const cls = ["day", status, day.bday && "bday", day.feature && "feature"].filter(Boolean).join(" ");
  const items = day.items.map(([time, text, tbd]) => `
      <li>${time ? `<span class="t">${time}</span>` : '<span class="dot"></span>'}<span>${text}${tbd ? `<span class="tbd">— ${tbd}</span>` : ""}</span></li>`).join("");

  html += `
  <section class="${cls}" id="giorno-${i}">
    <div class="when"><span class="num">${day.date.getDate()}</span><span class="wd">${fWeek.format(day.date)}</span></div>
    <div class="rail"><span class="node"></span></div>
    <article class="card">
      <div class="card-top">
        <span class="icon"><svg><use href="#i-${day.icon}"/></svg></span>
        <div><p class="label">${day.label}</p><h3>${day.title}</h3></div>
        ${tag}
      </div>
      <ul class="items">${items}</ul>
      <div class="card-foot">
        <a class="cal-btn" href="ics/${icsName(day)}" ${calAttr(day)}>
          <svg><use href="#i-cal"/></svg>Aggiungi al calendario
        </a>
      </div>
    </article>
  </section>`;

  navHtml += `<a href="#giorno-${i}" class="${status === "done" ? "done" : ""}"><b>${day.date.getDate()}</b>${fShort.format(day.date).replace(".", "")}</a>`;
});
tl.innerHTML = html;
nav.innerHTML = navHtml;

const allBtn = document.getElementById("cal-all");
if (allBtn && !isIOS) allBtn.setAttribute("download", "natale-tutte-le-feste.ics");

// ===== Scroll fluido per tutti i link interni (sempre, anche con "riduci animazioni") =====
const bar = document.querySelector(".bar");
function smoothScrollTo(y, duration) {
  const start = scrollY, dist = y - start;
  if (Math.abs(dist) < 2) return;
  duration = duration || Math.min(1400, Math.max(550, Math.abs(dist) * 0.45));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const t0 = performance.now();
  let stop = false;
  const cancel = () => { stop = true; };
  addEventListener("wheel", cancel, { once: true, passive: true });
  addEventListener("touchstart", cancel, { once: true, passive: true });
  (function step(now) {
    if (stop) return;
    const p = Math.min(1, (now - t0) / duration);
    scrollTo(0, start + dist * ease(p));
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href").slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!target && id !== "top") return;
  e.preventDefault();
  const offset = id === "top" ? 0 : bar.offsetHeight + 18;
  const y = id === "top" ? 0 : target.getBoundingClientRect().top + scrollY - offset;
  smoothScrollTo(Math.max(0, y));
  history.replaceState(null, "", "#" + id);
});

// ===== Ingresso hero =====
document.querySelectorAll(".hero .reveal").forEach((el, i) => el.style.setProperty("--i", i));
const ready = () => requestAnimationFrame(() => document.body.classList.add("ready"));
(document.fonts ? document.fonts.ready : Promise.resolve()).then(ready);
setTimeout(ready, 1200);

// ===== Comparsa allo scroll =====
const sections = [...document.querySelectorAll(".day")];
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.15 });
sections.forEach(s => io.observe(s));

// ===== Giorno attivo nella barra =====
const links = [...nav.querySelectorAll("a")];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  links.forEach(a => a.classList.toggle("active", a.hash === "#" + e.target.id));
  const a = links.find(l => l.hash === "#" + e.target.id);
  if (a) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
}), { rootMargin: "-40% 0px -55% 0px" });
sections.forEach(s => spy.observe(s));

// ===== Countdown =====
if (todayDay) {
  const n = document.getElementById("today-note");
  n.textContent = `Oggi si festeggia: ${todayDay.title}`;
  n.hidden = false;
}
if (nextDay) {
  document.getElementById("count").hidden = false;
  document.getElementById("count-name").textContent = `${nextDay.title} · ${fFull.format(nextDay.date)}`;
  const timed = nextDay.items.find(([t]) => t);
  const target = new Date(nextDay.date);
  if (timed) target.setHours(...timed[0].split(":").map(Number));
  const set = (id, v) => {
    const el = document.getElementById(id);
    v = String(v);
    if (el.textContent === v) return;
    el.textContent = v;
    el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
  };
  const tick = () => {
    const ms = target - new Date();
    if (ms <= 0) { location.reload(); return; }
    let s = Math.floor(ms / 1000);
    set("cd-d", Math.floor(s / 86400)); s %= 86400;
    set("cd-h", String(Math.floor(s / 3600)).padStart(2, "0")); s %= 3600;
    set("cd-m", String(Math.floor(s / 60)).padStart(2, "0"));
    set("cd-s", String(s % 60).padStart(2, "0"));
  };
  tick(); setInterval(tick, 1000);
}
