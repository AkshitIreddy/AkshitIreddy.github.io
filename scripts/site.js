(() => {
  const $ = (s) => document.querySelector(s);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let still = reduced.matches;

  /* One clock for everything drawn on canvas: 30 frames a second, and only what is on screen. */
  const scenes = [];
  const fit = (c) => {
    const k = Math.min(devicePixelRatio || 1, 1.75), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    const g = c.getContext("2d");
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w, h);
    return [g, w, h];
  };
  let clock = 0, last = 0, running = false;
  const drawAll = () => scenes.forEach((s) => s.seen && s.draw(clock));
  const tick = (now) => {
    if (still || document.hidden || !scenes.some((s) => s.seen)) { running = false; return; }
    clock += Math.min(now - last, 60) / 1000;
    last = now;
    drawAll();
    setTimeout(() => requestAnimationFrame(tick), Math.max(0, now + 24 - performance.now())); // a frame is only asked for when it is due
  };
  const wake = () => { if (still) drawAll(); else if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
  const watch = new IntersectionObserver((all) => { all.forEach((e) => { scenes.find((s) => s.el === e.target).seen = e.isIntersecting; }); wake(); });
  // everything else that moves waits too while its part of the page is off screen
  const rest = new IntersectionObserver((all) => all.forEach((e) => e.target.classList.toggle("is-away", !e.isIntersecting)));
  document.querySelectorAll("section").forEach((el) => rest.observe(el));
  const scene = (el, draw) => {
    // drawn at once, without waiting for the browser to report what is on screen
    const box = el.getBoundingClientRect();
    scenes.push({ el, draw, seen: box.top < innerHeight && box.bottom > 0 });
    if (scenes.at(-1).seen) draw(clock);
    else setTimeout(() => draw(clock), 300); // the first screen goes first
    watch.observe(el);
    wake();
  };
  addEventListener("resize", () => scenes.forEach((s) => s.draw(clock)));
  document.addEventListener("visibilitychange", wake);

  const setStill = (on) => {
    still = on;
    document.documentElement.classList.toggle("is-still", on);
    const b = $("[data-pause]");
    b.setAttribute("aria-pressed", on);
    b.textContent = on ? "Play motion" : "Pause motion";
    wake();
  };
  $("[data-pause]").addEventListener("click", () => setStill(!still));
  reduced.addEventListener("change", () => setStill(reduced.matches));
  if (still) setStill(true);

  const bar = $(".topbar");
  const stick = () => bar.classList.toggle("is-stuck", scrollY > innerHeight * 0.5);
  addEventListener("scroll", stick, { passive: true });
  stick();

  /* The voice: syllables, with a breath between phrases. t in seconds, back comes 0 to 1. */
  const speech = (t) => {
    if (t < 0) return 0;
    const phrase = Math.max(0, Math.sin(t * 0.9)) ** 0.4;
    return phrase * (0.25 + 0.75 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 3.1 + 1)));
  };

  /* Hero: the pair on the ledge talk, and what they say rolls out through the mountains. */
  const LAYERS = [
    { c: "#e9824d", y: 0.475, a: 0.075, f: 1.6, v: 0.085 },
    { c: "#d35a3e", y: 0.55, a: 0.07, f: 2.1, v: 0.075 },
    { c: "#ac3b3d", y: 0.645, a: 0.06, f: 2.6, v: 0.06, tree: 11, dark: "#93303a" },
    { c: "#7c2840", y: 0.72, a: 0.05, f: 3.1, v: 0.045, tree: 20, dark: "#651f39" },
    { c: "#4d1c3c", y: 0.81, a: 0.045, f: 3.4, v: 0.026, tree: 34, dark: "#3b1634" },
    { c: "#2a1433", y: 0.93, a: 0.03, f: 2.8, v: 0, tree: 54, dark: "#1d0c26" },
  ];
  const peak = (x) => 1 - Math.abs((((x % 2) + 2) % 2) - 1) * 2;
  const land = (x, l, i) => peak(x * l.f + i * 0.73) * 0.62 + peak(x * l.f * 2.7 + i * 1.9) * 0.26 + Math.sin(x * l.f * 9 + i) * 0.1;
  const wind = { x: 0.5, power: 0 };
  $(".hero").addEventListener("pointermove", (e) => { wind.x = e.clientX / innerWidth; wind.power = Math.min(1, wind.power + 0.06); });
  scene($("[data-hills]"), (t) => {
    const [g, w, h] = fit($("[data-hills]"));
    const lift = w < 640 ? 0.115 : 0, narrow = Math.min(1, Math.max(0.35, w / 1300));
    const wide = w / Math.max(h, 1), step = Math.max(6, w / 220);
    wind.power *= 0.965;
    LAYERS.forEach((l, i) => {
      const at = (px) => {
        const x = px / w, far = Math.abs(x - 0.8);
        const voice = speech(t + 2 - far * 2.2 - i * 0.12) * Math.exp(-far * 1.1) * (0.35 + 0.65 * Math.abs(Math.sin(x * 19 * narrow * l.f + i)));
        const near = wind.power * Math.exp(-(((x - wind.x) * 7) ** 2)) * (0.5 + 0.5 * Math.sin(t * 7 - Math.abs(x - wind.x) * 40));
        return h * (l.y - (l.v ? (i ? lift : lift * 0.55) : 0) - land(x * wide * 0.62, l, i) * l.a - (voice + near) * l.v);
      };
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w + step; x += step) g.lineTo(x, at(x));
      g.lineTo(w, h);
      g.fillStyle = l.c;
      g.fill();
      if (!l.tree) return;
      g.fillStyle = l.dark;
      g.beginPath();
      const size = l.tree * Math.min(1.1, Math.max(0.6, h / 900));
      for (let k = 0; k * size * 0.62 < w; k++) {
        const roll = Math.abs(Math.sin(k * 127.1 + i * 31.7) * 43758.5) % 1;
        if (roll < 0.42) continue;
        const x = (k + roll) * size * 0.62, y = at(x) + size * 0.24, s = size * (0.6 + roll * 0.6), b = s * 0.21;
        g.moveTo(x, y - s);
        g.lineTo(x + b, y - s * 0.52); g.lineTo(x + b * 0.5, y - s * 0.52); g.lineTo(x + b * 1.5, y);
        g.lineTo(x - b * 1.5, y); g.lineTo(x - b * 0.5, y - s * 0.52); g.lineTo(x - b, y - s * 0.52);
      }
      g.fill();
    });
  });

  /* Lake: a voice on the shore, and its reflection, which gets closer the more it hears. */
  const learn = $("[data-learn]");
  scene($("[data-lake]"), (t) => {
    const [g, w, h] = fit($("[data-lake]"));
    const n = Math.round(Math.min(150, w / 9)), gap = w / n, mid = h * 0.5, know = learn.value / 100;
    const water = g.createLinearGradient(0, mid, 0, h);
    water.addColorStop(0, "#4a2258");
    water.addColorStop(1, "#2a1433");
    g.fillStyle = water;
    g.fillRect(0, mid, w, h - mid);
    for (let i = 0; i < n; i++) {
      const x = i / n, edge = Math.sin(x * Math.PI) ** 0.7;
      const real = 0.05 + speech(t * 0.7 + 9 - x * 4.2) * edge * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7)));
      const guess = 0.08 + 0.5 * edge * Math.abs(Math.sin(i * 0.31 + t * 0.8) * Math.sin(i * 1.13 - t * 0.5));
      const copy = guess + (real - guess) * know;
      g.fillStyle = "#ffc56b";
      g.fillRect(i * gap, mid - 3 - real * mid * 0.95, gap * 0.58, real * mid * 0.95);
      g.fillStyle = "#ee7440";
      const deep = copy * mid * 0.95, sway = (1 - know) * 5;
      for (let y = 0; y < deep; y += 9) g.fillRect(i * gap + Math.sin(y * 0.09 + t * 2) * (1.2 + sway), mid + 4 + y, gap * 0.58, Math.min(6, deep - y));
    }
  });
  learn.addEventListener("input", () => { if (still) drawAll(); });

  /* Campfire */
  const LINES = {
    knight: ["You came back. How did it go with your sister?", "The wolf and I had an argument about the map. We're fine now.", "I was about to come and look for you."],
    wolf: ["I kept the warm spot free for you.", "The knight sings when you're away. Please stay.", "You smell of rain. Tell me where you went."],
    traveller: ["You told me you hate bridges, so I found us a way around.", "Last week you said you'd learn to cook. Well?", "Somebody in the valley needs help. I thought of you first."],
  };
  const PLACE = { knight: ["6%", "26%"], traveller: ["34%", "44%"], wolf: ["42%", "68%"] };
  const turn = { knight: 0, wolf: 0, traveller: 0 };
  const talk = (who) => {
    const b = $("[data-bubble]");
    b.textContent = LINES[who][turn[who]++ % 3];
    b.style.setProperty("--x", PLACE[who][0]);
    b.style.setProperty("--tail", PLACE[who][1]);
    document.querySelectorAll("[data-figure]").forEach((f) => f.classList.toggle("is-on", f.dataset.figure === who));
  };
  document.querySelectorAll("[data-who]").forEach((b) => b.addEventListener("click", () => talk(b.dataset.who)));
  talk("knight");

  /* Cabin */
  $("[data-unplug]").addEventListener("click", (e) => {
    const off = $("[data-cabin]").classList.toggle("is-off");
    e.target.setAttribute("aria-pressed", off);
    e.target.textContent = off ? "Plug it back in" : "Unplug the internet";
    $("[data-line-status]").textContent = off ? "The line is down. They're still talking." : "The line is up.";
  });

  /* Keyboard: a press, here or on the visitor's own keys, sends a ring of colour outward. */
  const keys = $("[data-keys]");
  const rows = ["` 1 2 3 4 5 6 7 8 9 0 - = Backspace:8", "Tab:6 Q W E R T Y U I O P [ ] \\:6", "Caps:7 A S D F G H J K L ; ' Enter:9", "Shift:9 Z X C V B N M , . / Shift:11", "Ctrl:6 Alt:6 Space:34 Alt:7 Ctrl:7"];
  const caps = [];
  rows.forEach((row, r) => {
    let x = 0;
    row.split(" ").forEach((k) => {
      const [name, size] = k.length > 1 ? k.split(":") : [k];
      const el = document.createElement("i"), w = +size || 4;
      el.style.setProperty("--w", w);
      el.textContent = name === "Space" ? "" : name;
      keys.append(el);
      caps.push({ el, id: name.toLowerCase(), x: x + w / 2, y: r * 5 });
      x += w;
    });
  });
  const COLOURS = ["#ffc56b", "#ee7440", "#fff0d4", "#4fb3a5"];
  let colour = 0;
  const press = (from, reach = 22) => {
    const c = COLOURS[colour++ % COLOURS.length];
    from.el.classList.add("down");
    setTimeout(() => from.el.classList.remove("down"), 140);
    caps.forEach((k) => {
      const d = Math.hypot(k.x - from.x, k.y - from.y);
      if (d > (still ? 0 : reach)) return;
      setTimeout(() => { k.el.style.setProperty("--c", c); k.el.classList.add("lit"); setTimeout(() => k.el.classList.remove("lit"), 130); }, d * 16);
    });
  };
  const capOf = (e) => caps.find((k) => k.el === e.target);
  keys.addEventListener("pointerdown", (e) => { const k = capOf(e); if (k) press(k, 60); });
  keys.addEventListener("pointerover", (e) => { const k = capOf(e); if (k) press(k, 9); });
  const NAMES = { " ": "space", control: "ctrl", capslock: "caps" };
  addEventListener("keydown", (e) => {
    const name = e.key.toLowerCase(), k = !e.repeat && caps.find((c) => c.id === (NAMES[name] || name));
    if (k) press(k);
  });
})();
