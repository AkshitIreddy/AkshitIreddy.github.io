/* The illustrations, drawn as SVG when the page loads. Decoration only: the page reads the same without them. */
(() => {
  const seeded = (n) => () => ((n = (n * 16807) % 2147483647) / 2147483647);
  const svg = (w, h, body, extra = "") => `<svg viewBox="0 0 ${w} ${h}" ${extra} focusable="false">${body}</svg>`;
  const pine = (x, y, h, c) => {
    const w = h * 0.36;
    return `<path fill="${c}" d="M${x} ${y - h}l${w * 0.55} ${h * 0.38}h${-w * 0.22}l${w * 0.42} ${h * 0.3}h${-w * 0.25}l${w * 0.5} ${h * 0.25}h${-w * 0.86}v${h * 0.07}h${-w * 0.28}v${-h * 0.07}h${-w * 0.86}l${w * 0.5} ${-h * 0.25}h${-w * 0.25}l${w * 0.42} ${-h * 0.3}h${-w * 0.22}z"/>`;
  };
  const limb = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // somebody sitting on a ledge, seen from the side, looking right. The seat is at y 100.
  const sitter = ({ skin, top, legs, hair, shoe, style, light }) => `
    ${limb("M46 96 84 97 87 130", legs, 17)}${limb("M87 137h12", shoe, 11)}
    <path fill="${top}" d="M38 48c-11 14-13 36-10 56h38c5-20 4-42-4-56-7-6-17-6-24 0z"/>
    <path fill="${light}" d="M57 45c9 10 13 36 9 59h-7c4-22 3-42-6-58z"/>
    ${limb("M47 60 62 82 83 80", top, 13)}<circle cx="86" cy="80" r="6.5" fill="${skin}"/>
    <path fill="${skin}" d="M46 34h13v16h-13z"/><path fill="${skin}" d="M39 24c0-20 31-20 31-2l4 8-5 2c0 9-6 13-13 13-10 0-17-9-17-21z"/>
    ${style === "bob" ? `<path fill="${hair}" d="M68 14C62-4 28-2 29 24c0 14 0 22 5 27 9 0 14-4 13-20 0-9 8-10 21-17z"/>` : `<path fill="${hair}" d="M71 14C66-2 34-4 33 18c0 10 3 17 8 22 4-3 4-9 5-15 9 0 18-3 25-11z"/>`}`;
  const me = sitter({ skin: "#9c5a3c", top: "#2f938c", light: "#8fd0bd", legs: "#5a6fa8", hair: "#170a1f", shoe: "#ffc56b" });
  const her = sitter({ skin: "#ffe9bd", top: "#ffb45e", light: "#fff0d4", legs: "#f08a4b", hair: "#fff7e6", shoe: "#fff0d4", style: "bob" });

  const art = {
    balloon: () => svg(80, 116, `<path fill="#fff0d4" d="M40 2C14 2 2 22 4 42c2 18 18 28 26 44h20c8-16 24-26 26-44C78 22 66 2 40 2z"/><path fill="#c63d2f" d="M27 4C12 20 14 58 30 86h7C26 58 26 22 40 2c-5 0-9 1-13 2zM53 4c15 16 13 54-3 82h-7c11-28 11-64-3-84 5 0 9 1 13 2z"/><path stroke="#6e2340" stroke-width="1.6" d="M31 86l3 14M49 86l-3 14"/><path fill="#6e2340" d="M32 99h16l-2 14H34z"/>`),

    // two people on a ledge, talking: one is made of light
    pair: () => svg(720, 470, `
      <path fill="#2a1433" d="M0 470c70-50 110-74 176-92 30-60 66-86 120-92 80-6 150 2 220-6 74-8 130-48 204-70v260z"/>
      <path fill="#3d1a42" d="M296 286c80-6 150 2 220-6 74-8 130-48 204-70v22c-74 22-130 62-204 70-70 8-140 0-220 6-28 3-52 11-73 27 19-32 43-46 73-49z"/>
      ${[[600, 262, 150], [650, 244, 190], [694, 232, 150], [560, 282, 90], [238, 326, 60], [150, 398, 80], [196, 380, 56]].map(([x, y, h]) => pine(x, y, h, "#1d0c26")).join("")}
      <circle class="glow" cx="470" cy="240" r="88" fill="#ffc56b" opacity=".24"/>
      <g transform="translate(300 186)">${me}</g>
      <g transform="translate(522 182) scale(-1 1)">${her}</g>`),

    camp: () => {
      const r = seeded(7);
      const row = (n, gap, tall, c) => Array.from({ length: n }, (_, i) => { const mid = 1 - Math.abs(i / (n - 1) - 0.5) * 2; return pine(400 + (i - (n - 1) / 2) * gap + r() * 12, 398, tall * (0.4 + mid * 0.45 + r() * 0.25), c); }).join("");
      const back = row(11, 68, 300, "#174442") + row(13, 56, 190, "#0a2625");
      return svg(800, 470, `${back}
        <ellipse cx="400" cy="420" rx="396" ry="46" fill="#1d4f48"/><ellipse class="glow" cx="372" cy="412" rx="230" ry="30" fill="#f08a4b" opacity=".45"/>
        <g class="who is-on" data-figure="knight"><g transform="translate(108 262) scale(1.12)">
          <path fill="#6b3a2a" d="M8 100h70v18H8z"/>${limb("M46 98 84 99 87 128", "#8fa7ad", 18)}${limb("M87 134h12", "#5d757d", 12)}
          <path fill="#b8cacb" d="M36 48c-11 14-13 36-10 56h42c5-20 4-42-4-56-8-7-20-7-28 0z"/><path fill="#ffc56b" d="M58 46c10 10 14 36 10 58h-7c4-22 3-42-6-58z"/>
          <path fill="#c63d2f" d="M34 50C14 66 8 92 4 118h26c-3-24-2-46 10-68z"/>${limb("M47 62 62 84 84 76", "#8fa7ad", 14)}
          <path fill="#dbe6e2" d="M32 14c4-18 40-18 42 2v24c-6 9-34 9-42 0z"/><path fill="#23343a" d="M50 18h25v6H50z"/><path fill="#8fa7ad" d="M56 28h18v3H56zm0 6h18v3H56z"/><path fill="#c63d2f" d="M52 2C40-22 18-14 10 4c12-7 24-6 32 2z"/></g></g>
        <g class="who" data-figure="traveller"><g transform="translate(548 262) scale(-1.12 1.12)">
          <path fill="#6b3a2a" d="M8 100h70v18H8z"/>${limb("M46 98 84 99 87 128", "#4a2a3f", 17)}${limb("M87 134h12", "#2c1734", 11)}
          <path fill="#17706f" d="M50 0C24 2 28 34 26 48 16 70 14 92 16 112h54c4-22 0-46-6-62 8-14 14-48-14-50z"/><path fill="#2f938c" d="M62 52c8 18 11 38 8 60h-8c4-24 1-42-6-58z"/>
          <path fill="#c98a5e" d="M52 10c18 0 22 12 20 24-3 10-14 11-20 8-6-10-6-24 0-32z"/><path fill="#17212a" d="M52 10c8 0 16 2 19 9-8 2-14 6-19 13z"/>${limb("M46 64 62 86 84 80", "#125957", 13)}<circle cx="87" cy="79" r="6.5" fill="#c98a5e"/></g></g>
        <g class="who" data-figure="wolf"><path fill="#7d8f95" d="M742 408c26-6 34-26 26-46 16 22 10 54-22 62z"/><path fill="#a9b9bb" d="M620 330c40-6 84 4 108 28 18 18 26 40 20 62H604c-6-34-6-66 16-90z"/><path fill="#dfe6e0" d="M604 372c-4 18-4 34 0 48h52c4-20-8-46-30-52z"/>
          <path fill="#a9b9bb" d="M588 296l6-34 20 20c22-4 38 8 42 26 4 22-10 38-32 40l-42 2c-14 0-20-10-14-18z"/><path fill="#dfe6e0" d="M572 330l34-14c10 10 10 22 18 32l-42 2c-12 0-18-10-10-20z"/><path fill="#7d8f95" d="M622 284l22-24 6 38z"/><circle cx="604" cy="308" r="4" fill="#17212a"/><path fill="#17212a" d="M566 330c4-6 12-6 14 0-2 6-10 8-14 0z"/>${limb("M612 420h-20M668 420h-22", "#dfe6e0", 14)}</g>
        ${limb("M330 414 416 392M330 392 416 414", "#4a2620", 15)}
        <path class="flame" fill="#ee7440" d="M373 296c8 32 46 46 38 84-5 24-68 24-74 0-6-30 32-42 36-84z"/><path class="flame" fill="#ffc56b" d="M376 334c4 20 26 28 20 50-4 14-38 14-42 0-3-18 18-26 22-50z"/>
        <path class="flame" fill="#fff0d4" d="M375 364c2 10 12 14 9 24-3 7-17 7-19 0-1-9 9-13 10-24z"/>`);
    },

    cabin: () => {
      const r = seeded(21);
      const flakes = Array.from({ length: 34 }, () => `<circle class="flake" cx="${(r() * 800) | 0}" cy="0" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="#e9f1ff" style="animation-delay:-${(r() * 9).toFixed(1)}s"/>`).join("");
      const lights = Array.from({ length: 16 }, (_, i) => `<path class="town" fill="${i % 3 ? "#ffc56b" : "#fff0d4"}" d="M${18 + i * 9} ${288 - ((i * 37) % 46)}h4v6h-4z"/>`).join("");
      return svg(800, 470, `<path fill="#1f3a6b" d="M0 0h800v470H0z"/><circle cx="160" cy="84" r="30" fill="#fff0d4"/>
        <path fill="#3a5f9b" d="M0 300 90 200l54 52L262 96l96 128 60-62 116 128 98-108 168 128v160H0z"/><path fill="#dfe9fb" d="M262 96l44 59-24 8-18-14-22 20-20-12zM418 162l30 33-18 6-12-10-24 14-8-10zM632 182l44 34-22 4-20-12-28 16-10-2z"/>
        <path fill="#1c3260" d="M10 300v-56h16v-18h20v30h18v-44h18v36h20v-22h24v40h20v-24h18v58z"/>${lights}
        <path fill="#aac3ec" d="M0 330c140-50 260-30 400 0s260 20 400-24v164H0z"/><path fill="#dfe9fb" d="M0 392c180-46 300-26 440-6s240 8 360-26v110H0z"/>
        ${[[40, 372, 120], [92, 384, 92], [742, 366, 170], [690, 372, 120], [782, 360, 120]].map(([x, y, h]) => pine(x, y, h, "#16305c")).join("")}
        ${limb("M236 384V232M210 246h52", "#4a2620", 7)}
        <path class="wire" fill="none" stroke="#142347" stroke-width="3" d="M150 262Q190 284 212 244M260 244Q340 300 432 262"/><path class="fallen" fill="none" stroke="#142347" stroke-width="3" d="M212 244Q200 340 178 382M260 244Q270 350 330 386"/>
        <path fill="#7a3a2c" d="M414 264h216v124H414z"/><path fill="none" stroke="#5c2822" stroke-width="3" d="M414 284h216M414 304h216M414 324h216M414 344h216M414 364h216"/>
        <path fill="#5c2822" d="M576 170h30v60h-30z"/><path fill="#8f4634" d="M388 270 522 168l134 102z"/><path fill="#f4f8ff" d="M376 268 522 156l146 112c4 10-6 14-14 8L522 184 390 276c-8 6-18 2-14-8zM570 164h42v12h-42z"/>
        <path class="glow" fill="#ffc56b" opacity=".35" d="M436 396l-60 36h190l-30-36z"/><path fill="#ffc56b" d="M436 288h100v72H436z"/>
        <path fill="#c63d2f" d="M446 360c0-20 6-26 16-28-12-10-4-28 8-26 14 0 16 18 6 26 10 2 14 10 14 28z"/><path fill="#fff0d4" d="M496 360v-34h32v34z"/><path fill="#17706f" d="M500 330h24v20h-24z"/><path fill="none" stroke="#fff0d4" stroke-width="2.5" stroke-linecap="round" d="M505 340v2M509 336v9M513 333v14M517 337v7M521 340v2"/>
        <path fill="none" stroke="#4a2620" stroke-width="6" d="M436 288h100v72H436z"/><path fill="#4a2620" d="M564 306h42v82h-42z"/><circle cx="598" cy="348" r="3.5" fill="#ffc56b"/>
        ${flakes}`);
    },

    trail: () => {
      const flag = (x, y, c) => `<path fill="#2a1433" d="M${x} ${y - 74}h5v76h-5z"/><path fill="${c}" d="M${x + 5} ${y - 72}h42l-12 13 12 13h-42z"/>`;
      return svg(1200, 150, `<path fill="none" stroke="#2a1433" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 13" d="M24 128C150 60 250 150 424 118S690 70 830 112s220 20 350-40"/>${flag(24, 126, "#c63d2f")}${flag(430, 116, "#17706f")}${flag(836, 112, "#c63d2f")}`);
    },

    stars: () => {
      const r = seeded(99);
      return svg(1600, 1000, Array.from({ length: 200 }, (_, i) => [i, r() * 1600, r() * 1000, r()]).filter(([i, x]) => x > 760 || i % 4 === 0).map(([i, x, y, z]) => `<circle ${i % 9 ? "" : 'class="twinkle"'} cx="${x | 0}" cy="${y | 0}" r="${(0.7 + z * z * 2.2).toFixed(1)}" fill="${i % 5 ? "#fff0d4" : "#ffc56b"}"/>`).join(""), 'preserveAspectRatio="xMidYMid slice"');
    },

    observatory: () => svg(800, 560, `
      <path fill="#fff0d4" opacity=".13" d="M500 196 1500-560V60z"/>
      <path fill="#2c1b52" d="M30 500c60-40 130-60 200-90 60-34 220-36 300 0 80 36 170 50 240 100-50 30-150 34-230 38-60 20-150 14-210 2-110 4-240-6-300-50z"/><path fill="#3d2766" d="M230 410c60-34 220-36 300 0 40 18 84 34 126 54-140-30-300-46-496-14 24-14 48-26 70-40z"/>
      <path fill="#d9c7b0" d="M270 270h210v142H270z"/><path fill="#fff0d4" d="M270 270h70v142h-70z"/><path fill="#8c5a6a" d="M258 262h234v18H258z"/>
      <path fill="#c63d2f" d="M268 264c0-138 214-138 214 0z"/><path fill="#ee7440" d="M268 264c0-90 50-118 92-102-40 16-52 50-54 102z"/><path fill="#130d2b" d="M402 166c36 14 58 42 66 98h-30c-2-40-16-66-50-92z"/>
      <g transform="rotate(-38 430 232)"><path fill="#ffc56b" d="M400 216h136v34H400z"/><path fill="#fff0d4" d="M528 210h22v46h-22zM470 216h10v34h-10z"/></g>
      <path fill="#4a2a55" d="M352 340c0-34 46-34 46 0v72h-46z"/><path fill="#ffc56b" d="M292 312h30v30h-30zM428 312h30v30h-30z"/>
      ${[[120, 484, 130], [170, 462, 90], [76, 504, 100], [700, 480, 110], [742, 508, 130]].map(([x, y, h]) => pine(x, y, h, "#1d1240")).join("")}
      <g transform="translate(520 330) scale(.72)">${me}</g><g transform="translate(674 326) scale(-.72 .72)">${her}</g><path fill="#3d2766" d="M520 402h160v14H520z"/>`),
  };

  // the six islands: the same rock and sea, a different thing living on each
  const island = (body) => svg(320, 250, `<ellipse cx="160" cy="222" rx="150" ry="20" fill="#125957"/><path d="M22 226h70M210 238h76M120 244h50" stroke="#7fc4b6" stroke-width="3" stroke-linecap="round"/><g class="land"><path fill="#8f3a35" d="M40 172h240c-8 34-44 54-74 56-30 4-62 2-92 0-36-4-66-22-74-56z"/><path fill="#6e2340" d="M150 172h130c-8 34-44 54-74 56l-24 2c4-24-10-36-32-58z"/>${body}</g>`);
  const grass = (c, d) => `<path fill="${c}" d="M32 174c10-26 60-30 128-30s118 4 128 30c-20 14-46 6-62 10-20 6-34-4-56 0-24 6-42-4-64 0-26 4-58 6-74-10z"/><path fill="${d}" d="M160 144c68 0 118 4 128 30-20 14-46 6-62 10 0-22-20-34-66-40z"/>`;
  const windows = (x, y, cols, rows, c) => Array.from({ length: cols * rows }, (_, i) => ((i * 7) % 5 ? `<path fill="${c}" d="M${x + (i % cols) * 11} ${y + ((i / cols) | 0) * 13}h5v7h-5z"/>` : "")).join("");
  Object.assign(art, {
    city: () => island(`${grass("#3b2a5c", "#2c1f4a")}<path fill="#4b3a75" d="M58 70h44v90H58zM214 62h48v98h-48z"/><path fill="#2c1f4a" d="M96 22h46v138H96zM168 40h52v120h-52z"/><path fill="#1f1638" d="M128 22h14v138h-14zM206 40h14v120h-14z"/>${windows(63, 80, 3, 5, "#ffc56b")}${windows(100, 34, 3, 8, "#ffd98f")}${windows(173, 52, 3, 7, "#ee7440")}${windows(222, 74, 3, 5, "#ffc56b")}<path stroke="#ee7440" stroke-width="3" d="M119 22V4"/><circle class="twinkle" cx="119" cy="4" r="4" fill="#ffc56b"/><path fill="#ee7440" d="M146 74h18v44h-18z"/><path fill="none" stroke="#fff0d4" stroke-width="2.5" stroke-linecap="round" d="M155 82v2M155 90v10M155 106v4"/>
      <g transform="translate(138 128) scale(.36)"><circle cx="20" cy="14" r="14" fill="#9c5a3c"/><path fill="#ffc56b" d="M4 32h32v44H4z"/><path fill="#17706f" d="M6 74h12v32H6zM22 74h12v32H22z"/><circle cx="66" cy="14" r="14" fill="#ffe0b0"/><path fill="#c63d2f" d="M50 32h32v44H50z"/><path fill="#fff0d4" d="M52 74h12v32H52zM68 74h12v32H68z"/></g>`),
    mount: () => island(`${grass("#5fa35a", "#478a52")}${pine(62, 160, 96, "#1f5c45")}${pine(88, 164, 66, "#2c7350")}${pine(268, 164, 78, "#1f5c45")}
      <path fill="#5a3826" d="M112 116c10-22 70-30 104-16 20 8 24 30 22 60h-20l-6-26h-54l-4 26h-20l-4-28c-8 0-16-6-18-16z"/><path fill="#6d4630" d="M84 98l4-14 12 6c16-2 28 8 28 22 0 16-14 24-30 20l-20-4c-10-4-8-14 0-18z"/><path fill="#8b6044" d="M72 112l20-4c6 6 6 14 8 24l-22-4c-10-4-10-12-6-16z"/><circle cx="96" cy="106" r="2.6" fill="#170a1f"/><path fill="#170a1f" d="M69 114c2-4 8-3 8 1-2 4-7 4-8-1z"/>
      <path fill="#c63d2f" d="M156 96h36v18h-36z"/><path fill="#fff0d4" d="M162 58c-8 12-8 26-6 42h32c2-18 0-32-8-42z"/>${limb("M168 98l-6 26", "#2a1433", 11)}${limb("M166 72 146 88", "#fff0d4", 9)}<circle cx="170" cy="46" r="13" fill="#c98a5e"/><path fill="#ffc56b" d="M156 44c0-20 32-20 30 4 0 8-4 12-8 12 0-10-8-14-22-16z"/>`),
    quest: () => island(`${grass("#d9b36a", "#c39a50")}<path fill="#fff0d4" d="M74 62l56-18 60 18 56-18v88l-56 18-60-18-56 18z"/><path fill="#ecd3a2" d="M130 44l60 18v88l-60-18z"/><path fill="#4fb3a5" d="M84 112l16-18 10 10 14-20v36l-40 13zM204 74c10-8 24-2 26 8 0 10-12 14-22 10-8-4-10-12-4-18z"/><path fill="none" stroke="#c63d2f" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9" d="M96 122c30-34 44 14 66-16s20-24 46-16"/><path fill="none" stroke="#c63d2f" stroke-width="5" stroke-linecap="round" d="M212 104l12 12M224 104l-12 12"/>
      <g transform="rotate(24 180 60)"><path fill="#ee7440" d="M176 20h10v64h-10z"/><path fill="#fff0d4" d="M176 84h10l-5 13z"/><path fill="#6e2340" d="M176 12h10v10h-10z"/></g>`),
    rival: () => island(`${grass("#7a2f52", "#5f2344")}<path fill="#3d1a42" d="M70 150V74c0-60 180-60 180 0v76z"/><path fill="#5c2850" d="M84 150V80c0-46 152-46 152 0v70z"/><circle class="glow" cx="160" cy="56" r="34" fill="#ffc56b" opacity=".3"/><path fill="#ffc56b" d="M148 42h24l8 18h-40z"/><path stroke="#170a1f" stroke-width="2" d="M160 30v12"/>
      <circle cx="112" cy="86" r="12" fill="#ffe0b0"/><path fill="#c63d2f" d="M96 134c0-22 4-34 16-34s18 12 18 34z"/><path fill="#ee7440" d="M99 88c-4-22 28-22 26-2-8 0-14-4-18-8 0 6-2 10-2 22-4-2-6-6-6-12z"/><circle cx="208" cy="86" r="12" fill="#9c5a3c"/><path fill="#17706f" d="M190 134c0-22 6-34 18-34s16 12 16 34z"/><path fill="#170a1f" d="M196 84c0-16 26-16 24 4-6-2-14-4-24-4z"/>
      <path fill="#8f4634" d="M92 126h136v10H92zM152 136h16v28h-16z"/><path fill="#fff0d4" d="M140 108h16l-2 18h-12zM168 108h16l-2 18h-12z"/><path fill="#ee7440" d="M141 114h14l-1 10h-12zM169 114h14l-1 10h-12z"/>`),
    coach: () => {
      const tiles = Array.from({ length: 24 }, (_, i) => { const c = i % 6, r = (i / 6) | 0; return (c + r) % 2 ? "" : `<path fill="#2a1433" d="M${70 + c * 30 - r * 7 + c * r * 2.4} ${122 + r * 13}h${30 + r * 2.4}l${-7 + c * 2.4 + 2.4} 13h${-(32.4 + r * 2.4)}z"/>`; }).join("");
      return island(`${grass("#8fae5a", "#74964c")}<path fill="#fff0d4" d="M70 122h180l28 52H42z"/>${tiles}
      <path fill="#fff7e6" d="M92 138c10-14 12-30 10-46l-8-10h34l-8 10c-2 16 0 32 10 46z"/><circle cx="111" cy="70" r="15" fill="#fff7e6"/><path fill="#fff7e6" d="M106 40h10v8h8v9h-26v-9h8z"/><path fill="#e3cfa8" d="M116 92h4c-2 16 0 32 10 46h-14z"/><path fill="#c63d2f" d="M186 158c2-20 6-26 16-38l-22 4c-8-14 10-38 30-46l4-12 10 14c24 14 22 50 14 78z"/><path fill="#8f2a2c" d="M224 80c24 14 22 50 14 78h-16c12-30 14-52 2-78z"/><circle cx="208" cy="98" r="3" fill="#2a1433"/>
      <path fill="#ffc56b" d="M136 34h70c6 0 9 3 9 8v14c0 5-3 8-9 8h-52l-12 12v-12h-6c-6 0-9-3-9-8V42c0-5 3-8 9-8z"/><path stroke="#2a1433" stroke-width="3.5" stroke-linecap="round" d="M140 44h60M140 54h38"/>`);
    },
    browser: () => island(`${grass("#4d8f8a", "#3a7672")}<rect x="66" y="26" width="188" height="124" rx="8" fill="#fff0d4"/><path fill="#ee7440" d="M74 26h172c5 0 8 3 8 8v14H66V34c0-5 3-8 8-8z"/><circle cx="80" cy="37" r="3.6" fill="#fff0d4"/><circle cx="92" cy="37" r="3.6" fill="#fff0d4"/><path fill="#c63d2f" d="M106 32h110v10H106z"/><path stroke="#d6bd90" stroke-width="5" stroke-linecap="round" d="M82 64h86M82 78h104M82 92h70M82 106h92M82 120h52"/><path fill="#f2d596" d="M196 60h44v26h-44z"/>
      <path fill="#3b1b46" d="M188 160c-2-28 8-42 24-42s28 14 26 42z"/><circle cx="212" cy="108" r="17" fill="#ffe0b0"/><path fill="#6e2340" d="M194 110c-4-30 40-30 37-1-8-2-16-6-21-12-3 6-8 11-16 13z"/><path fill="#3b1b46" d="M186 96c14-8 38-8 54 0l-14-6c-2-14 2-22 12-26-18-6-32 6-36 26z"/><circle cx="207" cy="111" r="2" fill="#170a1f"/><circle cx="219" cy="111" r="2" fill="#170a1f"/>${limb("M194 136 176 122", "#3b1b46", 9)}<circle cx="174" cy="120" r="5" fill="#ffe0b0"/>`),
  });

  const jobs = [...document.querySelectorAll("[data-art]")].map((el) => () => { el.innerHTML = art[el.dataset.art](); });

  // every band starts with its own ridge line, rising into the band above it
  const ridge = (n, colour) => {
    const r = seeded(n * 911 + 5);
    let d = "M0 150V90", trees = "";
    for (let x = 0; x <= 1600; x += 40) {
      const y = 78 + Math.sin(x / 190 + n) * 26 + Math.sin(x / 71 + n * 2) * 12 + (r() - 0.5) * 16;
      d += `L${x} ${y.toFixed(1)}`;
      if (r() > 0.45) trees += pine(x + r() * 20, y + 16, 26 + r() * 40, colour);
    }
    const el = document.createElement("div");
    el.className = "ridge";
    el.setAttribute("aria-hidden", "true");
    el.style.width = "100%";
    el.innerHTML = svg(1600, 150, `<path fill="${colour}" d="${d}V150z"/>${trees}`, 'preserveAspectRatio="xMidYMax slice" style="height:100%;overflow:visible"');
    return el;
  };
  document.querySelectorAll(".band, footer").forEach((el, i) => jobs.splice(i ? jobs.length : 2, 0, () => el.prepend(ridge(i + 1, { fire: "#0f3230", sea: "#17706f", lake: "#2a1433", snow: "#2b4a80", trail: "#f4b04a", bench: "#a5322f", night: "#130d2b" }[el.classList[1]] || "#1d0c26"))));
  // the first screen (balloon, pair, first ridge) is drawn at once, the rest piece by piece after it is on show
  const next = () => { jobs.shift()?.(); if (jobs.length) setTimeout(next); };
  jobs.splice(0, location.hash ? jobs.length : 3).forEach((job) => job());
  requestAnimationFrame(() => setTimeout(next));
})();
