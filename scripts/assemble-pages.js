const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const destination = path.join(root, 'dist');
const siteFiles = [
  'index.html',
  '.nojekyll',
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
  'styles/site.css',
  'scripts/site.js',
  'public/icon.svg',
  'public/icon-32.png',
  'public/icon-180.png',
  'public/icon-512.png',
  'public/site.webmanifest',
  'public/social-preview.png',
  'public/fonts/OFL-1.1.txt',
  'public/fonts/dm-sans-latin-variable.woff2',
  'public/fonts/fraunces-latin-variable.woff2',
  'public/fonts/ibm-plex-mono-400.woff2',
];

const missing = siteFiles.filter((relativePath) => !fs.existsSync(path.join(root, relativePath)));
if (missing.length) {
  throw new Error(`Pages build is missing required files:\n${missing.join('\n')}`);
}

const referencedPublicFiles = new Set();
for (const relativePath of ['index.html', 'styles/site.css', 'scripts/site.js', 'public/site.webmanifest']) {
  const source = fs.readFileSync(path.join(root, relativePath), 'utf8');
  for (const match of source.matchAll(/public\/[A-Za-z0-9_./-]+/g)) referencedPublicFiles.add(match[0]);
}
const omittedReferences = [...referencedPublicFiles].filter((relativePath) => !siteFiles.includes(relativePath));
if (omittedReferences.length) {
  throw new Error(`Pages build omits referenced public files:\n${omittedReferences.join('\n')}`);
}

fs.rmSync(destination, { recursive: true, force: true });
for (const relativePath of siteFiles) {
  const source = path.join(root, relativePath);
  const target = path.join(destination, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}

const bytes = siteFiles.reduce((total, relativePath) => total + fs.statSync(path.join(destination, relativePath)).size, 0);
console.log(`Assembled ${siteFiles.length} files in dist (${(bytes / 1024 / 1024).toFixed(2)} MiB).`);
