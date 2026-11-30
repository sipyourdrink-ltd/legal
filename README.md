# sipyourdrink-ltd/legal

Published footer metadata, custom 404 copy/artwork, and (after legal review) published legal texts shared across Sip Your Drink sites:

- `sipyourdrink.ltd`
- `bernstein.run`
- `patefona.com`
- `regularcv.com`
- `getandantino.com`
- `glyphshift.app`
- `alexchernysh.com`

## Contents

- `v1/footer.json` — quiet one-person credit line (`en`, `ru`, `he`) and per-site legal/status link lists (`Terms`, `Privacy`, `404`).
- `v1/not-found.json` — localized 404 copy (`en`, `ru`, `he`) and the Sisyphus-in-ouroboros SVG path data (`viewBox="0 0 240 240"`).

> **Note:** Full Terms and Privacy texts are intentionally not published in this repository yet; drafts remain private until legal review is complete.

## Build-Time Consumption (Zero CI Secrets)

This repository is public so every site can fetch `v1/footer.json` and `v1/not-found.json` at build time without GitHub tokens or CI secrets:

```
https://raw.githubusercontent.com/sipyourdrink-ltd/legal/<ref>/v1/footer.json
https://raw.githubusercontent.com/sipyourdrink-ltd/legal/<ref>/v1/not-found.json
```

Each site commits a local fallback snapshot so offline or hermetic Docker builds never fail if GitHub Raw is unreachable, and refreshes it via `scripts/sync-legal.mjs` during build/sync.

## Validation

```bash
npm test
```
