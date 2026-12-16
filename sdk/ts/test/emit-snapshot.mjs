import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  scoreFactor,
  scoreProfile,
  checkLowVariance,
  computeResponseAgreement,
  convertPsychometricScore,
  kelleyVsObservedT,
  encodeDuoCode,
  decodeDuoCode
} from "../src/index.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");
const spec = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "spec/factors16-scoring-spec.v19.json"), "utf8")
);
const canonical = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "spec/ipip-163-canonical.json"), "utf8")
);

function f64Hex(n) {
  const normalized = Object.is(n, -0) ? 0 : n;
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  view.setFloat64(0, normalized, false);
  let hex = "";
  for (let i = 0; i < 8; i += 1) {
    hex += view.getUint8(i).toString(16).padStart(2, "0");
  }
  return hex;
}

function exact(n) {
  const normalized = Object.is(n, -0) ? 0 : n;
  return `${normalized.toFixed(12)}|${f64Hex(normalized)}`;
}

const quick48 = spec.test_vectors.quick48.map((v) => {
  const res = scoreFactor(v.raw_triplet, v.reverse_flags);
  const all48Raw = Array.from({ length: 16 }, () => v.raw_triplet).flat();
  const lv = checkLowVariance(all48Raw);
  const agr = computeResponseAgreement(Array.from({ length: 16 }, () => res.popSd));
  return {
    label: v.label,
    mean: exact(res.mean),
    cont: exact(res.cont),
    sten: res.stenStyle,
    pop_sd: exact(res.popSd),
    raw_var: exact(lv.rawVar),
    low_var: lv.lowVariance,
    agreement: agr.agreement
  };
});

const rawVarBoundaries = spec.test_vectors.raw_var_boundaries_48.map((b) => {
  const raw = [];
  for (const key of Object.keys(b.counts).sort()) {
    for (let i = 0; i < b.counts[key]; i += 1) raw.push(Number(key));
  }
  const res = checkLowVariance(raw);
  return {
    pattern: b.pattern,
    raw_var: exact(res.rawVar),
    triggers_notice: res.lowVariance
  };
});

const ipip163Responses = {};
for (const scale of canonical) {
  const total = scale.pos.length + scale.neg.length;
  ipip163Responses[scale.code] = {
    raw: new Array(total).fill(1),
    reverseFlags: [
      ...new Array(scale.pos.length).fill(false),
      ...new Array(scale.neg.length).fill(true)
    ]
  };
}
const ipip163Profile = scoreProfile(ipip163Responses, "ipip163");
const ipip163Factors = {};
for (const scale of canonical) {
  const f = ipip163Profile.factors[scale.code];
  ipip163Factors[scale.code] = {
    mean: exact(f.mean),
    cont: exact(f.cont),
    sten: f.stenStyle,
    pop_sd: exact(f.popSd)
  };
}
const ipip163Globals = {};
for (const [k, g] of Object.entries(ipip163Profile.globals)) {
  ipip163Globals[k] = { cont: exact(g.cont), sten: g.stenStyle };
}

const semVsKelley = spec.test_vectors.converter_sem_vs_kelley.map((v) => {
  const res = kelleyVsObservedT(v.z, v.r_xx);
  const conv = convertPsychometricScore(v.z);
  return {
    z: exact(v.z),
    r_xx: exact(v.r_xx),
    t_obs: exact(res.tObs),
    sem_t: exact(res.semT),
    obs_95: res.obs95.map(exact),
    kelley_hat: exact(res.kelleyHat),
    see_t: exact(res.seeT),
    kelley_95: res.kelley95.map(exact),
    cont_sten: exact(res.contSten),
    kelley_sten_hat: exact(res.kelleyStenHat),
    see_sten: exact(res.seeSten),
    kelley_sten_95_unclipped: res.kelleySten95Unclipped.map(exact),
    kelley_sten_95_clipped: res.kelleySten95Clipped.map(exact),
    percentile_10dp: conv.percentile.toFixed(10),
    standard_100_15: exact(conv.standard100_15),
    stanine: conv.stanine,
    scaled_10_3: exact(conv.scaled10_3),
    nce: exact(conv.nce),
    nce_clipped: conv.nceClipped
  };
});

const sampleStens = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 5, 6, 7, 8, 9, 10];
const duoCodec = {
  quick48: encodeDuoCode(sampleStens, "quick48"),
  ipip163: encodeDuoCode(sampleStens, "ipip163"),
  decoded_quick48: decodeDuoCode(encodeDuoCode(sampleStens, "quick48")),
  decoded_legacy: decodeDuoCode("F16-123456789A56789A")
};

const snapshot = {
  schema: spec.schema,
  quick48,
  raw_var_boundaries_48: rawVarBoundaries,
  ipip163_all_1s: {
    answered: ipip163Profile.answered,
    agreement: ipip163Profile.agreement,
    avg_pop_sd: exact(ipip163Profile.avgPopSd),
    raw_var: exact(ipip163Profile.rawVar),
    low_variance: ipip163Profile.lowVariance,
    duo_code: ipip163Profile.duoCode,
    factors: ipip163Factors,
    globals: ipip163Globals
  },
  converter_sem_vs_kelley: semVsKelley,
  duo_codec: duoCodec
};

process.stdout.write(`${JSON.stringify(snapshot, null, 2)}\n`);
