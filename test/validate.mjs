import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const footer = JSON.parse(fs.readFileSync(path.join(root, 'v1/footer.json'), 'utf8'));
const notFound = JSON.parse(fs.readFileSync(path.join(root, 'v1/not-found.json'), 'utf8'));

assert.equal(footer.schemaVersion, 1);
assert.equal(footer.credit.href, 'https://alexchernysh.com');
for (const locale of ['en', 'ru', 'he']) {
  assert.ok(footer.credit.locales[locale]?.prefix?.length > 0, `missing footer prefix for ${locale}`);
  assert.ok(footer.credit.locales[locale]?.suffix?.length > 0, `missing footer suffix for ${locale}`);
  assert.ok(notFound.locales[locale]?.title?.length > 0, `missing 404 title for ${locale}`);
  assert.ok(notFound.locales[locale]?.statement?.length > 0, `missing 404 statement for ${locale}`);
  assert.ok(notFound.locales[locale]?.question?.length > 0, `missing 404 question for ${locale}`);
  assert.ok(notFound.locales[locale]?.home?.length > 0, `missing 404 home for ${locale}`);
}

const EXPECTED_SITES = [
  'sipyourdrink.ltd',
  'bernstein.run',
  'patefona.com',
  'regularcv.com',
  'getandantino.com',
  'glyphshift.app',
  'alexchernysh.com',
];

for (const site of EXPECTED_SITES) {
  assert.ok(Array.isArray(footer.links.bySite[site]) && footer.links.bySite[site].length >= 3, `missing links for ${site}`);
}

for (const key of ['serpent', 'head', 'boulder', 'facets', 'figure']) {
  assert.ok(typeof notFound.art[key] === 'string' && notFound.art[key].startsWith('M '), `invalid SVG path ${key}`);
}

console.log(`sipyourdrink-ltd/legal validation passed (${EXPECTED_SITES.length} sites).`);
