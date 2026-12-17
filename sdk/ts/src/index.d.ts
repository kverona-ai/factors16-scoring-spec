export type FactorCode =
  | "A" | "B" | "C" | "E" | "F" | "G" | "H" | "I"
  | "L" | "M" | "N" | "O" | "Q1" | "Q2" | "Q3" | "Q4";

export type GlobalCompositeName =
  | "Extraversion"
  | "Openness"
  | "SelfControl"
  | "Independence"
  | "Composure";

export type AssessmentMode = "quick48" | "ipip163";

export interface FactorScoreResult {
  mean: number;
  cont: number;
  stenStyle: number;
  popSd: number;
  oriented: number[];
}

export interface LowVarianceResult {
  count: number;
  rawMean: number;
  rawVar: number;
  lowVariance: boolean;
}

export interface ResponseAgreementResult {
  avgPopSd: number;
  agreement: number;
}

export interface GlobalCompositeScore {
  cont: number;
  stenStyle: number;
}

export type GlobalCompositesMap = Record<GlobalCompositeName, GlobalCompositeScore>;

export interface FactorResponseEntry {
  raw: number[];
  reverseFlags: boolean[];
}

export interface ProfileScoreResult {
  mode: AssessmentMode;
  answered: number;
  factors: Record<FactorCode, FactorScoreResult | null>;
  globals: GlobalCompositesMap;
  agreement: number | null;
  avgPopSd: number | null;
  rawVar: number | null;
  lowVariance: boolean;
  duoCode: string | null;
}

export interface DecodedDuoCode {
  mode: AssessmentMode | "legacy";
  stens: number[];
}

export interface PsychometricConversionResult {
  z: number;
  percentile: number;
  continuousSten: number;
  sten: number;
  tScore: number;
  standard100_15: number;
  stanine: number;
  scaled10_3: number;
  rawNce: number;
  nce: number;
  nceClipped: boolean;
}

export interface KelleyVsObservedResult {
  tObs: number;
  semT: number;
  obs95: [number, number];
  kelleyHat: number;
  seeT: number;
  kelley95: [number, number];
  contSten: number;
  semSten: number;
  obsSten95Unclipped: [number, number];
  obsSten95Clipped: [number, number];
  kelleyStenHat: number;
  seeSten: number;
  kelleySten95Unclipped: [number, number];
  kelleySten95Clipped: [number, number];
}

export declare const VERSION: string;
export declare const FACTOR_CODES: readonly FactorCode[];
export declare const GLOBAL_NAMES: readonly GlobalCompositeName[];

export declare function roundHalfUp(value: number): number;
export declare function scoreFactor(raw: number[], reverseFlags: boolean[]): FactorScoreResult;
export declare function checkLowVariance(rawAnswered: number[]): LowVarianceResult;
export declare function computeResponseAgreement(withinFactorPopSds: number[]): ResponseAgreementResult | null;
export declare function computeGlobalComposites(scores16: number[]): GlobalCompositesMap;
export declare function scoreProfile(
  factorResponses: Partial<Record<FactorCode, FactorResponseEntry>>,
  mode?: AssessmentMode
): ProfileScoreResult;
export declare function encodeDuoCode(stens16: number[], mode?: AssessmentMode): string;
export declare function decodeDuoCode(code: string): DecodedDuoCode | null;
export declare function erfApprox(x: number): number;
export declare function zToPercentile(z: number): number;
export declare function percentileToZ(pct: number): number;
export declare function rawToZ(rawScore: number, mu: number, sigma: number): number;
export declare function convertPsychometricScore(z: number): PsychometricConversionResult;
export declare function kelleyVsObservedT(z: number, r: number): KelleyVsObservedResult;
export declare const kelleyVsObserved: typeof kelleyVsObservedT;
