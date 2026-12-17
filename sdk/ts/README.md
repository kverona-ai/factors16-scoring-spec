# factors16-scorer (JavaScript / TypeScript ESM)

Zero-dependency, MIT-licensed 16-factor (`IPIP-16PF`) psychometric scoring engine, mode-tagged Duo profile codec, 6-scale normal score converter, and side-by-side **Observed CTT SEM vs. Kelley (1927) True-Score Regression** toolkit — verified to **64-bit IEEE-754 bit-exact parity** with the Python reference package (`pip install factors16-scorer`).

- **GitHub Specification & Canonical 163-Item Inventory:** [kverona-ai/factors16-scoring-spec](https://github.com/kverona-ai/factors16-scoring-spec)
- **Permanent Archival DOI (CERN / Zenodo):** [10.5281/zenodo.25292760](https://doi.org/10.5281/zenodo.25292760)
- **Live Interactive Studio & Technical Manual:** [factors16.com/16pf-questionnaire](https://factors16.com/16pf-questionnaire)
- **Interactive 6-Scale Converter (SEM vs. Kelley):** [factors16.com/psychometric-score-converter](https://factors16.com/psychometric-score-converter)

## Installation

```bash
npm install factors16-scorer
```

Works in Node.js 20+, Deno, Bun, and modern browsers with bundled TypeScript declarations (`index.d.ts`) and zero runtime dependencies.

## Quickstart

```ts
import {
  scoreFactor,
  kelleyVsObservedT,
  convertPsychometricScore,
  encodeDuoCode,
  decodeDuoCode
} from "factors16-scorer";

// 1. Score a (+ / - / +) 1-5 Likert factor triplet
const f = scoreFactor([4, 2, 5], [false, true, false]);
// => { mean: 4.333333..., cont: 8.5, stenStyle: 9, popSd: 0.471404..., oriented: [4, 4, 5] }

// 2. Compare 95% Observed CTT SEM vs. Kelley (1927) True-Score Regression (Z = +1.25, r = 0.80)
const ci = kelleyVsObservedT(1.25, 0.80);
// => obs95:     [53.7346..., 71.2653...] (semT = 4.4721...)
// => kelleyHat: 60.0                     (shrinkage Delta = -2.5)
// => kelley95:  [52.16, 67.84]           (seeT = 4.0000)

// 3. Convert Z across 6 standard psychometric scales
const s = convertPsychometricScore(1.25);
// => { sten: 8, tScore: 62.5, standard100_15: 118.75, stanine: 8, scaled10_3: 13.75, nce: 76.325 }

// 4. Encode / decode mode-tagged Duo profile codes (prevents 48-item vs. 163-item conflation)
const code = encodeDuoCode([7, 8, 6, 5, 4, 9, 7, 6, 5, 4, 6, 5, 8, 7, 9, 4], "ipip163");
// => "F16-R163-V1-7865497654658794"
const parsed = decodeDuoCode(code);
// => { mode: "ipip163", stens: [7, 8, 6, 5, 4, 9, 7, 6, 5, 4, 6, 5, 8, 7, 9, 4] }
```

## Exported API

- `scoreFactor(raw, reverseFlags)` — strict dense-array Likert validator (`1–5` integers), reverse keying (`6 - raw`), linear `1–10` Sten-style continuous & round-half-up score, and within-factor population SD (`÷ N`).
- `scoreProfile(factorResponses, mode)` — scores full or partial 16-factor profiles (`"quick48"` or `"ipip163"`), 5 equal-weight global composites (`Extraversion`, `Openness`, `SelfControl`, `Independence`, `Composure`), descriptive response agreement indicator, low-variance notice (`rawVar < 0.25`), and mode-tagged Duo code.
- `computeGlobalComposites(scores16)`, `computeResponseAgreement(withinFactorPopSds)`, `checkLowVariance(rawAnswered)`
- `encodeDuoCode(stens16, mode)`, `decodeDuoCode(code)`
- `convertPsychometricScore(z)`, `rawToZ(rawScore, mu, sigma)`, `zToPercentile(z)`, `percentileToZ(pct)`, `erfApprox(x)`
- `kelleyVsObservedT(z, r)` (alias `kelleyVsObserved`) — side-by-side 95% Observed CTT SEM and Kelley (1927) regressed true-score SEE intervals for T-scores and continuous Sten (preserving unclipped bounds alongside `[1, 10]` clipped bounds).

## Scientific Boundary & License

Published under the **MIT License** by **Nuvix Labs Limited (Hong Kong SAR)**. Factors16 is independent educational software and is **not affiliated with, endorsed by, or connected to** Pearson, IPAT, or commercial **16PF®** publishers. Linear Sten-style outputs are non-normed educational scores and **must not** be used for employment screening, hiring, promotion, clinical diagnosis, or educational placement.
