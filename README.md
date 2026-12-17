<p align="center">
  <a href="https://factors16.com/16pf-questionnaire" title="Factors16 Open Psychometric Scoring Spec v19">
    <img src="./assets/hero-banner.svg" alt="Factors16 Open Psychometric Scoring Spec v19 — 16-Factor Compass & 5-Axis Radar" width="100%" />
  </a>
</p>

<p align="center">
  <a href="./spec/factors16-scoring-spec.v19.json">
    <img src="https://img.shields.io/badge/psychometrics-16%20factors%20%2B%205%20globals-1F4A3C?style=flat-square" alt="16 Factors + 5 Globals" />
  </a>
  <a href="https://pypi.org/project/factors16-scorer/">
    <img src="https://img.shields.io/pypi/v/factors16-scorer?label=PyPI&color=1F4A3C&style=flat-square" alt="PyPI factors16-scorer" />
  </a>
  <a href="https://doi.org/10.5281/zenodo.25292760">
    <img src="https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25292760-1F4A3C?style=flat-square" alt="Zenodo DOI 10.5281/zenodo.25292760" />
  </a>
  <a href="https://github.com/kverona-ai/factors16-scoring-spec/releases/tag/v19.0.3">
    <img src="https://img.shields.io/badge/spec-v19.0.3-231E18?style=flat-square" alt="Spec v19.0.3" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-B85D3B?style=flat-square" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/runtime_deps-0%20(TS%20%2B%20Python)-231E18?style=flat-square" alt="Zero Dependencies" />
  <a href="./spec/ipip-163-canonical.json">
    <img src="https://img.shields.io/badge/IPIP--163_SHA--256-verified-1F4A3C?style=flat-square" alt="IPIP-163 SHA-256 Verified" />
  </a>
  <a href="https://factors16.com/psychometric-score-converter">
    <img src="https://img.shields.io/badge/live_studio-factors16.com-B85D3B?style=flat-square" alt="Live Studio on factors16.com" />
  </a>
</p>

<p align="center">
  <a href="#-live-interactive-suite">Live Suite</a> &nbsp;·&nbsp;
  <a href="#-dual-mode-architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#-30-second-quickstart">Quickstart</a> &nbsp;·&nbsp;
  <a href="#-observed-sem-vs-kelley-true-score">SEM vs. Kelley</a> &nbsp;·&nbsp;
  <a href="#-the-16-factor-spectrum-plate">16-Factor Plate</a> &nbsp;·&nbsp;
  <a href="#-auditable-verification--deep-dives">Verification</a> &nbsp;·&nbsp;
  <a href="#-how-to-cite">Citation</a>
</p>

---

> **Psychometric software shouldn't be a proprietary black box.**
> `factors16-scoring-spec` is the open, MIT-licensed mathematical specification, canonical 163-item Goldberg IPIP-16PF registry, and zero-dependency **TypeScript/ESM + Python** reference SDK powering [factors16.com](https://factors16.com) — guaranteed to **64-bit IEEE-754 bit-exact parity** across V8 and CPython.

<br/>

<table width="100%">
<tr>
<td width="25%" align="center" valign="top">
  <h3>163 + 48</h3>
  <strong>Dual-Mode Instruments</strong><br/>
  <sub>Public-domain Goldberg IPIP-16PF &amp; 5-min Short-Form with distinct Duo prefixes</sub>
</td>
<td width="25%" align="center" valign="top">
  <h3>6 Scales + Kelley</h3>
  <strong>Psychometric Converter</strong><br/>
  <sub>Z, Sten, T, 100/15, Stanine, 10/3, NCE + side-by-side SEM vs. SEE intervals</sub>
</td>
<td width="25%" align="center" valign="top">
  <h3>0 Deps · 0 Telemetry</h3>
  <strong>Browser-Local Core</strong><br/>
  <sub>Zero external packages, zero raw answer uploads, pure deterministic math</sub>
</td>
<td width="25%" align="center" valign="top">
  <h3>64-Bit Exact</h3>
  <strong>TS ⇄ Python Parity</strong><br/>
  <sub>Identical strict input guards &amp; IEEE-754 double precision across runtimes</sub>
</td>
</tr>
</table>

<br/>

## ✦ Live Interactive Suite

Every equation, test vector, and scoring mode in this repository runs live and **100% browser-locally** (zero raw answer telemetry) on [factors16.com](https://factors16.com):

| Interactive Tool | Mode / Purpose | Time & Scale | Live Link |
| :--- | :--- | :--- | :--- |
| **48-Item Quick Studio** | Rapid 16-factor self-reflection (`3` items/factor, `+ / − / +`) | ~5 min · `F16-Q48-V1-…` | **[Launch Quick Studio →](https://factors16.com/)** |
| **163-Item Research Mode** | Full public-domain Goldberg preliminary IPIP-16PF (`15×10 + 13`) | ~15 min · `F16-R163-V1-…` | **[Launch 163-Item Test →](https://factors16.com/163-item-ipip-16pf-test)** |
| **6-Scale Score Converter** | `Z`, `Sten`, `T`, `100/15`, `Stanine`, `10/3`, `NCE` + **SEM vs. Kelley** | Instant · CSV + Embed | **[Open Score Converter →](https://factors16.com/psychometric-score-converter)** |
| **16PF Technical Manual** | Complete item catalog, formulas, golden vectors & methodology | Spec `v19` Reference | **[Read Technical Manual →](https://factors16.com/16pf-questionnaire)** |

<sub>Multilingual Sten-scale reference guides: [English Sten Score Guide](https://factors16.com/sten-score-guide) · [Guía de Decatipos / Escala Sten (ES)](https://factors16.com/es/guia-escala-sten) · [標準10段階得点・Stenスコアガイド (JA)](https://factors16.com/ja/sten-score-guide) · [16PF vs. MBTI vs. Big Five](https://factors16.com/16pf-vs-mbti-big-five)</sub>

<br/>

## ✦ Dual-Mode Architecture

<p align="center">
  <img src="./assets/dual-mode-architecture.svg" alt="Factors16 Dual-Mode Local-First Architecture and Cross-Runtime Parity Pipeline" width="100%" />
</p>

Why does Factors16 tag Duo profile codes with explicit mode prefixes (`F16-Q48-V1-…` vs. `F16-R163-V1-…`)?
Because **a 48-item short form (`13` discrete mean levels per factor) and a 163-item public-domain inventory are NOT psychometrically equivalent**, even when both render onto a `1–10` linear Sten-style display scale. Mode-tagged encoding prevents silent cross-mode conflation when comparing profiles or exporting JSON.

<br/>

## ✦ 30-Second Quickstart

Install the zero-dependency Python package from [PyPI](https://pypi.org/project/factors16-scorer/) (`pip install factors16-scorer`), or drop the zero-dependency ESM module straight into Node 20+, Deno, Bun, or browsers.

```bash
pip install factors16-scorer
```

<table>
<tr>
<th align="left">TypeScript / ESM (<code>sdk/ts/src/index.mjs</code>)</th>
<th align="left">Python 3.10+ (<code>pip install factors16-scorer</code>)</th>
</tr>
<tr>
<td valign="top">

```ts
import {
  scoreFactor,
  kelleyVsObservedT,
  convertPsychometricScore,
  encodeDuoCode
} from "./sdk/ts/src/index.mjs";

// 1. Score a (+ / - / +) factor triplet
const f = scoreFactor([4, 2, 5], [false, true, false]);
// => { mean: 4.333333..., cont: 8.5, stenStyle: 9, popSd: 0.471404... }

// 2. Observed 95% SEM vs. Kelley True-Score (Z = +1.25, r = 0.80)
const ci = kelleyVsObservedT(1.25, 0.80);
// => obs95:     [53.7346..., 71.2653...] (SEM_T = 4.4721)
// => kelleyHat: 60.0 (Delta = -2.5 shrinkage)
// => kelley95:  [52.16, 67.84]           (SEE_T = 4.0000)

// 3. Convert Z across all 6 standardized psychometric scales
const s = convertPsychometricScore(1.25);
// => { sten: 8, tScore: 62.5, standard100_15: 118.75, stanine: 8, scaled10_3: 13.75, nce: 76.325 }

// 4. Mode-tagged Duo profile codec
encodeDuoCode([7,8,6,5,4,9,7,6,5,4,6,5,8,7,9,4], "ipip163");
// => "F16-R163-V1-7865497654658794"
```

</td>
<td valign="top">

```python
from factors16_scorer import (
    score_factor,
    kelley_vs_observed_t,
    convert_psychometric_score,
    encode_duo_code,
)

# 1. Score a (+ / - / +) factor triplet
f = score_factor([4, 2, 5], [False, True, False])
# => {'mean': 4.333333..., 'cont': 8.5, 'sten_style': 9, 'pop_sd': 0.471404...}

# 2. Observed 95% SEM vs. Kelley True-Score (Z = +1.25, r = 0.80)
ci = kelley_vs_observed_t(1.25, 0.80)
# => obs_95:     (53.7346..., 71.2653...) (sem_t = 4.4721)
# => kelley_hat: 60.0 (Delta = -2.5 shrinkage)
# => kelley_95:  (52.16, 67.84)           (see_t = 4.0000)

# 3. Convert Z across all 6 standardized psychometric scales
s = convert_psychometric_score(1.25)
# => {'sten': 8, 't_score': 62.5, 'standard_100_15': 118.75, 'stanine': 8, 'scaled_10_3': 13.75, 'nce': 76.325}

# 4. Mode-tagged Duo profile codec
encode_duo_code([7,8,6,5,4,9,7,6,5,4,6,5,8,7,9,4], "ipip163")
# => "F16-R163-V1-7865497654658794"
```

</td>
</tr>
</table>

<br/>

## ✦ Observed SEM vs. Kelley True-Score

Most online score converters either omit measurement error entirely or blur **Observed-Score CTT SEM** with **Kelley's (1927) Regressed True-Score Interval (SEE)**. This specification implements **both side-by-side** at full IEEE-754 floating-point precision:

<p align="center">
  <a href="https://factors16.com/psychometric-score-converter?z=1.25&r=0.80&ci=both#calc" title="Explore interactively on factors16.com">
    <img src="./assets/sem-vs-kelley-diagram.svg" alt="Observed CTT SEM vs Kelley Regressed True-Score Interval Diagram at Z = +1.25 and r = 0.80" width="100%" />
  </a>
</p>

### Core Psychometric Formulas (`spec v19`)

- **Linear Sten-Style Primary Mapping** (non-normed educational linear stretch of Likert mean $\bar{X}_f \in [1,5]$):

$$C_f = 1 + 2.25(\bar{X}_f - 1), \qquad \mathrm{StenStyle}_f = \mathrm{clip}\!\left(\lfloor C_f + 0.5 \rfloor,\; 1,\; 10\right)$$

- **Observed-Score CTT 95% SEM** (symmetric around observed score $X$, assuming normed reference $\sigma$ and empirical $r_{xx} \in (0,1)$):

$$\mathrm{SEM} = \sigma\sqrt{1 - r_{xx}}, \qquad \mathrm{CI}_{95}^{\mathrm{obs}} = X \pm 1.96\,\mathrm{SEM}$$

- **Kelley Regressed True-Score & 95% SEE** (pulls extreme scores toward $\mu$ before constructing the conditional interval around $\hat{T}$):

$$\hat{T} = \mu + r_{xx}(X - \mu), \qquad \mathrm{SEE} = \sigma\sqrt{r_{xx}(1 - r_{xx})}, \qquad \mathrm{CI}_{95}^{\mathrm{Kelley}} = \hat{T} \pm 1.96\,\mathrm{SEE}$$

- **Response Quality Indicators** (informational only — zero score penalty):

$$\mathrm{Agreement} = \mathrm{clip}\!\left(\lfloor 100 - 26 \cdot \overline{\mathrm{SD}}_{\mathrm{pop}} + 0.5 \rfloor,\; 48,\; 99\right), \qquad \mathrm{LowVarianceNotice} \iff N \ge 16 \;\land\; \mathrm{Var}_{\mathrm{raw}} < 0.25$$

#### Verified Golden Converter Vectors (IEEE-754 Exact in Both SDKs)

| Input ($Z$, $r_{xx}$) | Observed $T$ | Observed 95% SEM ($T$) | Kelley $\hat{T}$ ($\Delta$) | Kelley 95% SEE ($T$) | Kelley Sten $\hat{C}$ & 95% SEE (Clipped / Unclipped) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`Z = +1.25`, `r = 0.80`** | `62.5` | `53.73 – 71.27` | **`60.0`** (`−2.5`) | **`52.16 – 67.84`** | `7.50` · `5.93 – 9.07` *(unclipped: `5.93 – 9.07`)* |
| **`Z = −2.00`, `r = 0.70`** | `30.0` | `19.26 – 40.74` | **`36.0`** (`+6.0`) | **`27.02 – 44.98`** | `2.70` · `1.00 – 4.50` *(unclipped: `0.90 – 4.50`)* |

<br/>

## ✦ The 16-Factor Spectrum Plate

The canonical file [`spec/ipip-163-canonical.json`](./spec/ipip-163-canonical.json) encodes all **163 public-domain items** (`15 × 10 + 13 = 163`) verified directly against Goldberg's [IPIP-16PF Preliminary Item Keys](https://ipip.ori.org/new16PFKey.htm) and pinned by SHA-256:

```text
b3bb55b23f1735715a1098682a1554de4d4e67d0027b211e16994aa1a768b565
```

| Code | Official IPIP Scale Label | Keying Balance (`+` / `−`) | Items | Historical Ref. $\alpha$ (`N=501`)* |
| :---: | :--- | :--- | :---: | :---: |
| **`A`** | **Warmth** | `███████░░░` `+7 / −3` | `10` | `0.80` |
| **`B`** | **Intellect** *(self-report, not IQ)* | `████████░░░░░` `+8 / −5` | **`13`** | `0.76` |
| **`C`** | **Emotional Stability** | `█████░░░░░` `+5 / −5` | `10` | `0.85` |
| **`E`** | **Assertiveness** *(Dominance)* | `██████░░░░` `+6 / −4` | `10` | `0.81` |
| **`F`** | **Gregariousness** *(Liveliness)* | `██████░░░░` `+6 / −4` | `10` | `0.78` |
| **`G`** | **Dutifulness** *(Rule-Consciousness)* | `█████░░░░░` `+5 / −5` | `10` | `0.84` |
| **`H`** | **Friendliness** *(Social Boldness)* | `█████░░░░░` `+5 / −5` | `10` | `0.80` |
| **`I`** | **Sensitivity** | `██████░░░░` `+6 / −4` | `10` | `0.73` |
| **`L`** | **Distrust** *(Vigilance)* | `██████░░░░` `+6 / −4` | `10` | `0.80` |
| **`M`** | **Imagination** *(Abstractedness)* | `███████░░░` `+7 / −3` | `10` | `0.80` |
| **`N`** | **Reserve** *(Privateness)* | `█████░░░░░` `+5 / −5` | `10` | `0.86` |
| **`O`** | **Anxiety** *(Apprehension)* | `███████░░░` `+7 / −3` | `10` | `0.80` |
| **`Q1`** | **Complexity** *(Openness to Change)* | `█████░░░░░` `+5 / −5` | `10` | `0.82` |
| **`Q2`** | **Introversion** *(Self-Reliance)* | `███████░░░` `+7 / −3` | `10` | `0.73` |
| **`Q3`** | **Orderliness** *(Perfectionism)* | `█████░░░░░` `+5 / −5` | `10` | `0.81` |
| **`Q4`** | **Emotionality** *(Tension)* | `███████░░░` `+7 / −3` | `10` | `0.76` |

<sub>*Historical reference $\alpha$ values (`0.73–0.86`, mean `0.796`) are from Goldberg's Eugene-Springfield Community Sample (`N = 501`, [ipip.ori.org/new16PFTable.htm](https://www.ipip.ori.org/new16PFTable.htm)). They apply strictly to that historical sample — **not** to Factors16's 48-item short form and **not** as individual reliability estimates.</sub>

<br/>

## ✦ Auditable Verification & Deep-Dives

<details>
<summary><strong>1. Verify Bit-Exact TS ⇄ Python Parity & Canonical SHA-256 Locally</strong></summary>

```bash
# Verify canonical 163-item inventory SHA-256
shasum -a 256 spec/ipip-163-canonical.json
# Expected: b3bb55b23f1735715a1098682a1554de4d4e67d0027b211e16994aa1a768b565

# Run TypeScript/ESM and Python unit + spec vector test suites
node --test sdk/ts/test/parity.test.mjs
python3 -m unittest discover -s sdk/python/tests -v

# Verify 64-bit IEEE-754 hex bit-exact parity across V8 and CPython
node sdk/ts/test/emit-snapshot.mjs > /tmp/ts.json
python3 sdk/python/tests/emit_snapshot.py > /tmp/py.json
diff -u /tmp/ts.json /tmp/py.json
```

</details>

<details>
<summary><strong>2. Strict v19 Malformed-Input & Edge-Case Contract</strong></summary>

Both `sdk/ts` and `sdk/python` enforce identical validation contracts so downstream pipelines fail loudly instead of silently skewing scores:

| Edge Case | Input Example | Behavior (TS & Python) |
| :--- | :--- | :--- |
| Empty container | `scoreFactor([], [])` | Reject (`RangeError` / `ValueError`) |
| Sparse JS array | `scoreFactor(new Array(3), [false, false, false])` | Reject (`RangeError`) |
| Non-list tuple | `score_factor((3, 4), (False, True))` | Reject (`TypeError`) |
| Unequal lengths | `scoreFactor([3, 4], [false])` | Reject (no silent truncation) |
| Integral JSON float | `scoreFactor([3.0], [false])` | **Accept identically** (`mean = 3.0, sten = 6`) |
| Out-of-range / fractional / bool | `[0]`, `[6]`, `[3.5]`, `[true]`, `[NaN]` | Reject (`RangeError` / `ValueError`) |
| Invalid reliability $r_{xx}$ | `kelleyVsObservedT(1.25, 0)` or `(1.25, 1)` | Reject (`0 < r < 1` strictly enforced) |
| Exact `rawVar` boundary | `24×3, 24×4` (`rawVar = 0.2500`) | **No notice** (strict `< 0.25`) |

</details>

<details>
<summary><strong>3. Drop-In Embeddable Psychometric Score Converter (Zero Cookies)</strong></summary>

Educators, course sites, and statistics guides can embed the interactive converter (`embed/converter-embed.html`) directly with deep-linked `?z=&r=&ci=` parameters:

```html
<iframe
  src="https://factors16.com/psychometric-score-converter?z=1.25&r=0.80&ci=both#calc"
  title="Factors16 Psychometric Score Converter (Z, T, Sten, SEM & Kelley Regression)"
  width="100%"
  height="760"
  loading="lazy"
  style="border:1px solid #d9d0c1;border-radius:14px;background:#faf7f1;"
></iframe>
```

</details>

<details>
<summary><strong>4. Five-Phase Open Validation Program (Aligned with factors16.com/about#validation-roadmap)</strong></summary>

Factors16 does **not** currently claim empirical norming or psychometric validation for its web implementations. Future empirical validation follows the exact five-phase protocol published on [factors16.com/about#validation-roadmap](https://factors16.com/about#validation-roadmap) (opt-in informed consent only — private browser `localStorage` answers are never silently collected):

1. **Phase 1 · Reliability (`Planned`):** Internal consistency ($\alpha$, McDonald's $\omega$ with 95% CIs), item-total correlations, and 4-week test-retest stability across both 48-item and 163-item web implementations.
2. **Phase 2 · Construct Validity (`Planned`):** Exploratory/confirmatory factor structure of the 16 primary scales and 5 custom composites, plus convergent/discriminant validity against established Big Five (IPIP-NEO / BFI-2) scales.
3. **Phase 3 · Cross-Language Equivalence (`Planned`):** Multi-group measurement invariance (configural, metric, scalar) and Differential Item Functioning (DIF) across all 7 localized interfaces (`EN, ES, IT, DE, FR, PT, JA`).
4. **Phase 4 · Reference Norming (`Planned`):** Openly versioned reference-population norm tables ($\mu$, $\sigma$, empirical percentiles) with full demographic and sampling-limitation disclosures.
5. **Phase 5 · Independent Replication (`Open for external reviewers`):** External audit of scoring code, canonical item keys, and anonymized validation datasets by qualified independent psychometricians.

</details>

<br/>

## ✦ Repository Map

```text
factors16-scoring-spec/
├── spec/
│   ├── factors16-scoring-spec.v19.json     # Canonical v19 specification + golden test vectors
│   ├── factors16-scoring-spec.schema.json  # JSON Schema (Draft 2020-12)
│   └── ipip-163-canonical.json             # 163-item Goldberg IPIP-16PF inventory (SHA-256 pinned)
├── sdk/
│   ├── ts/                                 # Zero-dependency TypeScript / ESM SDK + node:test suite
│   │   ├── src/{index.mjs,index.d.ts}
│   │   └── test/{parity.test.mjs,emit-snapshot.mjs}
│   └── python/                             # Zero-dependency Python 3.10+ SDK + unittest suite
│       ├── factors16_scorer/{__init__.py,py.typed}
│       └── tests/{test_parity.py,emit_snapshot.py}
├── embed/
│   └── converter-embed.html                # Ready-to-host iframe demo for educators & docs
├── assets/                                 # Bespoke archival-linen SVG instrument plates
├── CITATION.cff                            # GitHub native "Cite this repository" metadata
├── CONTRIBUTING.md                         # Scientific integrity & parity rules
├── SECURITY.md                             # Security & 7-day formula correction SLA
└── LICENSE                                 # MIT License + IPIP & non-affiliation notice
```

<br/>

## ✦ How to Cite

GitHub renders a native **"Cite this repository"** button from [`CITATION.cff`](./CITATION.cff).

<details>
<summary><strong>APA 7th & BibTeX (Version-Pinned v19 Snapshot)</strong></summary>

**APA 7th:**
> Nuvix Labs Limited. (2026, December 17). *Factors16 Open Psychometric Scoring Specification & Cross-Language Parity SDK* (Version 19.0.3; 163-item IPIP-16PF SHA-256: `b3bb55b23f1735715a1098682a1554de4d4e67d0027b211e16994aa1a768b565`). Zenodo. https://doi.org/10.5281/zenodo.25292760

**BibTeX:**
```bibtex
@software{nuvix2026factors16spec,
  author       = {{Nuvix Labs Limited}},
  title        = {{Factors16 Open Psychometric Scoring Specification \& Cross-Language Parity SDK}},
  version      = {19.0.3},
  year         = {2026},
  month        = dec,
  publisher    = {Zenodo},
  doi          = {10.5281/zenodo.25292760},
  license      = {MIT},
  url          = {https://doi.org/10.5281/zenodo.25292760},
  note         = {GitHub release v19.0.3 https://github.com/kverona-ai/factors16-scoring-spec/releases/tag/v19.0.3; PyPI https://pypi.org/project/factors16-scorer/; canonical web manual https://factors16.com/16pf-questionnaire; 163-item SHA-256 b3bb55b23f1735715a1098682a1554de4d4e67d0027b211e16994aa1a768b565}
}
```

**Foundational Psychometric References:**
- Cattell, R. B. (1949). *The Sixteen Personality Factor Questionnaire (16PF)*. Champaign, IL: IPAT.
- Goldberg, L. R., et al. (2006). The international personality item pool and the future of public-domain personality measures. *Journal of Research in Personality*, 40(1), 84–96. https://doi.org/10.1016/j.jrp.2005.08.007
- Kelley, T. L. (1927). *Interpretation of Educational Measurements*. Yonkers-on-Hudson, NY: World Book Company.

</details>

<br/>

> [!IMPORTANT]
> **Scientific Boundary & Non-Affiliation Notice**
> Factors16 is independent educational software operated by **Nuvix Labs Limited (Hong Kong SAR)**. It is **not affiliated with, endorsed by, or connected to** Pearson, IPAT, or commercial **16PF®** publishers. Both the 48-item Short-Form Studio and the 163-item public-domain IPIP-16PF web mode produce **non-normed educational linear scores** and **must not** be used for employment screening, hiring, promotion, clinical diagnosis, or educational placement.

---

<p align="center">
  Crafted with methodological transparency by <strong>Nuvix Labs Limited</strong> ·
  <a href="https://factors16.com">factors16.com</a> ·
  <a href="https://factors16.com/about#methodology">Methodology</a> ·
  <a href="mailto:support@factors16.com">support@factors16.com</a>
</p>
