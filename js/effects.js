// ===== Effetti: paesaggio, luci, neve, scintille, Jingle Bells =====
const rnd = (a, b) => a + Math.random() * (b - a);
const GOLDS = ["#ecd5a0", "#cfa862", "#fff7e4", "#f2c98f"];

addEventListener("scroll", () => {
  document.documentElement.style.setProperty("--sy", Math.min(scrollY, 1400));
}, { passive: true });

// ----- Stelle -----
(() => {
  let h = "";
  const n = innerWidth < 640 ? 70 : 150;
  for (let i = 0; i < n; i++) {
    h += `<i style="left:${rnd(0, 100).toFixed(2)}%;top:${rnd(0, 100).toFixed(2)}%;--s:${rnd(1, 2.4).toFixed(1)}px;--t:${rnd(2.5, 6).toFixed(1)}s;--d:${rnd(-6, 0).toFixed(1)}s;opacity:${rnd(.4, 1).toFixed(2)}"></i>`;
  }
  document.getElementById("stars").innerHTML = h;
})();

// ----- Montagne lontane e bosco di abeti -----
(() => {
  let d = "M0 400 L0 250";
  for (let x = 0; x <= 1440; x += 120) {
    const y = rnd(120, 240), cx = x + 60;
    d += ` Q${cx} ${y - rnd(20, 60)} ${x + 120} ${y}`;
  }
  document.getElementById("far-path").setAttribute("d", d + " L1440 400 Z");

  let m = "M0 400 L0 300";
  for (let x = 0; x < 1440;) {
    const base = 290 + Math.sin(x / 210) * 22 + Math.sin(x / 90) * 6;
    const w = rnd(7, 14), h = rnd(35, 95);
    m += ` L${(x - w).toFixed(0)} ${base.toFixed(0)} L${x.toFixed(0)} ${(base - h).toFixed(0)} L${(x + w).toFixed(0)} ${base.toFixed(0)}`;
    x += rnd(10, 26);
  }
  document.getElementById("mid-path").setAttribute("d", m + " L1440 300 L1440 400 Z");
})();

// ----- Villaggio con finestre accese -----
(() => {
  const n = Math.max(5, Math.round(innerWidth / 120));
  let h = "";
  for (let i = 0; i < n; i++) {
    const x = (i + rnd(0.15, 0.85)) / n * 100;
    h += `<span class="house" style="--x:${x.toFixed(1)}%;--w:${rnd(24, 42).toFixed(0)}px;--b:${rnd(0, 16).toFixed(0)}px"><i style="--f:${rnd(3, 7).toFixed(1)}s"></i><i style="--f:${rnd(3, 7).toFixed(1)}s"></i></span>`;
  }
  document.getElementById("village").innerHTML = h;
})();

// ----- Ghirlande di luci calde -----
const WARM = ["#ffd98a", "#ffc66b", "#fff0c4", "#f7b26a"];
function buildGarland(el) {
  if (!el) return;
  const W = el.clientWidth, H = el.clientHeight, small = W < 640;
  const swags = Math.max(2, Math.round(W / (small ? 180 : 280)));
  const sw = W / swags, top = 4, sag = small ? 22 : 32, per = small ? 5 : 7;
  let d = "", b = "", k = 0;
  for (let s = 0; s < swags; s++) {
    const x0 = s * sw, x1 = x0 + sw, cx = x0 + sw / 2, cy = top + sag * 2;
    d += `M${x0} ${top} Q${cx} ${cy} ${x1} ${top} `;
    for (let j = 1; j <= per; j++) {
      const t = j / (per + 1), u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const y = u * u * top + 2 * u * t * cy + t * t * top;
      const a = Math.atan2(2 * u * (cy - top) + 2 * t * (top - cy), 2 * u * (cx - x0) + 2 * t * (x1 - cx)) * 108 / Math.PI;
      b += `<i class="bulb" style="left:${x.toFixed(1)}px;top:${(y + 2).toFixed(1)}px;--c:${WARM[k % 4]};--a:${a.toFixed(1)}deg;--d:${rnd(-3.2, 0).toFixed(2)}s"></i>`;
      k++;
    }
  }
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/></svg>${b}`;
}
const garlands = [document.getElementById("garland"), document.getElementById("garland2")];
garlands.forEach(buildGarland);
let gT;
addEventListener("resize", () => { clearTimeout(gT); gT = setTimeout(() => garlands.forEach(buildGarland), 200); });

// ----- Neve (con profondità) e scintille -----
const cv = document.getElementById("snow"), ctx = cv.getContext("2d");
const cv2 = document.getElementById("sparks"), ctx2 = cv2.getContext("2d");
let W = 0, H = 0, flakes = [], parts = [], blizzard = false, wind = 0, windT = 0;
// intensità 0 = neve leggera, 1 = bufera; "level" la insegue lentamente → tutto cambia in dissolvenza
let level = 0;

const sprite = document.createElement("canvas");
sprite.width = sprite.height = 64;
{
  const g = sprite.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,252,244,1)");
  r.addColorStop(0.4, "rgba(255,250,240,.85)");
  r.addColorStop(1, "rgba(255,250,240,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
}
function flake(f, scatter) {
  const z = Math.random() ** 1.6;                // molti lontani, pochi vicini
  const bokeh = Math.random() < 0.05;
  return Object.assign(f || {}, {
    x: rnd(0, W), y: scatter ? rnd(0, H) : rnd(-60, -10), z, bokeh,
    r: bokeh ? rnd(7, 12) : 0.8 + z * 3, vy: bokeh ? rnd(1.2, 1.8) : 0.3 + z * 1.1,
    a: bokeh ? 0.18 : 0.45 + z * 0.5, ph: rnd(0, 6.28), sw: rnd(0.3, 0.9),
  });
}
const baseCount = () => Math.round(Math.min(240, Math.max(80, W * H / 8000)));
// Aggiunge o toglie fiocchi poco per volta: i nuovi compaiono in dissolvenza, i vecchi svaniscono.
function balance(dt) {
  const want = Math.round(baseCount() * (1 + 1.4 * level));
  let alive = 0;
  for (const f of flakes) if (f.dir >= 0) alive++;
  const step = Math.max(1, Math.round(4 * dt));
  if (alive < want) {
    for (let i = 0; i < Math.min(step, want - alive); i++) {
      const f = flake(null, true); f.o = 0; f.dir = 1; flakes.push(f);
    }
  } else if (alive > want) {
    let k = Math.min(step, alive - want);
    for (let i = flakes.length - 1; i >= 0 && k > 0; i--) if (flakes[i].dir >= 0) { flakes[i].dir = -1; k--; }
  }
}
function sync() {   // riempimento iniziale (già visibile)
  const n = baseCount();
  while (flakes.length < n) { const f = flake(null, true); f.o = 1; f.dir = 0; flakes.push(f); }
}
function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  for (const [c, x] of [[cv, ctx], [cv2, ctx2]]) { c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
  sync();
}
function star(c, r) {
  c.beginPath();
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.closePath();
}
function burst(x, y, n = 26, p = 1) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.283), s = rnd(1, 4.5) * p;
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.2, g: 0.06, life: 0, max: rnd(45, 85), size: rnd(2.5, 6), color: GOLDS[i % 4], rot: rnd(0, 6.28), vr: rnd(-.15, .15), round: i % 3 === 0 });
  }
}
function sparkle(x, y) {
  parts.push({ x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: rnd(-.3, .3), vy: rnd(.2, .6), g: 0.005, life: 0, max: rnd(30, 50), size: rnd(2, 4), color: GOLDS[Math.random() * 4 | 0], rot: 0, vr: .05 });
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(2.5, (now - last) / 16.67); last = now;
  ctx.clearRect(0, 0, W, H); ctx2.clearRect(0, 0, W, H);
  level += ((blizzard ? 1 : 0) - level) * 0.012 * dt;      // transizione morbida (~3-4 s)
  balance(dt);
  wind += (windT + 2.2 * level - wind) * 0.02;
  const sp = 1 + 0.9 * level;
  for (let i = flakes.length - 1; i >= 0; i--) {
    const f = flakes[i];
    if (f.dir) {
      f.o += f.dir * 0.012 * dt;
      if (f.o >= 1) { f.o = 1; f.dir = 0; }
      else if (f.o <= 0) { flakes.splice(i, 1); continue; }
    }
    f.ph += 0.018 * dt;
    f.y += f.vy * sp * dt;
    f.x += (Math.sin(f.ph) * f.sw + wind * (0.35 + f.z)) * dt;
    if (f.y > H + 30 || f.x < -40 || f.x > W + 40) {
      flake(f, false);
      if (Math.abs(wind) > 0.6 && Math.random() < 0.5) { f.x = wind > 0 ? -20 : W + 20; f.y = rnd(0, H * 0.7); }
    }
    const s = f.r * 4;
    ctx.globalAlpha = f.a * f.o;
    ctx.drawImage(sprite, f.x - s / 2, f.y - s / 2, s, s);
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life += dt;
    if (p.life >= p.max) { parts.splice(i, 1); continue; }
    p.vx *= 0.98; p.vy = p.vy * 0.98 + p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    ctx2.save();
    ctx2.globalAlpha = 1 - p.life / p.max;
    ctx2.translate(p.x, p.y); ctx2.rotate(p.rot);
    ctx2.fillStyle = p.color; ctx2.shadowColor = p.color; ctx2.shadowBlur = 10;
    if (p.round) { ctx2.beginPath(); ctx2.arc(0, 0, p.size * 0.35, 0, 6.283); ctx2.fill(); }
    else { star(ctx2, p.size); ctx2.fill(); }
    ctx2.restore();
  }
  requestAnimationFrame(frame);
}
resize();
addEventListener("resize", resize);
requestAnimationFrame(frame);

let lx = 0, ly = 0, lt = 0;
addEventListener("pointermove", e => {
  windT = (e.clientX / W - 0.5) * 1.4;
  if (e.pointerType !== "mouse") return;
  const t = performance.now(), dx = e.clientX - lx, dy = e.clientY - ly;
  if (dx * dx + dy * dy > 120 && t - lt > 45) { sparkle(e.clientX, e.clientY); lx = e.clientX; ly = e.clientY; lt = t; }
}, { passive: true });
addEventListener("pointerdown", e => burst(e.clientX, e.clientY));

// ----- Bufera -----
const snowBtn = document.getElementById("btn-snow");
snowBtn.addEventListener("click", () => {
  blizzard = !blizzard;
  snowBtn.setAttribute("aria-pressed", String(blizzard));
  snowBtn.title = blizzard ? "Neve leggera" : "Bufera di neve";
});

// ----- Jingle Bells (campanelle sintetizzate) -----
const NOTES = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
const SONG = "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2";
let audio = null, playing = false;
function bell(f, t, d, out) {
  [[1, 0.55, "sine"], [2.01, 0.16, "sine"], [3.02, 0.06, "triangle"]].forEach(([m, g, type]) => {
    const o = audio.createOscillator(), v = audio.createGain();
    o.type = type; o.frequency.value = f * m;
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(g, t + 0.01);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d * 1.7);
    o.connect(v).connect(out); o.start(t); o.stop(t + d * 1.7 + 0.05);
  });
}
const bellBtn = document.getElementById("btn-bell");
bellBtn.addEventListener("click", () => {
  if (playing) return;
  playing = true; bellBtn.classList.add("playing");
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const out = audio.createGain(); out.gain.value = 0.18; out.connect(audio.destination);
  const beat = 0.24, start = audio.currentTime + 0.05;
  let t = start;
  const r = bellBtn.getBoundingClientRect();
  for (const tok of SONG.split(" ")) {
    const d = parseFloat(tok.slice(1)) * beat;
    bell(NOTES[tok[0]], t, Math.max(d, 0.35), out);
    setTimeout(() => burst(r.left + r.width / 2, r.top + r.height / 2, 5, 0.5), (t - start) * 1000);
    t += d;
  }
  setTimeout(() => { playing = false; bellBtn.classList.remove("playing"); }, (t - start) * 1000 + 400);
});
