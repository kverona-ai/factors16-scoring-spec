# Contributing to Factors16 Open Psychometric Scoring Spec

Thank you for helping audit, test, and strengthen open psychometric tooling for [factors16.com](https://factors16.com).

## Scope & Scientific Integrity Rules

Because personality assessment tooling is often misused, every contribution to this repository must respect four strict boundaries:

1. **Zero Fabricated Validation or Norms:** Do not claim or imply empirical norming, test-retest reliability, factor-analytic validation, or clinical/HR suitability unless backed by an openly published, version-pinned dataset and preregistered analysis.
2. **Strict Non-Affiliation:** Factors16 is an independent educational studio operated by Nuvix Labs Limited. Never imply endorsement by or affiliation with Pearson, IPAT, or commercial 16PF® publishers.
3. **Bit-Exact Cross-Language Parity:** Any change to scoring formulas, rounding semantics (`roundHalfUp`), input validation, or Classical Test Theory (SEM / Kelley SEE) routines **must** update:
   - `spec/factors16-scoring-spec.v19.json`
   - `sdk/ts/src/index.mjs` + `sdk/ts/src/index.d.ts` + `sdk/ts/test/parity.test.mjs`
   - `sdk/python/factors16_scorer/__init__.py` + `sdk/python/tests/test_parity.py`
   - Both snapshot emitters so `diff -u ts_snapshot.json py_snapshot.json` exits `0`.
4. **Canonical 163-Item Inventory Immutability:** `spec/ipip-163-canonical.json` reproduces the public-domain Goldberg preliminary IPIP-16PF item keys (`15 × 10 + 13 = 163` items; SHA-256 `b3bb55b23f1735715a1098682a1554de4d4e67d0027b211e16994aa1a768b565`). Any upstream correction requires primary citation from [ipip.ori.org/new16PFKey.htm](https://ipip.ori.org/new16PFKey.htm) and a spec version bump.

## Running Local Checks

```bash
# 1. TypeScript / ESM parity tests
node --test sdk/ts/test/parity.test.mjs

# 2. Python unit & vector tests
python3 -m unittest discover -s sdk/python/tests -v

# 3. Cross-runtime IEEE-754 bit-exact snapshot diff
node sdk/ts/test/emit-snapshot.mjs > /tmp/ts_snapshot.json
python3 sdk/python/tests/emit_snapshot.py > /tmp/py_snapshot.json
diff -u /tmp/ts_snapshot.json /tmp/py_snapshot.json
```

## Methodology & Formula Correction SLA

Verified mathematical bugs, rounding discrepancies, or psychometric documentation issues are triaged and patched within **7 calendar days**, with dated release notes published both here and on [factors16.com/16pf-questionnaire](https://factors16.com/16pf-questionnaire).
