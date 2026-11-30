# sipyourdrink-ltd/legal

Published footer metadata, operator disclosure, custom 404 copy/artwork, and (after legal review) published legal texts shared across sites operated by Alex Chernysh:

- `sipyourdrink.ltd`
- `bernstein.run`
- `patefona.com`
- `regularcv.com`
- `getandantino.com`
- `glyphshift.app`
- `alexchernysh.com`

## Rights & Operator Notice

© 2026 Alex Chernysh. Canonical legal metadata for sites operated by Alex Chernysh; not legal advice or a public template unless separately licensed.

Sip Your Drink is an unincorporated studio name of Alex Chernysh (Haifa, Israel), not a registered company or limited-liability entity (notwithstanding the `sipyourdrink.ltd` domain and `sipyourdrink-ltd` GitHub organization handle).

## Contents

- `v1/footer.json` — localized unincorporated operator disclosure (`en`, `ru`, `he`), quiet one-person credit line (`en`, `ru`, `he`), and per-site legal/status link lists (`Terms`, `Privacy`, `404`).
- `v1/not-found.json` — localized 404 copy (`en`, `ru`, `he`) and the Sisyphus-in-ouroboros SVG path data (`viewBox="0 0 240 240"`).

> **Note:** Full Terms and Privacy texts are intentionally not published in this repository yet; drafts remain private until legal review is complete.

## Build-Time Consumption (Zero CI Secrets)

This repository is public so every site can fetch `v1/footer.json` and `v1/not-found.json` at build time without GitHub tokens or CI secrets:

```text
https://raw.githubusercontent.com/sipyourdrink-ltd/legal/<ref>/v1/footer.json
https://raw.githubusercontent.com/sipyourdrink-ltd/legal/<ref>/v1/not-found.json
```

Each site commits a local fallback snapshot so offline or hermetic Docker builds never fail if GitHub Raw is unreachable, and refreshes it via `scripts/sync-legal.mjs` (or `tools/sync_legal.py`) during build/sync.

## Validation

```bash
npm test
```
