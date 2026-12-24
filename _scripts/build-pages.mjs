// Run from the repository root with Node.js. Cloudflare Pages publishes dist/.
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';

const original = 'https://musaceesay-1.github.io/My_Portfolio/';
const primary = process.env.PORTFOLIO_ORIGIN || original;
if (![original, 'https://musaceesay.com/'].includes(primary)) {
  throw new Error('Unsupported PORTFOLIO_ORIGIN');
}
const out = 'dist';
if (existsSync(out)) throw new Error('Build from a clean checkout without a dist directory.');
const tracked = execFileSync('git', ['ls-files', '-z'], {encoding:'utf8'}).split('\0');
const publicFiles = tracked.filter(file =>
  /^(?:[\w-]+\.(?:html|css|js)|Professional Headshot\.png|robots\.txt|sitemap\.xml)$/.test(file)
  || /^assets\/(?:certifications|education|icons|projects)\/.+\.(?:svg|png|jpg|drawio)$/.test(file)
  || file === 'assets/og-image.svg'
  || file === 'Resume/Resume/Musa_Ceesay_CV.pdf'
  || /^(?:projects|project-1-systems-analysis)\/[\w-]+\.(?:html|css|js|pdf|sql)$/.test(file)
);
for (const file of publicFiles) {
  const target = join(out, file);
  mkdirSync(dirname(target), {recursive:true});
  if (/\.(html|xml|txt)$/.test(file)) {
    writeFileSync(target, readFileSync(file, 'utf8').replaceAll(original, primary));
  } else {
    copyFileSync(file, target);
  }
}
for (const file of publicFiles.filter(name => name.endsWith('.html'))) {
  const html = readFileSync(join(out,file), 'utf8');
  for (const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|#|\/\/)/i.test(url)) continue;
    let relative = decodeURIComponent(new URL(url, 'https://local.test/' + file).pathname.slice(1));
    if (relative === '' || relative.endsWith('/')) relative += 'index.html';
    if (!publicFiles.includes(relative)) throw new Error(file + ' links to missing ' + relative);
  }
}
console.log('Verified ' + publicFiles.length + ' public files. Canonical base: ' + primary);
