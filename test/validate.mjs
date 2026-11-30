import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
assert.equal(pkg.private, true, 'package.json must stay private: true');

const footer = JSON.parse(fs.readFileSync(path.join(root, 'v1/footer.json'), 'utf8'));
const notFound = JSON.parse(fs.readFileSync(path.join(root, 'v1/not-found.json'), 'utf8'));

// R0-3: Reject protected engineering/architecture titles across EN/RU/HE operator & credit strings.
const PROTECTED_TITLES_ASCII = /\b(engineer|architect)\b/i;
const PROTECTED_TITLES_UNICODE = /(?<![\p{L}\p{N}])(engineer|architect|инженер|архитектор|מהנדס|אדריכל|ארכיטקט)(?![\p{L}\p{N}])/iu;

function assertNoProtectedTitles(text, label) {
  assert.ok(!PROTECTED_TITLES_ASCII.test(text) && !PROTECTED_TITLES_UNICODE.test(text), `protected title word found in ${label}: ${text}`);
}

assert.equal(footer.schemaVersion, 1);
assert.equal(footer.credit.href, 'https://alexchernysh.com');
assertNoProtectedTitles(footer.credit.label, 'credit.label');

for (const locale of ['en', 'ru', 'he']) {
  const disclosure = footer.operatorDisclosure?.[locale];
  assert.ok(typeof disclosure === 'string' && disclosure.length > 0, `missing operatorDisclosure for ${locale}`);
  assertNoProtectedTitles(disclosure, `operatorDisclosure.${locale}`);

  assert.ok(footer.credit.locales[locale]?.prefix?.length > 0, `missing footer prefix for ${locale}`);
  assert.ok(footer.credit.locales[locale]?.suffix?.length > 0, `missing footer suffix for ${locale}`);
  assertNoProtectedTitles(footer.credit.locales[locale].prefix, `credit.${locale}.prefix`);
  assertNoProtectedTitles(footer.credit.locales[locale].suffix, `credit.${locale}.suffix`);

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

console.log(`sipyourdrink-ltd/legal validation passed (${EXPECTED_SITES.length} sites, R0-1/R0-2/R0-3 verified).`);
