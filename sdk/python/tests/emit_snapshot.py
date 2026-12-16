"""Emit deterministic IEEE-754 snapshot matching sdk/ts/test/emit-snapshot.mjs."""

from __future__ import annotations

import json
import struct
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(REPO_ROOT / "sdk" / "python"))

from factors16_scorer import (  # noqa: E402
    check_low_variance,
    compute_response_agreement,
    convert_psychometric_score,
    decode_duo_code,
    encode_duo_code,
    kelley_vs_observed_t,
    score_factor,
    score_profile,
)

spec = json.loads((REPO_ROOT / "spec" / "factors16-scoring-spec.v19.json").read_text("utf-8"))
canonical = json.loads((REPO_ROOT / "spec" / "ipip-163-canonical.json").read_text("utf-8"))


def exact(n: float) -> str:
    val = 0.0 if n == 0.0 else float(n)
    hex_bits = struct.pack(">d", val).hex()
    return f"{val:.12f}|{hex_bits}"


quick48 = []
for v in spec["test_vectors"]["quick48"]:
    res = score_factor(v["raw_triplet"], v["reverse_flags"])
    lv = check_low_variance(v["raw_triplet"] * 16)
    agr = compute_response_agreement([res["pop_sd"]] * 16)
    assert agr is not None
    quick48.append(
        {
            "label": v["label"],
            "mean": exact(res["mean"]),
            "cont": exact(res["cont"]),
            "sten": res["sten_style"],
            "pop_sd": exact(res["pop_sd"]),
            "raw_var": exact(lv["raw_var"]),
            "low_var": lv["low_variance"],
            "agreement": agr["agreement"],
        }
    )

raw_var_boundaries = []
for b in spec["test_vectors"]["raw_var_boundaries_48"]:
    raw: list[int] = []
    for k in sorted(b["counts"].keys()):
        raw.extend([int(k)] * b["counts"][k])
    res = check_low_variance(raw)
    raw_var_boundaries.append(
        {
            "pattern": b["pattern"],
            "raw_var": exact(res["raw_var"]),
            "triggers_notice": res["low_variance"],
        }
    )

ipip163_responses = {}
for scale in canonical:
    total = len(scale["pos"]) + len(scale["neg"])
    ipip163_responses[scale["code"]] = {
        "raw": [1] * total,
        "reverse_flags": [False] * len(scale["pos"]) + [True] * len(scale["neg"]),
    }

ipip163_profile = score_profile(ipip163_responses, mode="ipip163")
ipip163_factors = {}
for scale in canonical:
    f = ipip163_profile["factors"][scale["code"]]
    ipip163_factors[scale["code"]] = {
        "mean": exact(f["mean"]),
        "cont": exact(f["cont"]),
        "sten": f["sten_style"],
        "pop_sd": exact(f["pop_sd"]),
    }

ipip163_globals = {
    k: {"cont": exact(g["cont"]), "sten": g["sten_style"]}
    for k, g in ipip163_profile["globals"].items()
}

sem_vs_kelley = []
for v in spec["test_vectors"]["converter_sem_vs_kelley"]:
    res = kelley_vs_observed_t(v["z"], v["r_xx"])
    conv = convert_psychometric_score(v["z"])
    sem_vs_kelley.append(
        {
            "z": exact(v["z"]),
            "r_xx": exact(v["r_xx"]),
            "t_obs": exact(res["t_obs"]),
            "sem_t": exact(res["sem_t"]),
            "obs_95": [exact(x) for x in res["obs_95"]],
            "kelley_hat": exact(res["kelley_hat"]),
            "see_t": exact(res["see_t"]),
            "kelley_95": [exact(x) for x in res["kelley_95"]],
            "cont_sten": exact(res["cont_sten"]),
            "kelley_sten_hat": exact(res["kelley_sten_hat"]),
            "see_sten": exact(res["see_sten"]),
            "kelley_sten_95_unclipped": [exact(x) for x in res["kelley_sten_95_unclipped"]],
            "kelley_sten_95_clipped": [exact(x) for x in res["kelley_sten_95_clipped"]],
            "percentile_10dp": f"{conv['percentile']:.10f}",
            "standard_100_15": exact(conv["standard_100_15"]),
            "stanine": conv["stanine"],
            "scaled_10_3": exact(conv["scaled_10_3"]),
            "nce": exact(conv["nce"]),
            "nce_clipped": conv["nce_clipped"],
        }
    )

sample_stens = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 5, 6, 7, 8, 9, 10]
duo_codec = {
    "quick48": encode_duo_code(sample_stens, "quick48"),
    "ipip163": encode_duo_code(sample_stens, "ipip163"),
    "decoded_quick48": decode_duo_code(encode_duo_code(sample_stens, "quick48")),
    "decoded_legacy": decode_duo_code("F16-123456789A56789A"),
}

snapshot = {
    "schema": spec["schema"],
    "quick48": quick48,
    "raw_var_boundaries_48": raw_var_boundaries,
    "ipip163_all_1s": {
        "answered": ipip163_profile["answered"],
        "agreement": ipip163_profile["agreement"],
        "avg_pop_sd": exact(ipip163_profile["avg_pop_sd"]),
        "raw_var": exact(ipip163_profile["raw_var"]),
        "low_variance": ipip163_profile["low_variance"],
        "duo_code": ipip163_profile["duo_code"],
        "factors": ipip163_factors,
        "globals": ipip163_globals,
    },
    "converter_sem_vs_kelley": sem_vs_kelley,
    "duo_codec": duo_codec,
}

sys.stdout.write(json.dumps(snapshot, indent=2) + "\n")
