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
- `styles/site.css`: colours, type and layout. One colour band per section.
- `scripts/art.js`: the illustrations, drawn as SVG when the page loads.
- `scripts/site.js`: the parts that move and answer (the talking mountains, the
  lake, the campfire, the cabin and the keyboard). Canvas drawing stops when it
  is off screen, and everything respects reduced motion and the pause button.
- `public/`: icon set, social preview, manifest and self-hosted fonts.

## Local development

Node 20 or newer.

```bash
npm install
npm run dev      # http://127.0.0.1:49173
npm run qa       # Playwright checks: errors, overflow at 320 to 2560 px, the interactive scenes, reduced motion, copy rules
npm run build    # assembles the allow-listed site into dist/
```

## Deployment

GitHub Pages. A push to `main` runs `.github/workflows/pages.yml`, which
assembles `dist/` with `scripts/assemble-pages.js` and deploys it.

## License

Code is released under the [MIT License](LICENSE). Fonts keep their own
licenses, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
