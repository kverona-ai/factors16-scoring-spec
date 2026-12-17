# factors16-scorer (Python 3.10+)

Zero-dependency, MIT-licensed 16-factor (`IPIP-16PF`) psychometric scoring engine, mode-tagged Duo profile codec, 6-scale normal score converter, and side-by-side **Observed CTT SEM vs. Kelley (1927) True-Score Regression** toolkit — verified to **64-bit IEEE-754 bit-exact parity** with the TypeScript/ESM package (`npm install factors16-scorer`).

- **GitHub Specification & Canonical 163-Item Inventory:** [kverona-ai/factors16-scoring-spec](https://github.com/kverona-ai/factors16-scoring-spec)
- **Permanent Archival DOI (CERN / Zenodo):** [10.5281/zenodo.25292760](https://doi.org/10.5281/zenodo.25292760)
- **Live Interactive Studio & Technical Manual:** [factors16.com/16pf-questionnaire](https://factors16.com/16pf-questionnaire)
- **Interactive 6-Scale Converter (SEM vs. Kelley):** [factors16.com/psychometric-score-converter](https://factors16.com/psychometric-score-converter)

## Installation

```bash
pip install factors16-scorer
```

Pure Python 3.10+ (`py.typed` included, zero external dependencies). Uses explicit left-to-right IEEE-754 floating-point summation so results remain bit-identical across Python 3.10–3.13+ (avoiding Python 3.12+ Neumaier `sum()` 2-ULP drift relative to V8/JavaScript).

## Quickstart

```python
from factors16_scorer import (
    score_factor,
    kelley_vs_observed_t,
    convert_psychometric_score,
    encode_duo_code,
    decode_duo_code,
)

# 1. Score a (+ / - / +) 1-5 Likert factor triplet
f = score_factor([4, 2, 5], [False, True, False])
# => {'mean': 4.333333..., 'cont': 8.5, 'sten_style': 9, 'pop_sd': 0.471404..., 'oriented': [4, 4, 5]}

# 2. Compare 95% Observed CTT SEM vs. Kelley (1927) True-Score Regression (Z = +1.25, r = 0.80)
ci = kelley_vs_observed_t(1.25, 0.80)
# => obs_95:     (53.7346..., 71.2653...) (sem_t = 4.4721...)
# => kelley_hat: 60.0                     (shrinkage Delta = -2.5)
# => kelley_95:  (52.16, 67.84)           (see_t = 4.0000)

# 3. Convert Z across 6 standard psychometric scales
s = convert_psychometric_score(1.25)
# => {'sten': 8, 't_score': 62.5, 'standard_100_15': 118.75, 'stanine': 8, 'scaled_10_3': 13.75, 'nce': 76.325}

# 4. Encode / decode mode-tagged Duo profile codes (prevents 48-item vs. 163-item conflation)
code = encode_duo_code([7, 8, 6, 5, 4, 9, 7, 6, 5, 4, 6, 5, 8, 7, 9, 4], "ipip163")
# => "F16-R163-V1-7865497654658794"
parsed = decode_duo_code(code)
# => {'mode': 'ipip163', 'stens': [7, 8, 6, 5, 4, 9, 7, 6, 5, 4, 6, 5, 8, 7, 9, 4]}
```

## Exported API

- `score_factor(raw, reverse_flags)` — strict `list` Likert validator (`1–5` integers, accepts integral JSON floats such as `3.0`, rejects booleans/tuples/NaN), reverse keying (`6 - raw`), linear `1–10` Sten-style continuous & round-half-up score, and within-factor population SD (`÷ N`).
- `score_profile(factor_responses, mode)` — scores full or partial 16-factor profiles (`"quick48"` or `"ipip163"`), 5 equal-weight global composites (`Extraversion`, `Openness`, `SelfControl`, `Independence`, `Composure`), descriptive response agreement indicator, low-variance notice (`raw_var < 0.25`), and mode-tagged Duo code.
- `compute_global_composites(scores16)`, `compute_response_agreement(within_factor_pop_sds)`, `check_low_variance(raw_answered)`
- `encode_duo_code(stens16, mode)`, `decode_duo_code(code)`
- `convert_psychometric_score(z)`, `raw_to_z(raw_score, mu, sigma)`, `z_to_percentile(z)`, `percentile_to_z(pct)`, `erf_approx(x)`
- `kelley_vs_observed_t(z, r)` (alias `kelley_vs_observed`) — side-by-side 95% Observed CTT SEM and Kelley (1927) regressed true-score SEE intervals for T-scores and continuous Sten (preserving unclipped bounds alongside `[1, 10]` clipped bounds).

## Scientific Boundary & License

Published under the **MIT License** by **Nuvix Labs Limited (Hong Kong SAR)**. Factors16 is independent educational software and is **not affiliated with, endorsed by, or connected to** Pearson, IPAT, or commercial **16PF®** publishers. Linear Sten-style outputs are non-normed educational scores and **must not** be used for employment screening, hiring, promotion, clinical diagnosis, or educational placement.
