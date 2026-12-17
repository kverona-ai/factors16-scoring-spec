/**
 * Factors16 Open Psychometric Scoring SDK (v19)
 * MIT License — Nuvix Labs Limited (Hong Kong SAR)
 * Website: https://factors16.com/16pf-questionnaire
 * Converter: https://factors16.com/psychometric-score-converter
 *
 * Strictly educational & non-normed linear scoring + Classical Test Theory utilities.
 * Not affiliated with Pearson, IPAT, or commercial 16PF® publishers.
 */

export const VERSION = "19.0.3";

export const FACTOR_CODES = Object.freeze([
  "A", "B", "C", "E", "F", "G", "H", "I",
  "L", "M", "N", "O", "Q1", "Q2", "Q3", "Q4"
]);

export const GLOBAL_NAMES = Object.freeze([
  "Extraversion",
  "Openness",
  "SelfControl",
  "Independence",
  "Composure"
]);

/**
 * Half-up rounding matching Factors16 browser engine semantics.
 * @param {number} value
 * @returns {number}
 */
export function roundHalfUp(value) {
  return Math.floor(value + 0.5);
}

/**
 * Clamp a numeric value to [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Validate a finite real number (rejecting NaN, +/-Infinity, booleans, strings).
 * @param {unknown} value
 * @param {string} label
 * @returns {number}
 */
function assertFiniteNumber(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number`);
  }
  return value;
}

/**
 * Validate a single Likert integer in {1, 2, 3, 4, 5}.
 * Accepts integral IEEE-754 floats (e.g. 3.0) identically to JSON numbers;
 * rejects booleans, NaN/Infinity, fractional floats (e.g. 3.5), and out-of-range values.
 * @param {unknown} value
 * @param {number} index
 * @returns {number}
 */
function assertLikertInt(value, index) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > 5
  ) {
    throw new RangeError(`invalid Likert integer at index ${index}: ${String(value)}`);
  }
  return value;
}

/**
 * Score a single personality factor from dense Likert responses (1..5) and reverse flags.
 * Enforces the v19 cross-language contract:
 * - Dense Array containers only (no sparse holes, non-empty, equal length)
 * - Finite Likert integers in {1, 2, 3, 4, 5}
 * - Full IEEE-754 floating-point precision in returned values
 *
 * @param {number[]} raw
 * @param {boolean[]} reverseFlags
 * @returns {{ mean: number, cont: number, stenStyle: number, popSd: number, oriented: number[] }}
 */
export function scoreFactor(raw, reverseFlags) {
  if (!Array.isArray(raw) || !Array.isArray(reverseFlags)) {
    throw new TypeError("raw and reverseFlags must be arrays");
  }
  if (raw.length === 0 || raw.length !== reverseFlags.length) {
    throw new RangeError("raw and reverseFlags must be non-empty and equal length");
  }
  const oriented = new Array(raw.length);
  let sum = 0;
  for (let i = 0; i < raw.length; i += 1) {
    if (!(i in raw) || !(i in reverseFlags)) {
      throw new RangeError(`sparse array slot at index ${i}`);
    }
    const v = assertLikertInt(raw[i], i);
    const rev = reverseFlags[i];
    if (typeof rev !== "boolean") {
      throw new TypeError(`reverseFlags[${i}] must be boolean`);
    }
    const o = rev ? 6 - v : v;
    oriented[i] = o;
    sum += o;
  }
  const mean = sum / oriented.length;
  const cont = 1 + 2.25 * (mean - 1);
  const stenStyle = clamp(roundHalfUp(cont), 1, 10);
  let sqSum = 0;
  for (let i = 0; i < oriented.length; i += 1) {
    const d = oriented[i] - mean;
    sqSum += d * d;
  }
  const popSd = Math.sqrt(sqSum / oriented.length);
  return { mean, cont, stenStyle, popSd, oriented };
}

/**
 * Compute raw (un-reversed) response population variance and the informational
 * Low-Variance Notice flag (rawPopVar < 0.25 when answered >= 16; zero score penalty).
 *
 * @param {number[]} rawAnswered
 * @returns {{ count: number, rawMean: number, rawVar: number, lowVariance: boolean }}
 */
export function checkLowVariance(rawAnswered) {
  if (!Array.isArray(rawAnswered)) {
    throw new TypeError("rawAnswered must be an array");
  }
  if (rawAnswered.length === 0) {
    throw new RangeError("rawAnswered must be non-empty");
  }
  let sum = 0;
  for (let i = 0; i < rawAnswered.length; i += 1) {
    if (!(i in rawAnswered)) {
      throw new RangeError(`sparse array slot at index ${i}`);
    }
    sum += assertLikertInt(rawAnswered[i], i);
  }
  const rawMean = sum / rawAnswered.length;
  let sqSum = 0;
  for (let i = 0; i < rawAnswered.length; i += 1) {
    const d = rawAnswered[i] - rawMean;
    sqSum += d * d;
  }
  const rawVar = sqSum / rawAnswered.length;
  const lowVariance = rawAnswered.length >= 16 && rawVar < 0.25;
  return { count: rawAnswered.length, rawMean, rawVar, lowVariance };
}

/**
 * Compute Descriptive Response Agreement from per-factor within-scale population SDs.
 * Returns null when fewer than 8 factors have >= 2 answered items.
 *
 * @param {number[]} withinFactorPopSds
 * @returns {{ avgPopSd: number, agreement: number } | null}
 */
export function computeResponseAgreement(withinFactorPopSds) {
  if (!Array.isArray(withinFactorPopSds)) {
    throw new TypeError("withinFactorPopSds must be an array");
  }
  for (let i = 0; i < withinFactorPopSds.length; i += 1) {
    if (!(i in withinFactorPopSds)) {
      throw new RangeError(`sparse array slot at index ${i}`);
    }
    const sd = assertFiniteNumber(withinFactorPopSds[i], `withinFactorPopSds[${i}]`);
    if (sd < 0) {
      throw new RangeError(`withinFactorPopSds[${i}] must be >= 0`);
    }
  }
  if (withinFactorPopSds.length < 8) {
    return null;
  }
  const avgPopSd = withinFactorPopSds.reduce((a, b) => a + b, 0) / withinFactorPopSds.length;
  const agreement = clamp(roundHalfUp(100 - 26 * avgPopSd), 48, 99);
  return { avgPopSd, agreement };
}

/**
 * Compute Factors16's 5 custom global composites from 16 continuous (or integer)
 * factor scores ordered as FACTOR_CODES (A..Q4).
 *
 * @param {number[]} scores16
 * @returns {Record<"Extraversion" | "Openness" | "SelfControl" | "Independence" | "Composure", { cont: number, stenStyle: number }>}
 */
export function computeGlobalComposites(scores16) {
  if (!Array.isArray(scores16) || scores16.length !== 16) {
    throw new RangeError("scores16 must be a dense array of length 16");
  }
  for (let i = 0; i < 16; i += 1) {
    if (!(i in scores16)) {
      throw new RangeError(`sparse array slot at index ${i}`);
    }
    assertFiniteNumber(scores16[i], `scores16[${i}]`);
  }
  const s = scores16;
  const raw = [
    (s[0] + s[4] + s[6] + (11 - s[10]) + (11 - s[13])) / 5,
    (s[1] + s[7] + s[9] + s[12]) / 4,
    (s[2] + s[5] + s[14] + (11 - s[9])) / 4,
    (s[3] + s[6] + s[8] + s[12] + s[13]) / 5,
    (s[2] + (11 - s[11]) + (11 - s[15]) + (11 - s[8])) / 4
  ];
  const out = {};
  for (let i = 0; i < GLOBAL_NAMES.length; i += 1) {
    const cont = raw[i];
    out[GLOBAL_NAMES[i]] = {
      cont,
      stenStyle: clamp(roundHalfUp(cont), 1, 10)
    };
  }
  return out;
}

/**
 * Score a complete or partial 16-factor profile.
 * Each entry of `factorResponses` maps a canonical factor code ("A".."Q4") to
 * `{ raw: number[], reverseFlags: boolean[] }`. Unanswered factors may be omitted
 * or empty and default to 5.5 only for intermediate global composite calculations.
 *
 * @param {Record<string, { raw: number[], reverseFlags: boolean[] }>} factorResponses
 * @param {"quick48" | "ipip163"} [mode="quick48"]
 */
export function scoreProfile(factorResponses, mode = "quick48") {
  if (factorResponses === null || typeof factorResponses !== "object" || Array.isArray(factorResponses)) {
    throw new TypeError("factorResponses must be a plain object keyed by factor code");
  }
  if (mode !== "quick48" && mode !== "ipip163") {
    throw new RangeError(`mode must be "quick48" or "ipip163", got: ${String(mode)}`);
  }

  const factors = {};
  const contOrMid = new Array(16);
  const stens16 = new Array(16);
  const withinSds = [];
  const allRaw = [];

  for (let i = 0; i < FACTOR_CODES.length; i += 1) {
    const code = FACTOR_CODES[i];
    const entry = factorResponses[code];
    if (!entry || (Array.isArray(entry.raw) && entry.raw.length === 0)) {
      factors[code] = null;
      contOrMid[i] = 5.5;
      stens16[i] = null;
      continue;
    }
    const res = scoreFactor(entry.raw, entry.reverseFlags);
    factors[code] = res;
    contOrMid[i] = res.cont;
    stens16[i] = res.stenStyle;
    if (entry.raw.length >= 2) {
      withinSds.push(res.popSd);
    }
    for (let j = 0; j < entry.raw.length; j += 1) {
      allRaw.push(entry.raw[j]);
    }
  }

  const globals = computeGlobalComposites(contOrMid);
  const agreementInfo = computeResponseAgreement(withinSds);
  const varianceInfo = allRaw.length > 0 ? checkLowVariance(allRaw) : null;
  const allComplete = stens16.every((v) => v !== null);

  return {
    mode,
    answered: allRaw.length,
    factors,
    globals,
    agreement: agreementInfo ? agreementInfo.agreement : null,
    avgPopSd: agreementInfo ? agreementInfo.avgPopSd : null,
    rawVar: varianceInfo ? varianceInfo.rawVar : null,
    lowVariance: varianceInfo ? varianceInfo.lowVariance : false,
    duoCode: allComplete ? encodeDuoCode(stens16, mode) : null
  };
}

/**
 * Encode 16 integer Sten-style scores (1..10) into a mode-tagged Duo Profile Code:
 * - quick48 -> "F16-Q48-V1-<16 chars>"
 * - ipip163 -> "F16-R163-V1-<16 chars>"
 * where 1..9 -> "1".."9" and 10 -> "A".
 *
 * @param {number[]} stens16
 * @param {"quick48" | "ipip163"} [mode="quick48"]
 * @returns {string}
 */
export function encodeDuoCode(stens16, mode = "quick48") {
  if (!Array.isArray(stens16) || stens16.length !== 16) {
    throw new RangeError("stens16 must be a dense array of 16 integers in 1..10");
  }
  if (mode !== "quick48" && mode !== "ipip163") {
    throw new RangeError(`mode must be "quick48" or "ipip163", got: ${String(mode)}`);
  }
  const prefix = mode === "ipip163" ? "F16-R163-V1-" : "F16-Q48-V1-";
  let payload = "";
  for (let i = 0; i < 16; i += 1) {
    if (!(i in stens16)) {
      throw new RangeError(`sparse array slot at index ${i}`);
    }
    const n = stens16[i];
    if (typeof n !== "number" || !Number.isFinite(n) || !Number.isInteger(n) || n < 1 || n > 10) {
      throw new RangeError(`invalid Sten integer at index ${i}: ${String(n)}`);
    }
    payload += n === 10 ? "A" : String(n);
  }
  return prefix + payload;
}

/**
 * Decode a mode-tagged ("F16-Q48-V1-..." / "F16-R163-V1-...") or legacy ("F16-...") Duo Profile Code.
 * Returns null if the code format is invalid.
 *
 * @param {string} code
 * @returns {{ mode: "quick48" | "ipip163" | "legacy", stens: number[] } | null}
 */
export function decodeDuoCode(code) {
  if (typeof code !== "string") return null;
  const clean = code.trim().toUpperCase();
  const tagged = clean.match(/^F16-(Q48|R163)-V1-([1-9A]{16})$/);
  if (tagged) {
    return {
      mode: tagged[1] === "R163" ? "ipip163" : "quick48",
      stens: [...tagged[2]].map((ch) => (ch === "A" ? 10 : Number(ch)))
    };
  }
  const legacy = clean.replace(/^F16-/, "");
  if (!/^[1-9A]{16}$/.test(legacy)) return null;
  return {
    mode: "legacy",
    stens: [...legacy].map((ch) => (ch === "A" ? 10 : Number(ch)))
  };
}

/**
 * Abramowitz & Stegun (7.1.26) error function approximation matching factors16.com.
 * @param {number} x
 * @returns {number}
 */
export function erfApprox(x) {
  assertFiniteNumber(x, "x");
  const sign = x < 0 ? -1 : 1;
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) *
      Math.exp(-a * a);
  return sign * y;
}

/**
 * Convert a standardized Z-score to its theoretical normal-equivalent percentile (clamped to [0.01, 99.99]).
 * @param {number} z
 * @returns {number}
 */
export function zToPercentile(z) {
  assertFiniteNumber(z, "z");
  return clamp(50 * (1 + erfApprox(z / Math.SQRT2)), 0.01, 99.99);
}

/**
 * Convert a normal-equivalent percentile (0..100, clamped internally to [0.003%, 99.997%])
 * to a standardized Z-score via 32-step bisection matching factors16.com.
 * @param {number} pct
 * @returns {number}
 */
export function percentileToZ(pct) {
  assertFiniteNumber(pct, "pct");
  const p = clamp(pct / 100, 0.00003, 0.99997);
  let lo = -4.2;
  let hi = 4.2;
  for (let i = 0; i < 32; i += 1) {
    const mid = (lo + hi) / 2;
    if (0.5 * (1 + erfApprox(mid / Math.SQRT2)) < p) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Convert a raw score X with explicit published reference norms (mu, sigma > 0) to Z = (X - mu) / sigma.
 * @param {number} rawScore
 * @param {number} mu
 * @param {number} sigma
 * @returns {number}
 */
export function rawToZ(rawScore, mu, sigma) {
  assertFiniteNumber(rawScore, "rawScore");
  assertFiniteNumber(mu, "mu");
  assertFiniteNumber(sigma, "sigma");
  if (sigma <= 0) {
    throw new RangeError("sigma must be strictly greater than 0");
  }
  return (rawScore - mu) / sigma;
}

/**
 * Convert a standardized Z-score simultaneously across all 6 psychometric scales
 * implemented on https://factors16.com/psychometric-score-converter.
 *
 * @param {number} z
 */
export function convertPsychometricScore(z) {
  assertFiniteNumber(z, "z");
  const percentile = zToPercentile(z);
  const continuousSten = 2 * z + 5.5;
  const sten = clamp(roundHalfUp(continuousSten), 1, 10);
  const tScore = 50 + 10 * z;
  const standard100_15 = 100 + 15 * z;
  const stanine = clamp(roundHalfUp(2 * z + 5), 1, 9);
  const scaled10_3 = 10 + 3 * z;
  const rawNce = 50 + 21.06 * z;
  const nceClipped = rawNce < 1 || rawNce > 99;
  const nce = clamp(rawNce, 1, 99);
  return {
    z,
    percentile,
    continuousSten,
    sten,
    tScore,
    standard100_15,
    stanine,
    scaled10_3,
    rawNce,
    nce,
    nceClipped
  };
}

/**
 * Compute side-by-side 95% Classical Test Theory Observed-Score SEM vs.
 * Kelley Regressed True-Score (SEE) confidence intervals at full IEEE-754 precision.
 *
 * @param {number} z Finite standardized Z-score
 * @param {number} r Empirical reliability coefficient satisfying 0 < r < 1
 */
export function kelleyVsObservedT(z, r) {
  if (typeof z !== "number" || !Number.isFinite(z)) {
    throw new RangeError("z must be a finite number");
  }
  if (typeof r !== "number" || !Number.isFinite(r) || r <= 0 || r >= 1) {
    throw new RangeError("reliability r must satisfy 0 < r < 1");
  }
  const tObs = 50 + 10 * z;
  const semT = 10 * Math.sqrt(1 - r);
  const tHat = 50 + r * (tObs - 50);
  const seeT = 10 * Math.sqrt(r * (1 - r));

  const cObs = 2 * z + 5.5;
  const semSten = 2 * Math.sqrt(1 - r);
  const cHat = 5.5 + r * (cObs - 5.5);
  const seeSten = 2 * Math.sqrt(r * (1 - r));

  const obsStenUnclipped = [cObs - 1.96 * semSten, cObs + 1.96 * semSten];
  const kelleyStenUnclipped = [cHat - 1.96 * seeSten, cHat + 1.96 * seeSten];
  const clamp10 = (x) => clamp(x, 1, 10);

  return {
    tObs,
    semT,
    obs95: [tObs - 1.96 * semT, tObs + 1.96 * semT],
    kelleyHat: tHat,
    seeT,
    kelley95: [tHat - 1.96 * seeT, tHat + 1.96 * seeT],
    contSten: cObs,
    semSten,
    obsSten95Unclipped: obsStenUnclipped,
    obsSten95Clipped: [clamp10(obsStenUnclipped[0]), clamp10(obsStenUnclipped[1])],
    kelleyStenHat: cHat,
    seeSten,
    kelleySten95Unclipped: kelleyStenUnclipped,
    kelleySten95Clipped: [clamp10(kelleyStenUnclipped[0]), clamp10(kelleyStenUnclipped[1])]
  };
}

/** Alias for `kelleyVsObservedT` matching spec schema naming. */
export const kelleyVsObserved = kelleyVsObservedT;
