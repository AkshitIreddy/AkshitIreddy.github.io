(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionQuery.matches;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : darkQuery.matches;
  const css = (name) => getComputedStyle(root).getPropertyValue(name).trim();

  /* ---------- theme ---------- */

  const toggle = document.querySelector('[data-theme-toggle]');
  const syncToggleLabel = () => {
    if (toggle) toggle.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme');
  };
  syncToggleLabel();
  toggle?.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* storage may be blocked */ }
    syncToggleLabel();
    palette = readPalette();
  });
  darkQuery.addEventListener?.('change', () => { syncToggleLabel(); palette = readPalette(); });

  /* ---------- top bar + active section ---------- */

  const topbar = document.querySelector('[data-topbar]');
  const onScroll = () => topbar?.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const navLinks = [...document.querySelectorAll('.topnav a')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => {
          const active = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('is-active', active);
          if (active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => sectionObserver.observe(s));
  }

  /* ---------- reveal on scroll ---------- */

  const reveals = [...document.querySelectorAll('.reveal')];
  // stagger siblings that share a parent
  const groups = new Map();
  reveals.forEach((el) => {
    const list = groups.get(el.parentElement) || [];
    list.push(el);
    groups.set(el.parentElement, list);
  });
  groups.forEach((list) => list.forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`)));

  if ('IntersectionObserver' in window && !reduced) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- live visuals only run while visible ---------- */

  const liveTargets = [...document.querySelectorAll('.card__viz')];
  const liveCallbacks = new Map();
  if ('IntersectionObserver' in window) {
    const liveObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-live', entry.isIntersecting);
        const cb = liveCallbacks.get(entry.target);
        if (cb) cb(entry.isIntersecting);
      });
    }, { threshold: 0.2 });
    liveTargets.forEach((t) => liveObserver.observe(t));
  } else {
    liveTargets.forEach((t) => t.classList.add('is-live'));
  }

  // sweep distance for the turn timeline cursor
  const turn = document.querySelector('.viz-turn');
  const setSweep = () => {
    if (!turn) return;
    turn.style.setProperty('--sweep', `${Math.max(0, turn.clientWidth - 34 * 2 - 64)}px`);
  };
  setSweep();
  window.addEventListener('resize', setSweep, { passive: true });

  /* ---------- pointer spotlight on cards ---------- */

  document.querySelectorAll('[data-spot]').forEach((el) => {
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      el.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });

  /* ---------- count up ---------- */

  const format = (n) => Math.round(n).toLocaleString('en-US');
  const counters = [...document.querySelectorAll('[data-to]')];
  const runCounter = (el) => {
    const from = Number(el.dataset.count || 0);
    const to = Number(el.dataset.to);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = prefix + format(to) + suffix; return; }
    const start = performance.now();
    const duration = 1400;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = prefix + format(from + (to - from) * eased) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => countObserver.observe(c));
  }

  /* ---------- commit grid ---------- */

  const commitGrid = document.querySelector('[data-commit-grid]');
  if (commitGrid) {
    const cells = [];
    for (let i = 0; i < 18 * 7; i += 1) {
      const cell = document.createElement('i');
      commitGrid.appendChild(cell);
      cells.push(cell);
    }
    const level = () => {
      const r = Math.random();
      return r < 0.18 ? 0 : r < 0.45 ? 1 : r < 0.72 ? 2 : r < 0.93 ? 3 : 4;
    };
    cells.forEach((c) => { c.dataset.l = String(level()); });
    let timer = null;
    const tick = () => {
      for (let k = 0; k < 6; k += 1) {
        const cell = cells[Math.floor(Math.random() * cells.length)];
        cell.dataset.l = String(level());
      }
    };
    liveCallbacks.set(commitGrid.parentElement, (on) => {
      clearInterval(timer);
      if (on && !reduced) timer = setInterval(tick, 260);
    });
  }

  /* ---------- keyboard lighting ---------- */

  const keys = document.querySelector('[data-keys]');
  if (keys) {
    const layout = [
      Array(14).fill(''),
      ['wide', ...Array(12).fill('')],
      ['wide', ...Array(11).fill(''), ''],
      ['wide', ...Array(10).fill(''), 'wide'],
      ['', '', '', 'space', '', '', '', ''],
    ];
    const keyEls = [];
    layout.forEach((row, r) => {
      let col = 0;
      row.forEach((kind) => {
        const k = document.createElement('i');
        if (kind) k.className = kind;
        const span = kind === 'wide' ? 2 : kind === 'space' ? 6 : 1;
        k.dataset.x = String(col + span / 2);
        k.dataset.y = String(r);
        col += span;
        keys.appendChild(k);
        keyEls.push(k);
      });
    });

    let raf = 0;
    let pointer = null;
    const paint = (time) => {
      const t = time / 1000;
      const dark = isDark();
      keyEls.forEach((k) => {
        const x = Number(k.dataset.x);
        const y = Number(k.dataset.y);
        let hue = (x * 14 + y * 18 - t * 70) % 360;
        if (hue < 0) hue += 360;
        let glow = 0.5 + 0.5 * Math.sin(x * 0.55 - t * 2.4 + y * 0.4);
        if (pointer) {
          const d = Math.hypot(pointer.x - x, (pointer.y - y) * 1.6);
          glow = Math.max(glow * 0.35, 1 - d / 3.2);
        }
        const light = dark ? 52 + glow * 14 : 58 + glow * 10;
        const alpha = dark ? 0.25 + glow * 0.75 : 0.18 + glow * 0.62;
        k.style.backgroundColor = `hsla(${hue}, 80%, ${light}%, ${alpha})`;
        k.style.boxShadow = dark && glow > 0.6 ? `0 0 ${10 * glow}px hsla(${hue}, 90%, 60%, ${0.45 * glow})` : '';
      });
      raf = requestAnimationFrame(paint);
    };
    keys.addEventListener('pointermove', (event) => {
      const rect = keys.getBoundingClientRect();
      pointer = { x: ((event.clientX - rect.left) / rect.width) * 14, y: ((event.clientY - rect.top) / rect.height) * 5 };
    });
    keys.addEventListener('pointerleave', () => { pointer = null; });
    liveCallbacks.set(keys.parentElement, (on) => {
      cancelAnimationFrame(raf);
      if (on) raf = requestAnimationFrame(reduced ? (t) => { paint(t); cancelAnimationFrame(raf); } : paint);
    });
  }

  /* ---------- ticker: duplicate for a seamless loop ---------- */

  const ticker = document.querySelector('[data-ticker]');
  if (ticker && ticker.firstElementChild) {
    const copy = ticker.firstElementChild.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    ticker.appendChild(copy);
  }
  if ('IntersectionObserver' in window) {
    const track = ticker?.querySelector('.ticker__track');
    if (track) {
      new IntersectionObserver(([entry]) => {
        track.style.animationPlayState = entry.isIntersecting ? '' : 'paused';
      }).observe(ticker);
    }
    const heroEl = document.querySelector('.hero');
    if (heroEl) {
      new IntersectionObserver(([entry]) => {
        heroEl.classList.toggle('is-live', entry.isIntersecting);
      }).observe(heroEl);
    }
  }

  /* ---------- hero voice ---------- */

  const readPalette = () => ({
    violet: css('--violet') || '#9a8cff',
    teal: css('--teal') || '#4fd6cc',
    amber: css('--amber') || '#ffa071',
    faint: css('--faint') || '#888',
    bg: css('--bg') || '#0a0b10',
  });
  let palette = readPalette();

  const canvas = document.querySelector('[data-voice]');
  const stateEl = document.querySelector('[data-voice-state]');
  const metricEl = document.querySelector('[data-voice-metric]');

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d', { desynchronized: true });
    let size = 0;
    let dpr = 1;
    const hardwareCores = navigator.hardwareConcurrency || 4;
    const saveDataMode = Boolean(navigator.connection?.saveData) || window.matchMedia('(prefers-reduced-data: reduce)').matches;
    const baseTierInitial = hardwareCores <= 4 || saveDataMode ? 1 : 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, baseTierInitial ? 1.25 : 1.75);
      size = rect.width;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // a conversation turn: listen to you, think briefly, speak back
    const phases = [
      { name: 'Listening', ms: 3200 },
      { name: 'Thinking', ms: 1100 },
      { name: 'Speaking', ms: 3800 },
    ];
    const cycle = phases.reduce((s, p) => s + p.ms, 0);
    let pointer = { x: 0, y: 0, active: 0 };
    let shownPhase = '';
    let start = performance.now();

    canvas.parentElement.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width - 0.5;
      pointer.y = (event.clientY - rect.top) / rect.height - 0.5;
      pointer.active = 1;
    });
    canvas.parentElement.addEventListener('pointerleave', () => { pointer.active = 0; });

    const phaseAt = (elapsed) => {
      let t = elapsed % cycle;
      for (let i = 0; i < phases.length; i += 1) {
        if (t < phases[i].ms) return { index: i, name: phases[i].name, p: t / phases[i].ms, t };
        t -= phases[i].ms;
      }
      return { index: 0, name: phases[0].name, p: 0, t: 0 };
    };

    // smooth pseudo noise
    const wave = (a, t, seed) =>
      Math.sin(a * 3 + t * 1.3 + seed) * 0.5 +
      Math.sin(a * 5 - t * 1.9 + seed * 2.1) * 0.3 +
      Math.sin(a * 8 + t * 2.7 + seed * 0.7) * 0.2;

    // syllable envelope, like the loudness of a voice
    const syllables = (t) => {
      const s = Math.abs(Math.sin(t * 7.3)) * (0.55 + 0.45 * Math.sin(t * 2.1 + 1)) ;
      return Math.max(0, s);
    };

    // a fixed starfield of particles orbiting the voice, each with its own orbit and twinkle
    const fract = (n) => n - Math.floor(n);
    const particles = Array.from({ length: 96 }, (_, i) => ({
      a0: fract(Math.sin(i * 12.9898) * 43758.5453) * Math.PI * 2,
      r: 0.68 + fract(Math.sin(i * 78.233) * 12543.21) * 0.92,
      speed: (0.06 + fract(Math.sin(i * 39.425) * 9876.54) * 0.22) * (i % 5 === 0 ? -1 : 1),
      size: 0.9 + fract(Math.sin(i * 53.719) * 24634.63) * 1.9,
      tw: 0.7 + fract(Math.sin(i * 71.31) * 13579.24) * 2.2,
      phase: fract(Math.sin(i * 29.17) * 8642.13) * Math.PI * 2,
      c: i % 3,
    }));
    const spectrum = Array.from({ length: 72 }, () => 0.2);
    const spectrumDirs = new Float32Array(72 * 2);
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      spectrumDirs[i * 2] = Math.cos(a);
      spectrumDirs[i * 2 + 1] = Math.sin(a);
    }

    // rotating particle sphere, stored flat for cheap per frame rotation
    const SPHERE_N = 190;
    const spherePts = new Float32Array(SPHERE_N * 3);
    for (let i = 0; i < SPHERE_N; i += 1) {
      const y = 1 - (i / (SPHERE_N - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * 2.399963;
      spherePts[i * 3] = Math.cos(th) * r;
      spherePts[i * 3 + 1] = y;
      spherePts[i * 3 + 2] = Math.sin(th) * r;
    }

    // orbiting constellation nodes with short trails
    const nodes = Array.from({ length: 14 }, (_, i) => ({
      rf: 0.72 + fract(Math.sin(i * 17.31) * 28473.1) * 0.85,
      speed: (0.12 + fract(Math.sin(i * 23.77) * 15823.7) * 0.3) * (i % 4 === 0 ? -1 : 1),
      phase: fract(Math.sin(i * 31.13) * 38471.9) * Math.PI * 2,
      incl: 0.38 + fract(Math.sin(i * 41.29) * 9677.3) * 0.5,
      size: 0.9 + fract(Math.sin(i * 47.71) * 7123.5) * 1.8,
      c: i % 3,
      trail: [],
    }));
    const pulses = [];
    const sparks = Array.from({ length: 64 }, (_, i) => ({
      seed: i * 2.399963,
      a: i * 2.399963,
      r: 36,
      life: fract(i * 0.371) * 0.8,
      speed: 1,
      spin: (i % 2 === 0 ? 1 : -1) * 0.002,
      c: i % 3,
    }));

    // adaptive quality: start from hardware signals, then follow measured frame cost
    const baseTier = Math.max(baseTierInitial, size > 0 && size < 340 ? 1 : 0);
    let qualityTier = baseTier;
    let frameCount = 0;
    let lastFrameT = 0;
    let emaDt = 16.7;
    let emaCost = 4;
    let lastTierFrame = 0;
    let prevPhase = -1;
    let lastPulseT = -10;
    let gradKey = '';
    let gradFill = null;
    let gradStroke = null;

    let lean = { x: 0, y: 0 };
    let energy = 0.2;
    let raf = 0;
    let visible = true;

    const draw = (now) => {
      const drawStart = performance.now();
      frameCount += 1;
      if (lastFrameT > 0) {
        emaDt = emaDt * 0.92 + (now - lastFrameT) * 0.08;
        if (emaDt > 34 && qualityTier < 2 && frameCount - lastTierFrame > 120) {
          qualityTier += 1;
          lastTierFrame = frameCount;
        }
      }
      lastFrameT = now;
      const elapsed = now - start;
      const t = elapsed / 1000;
      const phase = reduced ? { index: 2, name: 'Speaking', p: 0.4, t: 0 } : phaseAt(elapsed);

      if (phase.name !== shownPhase && stateEl) {
        shownPhase = phase.name;
        stateEl.textContent = phase.name;
      }
      if (metricEl) {
        // a believable readout: time since you stopped talking, until first audio
        let ms = 0;
        if (phase.index === 1) ms = Math.round(phase.p * 200);
        else if (phase.index === 2) ms = 200;
        metricEl.textContent = String(ms);
      }

      let target = 0.18;
      if (phase.index === 0) target = 0.22 + pointer.active * 0.25;
      if (phase.index === 1) target = 0.1;
      if (phase.index === 2) target = 0.25 + syllables(t) * 0.75;
      energy += (target - energy) * 0.12;

      const lx = pointer.active && phase.index === 0 ? pointer.x : 0;
      const ly = pointer.active && phase.index === 0 ? pointer.y : 0;
      lean.x += (lx - lean.x) * 0.06;
      lean.y += (ly - lean.y) * 0.06;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2 + lean.x * size * 0.08;
      const cy = size * 0.46 + lean.y * size * 0.08;
      const base = size * 0.27;
      const rings = 7;
      const colors = [palette.violet, palette.violet, palette.teal, palette.teal, palette.amber, palette.violet, palette.teal];
      const spin = phase.index === 1 ? t * 1.6 : t * 0.25;
      const at = reduced ? 2.3 : t;
      const barCols = [palette.violet, palette.teal, palette.amber];

      // faint polar grid behind everything, slowly turning
      ctx.save();
      ctx.translate(cx, cy);
      ctx.lineWidth = 1;
      ctx.strokeStyle = palette.faint;
      for (const f of [0.55, 0.8, 1.05, 1.3, 1.55]) {
        ctx.globalAlpha = 0.1;
        ctx.beginPath();
        ctx.arc(0, 0, base * f, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.rotate(at * 0.04);
      ctx.globalAlpha = 0.06;
      ctx.beginPath();
      for (let sLine = 0; sLine < 24; sLine += 1) {
        const a = (sLine / 24) * Math.PI * 2;
        ctx.moveTo(Math.cos(a) * base * 0.55, Math.sin(a) * base * 0.55);
        ctx.lineTo(Math.cos(a) * base * 1.55, Math.sin(a) * base * 1.55);
      }
      ctx.stroke();
      ctx.restore();

      // radial spectrum bars, smoothed per band so they feel like audio, not random jumps
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1.6, size * 0.005);
      const pulse = (at * 0.7) % (Math.PI * 2);
      const pointerAng = Math.atan2(ly, lx || 0.0001);
      const spinCos = Math.cos(spin * 0.12);
      const spinSin = Math.sin(spin * 0.12);
      for (let i = 0; i < spectrum.length; i += 1) {
        if (qualityTier === 2 && (i % 2) !== (frameCount % 2)) continue;
        const a = (i / spectrum.length) * Math.PI * 2;
        let target;
        if (phase.index === 2) {
          target = 0.16 + energy * (0.36 + 0.32 * Math.sin(i * 0.72 - at * 9) + 0.2 * Math.sin(i * 2.17 + at * 13.7)) * (0.3 + syllables(at) * 0.9);
        } else if (phase.index === 1) {
          let d = Math.abs(a - pulse);
          d = Math.min(d, Math.PI * 2 - d);
          target = 0.1 + 0.68 * Math.exp(-d * d * 6) * (0.7 + 0.3 * Math.sin(at * 7));
        } else {
          target = 0.13 + 0.09 * Math.sin(i * 0.9 + at * 2);
          if (pointer.active) {
            let d = Math.abs(a - pointerAng);
            d = Math.min(d, Math.PI * 2 - d);
            target += 0.3 * Math.exp(-d * d * 5);
          }
        }
        spectrum[i] += (Math.max(0.04, Math.min(1, target)) - spectrum[i]) * (reduced ? 1 : 0.16);
        const bc = spectrumDirs[i * 2];
        const bs = spectrumDirs[i * 2 + 1];
        const dirX = bc * spinCos - bs * spinSin;
        const dirY = bc * spinSin + bs * spinCos;
        const r0 = base * 1.3;
        const len = base * (0.1 + spectrum[i] * 0.46);
        ctx.globalAlpha = 0.3 + spectrum[i] * 0.55;
        ctx.strokeStyle = spectrum[i] > 0.72 ? palette.amber : barCols[i % 3];
        ctx.beginPath();
        ctx.moveTo(cx + dirX * r0, cy + dirY * r0);
        ctx.lineTo(cx + dirX * (r0 + len), cy + dirY * (r0 + len));
        ctx.stroke();
      }

      // orbiting particle field, leaning toward the pointer while listening
      const pScale = Math.max(0.7, size / 520);
      particles.forEach((p, idx) => {
        if (qualityTier === 2 && (idx % 2) !== (frameCount % 2)) return;
        const speedBoost = phase.index === 1 ? 2.4 : 1;
        const a = p.a0 + at * p.speed * speedBoost;
        let rad = base * p.r * (1 + 0.04 * Math.sin(at * p.tw + p.phase) * energy);
        if (phase.index === 0 && pointer.active) {
          rad *= 1 - 0.1 * Math.max(0, Math.cos(a - pointerAng)) * (p.r < 1 ? 1 : 0.4);
        }
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (qualityTier === 0 && idx % 3 === 0) {
          ctx.globalAlpha = 0.07;
          ctx.strokeStyle = barCols[p.c];
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.18 + 0.55 * (0.5 + 0.5 * Math.sin(at * p.tw * 1.7 + p.phase));
        ctx.fillStyle = barCols[p.c];
        ctx.beginPath();
        ctx.arc(x, y, p.size * pScale * (phase.index === 2 ? 0.8 + energy * 0.5 : 1), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // rotating particle sphere with depth shading, plus tilted orbital rings
      const rotY = at * (phase.index === 1 ? 0.5 : 0.16);
      const tilt = 0.42 + 0.07 * Math.sin(at * 0.35);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const spherePulse = 1 + (phase.index === 2 ? syllables(at) * 0.035 : 0) + (phase.index === 1 ? 0.015 * Math.sin(at * 6) : 0);
      const sphereR = base * 1.06 * spherePulse;
      const sphereStride = qualityTier === 0 ? 1 : qualityTier === 1 ? 2 : 3;
      for (let i = 0; i < SPHERE_N; i += sphereStride) {
        const x = spherePts[i * 3];
        const y = spherePts[i * 3 + 1];
        const z = spherePts[i * 3 + 2];
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y1 = y * cosT - z1 * sinT;
        const z2 = y * sinT + z1 * cosT;
        const depth = (z2 + 1) / 2;
        const persp = 0.72 + 0.45 * depth;
        const tw = 0.5 + 0.5 * Math.sin(at * 2 + i * 1.7);
        ctx.globalAlpha = (0.06 + 0.5 * depth) * (0.55 + 0.45 * tw) * (phase.index === 2 ? 1.15 : 1);
        ctx.fillStyle = i % 41 === 0 ? palette.amber : depth > 0.62 ? palette.teal : depth > 0.38 ? palette.violet : palette.faint;
        ctx.beginPath();
        ctx.arc(cx + x1 * sphereR * persp, cy + y1 * sphereR * persp, Math.max(0.6, size * 0.0032 * persp * (0.7 + 0.6 * tw)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (qualityTier < 2) {
        ctx.lineWidth = 1;
        for (let k = 0; k < 3; k += 1) {
          ctx.globalAlpha = 0.1;
          ctx.strokeStyle = barCols[k % 3];
          ctx.beginPath();
          ctx.ellipse(cx, cy, sphereR * (0.92 + k * 0.14), sphereR * (0.3 + k * 0.1), tilt * 0.6 + rotY * 0.15 * (k - 1), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // orbiting constellation nodes with trails, linked when they pass close
      const nodePts = [];
      const trailMax = qualityTier === 0 ? 13 : 8;
      nodes.forEach((nd, idx) => {
        const boost = phase.index === 1 ? 2.1 : 1;
        const a = nd.phase + at * nd.speed * boost;
        const nx = cx + Math.cos(a) * base * nd.rf;
        const ny = cy + Math.sin(a) * base * nd.rf * nd.incl + Math.sin(a * 2 + idx) * base * 0.035;
        nodePts.push({ x: nx, y: ny });
        if (!reduced) {
          nd.trail.push({ x: nx, y: ny });
          if (nd.trail.length > trailMax) nd.trail.shift();
        }
        if (qualityTier < 2) {
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = barCols[nd.c];
          for (let ti = 1; ti < nd.trail.length; ti += 1) {
            ctx.globalAlpha = (ti / nd.trail.length) * 0.28;
            ctx.beginPath();
            ctx.moveTo(nd.trail[ti - 1].x, nd.trail[ti - 1].y);
            ctx.lineTo(nd.trail[ti].x, nd.trail[ti].y);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = barCols[nd.c];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(nx, ny, (nd.size * pScale) + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = barCols[nd.c];
        ctx.beginPath();
        ctx.arc(nx, ny, nd.size * pScale, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (qualityTier === 0) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = palette.teal;
        for (let i = 0; i < nodePts.length; i += 1) {
          for (let j = i + 1; j < nodePts.length; j += 1) {
            const dx = nodePts[i].x - nodePts[j].x;
            const dy = nodePts[i].y - nodePts[j].y;
            const d = Math.hypot(dx, dy);
            if (d < base * 0.62) {
              ctx.globalAlpha = (1 - d / (base * 0.62)) * 0.16;
              ctx.beginPath();
              ctx.moveTo(nodePts[i].x, nodePts[i].y);
              ctx.lineTo(nodePts[j].x, nodePts[j].y);
              ctx.stroke();
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      // expanding pulse rings emitted while speaking
      if (!reduced) {
        for (let pi = pulses.length - 1; pi >= 0; pi -= 1) {
          const pu = pulses[pi];
          pu.r += size * 0.0062 * (qualityTier === 2 ? 1.6 : 1);
          pu.a *= 0.965;
          if (pu.a < 0.02 || pu.r > base * 1.7) {
            pulses.splice(pi, 1);
            continue;
          }
          ctx.globalAlpha = pu.a;
          ctx.strokeStyle = palette.violet;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, pu.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      ctx.lineWidth = 1.4;
      for (let r = 0; r < rings; r += 1) {
        const ringR = base * (0.62 + r * 0.085);
        const amp = size * 0.028 * energy * (1 + r * 0.25);
        ctx.beginPath();
        const steps = 120;
        for (let i = 0; i <= steps; i += 1) {
          const a = (i / steps) * Math.PI * 2;
          const n = wave(a + spin * (r % 2 ? 1 : -1), t * (0.8 + r * 0.08), r * 1.7);
          const towards = phase.index === 0 ? Math.cos(a - Math.atan2(ly, lx || 0.0001)) * Math.hypot(lx, ly) * size * 0.05 : 0;
          const rad = ringR + n * amp + towards;
          const x = cx + Math.cos(a) * rad;
          const y = cy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = colors[r];
        ctx.globalAlpha = 0.18 + (r / rings) * 0.5;
        ctx.stroke();
      }

      // thinking dots orbit
      if (phase.index === 1 && !reduced) {
        for (let k = 0; k < 3; k += 1) {
          const a = t * 3 + k * ((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = palette.violet;
          ctx.arc(cx + Math.cos(a) * base * 0.35, cy + Math.sin(a) * base * 0.35, size * 0.008, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // harmonic blob core with an inner voice waveform, plus emitted sparks
      if (phase.index === 2 && !reduced && pulses.length < 6 && ((prevPhase !== 2) || (at - lastPulseT > 0.6 && syllables(at) > 0.74))) {
        pulses.push({ r: base * 0.44, a: 0.5 });
        lastPulseT = at;
      }
      const coreR = base * (0.36 + energy * 0.05);
      const angDiff = (p, q) => {
        const d = Math.abs(p - q) % (Math.PI * 2);
        return Math.min(d, Math.PI * 2 - d);
      };
      const speakEnv = phase.index === 2 ? syllables(at) : 0;
      ctx.beginPath();
      for (let vi = 0; vi <= 96; vi += 1) {
        const th = (vi / 96) * Math.PI * 2;
        let rr = coreR * (1 + 0.05 * Math.sin(3 * th + at * 1.7) + 0.034 * Math.sin(6 * th - at * 2.6) + 0.022 * Math.sin(9 * th + at * 4.3));
        rr += coreR * speakEnv * 0.09 * Math.exp(-(angDiff(th, -Math.PI / 2) ** 2) / 0.4);
        rr += coreR * (phase.index === 1 ? 0.05 : 0.015) * Math.exp(-(angDiff(th, Math.PI / 2) ** 2) / 0.5);
        const vx = cx + Math.cos(th) * rr;
        const vy = cy + Math.sin(th) * rr;
        if (vi === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      const key = `${Math.round(cx / 6)}:${Math.round(cy / 6)}:${Math.round(coreR / 4)}:${isDark() ? 1 : 0}`;
      if (key !== gradKey || !gradFill) {
        gradKey = key;
        gradFill = ctx.createRadialGradient(cx - coreR * 0.3, cy - coreR * 0.35, coreR * 0.1, cx, cy, coreR);
        gradFill.addColorStop(0, palette.teal);
        gradFill.addColorStop(0.55, palette.violet);
        gradFill.addColorStop(1, 'rgba(0,0,0,0)');
        gradStroke = ctx.createLinearGradient(cx - coreR, cy, cx + coreR, cy);
        gradStroke.addColorStop(0, palette.violet);
        gradStroke.addColorStop(0.5, palette.teal);
        gradStroke.addColorStop(1, palette.amber);
      }
      ctx.globalAlpha = isDark() ? 0.5 : 0.38;
      ctx.fillStyle = gradFill;
      ctx.fill();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = gradStroke;
      ctx.lineWidth = Math.max(1.3, size * 0.004);
      ctx.stroke();

      // voice waveform living inside the core, clipped to its circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 0.8, 0, Math.PI * 2);
      ctx.clip();
      const waveEnv = phase.index === 2 ? 0.25 + speakEnv * 0.85 : phase.index === 1 ? 0.22 : 0.14;
      const waveStep = Math.max(2, size * 0.008);
      for (let wk = 0; wk < 2; wk += 1) {
        ctx.globalAlpha = wk === 0 ? 0.85 : 0.35;
        ctx.strokeStyle = wk === 0 ? palette.teal : palette.violet;
        ctx.lineWidth = wk === 0 ? Math.max(1.4, size * 0.004) : 1.2;
        ctx.beginPath();
        let firstPt = true;
        for (let wx = -coreR * 0.82; wx <= coreR * 0.82; wx += waveStep) {
          const u = wx / coreR;
          const fall = Math.sqrt(Math.max(0, 1 - u * u * 1.2));
          const wy = cy + (Math.sin(u * 9 - at * (phase.index === 2 ? 11 : 3) + wk * 1.7) * 0.16 + Math.sin(u * 23 + at * 15 + wk) * 0.05) * coreR * waveEnv * fall;
          if (firstPt) { ctx.moveTo(cx + wx, wy); firstPt = false; } else ctx.lineTo(cx + wx, wy);
        }
        ctx.stroke();
      }
      ctx.restore();

      // small bright nucleus at the centre of the core
      const nucR = coreR * (0.16 + (phase.index === 2 ? speakEnv * 0.08 : 0.02 * Math.sin(at * 4)));
      const nucGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(2, nucR));
      nucGrad.addColorStop(0, palette.teal);
      nucGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = nucGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(2, nucR), 0, Math.PI * 2);
      ctx.fill();

      // sparks drifting out of the core while speaking or thinking
      const sparkStride = qualityTier === 0 ? 1 : qualityTier === 1 ? 2 : 4;
      for (let si = 0; si < sparks.length; si += sparkStride) {
        const sp = sparks[si];
        if (!reduced) {
          sp.life -= 0.011;
          sp.r += sp.speed;
          sp.a += sp.spin;
          if (sp.life <= 0) {
            if ((phase.index === 1 || phase.index === 2) && ((frameCount + si) % 4 === 0)) {
              sp.seed += 2.399963;
              sp.a = sp.seed;
              sp.r = coreR * 0.95;
              sp.life = 0.5 + fract(Math.sin(sp.seed * 12.9) * 43758.5) * 0.5;
              sp.speed = base * (0.004 + fract(Math.sin(sp.seed * 78.2) * 12543.2) * 0.007);
            } else {
              sp.life = 0;
            }
          }
        }
        if (sp.life <= 0) continue;
        ctx.globalAlpha = sp.life * 0.75;
        ctx.fillStyle = barCols[sp.c];
        ctx.beginPath();
        ctx.arc(cx + Math.cos(sp.a) * sp.r, cy + Math.sin(sp.a) * sp.r, Math.max(0.7, size * 0.0035), 0, Math.PI * 2);
        ctx.fill();
      }
      prevPhase = phase.index;
      ctx.globalAlpha = 1;


      const drawCost = performance.now() - drawStart;
      emaCost = emaCost * 0.9 + drawCost * 0.1;
      if (frameCount - lastTierFrame > 90) {
        if (emaCost > 13 && qualityTier < 2) {
          qualityTier += 1;
          lastTierFrame = frameCount;
        } else if (emaCost < 5 && qualityTier > baseTier) {
          qualityTier -= 1;
          lastTierFrame = frameCount;
        }
      }

      if (!reduced && visible) raf = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && !document.hidden;
        if (visible) startLoop(); else cancelAnimationFrame(raf);
      }).observe(canvas);
    }
    document.addEventListener('visibilitychange', () => {
      visible = !document.hidden;
      if (visible) startLoop(); else cancelAnimationFrame(raf);
    });
    motionQuery.addEventListener?.('change', (e) => { reduced = e.matches; start = performance.now(); startLoop(); });
    startLoop();
  }
})();
