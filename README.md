# akshitireddy.github.io

<img src="public/icon.svg" alt="" width="64" height="64" />

Personal website of Akshit Ireddy. I build AI characters that feel present:
real-time voice, memory, faces and reasoning, from the models to the systems
that run them.

Live at [akshitireddy.github.io](https://akshitireddy.github.io/).

## What is here

A single page, handmade with plain HTML, CSS and JavaScript. No framework and
no build step beyond copying files.

- `index.html`: the page.
- `styles/site.css`: design tokens, light and dark themes, layout.
- `scripts/site.js`: theme toggle, scroll reveals, and the small live visuals
  (the hero voice, turn timeline, commit grid and keyboard lighting). Every
  visual pauses when off screen and respects reduced motion.
- `public/`: icon set, social preview, manifest and self-hosted fonts.

## Local development

Node 20 or newer.

```bash
npm install
npm run dev      # http://127.0.0.1:49173
npm run qa       # Playwright checks: errors, overflow at 320 to 2560 px, theme, reduced motion, copy rules
npm run build    # assembles the allow-listed site into dist/
```

## Deployment

GitHub Pages. A push to `main` runs `.github/workflows/pages.yml`, which
assembles `dist/` with `scripts/assemble-pages.js` and deploys it.

## License

Code is released under the [MIT License](LICENSE). Fonts keep their own
licenses, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
