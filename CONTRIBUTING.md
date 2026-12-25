# Contributing

This repository contains the canonical disclosures for sites operated by Alex Chernysh and the tooling that validates them. It is not a general legal-template library. The [copyright and scope notice](README.md#copyright--scope-notice) distinguishes Apache-2.0 validator tooling from the reserved prose, brand names and artwork in `v1/`.

## Useful corrections

For a factual correction, identify the exact site, locale, JSON path, current wording and public evidence for the correction. Do not infer a legal entity, provider relationship, retention period or operator commitment from a domain name or implementation detail. A change to a legal statement needs the operator's decision before it is adopted.

For validator improvements, use a small synthetic fixture and explain which invalid or inconsistent input should be detected. Preserve the existing schema, locale and direction checks unless the proposed change explains why they must change.

## Run the existing check

From the repository root:

```sh
npm test
```

[package.json](package.json) maps this to `node test/validate.mjs`; the [validation workflow](.github/workflows/validate.yml) runs the same command. A passing schema check does not establish legal correctness or approval of a policy change.

Check for existing work before editing. In a pull request, distinguish tooling changes from prose changes, list the files and locales affected, and record checks you actually ran. Keep feedback respectful and avoid publishing private correspondence, customer information or account data.

Preserve the [existing license](LICENSE), component notices and third-party rights. Do not relabel reserved canonical text or custom artwork as reusable just because the repository is public.
