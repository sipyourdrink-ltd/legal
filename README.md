# sipyourdrink-ltd/legal

Canonical build-time footer metadata, custom 404 copy/artwork, and `v1` Terms of Use & Privacy Policy documents for websites operated by **Alex Chernysh**:

- `sipyourdrink.ltd` (terms: `en`; privacy: `en`, `ru`, `hi`, `zh-Hans`) — Sip Your Drink studio index
- `roplu.com` (`en`) — Roplu website, catalog and simulation at `demo.roplu.com`
- `bernstein.run` (terms: `en`; privacy: `en`, `ru`, `hi`, `zh-Hans`) — Bernstein open-source project & docs site
- `patefona.com` (`en`, `ru`) — Patefona non-commercial literary radio & 1948 TV station
- `regularcv.com` (`en`) — regularcv open-source CV layout builder
- `hireex.ai` (`en`) — Hireex job-seeker software information site
- `getandantino.com` (`en`, `ru`, `he`) — Andantino waitlist & macOS test build site
- `glyphshift.app` (`en`, `ru`, `he`) — GlyphShift macOS waitlist site *(commercial app pre-launch)*
- `alexchernysh.com` (`en`, `ru`, `he`) — Personal portfolio, writing & CV site

## Operator & Unincorporated Studio Disclosure

**Sip Your Drink is an unincorporated studio name of Alex Chernysh, an individual operating in Haifa, Israel, and is not a registered company or limited-liability entity (notwithstanding the `sipyourdrink.ltd` domain and `sipyourdrink-ltd` GitHub organization handle).**

- **RU:** Sip Your Drink — незарегистрированное студийное имя частного лица Алекса Черныша (Alex Chernysh, Хайфа, Израиль), а не зарегистрированная компания или юридическое лицо (независимо от домена `sipyourdrink.ltd` и названия организации `sipyourdrink-ltd` на GitHub).
- **HE:** Sip Your Drink הוא שם סטודיו לא מאוגד של אלכס צ'רניש (Alex Chernysh), אדם פרטי בחיפה, ישראל, ואינו חברה רשומה או תאגיד בע"מ (על אף הדומיין `sipyourdrink.ltd` ושם הארגון `sipyourdrink-ltd` ב-GitHub).

## Contents

- `v1/footer.json` — quiet one-person credit line (`en`, `ru`, `he`), unincorporated `operatorDisclosure` (`en`, `ru`, `he`), and per-site legal/status link lists (`Terms`, `Privacy`, `404`).
- `v1/not-found.json` — localized 404 copy (`en`, `ru`, `he`) and the Sisyphus-in-ouroboros SVG path data (`viewBox="0 0 240 240"`).
- `v1/legal/<site>/terms.json` & `v1/legal/<site>/privacy.json` — canonical, structured `schemaVersion: 1` legal documents per site, carrying `version`, `effectiveDate`, `updatedAt`, `operator`, `supportedLocales`, and per-locale `sections` (`id`, `heading`, `paragraphs`, optional `bullets`).

## Build-Time Consumption (Zero CI Secrets)

This repository is public (once published) so every site can pull `v1/` JSON artifacts at build time over HTTPS without GitHub tokens, CI secrets, or runtime third-party requests:

```text
https://raw.githubusercontent.com/sipyourdrink-ltd/legal/<ref>/v1/footer.json
https://raw.githubusercontent.com/sipyourdrink-ltd/legal/<ref>/v1/not-found.json
https://raw.githubusercontent.com/sipyourdrink-ltd/legal/<ref>/v1/legal/<site>/terms.json
https://raw.githubusercontent.com/sipyourdrink-ltd/legal/<ref>/v1/legal/<site>/privacy.json
```

Each site commits a local hermetic fallback snapshot so offline or isolated Docker builds never fail if GitHub Raw is unreachable, and refreshes it explicitly via `scripts/sync-legal.mjs` (or `tools/sync_legal.py`) when `SYNC_LEGAL=1`.

## Validation

```bash
npm test
```

`test/validate.mjs` enforces schema integrity across `v1/footer.json`, `v1/not-found.json`, and all 18 `v1/legal/<site>/{terms,privacy}.json` documents, checks locale parity and RTL/LTR directionality, verifies unincorporated studio disclosures, and rejects placeholder tokens or restricted professional titles.

## Copyright & Scope Notice

© 2026 Alex Chernysh. `package.json` is marked `"private": true` and `"license": "UNLICENSED"` at the package root so legal prose, brand names, and the custom 404 Sisyphus-in-ouroboros vector artwork in `v1/` remain protected; validator tooling in `test/` may be reused under `Apache-2.0` (see `LICENSE`). All `v1/legal/` documents are published solely as canonical metadata for websites operated by Alex Chernysh — they are not legal advice, are not offered as a public legal template, and all rights in brand names and custom artwork are reserved.
