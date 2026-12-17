"""
Factors16 Open Psychometric Scoring SDK (v19)
MIT License — Nuvix Labs Limited (Hong Kong SAR)
Website: https://factors16.com/16pf-questionnaire
Converter: https://factors16.com/psychometric-score-converter

Strictly educational & non-normed linear scoring + Classical Test Theory utilities.
Not affiliated with Pearson, IPAT, or commercial 16PF® publishers.
"""

from __future__ import annotations

import math
import re
from typing import Any

__version__ = "19.0.3"

FACTOR_CODES: tuple[str, ...] = (
    "A", "B", "C", "E", "F", "G", "H", "I",
    "L", "M", "N", "O", "Q1", "Q2", "Q3", "Q4",
)

GLOBAL_NAMES: tuple[str, ...] = (
    "Extraversion",
    "Openness",
    "SelfControl",
    "Independence",
    "Composure",
)

_SQRT2 = math.sqrt(2.0)
_DUO_TAGGED_RE = re.compile(r"^F16-(Q48|R163)-V1-([1-9A]{16})$")
_DUO_LEGACY_RE = re.compile(r"^[1-9A]{16}$")


def round_half_up(value: float) -> int:
    """Half-up rounding matching Factors16 browser engine semantics."""
    return math.floor(value + 0.5)


def _clamp(value: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, value))


def _assert_finite_number(value: Any, label: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError(f"{label} must be a finite number")
    return float(value)


def _assert_likert_int(value: Any, index: int) -> int:
    """Validate a finite Likert integer in {1, 2, 3, 4, 5}.

    Accepts integral floats (e.g. 3.0) identically to IEEE-754 JSON numbers;
    rejects booleans, NaN/Infinity, fractional floats (e.g. 3.5), and out-of-range values.
    """
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError(f"invalid Likert integer at index {index}: {value}")
    if (isinstance(value, float) and not value.is_integer()) or value < 1 or value > 5:
        raise ValueError(f"invalid Likert integer at index {index}: {value}")
    return int(value)


def score_factor(raw: list[int | float], reverse_flags: list[bool]) -> dict[str, Any]:
    """Score a single personality factor from dense Likert responses (1..5) and reverse flags.

    Enforces the v19 cross-language contract:
    - Dense ``list`` containers only (rejecting tuples/iterables, empty lists, or unequal lengths)
    - Finite Likert integers in {1, 2, 3, 4, 5} (integral floats like 3.0 accepted)
    - Full IEEE-754 floating-point precision in returned values
    """
    if not isinstance(raw, list) or not isinstance(reverse_flags, list):
        raise TypeError("raw and reverse_flags must be lists")
    if not raw or len(raw) != len(reverse_flags):
        raise ValueError("raw and reverse_flags must be non-empty and equal length")

    oriented: list[int] = []
    for i, (v, rev) in enumerate(zip(raw, reverse_flags, strict=True)):
        iv = _assert_likert_int(v, i)
        if not isinstance(rev, bool):
            raise TypeError(f"reverse_flags[{i}] must be bool")
        oriented.append(6 - iv if rev else iv)

    mean = sum(oriented) / len(oriented)
    cont = 1.0 + 2.25 * (mean - 1.0)
    sten_style = max(1, min(10, round_half_up(cont)))
    # Explicit left-to-right IEEE-754 accumulation guarantees bit-exact parity
    # with JavaScript/TypeScript across Python 3.10–3.13+ (Python 3.12+ changed
    # built-in sum() on floats to Neumaier compensated summation).
    sq_sum = 0.0
    for x in oriented:
        d = x - mean
        sq_sum += d * d
    pop_sd = math.sqrt(sq_sum / len(oriented))
    return {
        "mean": mean,
        "cont": cont,
        "sten_style": sten_style,
        "pop_sd": pop_sd,
        "oriented": oriented,
    }


def check_low_variance(raw_answered: list[int | float]) -> dict[str, Any]:
    """Compute raw (un-reversed) population variance and the informational
    Low-Variance Notice flag (``raw_var < 0.25`` when ``count >= 16``; zero score penalty).
    """
    if not isinstance(raw_answered, list):
        raise TypeError("raw_answered must be a list")
    if not raw_answered:
        raise ValueError("raw_answered must be non-empty")

    vals = [_assert_likert_int(v, i) for i, v in enumerate(raw_answered)]
    raw_mean = sum(vals) / len(vals)
    sq_sum = 0.0
    for x in vals:
        d = x - raw_mean
        sq_sum += d * d
    raw_var = sq_sum / len(vals)
    low_variance = len(vals) >= 16 and raw_var < 0.25
    return {
        "count": len(vals),
        "raw_mean": raw_mean,
        "raw_var": raw_var,
        "low_variance": low_variance,
    }


def compute_response_agreement(within_factor_pop_sds: list[float]) -> dict[str, Any] | None:
    """Compute Descriptive Response Agreement from per-factor within-scale population SDs.
    Returns ``None`` when fewer than 8 factors have >= 2 answered items.
    """
    if not isinstance(within_factor_pop_sds, list):
        raise TypeError("within_factor_pop_sds must be a list")

    sds: list[float] = []
    for i, val in enumerate(within_factor_pop_sds):
        sd = _assert_finite_number(val, f"within_factor_pop_sds[{i}]")
        if sd < 0.0:
            raise ValueError(f"within_factor_pop_sds[{i}] must be >= 0")
        sds.append(sd)

    if len(sds) < 8:
        return None

    sd_sum = 0.0
    for s in sds:
        sd_sum += s
    avg_pop_sd = sd_sum / len(sds)
    agreement = max(48, min(99, round_half_up(100.0 - 26.0 * avg_pop_sd)))
    return {"avg_pop_sd": avg_pop_sd, "agreement": agreement}


def compute_global_composites(scores16: list[float]) -> dict[str, dict[str, Any]]:
    """Compute Factors16's 5 custom global composites from 16 continuous (or integer)
    factor scores ordered as ``FACTOR_CODES`` (A..Q4).
    """
    if not isinstance(scores16, list) or len(scores16) != 16:
        raise ValueError("scores16 must be a list of length 16")

    s = [_assert_finite_number(v, f"scores16[{i}]") for i, v in enumerate(scores16)]
    raw = [
        (s[0] + s[4] + s[6] + (11.0 - s[10]) + (11.0 - s[13])) / 5.0,
        (s[1] + s[7] + s[9] + s[12]) / 4.0,
        (s[2] + s[5] + s[14] + (11.0 - s[9])) / 4.0,
        (s[3] + s[6] + s[8] + s[12] + s[13]) / 5.0,
        (s[2] + (11.0 - s[11]) + (11.0 - s[15]) + (11.0 - s[8])) / 4.0,
    ]
    out: dict[str, dict[str, Any]] = {}
    for name, cont in zip(GLOBAL_NAMES, raw, strict=True):
        out[name] = {
            "cont": cont,
            "sten_style": max(1, min(10, round_half_up(cont))),
        }
    return out


def encode_duo_code(stens16: list[int], mode: str = "quick48") -> str:
    """Encode 16 integer Sten-style scores (1..10) into a mode-tagged Duo Profile Code."""
    if not isinstance(stens16, list) or len(stens16) != 16:
        raise ValueError("stens16 must be a list of 16 integers in 1..10")
    if mode not in ("quick48", "ipip163"):
        raise ValueError(f"mode must be 'quick48' or 'ipip163', got: {mode}")

    prefix = "F16-R163-V1-" if mode == "ipip163" else "F16-Q48-V1-"
    chars: list[str] = []
    for i, n in enumerate(stens16):
        if isinstance(n, bool) or not isinstance(n, int) or n < 1 or n > 10:
            raise ValueError(f"invalid Sten integer at index {i}: {n}")
        chars.append("A" if n == 10 else str(n))
    return prefix + "".join(chars)


def decode_duo_code(code: str) -> dict[str, Any] | None:
    """Decode a mode-tagged or legacy Duo Profile Code. Returns ``None`` if invalid."""
    if not isinstance(code, str):
        return None
    clean = code.strip().upper()
    tagged = _DUO_TAGGED_RE.match(clean)
    if tagged:
        return {
            "mode": "ipip163" if tagged.group(1) == "R163" else "quick48",
            "stens": [10 if ch == "A" else int(ch) for ch in tagged.group(2)],
        }
    legacy = clean[4:] if clean.startswith("F16-") else clean
    if not _DUO_LEGACY_RE.match(legacy):
        return None
    return {
        "mode": "legacy",
        "stens": [10 if ch == "A" else int(ch) for ch in legacy],
    }


def score_profile(
    factor_responses: dict[str, dict[str, list[Any]]],
    mode: str = "quick48",
) -> dict[str, Any]:
    """Score a complete or partial 16-factor profile."""
    if not isinstance(factor_responses, dict):
        raise TypeError("factor_responses must be a dict keyed by factor code")
    if mode not in ("quick48", "ipip163"):
        raise ValueError(f"mode must be 'quick48' or 'ipip163', got: {mode}")

    factors: dict[str, dict[str, Any] | None] = {}
    cont_or_mid: list[float] = []
    stens16: list[int | None] = []
    within_sds: list[float] = []
    all_raw: list[int | float] = []

    for code in FACTOR_CODES:
        entry = factor_responses.get(code)
        if not entry or (isinstance(entry.get("raw"), list) and len(entry["raw"]) == 0):
            factors[code] = None
            cont_or_mid.append(5.5)
            stens16.append(None)
            continue
        raw = entry["raw"]
        reverse_flags = entry.get("reverse_flags", entry.get("reverseFlags"))
        res = score_factor(raw, reverse_flags)
        factors[code] = res
        cont_or_mid.append(res["cont"])
        stens16.append(res["sten_style"])
        if len(raw) >= 2:
            within_sds.append(res["pop_sd"])
        all_raw.extend(raw)

    globals_map = compute_global_composites(cont_or_mid)
    agreement_info = compute_response_agreement(within_sds)
    variance_info = check_low_variance(all_raw) if all_raw else None
    all_complete = all(s is not None for s in stens16)

    return {
        "mode": mode,
        "answered": len(all_raw),
        "factors": factors,
        "globals": globals_map,
        "agreement": agreement_info["agreement"] if agreement_info else None,
        "avg_pop_sd": agreement_info["avg_pop_sd"] if agreement_info else None,
        "raw_var": variance_info["raw_var"] if variance_info else None,
        "low_variance": variance_info["low_variance"] if variance_info else False,
        "duo_code": encode_duo_code([int(s) for s in stens16], mode) if all_complete else None,
    }


def erf_approx(x: float) -> float:
    """Abramowitz & Stegun (7.1.26) error function approximation matching factors16.com."""
    fx = _assert_finite_number(x, "x")
    sign = -1.0 if fx < 0.0 else 1.0
    a = abs(fx)
    t = 1.0 / (1.0 + 0.3275911 * a)
    y = (
        1.0
        - (
            ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592)
            * t
        )
        * math.exp(-a * a)
    )
    return sign * y


def z_to_percentile(z: float) -> float:
    """Convert standardized Z-score to theoretical normal-equivalent percentile in [0.01, 99.99]."""
    fz = _assert_finite_number(z, "z")
    return _clamp(50.0 * (1.0 + erf_approx(fz / _SQRT2)), 0.01, 99.99)


def percentile_to_z(pct: float) -> float:
    """Convert normal-equivalent percentile (0..100) to Z-score via 32-step bisection."""
    fpct = _assert_finite_number(pct, "pct")
    p = _clamp(fpct / 100.0, 0.00003, 0.99997)
    lo, hi = -4.2, 4.2
    for _ in range(32):
        mid = (lo + hi) / 2.0
        if 0.5 * (1.0 + erf_approx(mid / _SQRT2)) < p:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2.0


def raw_to_z(raw_score: float, mu: float, sigma: float) -> float:
    """Convert raw score X with explicit reference norms (mu, sigma > 0) to Z = (X - mu) / sigma."""
    x = _assert_finite_number(raw_score, "raw_score")
    m = _assert_finite_number(mu, "mu")
    s = _assert_finite_number(sigma, "sigma")
    if s <= 0.0:
        raise ValueError("sigma must be strictly greater than 0")
    return (x - m) / s


def convert_psychometric_score(z: float) -> dict[str, Any]:
    """Convert a standardized Z-score across all 6 psychometric scales on factors16.com."""
    fz = _assert_finite_number(z, "z")
    percentile = z_to_percentile(fz)
    continuous_sten = 2.0 * fz + 5.5
    sten = max(1, min(10, round_half_up(continuous_sten)))
    t_score = 50.0 + 10.0 * fz
    standard_100_15 = 100.0 + 15.0 * fz
    stanine = max(1, min(9, round_half_up(2.0 * fz + 5.0)))
    scaled_10_3 = 10.0 + 3.0 * fz
    raw_nce = 50.0 + 21.06 * fz
    nce_clipped = raw_nce < 1.0 or raw_nce > 99.0
    nce = _clamp(raw_nce, 1.0, 99.0)
    return {
        "z": fz,
        "percentile": percentile,
        "continuous_sten": continuous_sten,
        "sten": sten,
        "t_score": t_score,
        "standard_100_15": standard_100_15,
        "stanine": stanine,
        "scaled_10_3": scaled_10_3,
        "raw_nce": raw_nce,
        "nce": nce,
        "nce_clipped": nce_clipped,
    }


def kelley_vs_observed_t(z: float, r: float) -> dict[str, Any]:
    """Compute side-by-side 95% CTT Observed-Score SEM vs. Kelley Regressed True-Score (SEE)
    confidence intervals at full IEEE-754 floating-point precision.
    """
    fz = _assert_finite_number(z, "z")
    fr = _assert_finite_number(r, "r")
    if not (0.0 < fr < 1.0):
        raise ValueError("reliability r must satisfy 0 < r < 1")

    t_obs = 50.0 + 10.0 * fz
    sem_t = 10.0 * math.sqrt(1.0 - fr)
    t_hat = 50.0 + fr * (t_obs - 50.0)
    see_t = 10.0 * math.sqrt(fr * (1.0 - fr))

    c_obs = 2.0 * fz + 5.5
    sem_sten = 2.0 * math.sqrt(1.0 - fr)
    c_hat = 5.5 + fr * (c_obs - 5.5)
    see_sten = 2.0 * math.sqrt(fr * (1.0 - fr))

    obs_s_lo, obs_s_hi = c_obs - 1.96 * sem_sten, c_obs + 1.96 * sem_sten
    kel_s_lo, kel_s_hi = c_hat - 1.96 * see_sten, c_hat + 1.96 * see_sten

    return {
        "t_obs": t_obs,
        "sem_t": sem_t,
        "obs_95": (t_obs - 1.96 * sem_t, t_obs + 1.96 * sem_t),
        "kelley_hat": t_hat,
        "see_t": see_t,
        "kelley_95": (t_hat - 1.96 * see_t, t_hat + 1.96 * see_t),
        "cont_sten": c_obs,
        "sem_sten": sem_sten,
        "obs_sten_95_unclipped": (obs_s_lo, obs_s_hi),
        "obs_sten_95_clipped": (_clamp(obs_s_lo, 1.0, 10.0), _clamp(obs_s_hi, 1.0, 10.0)),
        "kelley_sten_hat": c_hat,
        "see_sten": see_sten,
        "kelley_sten_95_unclipped": (kel_s_lo, kel_s_hi),
        "kelley_sten_95_clipped": (_clamp(kel_s_lo, 1.0, 10.0), _clamp(kel_s_hi, 1.0, 10.0)),
    }


# Alias matching spec schema naming
kelley_vs_observed = kelley_vs_observed_t

__all__ = [
    "__version__",
    "FACTOR_CODES",
    "GLOBAL_NAMES",
    "round_half_up",
    "score_factor",
    "check_low_variance",
    "compute_response_agreement",
    "compute_global_composites",
    "score_profile",
    "encode_duo_code",
    "decode_duo_code",
    "erf_approx",
    "z_to_percentile",
    "percentile_to_z",
    "raw_to_z",
    "convert_psychometric_score",
    "kelley_vs_observed_t",
    "kelley_vs_observed",
]
