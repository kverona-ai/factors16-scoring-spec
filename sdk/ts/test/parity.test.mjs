import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  FACTOR_CODES,
  scoreFactor,
  scoreProfile,
  checkLowVariance,
  computeResponseAgreement,
  computeGlobalComposites,
  encodeDuoCode,
  decodeDuoCode,
  rawToZ,
  zToPercentile,
  percentileToZ,
  convertPsychometricScore,
  kelleyVsObservedT,
  kelleyVsObserved
} from "../src/index.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");
const spec = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "spec/factors16-scoring-spec.v19.json"), "utf8")
);
const canonicalBytes = fs.readFileSync(path.join(repoRoot, "spec/ipip-163-canonical.json"));
const canonicalInventory = JSON.parse(canonicalBytes.toString("utf8"));

test("canonical 163-item IPIP-16PF inventory matches published SHA-256 and counts", () => {
  const sha = crypto.createHash("sha256").update(canonicalBytes).digest("hex");
  assert.equal(sha, spec.modes.ipip163.inventory_sha256);
  assert.equal(canonicalInventory.length, 16);
  const totalItems = canonicalInventory.reduce(
    (sum, s) => sum + s.pos.length + s.neg.length,
    0
  );
  assert.equal(totalItems, 163);
  for (let i = 0; i < canonicalInventory.length; i += 1) {
    assert.equal(canonicalInventory[i].code, spec.modes.ipip163.scales[i].code);
    assert.equal(canonicalInventory[i].pos.length, spec.modes.ipip163.scales[i].pos);
    assert.equal(canonicalInventory[i].neg.length, spec.modes.ipip163.scales[i].neg);
  }
});

test("quick48 test vectors match spec bit-for-bit", () => {
  for (const v of spec.test_vectors.quick48) {
    const res = scoreFactor(v.raw_triplet, v.reverse_flags);
    assert.deepEqual(res.oriented, v.oriented, v.label);
    assert.equal(res.mean, v.mean, `${v.label}: mean`);
    assert.equal(res.cont, v.cont, `${v.label}: cont`);
    assert.equal(res.stenStyle, v.sten, `${v.label}: sten`);
    assert.equal(res.popSd, v.pop_sd, `${v.label}: popSd`);

    const all48Raw = Array.from({ length: 16 }, () => v.raw_triplet).flat();
    const lv = checkLowVariance(all48Raw);
    assert.equal(lv.rawVar, v.raw_var, `${v.label}: rawVar`);
    assert.equal(lv.lowVariance, v.low_var, `${v.label}: lowVariance`);

    const agr = computeResponseAgreement(Array.from({ length: 16 }, () => res.popSd));
    assert.equal(agr.agreement, v.agreement, `${v.label}: agreement`);
  }
});

test("rawVar = 0.25 strict boundary vectors", () => {
  for (const b of spec.test_vectors.raw_var_boundaries_48) {
    const raw = [];
    for (const [val, count] of Object.entries(b.counts)) {
      for (let i = 0; i < count; i += 1) raw.push(Number(val));
    }
    assert.equal(raw.length, 48);
    const res = checkLowVariance(raw);
    assert.equal(res.rawVar, b.raw_var, b.pattern);
    assert.equal(res.lowVariance, b.triggers_notice, b.pattern);
  }
});

test("163-item unequal keying straight-line vectors & full profile scoring", () => {
  for (const v of spec.test_vectors.ipip163_unequal_keying_all_1s) {
    const total = v.pos + v.neg;
    const raw = new Array(total).fill(1);
    const reverseFlags = [
      ...new Array(v.pos).fill(false),
      ...new Array(v.neg).fill(true)
    ];
    const res = scoreFactor(raw, reverseFlags);
    assert.equal(res.mean, v.mean, `Factor ${v.factor}: mean`);
    assert.equal(res.cont, v.cont, `Factor ${v.factor}: cont`);
    assert.equal(res.stenStyle, v.sten, `Factor ${v.factor}: sten`);
    assert.equal(res.popSd, v.pop_sd, `Factor ${v.factor}: popSd`);
  }

  // Full 163-item all-1s profile check
  const responses = {};
  for (const scale of canonicalInventory) {
    const total = scale.pos.length + scale.neg.length;
    responses[scale.code] = {
      raw: new Array(total).fill(1),
      reverseFlags: [
        ...new Array(scale.pos.length).fill(false),
        ...new Array(scale.neg.length).fill(true)
      ]
    };
  }
  const prof = scoreProfile(responses, "ipip163");
  assert.equal(prof.answered, 163);
  assert.equal(prof.agreement, 50);
  assert.equal(prof.rawVar, 0);
  assert.equal(prof.lowVariance, true);
  assert.ok(prof.duoCode.startsWith("F16-R163-V1-"));
  const decoded = decodeDuoCode(prof.duoCode);
  assert.equal(decoded.mode, "ipip163");
  assert.equal(decoded.stens.length, 16);
});

test("Observed CTT SEM vs. Kelley True-Score vectors match IEEE-754 bit-for-bit", () => {
  assert.equal(kelleyVsObserved, kelleyVsObservedT);
  for (const v of spec.test_vectors.converter_sem_vs_kelley) {
    const res = kelleyVsObservedT(v.z, v.r_xx);
    assert.equal(res.tObs, v.t_obs);
    assert.equal(res.semT, v.sem_t);
    assert.deepEqual(res.obs95, v.obs_ci95_t);
    assert.equal(res.kelleyHat, v.kelley_t_hat);
    assert.equal(res.seeT, v.see_t);
    assert.deepEqual(res.kelley95, v.kelley_ci95_t);
    assert.equal(res.contSten, v.cont_sten);
    assert.equal(res.kelleyStenHat, v.kelley_sten_hat);
    assert.equal(res.seeSten, v.see_sten);
    assert.deepEqual(res.kelleySten95Unclipped, v.kelley_ci95_sten_unclipped);
    assert.deepEqual(res.kelleySten95Clipped, v.kelley_ci95_sten_clipped);
  }
});

test("6-scale converter, rawToZ, percentile round-trip & Duo profile codec", () => {
  assert.equal(rawToZ(4.0, 3.0, 0.8), 1.25);
  const conv = convertPsychometricScore(1.25);
  assert.equal(conv.sten, 8);
  assert.equal(conv.continuousSten, 8.0);
  assert.equal(conv.tScore, 62.5);
  assert.equal(conv.standard100_15, 118.75);
  assert.equal(conv.stanine, 8);
  assert.equal(conv.scaled10_3, 13.75);
  assert.equal(conv.nceClipped, false);
  assert.ok(Math.abs(conv.percentile - 89.435) < 0.01);
  assert.ok(Math.abs(percentileToZ(zToPercentile(1.25)) - 1.25) < 1e-6);

  const extreme = convertPsychometricScore(3.0);
  assert.equal(extreme.nce, 99);
  assert.equal(extreme.nceClipped, true);

  const stens = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 5, 6, 7, 8, 9, 10];
  const qCode = encodeDuoCode(stens, "quick48");
  assert.equal(qCode, "F16-Q48-V1-123456789A56789A");
  assert.deepEqual(decodeDuoCode(qCode), { mode: "quick48", stens });

  const rCode = encodeDuoCode(stens, "ipip163");
  assert.equal(rCode, "F16-R163-V1-123456789A56789A");
  assert.deepEqual(decodeDuoCode(rCode), { mode: "ipip163", stens });

  assert.deepEqual(decodeDuoCode("F16-123456789A56789A"), { mode: "legacy", stens });
  assert.equal(decodeDuoCode("INVALID"), null);

  const globals = computeGlobalComposites(new Array(16).fill(5.5));
  for (const val of Object.values(globals)) {
    assert.equal(val.cont, 5.5);
    assert.equal(val.stenStyle, 6);
  }
  assert.equal(FACTOR_CODES.length, 16);
});

test("strict v19 malformed-input rejections and integral float acceptance", () => {
  // Integral float acceptance
  const ok = scoreFactor([3.0], [false]);
  assert.equal(ok.mean, 3.0);
  assert.equal(ok.stenStyle, 6);

  // Empty container
  assert.throws(() => scoreFactor([], []), RangeError);

  // Sparse array
  const sparse = new Array(3);
  sparse[0] = 3;
  assert.throws(() => scoreFactor(sparse, [false, false, false]), RangeError);

  // Non-array container
  assert.throws(() => scoreFactor(new Set([3, 4]), [false, true]), TypeError);

  // Length mismatch
  assert.throws(() => scoreFactor([3, 4], [false]), RangeError);

  // Out-of-range, fractional, boolean, non-finite
  assert.throws(() => scoreFactor([0, 3, 5], [false, true, false]), RangeError);
  assert.throws(() => scoreFactor([1, 3, 6], [false, true, false]), RangeError);
  assert.throws(() => scoreFactor([3.5], [false]), RangeError);
  assert.throws(() => scoreFactor([true], [false]), RangeError);
  assert.throws(() => scoreFactor([NaN], [false]), RangeError);
  assert.throws(() => scoreFactor([Infinity], [false]), RangeError);
  assert.throws(() => scoreFactor([3], [1]), TypeError);

  // kelleyVsObservedT invalid args
  assert.throws(() => kelleyVsObservedT(NaN, 0.8), RangeError);
  assert.throws(() => kelleyVsObservedT(Infinity, 0.8), RangeError);
  assert.throws(() => kelleyVsObservedT(1.25, 0), RangeError);
  assert.throws(() => kelleyVsObservedT(1.25, 1), RangeError);
  assert.throws(() => kelleyVsObservedT(1.25, -0.5), RangeError);
  assert.throws(() => kelleyVsObservedT(1.25, 1.2), RangeError);
  assert.throws(() => rawToZ(4, 3, 0), RangeError);
});
