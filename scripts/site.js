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
    const ctx = canvas.getContext('2d');
    let size = 0;
    let dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    let lean = { x: 0, y: 0 };
    let energy = 0.2;
    let raf = 0;
    let visible = true;

    const draw = (now) => {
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
      for (let i = 0; i < spectrum.length; i += 1) {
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
        const drawA = a + spin * 0.12;
        const r0 = base * 1.3;
        const len = base * (0.1 + spectrum[i] * 0.46);
        ctx.globalAlpha = 0.3 + spectrum[i] * 0.55;
        ctx.strokeStyle = spectrum[i] > 0.72 ? palette.amber : barCols[i % 3];
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(drawA) * r0, cy + Math.sin(drawA) * r0);
        ctx.lineTo(cx + Math.cos(drawA) * (r0 + len), cy + Math.sin(drawA) * (r0 + len));
        ctx.stroke();
      }

      // orbiting particle field, leaning toward the pointer while listening
      const pScale = Math.max(0.7, size / 520);
      particles.forEach((p, idx) => {
        const speedBoost = phase.index === 1 ? 2.4 : 1;
        const a = p.a0 + at * p.speed * speedBoost;
        let rad = base * p.r * (1 + 0.04 * Math.sin(at * p.tw + p.phase) * energy);
        if (phase.index === 0 && pointer.active) {
          rad *= 1 - 0.1 * Math.max(0, Math.cos(a - pointerAng)) * (p.r < 1 ? 1 : 0.4);
        }
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (idx % 3 === 0) {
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

      // core
      const coreR = base * (0.38 + energy * 0.12);
      const grad = ctx.createRadialGradient(cx - coreR * 0.3, cy - coreR * 0.35, coreR * 0.1, cx, cy, coreR);
      grad.addColorStop(0, palette.teal);
      grad.addColorStop(0.55, palette.violet);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = isDark() ? 0.55 : 0.4;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // mouth at the centre, opening and closing with the syllables while speaking
      const openAmt = phase.index === 2
        ? 0.15 + syllables(at) * 0.85
        : phase.index === 1
          ? 0.22 + 0.08 * Math.sin(at * 5)
          : 0.08 + 0.04 * Math.sin(at * 2);
      const mouthW = base * 0.52 * (0.92 + 0.1 * Math.sin(at * 3.1));
      const mouthH = Math.max(2, base * (0.05 + openAmt * 0.3));
      ctx.save();
      ctx.translate(cx, cy + base * 0.03);
      ctx.rotate(lean.x * 0.18);
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = palette.bg;
      ctx.beginPath();
      ctx.ellipse(0, 0, mouthW, mouthH, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = palette.violet;
      ctx.beginPath();
      ctx.ellipse(0, mouthH * 0.45, mouthW * 0.55, mouthH * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = palette.amber;
      ctx.lineWidth = Math.max(1.4, size * 0.005);
      ctx.beginPath();
      ctx.ellipse(0, 0, mouthW, mouthH, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = palette.teal;
      ctx.beginPath();
      ctx.ellipse(0, 0, mouthW * 0.99, mouthH * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;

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
