import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
assert.equal(pkg.private, true, 'package.json must stay private: true');

const footer = JSON.parse(fs.readFileSync(path.join(root, 'v1/footer.json'), 'utf8'));
const notFound = JSON.parse(fs.readFileSync(path.join(root, 'v1/not-found.json'), 'utf8'));

assert.equal(footer.schemaVersion, 1);
assert.equal(notFound.schemaVersion, 1);
assert.equal(footer.credit.href, 'https://alexchernysh.com');

for (const locale of ['en', 'ru', 'he']) {
  assert.ok(footer.operatorDisclosure?.[locale]?.length > 40, `missing operatorDisclosure for ${locale}`);
  assert.ok(footer.credit.locales[locale]?.prefix?.length > 0, `missing footer prefix for ${locale}`);
  assert.ok(footer.credit.locales[locale]?.suffix?.length > 0, `missing footer suffix for ${locale}`);
  assert.ok(notFound.locales[locale]?.title?.length > 0, `missing 404 title for ${locale}`);
  assert.ok(notFound.locales[locale]?.statement?.length > 0, `missing 404 statement for ${locale}`);
  assert.ok(notFound.locales[locale]?.question?.length > 0, `missing 404 question for ${locale}`);
  assert.ok(notFound.locales[locale]?.home?.length > 0, `missing 404 home for ${locale}`);
}

const SITE_MATRIX = {
  'roplu.com': { locales: ['en'], email: 'hey@sipyourdrink.ltd' },
  'sipyourdrink.ltd': { locales: ['en'], privacyLocales: ['en', 'ru', 'hi', 'zh-Hans'], email: 'hey@sipyourdrink.ltd' },
  'bernstein.run': { locales: ['en'], privacyLocales: ['en', 'ru', 'hi', 'zh-Hans'], email: 'forte@bernstein.run' },
  'patefona.com': { locales: ['en', 'ru'], email: 'concerns@patefona.com' },
  'regularcv.com': { locales: ['en'], email: 'hey@sipyourdrink.ltd' },
  'hireex.ai': { locales: ['en'], email: 'hey@sipyourdrink.ltd' },
  'getandantino.com': { locales: ['en', 'ru', 'he'], email: 'alex@alexchernysh.com' },
  'glyphshift.app': { locales: ['en', 'ru', 'he'], email: 'hello@glyphshift.app' },
  'alexchernysh.com': { locales: ['en', 'ru', 'he'], email: 'alex@alexchernysh.com' },
};

const EXPECTED_SITES = Object.keys(SITE_MATRIX);

for (const site of EXPECTED_SITES) {
  assert.ok(Array.isArray(footer.links.bySite[site]) && footer.links.bySite[site].length >= 3, `missing links for ${site}`);
}

for (const key of ['serpent', 'head', 'boulder', 'facets', 'figure']) {
  assert.ok(typeof notFound.art[key] === 'string' && notFound.art[key].startsWith('M '), `invalid SVG path ${key}`);
}

// Guardrail regexes (R0-1, R0-2, R0-3 TW-1..TW-8, privacy masking)
const PLACEHOLDER_RE = /OPERATOR_NAME|OPERATOR_DOMAIN|your-domain\.example|\bTBD\b|\bTODO\b/;
const FALSE_CORP_RE = /Sip\s*Your\s*Drink\s+Ltd\b/i;
const TITLE_EN_RE = /\b(engineer|engineers|architect|architects)\b/i;
const TITLE_RU_RE = /(^|[^а-яё])(инженер|инженера|инженеру|инженером|инженере|инженеры|инженеров|архитектор|архитектора|архитектору|архитектором|архитекторы)([^а-яё]|$)/i;
const TITLE_HE_RE = /(מהנדס|מהנדסת|מהנדסים|אדריכל|אדריכלית|אדריכלים|ארכיטקט)/;
const PRIVATE_LEAK_RE = /sanderchernitsky/i;
const NINE_DIGITS_RE = /(?<!\d)\d{9,}(?!\d)/;

function assertCleanText(text, label, { allowSvgCoords = false } = {}) {
  assert.ok(!PLACEHOLDER_RE.test(text), `${label}: contains placeholder token`);
  assert.ok(!FALSE_CORP_RE.test(text), `${label}: contains prohibited 'Sip Your Drink Ltd' corporate claim`);
  assert.ok(!TITLE_EN_RE.test(text), `${label}: contains restricted English title word (TW-1..TW-8)`);
  assert.ok(!TITLE_RU_RE.test(text), `${label}: contains restricted Russian title word (TW-1..TW-8)`);
  assert.ok(!TITLE_HE_RE.test(text), `${label}: contains restricted Hebrew title word (TW-1..TW-8)`);
  assert.ok(!PRIVATE_LEAK_RE.test(text), `${label}: contains private mailbox identifier`);
  if (!allowSvgCoords) {
    assert.ok(!NINE_DIGITS_RE.test(text), `${label}: contains unmasked 9+ digit sequence`);
  }
}

for (const rel of ['README.md', 'LICENSE', 'package.json', 'v1/footer.json']) {
  assertCleanText(fs.readFileSync(path.join(root, rel), 'utf8'), rel);
}
assertCleanText(fs.readFileSync(path.join(root, 'v1/not-found.json'), 'utf8'), 'v1/not-found.json', { allowSvgCoords: true });

let legalDocCount = 0;

for (const [site, spec] of Object.entries(SITE_MATRIX)) {
  for (const docType of ['terms', 'privacy']) {
    const rel = path.posix.join('v1/legal', site, `${docType}.json`);
    const fullPath = path.join(root, rel);
    assert.ok(fs.existsSync(fullPath), `missing canonical legal file ${rel}`);

    const raw = fs.readFileSync(fullPath, 'utf8');
    assertCleanText(raw, rel);

    const doc = JSON.parse(raw);
    assert.equal(doc.schemaVersion, 1, `${rel}: invalid schemaVersion`);
    assert.equal(doc.site, site, `${rel}: site mismatch`);
    assert.equal(doc.docType, docType, `${rel}: docType mismatch`);
    assert.match(doc.version, /^1\.\d+\.\d+$/, `${rel}: invalid version`);
    assert.match(doc.effectiveDate, /^\d{4}-\d{2}-\d{2}$/, `${rel}: invalid effectiveDate`);
    assert.match(doc.updatedAt, /^\d{4}-\d{2}-\d{2}$/, `${rel}: invalid updatedAt`);

    assert.equal(doc.operator?.name, 'Alex Chernysh', `${rel}: invalid operator.name`);
    assert.equal(doc.operator?.studioName, 'Sip Your Drink', `${rel}: invalid operator.studioName`);
    assert.equal(doc.operator?.legalStatus, 'individual', `${rel}: invalid operator.legalStatus`);
    assert.equal(doc.operator?.registeredCompany, false, `${rel}: registeredCompany must be false`);
    assert.equal(doc.operator?.city, 'Haifa', `${rel}: invalid operator.city`);
    assert.equal(doc.operator?.country, 'Israel', `${rel}: invalid operator.country`);
    assert.equal(doc.operator?.contactEmail, spec.email, `${rel}: contactEmail mismatch`);

    assert.equal(doc.defaultLocale, 'en', `${rel}: defaultLocale must be en`);
    const expectedLocales = docType === 'privacy' ? (spec.privacyLocales || spec.locales) : spec.locales;
    assert.deepEqual(doc.supportedLocales, expectedLocales, `${rel}: supportedLocales mismatch`);
    assert.deepEqual(Object.keys(doc.locales), expectedLocales, `${rel}: locales keys mismatch`);

    let baselineSectionIds = null;

    for (const locale of expectedLocales) {
      const loc = doc.locales[locale];
      assert.equal(loc.lang, locale, `${rel} [${locale}]: lang mismatch`);
      assert.equal(loc.dir, locale === 'he' ? 'rtl' : 'ltr', `${rel} [${locale}]: dir mismatch`);
      assert.ok(loc.eyebrow?.length > 3, `${rel} [${locale}]: missing eyebrow`);
      assert.ok(loc.title?.length >= (locale === 'zh-Hans' ? 2 : 3), `${rel} [${locale}]: missing title`);
      assert.ok(loc.updatedLabel?.length > 10, `${rel} [${locale}]: missing updatedLabel`);
      assert.ok(loc.summary?.length > 20, `${rel} [${locale}]: missing summary`);
      const disclosure = docType === 'privacy' && spec.privacyLocales && locale !== 'en'
        ? JSON.parse(fs.readFileSync(path.join(root, 'v1/legal/sipyourdrink.ltd/privacy.json'), 'utf8')).locales[locale].operatorDisclosure
        : footer.operatorDisclosure[locale];
      assert.equal(loc.operatorDisclosure, disclosure, `${rel} [${locale}]: operatorDisclosure mismatch`);
      assert.ok(Array.isArray(loc.sections) && loc.sections.length >= 5, `${rel} [${locale}]: insufficient sections`);

      if (docType === 'privacy' && spec.privacyLocales && locale !== 'en') {
        assert.equal(loc.operatorDisclosure, loc.sections[0].paragraphs[1], `${rel} [${locale}]: disclosure not rendered`);
        assert.notEqual(loc.summary, doc.locales.en.summary, `${rel} [${locale}]: summary untranslated`);
        const sourceHash = createHash('sha256').update(JSON.stringify(doc.locales.en)).digest('hex');
        assert.equal(loc.sourceHash, sourceHash, `${rel} [${locale}]: English source changed; review translation`);
        for (const [index, section] of loc.sections.entries()) {
          const source = doc.locales.en.sections[index];
          assert.equal(section.paragraphs.length, source.paragraphs.length, `${rel} [${locale}]#${source.id}: paragraph count drift`);
          assert.equal((section.bullets || []).length, (source.bullets || []).length, `${rel} [${locale}]#${source.id}: bullet count drift`);
          assert.notEqual(section.heading, source.heading, `${rel} [${locale}]#${source.id}: heading untranslated`);
          section.paragraphs.forEach((text, i) => assert.notEqual(text, source.paragraphs[i], `${rel} [${locale}]#${source.id}: paragraph untranslated`));
          (section.bullets || []).forEach((text, i) => assert.notEqual(text, source.bullets[i], `${rel} [${locale}]#${source.id}: bullet untranslated`));
        }
        assert.ok(loc.updatedLabel.includes(doc.updatedAt) && loc.updatedLabel.includes(doc.effectiveDate), `${rel} [${locale}]: date mismatch`);
      }

      const sectionIds = loc.sections.map((s) => s.id);
      if (!baselineSectionIds) {
        baselineSectionIds = sectionIds;
      } else {
        assert.deepEqual(sectionIds, baselineSectionIds, `${rel} [${locale}]: section IDs drift from en`);
      }

      const fullLocaleBody = loc.sections
        .map((s) => [s.heading, ...(s.paragraphs || []), ...(s.bullets || [])].join('\n'))
        .join('\n');

      for (const sec of loc.sections) {
        assert.ok(typeof sec.id === 'string' && /^[a-z0-9-]+$/.test(sec.id), `${rel} [${locale}]: invalid section id ${sec.id}`);
        assert.ok(typeof sec.heading === 'string' && sec.heading.length > 2, `${rel} [${locale}]#${sec.id}: missing heading`);
        assert.ok(Array.isArray(sec.paragraphs) && sec.paragraphs.length >= 1, `${rel} [${locale}]#${sec.id}: empty paragraphs`);
        for (const p of sec.paragraphs) {
          assert.ok(typeof p === 'string' && p.trim().length > 10, `${rel} [${locale}]#${sec.id}: short/invalid paragraph`);
        }
        if (sec.bullets !== undefined) {
          assert.ok(Array.isArray(sec.bullets) && sec.bullets.length >= 1, `${rel} [${locale}]#${sec.id}: empty bullets array`);
          for (const b of sec.bullets) {
            assert.ok(typeof b === 'string' && b.trim().length > 10, `${rel} [${locale}]#${sec.id}: short/invalid bullet`);
          }
        }
      }

      // Ensure unincorporated disclosure appears inside rendered sections prose too
      assert.ok(fullLocaleBody.includes('Sip Your Drink'), `${rel} [${locale}]: sections prose missing 'Sip Your Drink'`);
      if (locale === 'en') {
        assert.ok(fullLocaleBody.includes('not a registered company'), `${rel} [en]: missing unincorporated phrase in sections`);
        if (docType === 'terms') {
          assert.ok(fullLocaleBody.includes('State of Israel'), `${rel} [en]: missing governing law`);
          assert.ok(fullLocaleBody.includes('Haifa'), `${rel} [en]: missing Haifa venue`);
          assert.ok(fullLocaleBody.includes('mandatory consumer-protection'), `${rel} [en]: missing mandatory consumer carve-out`);
        } else {
          assert.ok(fullLocaleBody.includes('Section 11'), `${rel} [en]: missing IL PPL Section 11 notice`);
          assert.ok(fullLocaleBody.includes('30 days'), `${rel} [en]: missing 30-day response SLA`);
          assert.ok(fullLocaleBody.includes('הרשות להגנת הפרטיות'), `${rel} [en]: missing Israeli PPA complaint notice`);
        }
      }
    }

    legalDocCount += 1;
  }
}

console.log(`sipyourdrink-ltd/legal validation passed (${EXPECTED_SITES.length} sites, ${legalDocCount} canonical v1 legal documents).`);
