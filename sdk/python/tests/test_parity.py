"""Unit & specification parity tests for factors16_scorer (v19)."""

from __future__ import annotations

import hashlib
import json
import math
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(REPO_ROOT / "sdk" / "python"))

from factors16_scorer import (  # noqa: E402
    FACTOR_CODES,
    check_low_variance,
    compute_global_composites,
    compute_response_agreement,
    convert_psychometric_score,
    decode_duo_code,
    encode_duo_code,
    kelley_vs_observed,
    kelley_vs_observed_t,
    percentile_to_z,
    raw_to_z,
    score_factor,
    score_profile,
    z_to_percentile,
)


class TestFactors16Parity(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.spec = json.loads(
            (REPO_ROOT / "spec" / "factors16-scoring-spec.v19.json").read_text("utf-8")
        )
        cls.canonical_bytes = (REPO_ROOT / "spec" / "ipip-163-canonical.json").read_bytes()
        cls.canonical = json.loads(cls.canonical_bytes.decode("utf-8"))

    def test_canonical_ipip163_sha256_and_counts(self) -> None:
        digest = hashlib.sha256(self.canonical_bytes).hexdigest()
        self.assertEqual(digest, self.spec["modes"]["ipip163"]["inventory_sha256"])
        self.assertEqual(len(self.canonical), 16)
        total = sum(len(s["pos"]) + len(s["neg"]) for s in self.canonical)
        self.assertEqual(total, 163)
        for scale, spec_scale in zip(
            self.canonical, self.spec["modes"]["ipip163"]["scales"], strict=True
        ):
            self.assertEqual(scale["code"], spec_scale["code"])
            self.assertEqual(len(scale["pos"]), spec_scale["pos"])
            self.assertEqual(len(scale["neg"]), spec_scale["neg"])

    def test_quick48_vectors(self) -> None:
        for v in self.spec["test_vectors"]["quick48"]:
            res = score_factor(v["raw_triplet"], v["reverse_flags"])
            self.assertEqual(res["oriented"], v["oriented"], v["label"])
            self.assertEqual(res["mean"], v["mean"], v["label"])
            self.assertEqual(res["cont"], v["cont"], v["label"])
            self.assertEqual(res["sten_style"], v["sten"], v["label"])
            self.assertEqual(res["pop_sd"], v["pop_sd"], v["label"])

            all48 = v["raw_triplet"] * 16
            lv = check_low_variance(all48)
            self.assertEqual(lv["raw_var"], v["raw_var"], v["label"])
            self.assertEqual(lv["low_variance"], v["low_var"], v["label"])

            agr = compute_response_agreement([res["pop_sd"]] * 16)
            assert agr is not None
            self.assertEqual(agr["agreement"], v["agreement"], v["label"])

    def test_raw_var_boundaries(self) -> None:
        for b in self.spec["test_vectors"]["raw_var_boundaries_48"]:
            raw: list[int] = []
            for k in sorted(b["counts"].keys()):
                raw.extend([int(k)] * b["counts"][k])
            self.assertEqual(len(raw), 48)
            lv = check_low_variance(raw)
            self.assertEqual(lv["raw_var"], b["raw_var"], b["pattern"])
            self.assertEqual(lv["low_variance"], b["triggers_notice"], b["pattern"])

    def test_ipip163_unequal_keying_and_full_profile(self) -> None:
        for v in self.spec["test_vectors"]["ipip163_unequal_keying_all_1s"]:
            total = v["pos"] + v["neg"]
            res = score_factor([1] * total, [False] * v["pos"] + [True] * v["neg"])
            self.assertEqual(res["mean"], v["mean"], v["factor"])
            self.assertEqual(res["cont"], v["cont"], v["factor"])
            self.assertEqual(res["sten_style"], v["sten"], v["factor"])
            self.assertEqual(res["pop_sd"], v["pop_sd"], v["factor"])

        responses = {}
        for s in self.canonical:
            total = len(s["pos"]) + len(s["neg"])
            responses[s["code"]] = {
                "raw": [1] * total,
                "reverse_flags": [False] * len(s["pos"]) + [True] * len(s["neg"]),
            }
        prof = score_profile(responses, mode="ipip163")
        self.assertEqual(prof["answered"], 163)
        self.assertEqual(prof["agreement"], 50)
        self.assertEqual(prof["raw_var"], 0.0)
        self.assertTrue(prof["low_variance"])
        self.assertTrue(prof["duo_code"].startswith("F16-R163-V1-"))
        decoded = decode_duo_code(prof["duo_code"])
        assert decoded is not None
        self.assertEqual(decoded["mode"], "ipip163")
        self.assertEqual(len(decoded["stens"]), 16)

    def test_sem_vs_kelley_vectors(self) -> None:
        self.assertIs(kelley_vs_observed, kelley_vs_observed_t)
        for v in self.spec["test_vectors"]["converter_sem_vs_kelley"]:
            res = kelley_vs_observed_t(v["z"], v["r_xx"])
            self.assertEqual(res["t_obs"], v["t_obs"])
            self.assertEqual(res["sem_t"], v["sem_t"])
            self.assertEqual(list(res["obs_95"]), v["obs_ci95_t"])
            self.assertEqual(res["kelley_hat"], v["kelley_t_hat"])
            self.assertEqual(res["see_t"], v["see_t"])
            self.assertEqual(list(res["kelley_95"]), v["kelley_ci95_t"])
            self.assertEqual(res["cont_sten"], v["cont_sten"])
            self.assertEqual(res["kelley_sten_hat"], v["kelley_sten_hat"])
            self.assertEqual(res["see_sten"], v["see_sten"])
            self.assertEqual(list(res["kelley_sten_95_unclipped"]), v["kelley_ci95_sten_unclipped"])
            self.assertEqual(list(res["kelley_sten_95_clipped"]), v["kelley_ci95_sten_clipped"])

    def test_converter_and_duo_codec(self) -> None:
        self.assertEqual(raw_to_z(4.0, 3.0, 0.8), 1.25)
        conv = convert_psychometric_score(1.25)
        self.assertEqual(conv["sten"], 8)
        self.assertEqual(conv["continuous_sten"], 8.0)
        self.assertEqual(conv["t_score"], 62.5)
        self.assertEqual(conv["standard_100_15"], 118.75)
        self.assertEqual(conv["stanine"], 8)
        self.assertEqual(conv["scaled_10_3"], 13.75)
        self.assertFalse(conv["nce_clipped"])
        self.assertLess(abs(conv["percentile"] - 89.435), 0.01)
        self.assertLess(abs(percentile_to_z(z_to_percentile(1.25)) - 1.25), 1e-6)

        extreme = convert_psychometric_score(3.0)
        self.assertEqual(extreme["nce"], 99.0)
        self.assertTrue(extreme["nce_clipped"])

        stens = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 5, 6, 7, 8, 9, 10]
        q_code = encode_duo_code(stens, "quick48")
        self.assertEqual(q_code, "F16-Q48-V1-123456789A56789A")
        self.assertEqual(decode_duo_code(q_code), {"mode": "quick48", "stens": stens})
        self.assertEqual(decode_duo_code("F16-123456789A56789A"), {"mode": "legacy", "stens": stens})
        self.assertIsNone(decode_duo_code("INVALID"))

        globals_map = compute_global_composites([5.5] * 16)
        for val in globals_map.values():
            self.assertEqual(val["cont"], 5.5)
            self.assertEqual(val["sten_style"], 6)
        self.assertEqual(len(FACTOR_CODES), 16)

    def test_malformed_inputs_and_integral_floats(self) -> None:
        # Integral float acceptance matching JSON numbers
        ok = score_factor([3.0], [False])
        self.assertEqual(ok["mean"], 3.0)
        self.assertEqual(ok["sten_style"], 6)

        with self.assertRaises(ValueError):
            score_factor([], [])
        with self.assertRaises(TypeError):
            score_factor((3, 4), (False, True))  # type: ignore[arg-type]
        with self.assertRaises(ValueError):
            score_factor([3, 4], [False])
        with self.assertRaises(ValueError):
            score_factor([0, 3, 5], [False, True, False])
        with self.assertRaises(ValueError):
            score_factor([1, 3, 6], [False, True, False])
        with self.assertRaises(ValueError):
            score_factor([3.5], [False])
        with self.assertRaises(ValueError):
            score_factor([True], [False])  # type: ignore[list-item]
        with self.assertRaises(ValueError):
            score_factor([math.nan], [False])
        with self.assertRaises(ValueError):
            score_factor([math.inf], [False])
        with self.assertRaises(TypeError):
            score_factor([3], [1])  # type: ignore[list-item]

        with self.assertRaises(ValueError):
            kelley_vs_observed_t(math.nan, 0.8)
        with self.assertRaises(ValueError):
            kelley_vs_observed_t(math.inf, 0.8)
        with self.assertRaises(ValueError):
            kelley_vs_observed_t(1.25, 0.0)
        with self.assertRaises(ValueError):
            kelley_vs_observed_t(1.25, 1.0)
        with self.assertRaises(ValueError):
            kelley_vs_observed_t(True, 0.8)  # type: ignore[arg-type]
        with self.assertRaises(ValueError):
            raw_to_z(4.0, 3.0, 0.0)


if __name__ == "__main__":
    unittest.main()
