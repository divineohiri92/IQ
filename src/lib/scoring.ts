import { DOMAIN_ORDER, QUESTIONS, TOTAL_TARGET_SECONDS, TOTAL_WEIGHT } from "../data/questions";
import type { Domain } from "../data/questions";

export interface AnswerRecord {
  // choice / matrix: selected option index. memory: selected cell indices.
  value: number | number[] | null;
  correct: boolean;
  seconds: number;
  timedOut?: boolean;
}

export interface DomainStat {
  domain: Domain;
  correct: number;
  total: number;
  weightEarned: number;
  weightTotal: number;
}

export interface Result {
  iq: number;
  displayIq: string;
  percentile: number;
  label: string;
  tagline: string;
  weightedEarned: number;
  maxWeighted: number;
  correctCount: number;
  totalQuestions: number;
  totalSeconds: number;
  targetSeconds: number;
  speedBonus: number;
  domains: DomainStat[];
  answers: Record<string, AnswerRecord>;
}

export const IQ_FLOOR = 55;
export const IQ_CEILING = 148;

export function normalCdf(z: number): number {
  // Abramowitz & Stegun approximation
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  let p =
    d *
    t *
    (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  if (z > 0) p = 1 - p;
  return p;
}

export function classify(iq: number): { label: string; tagline: string } {
  if (iq < 85) {
    return {
      label: "Kindling",
      tagline: "The furnace is cold. Feed it problems and return sharper.",
    };
  }
  if (iq < 100) {
    return {
      label: "Apprentice",
      tagline: "A perfectly respectable brain. Terence remains unimpressed — for now.",
    };
  }
  if (iq < 115) {
    return {
      label: "Sharp",
      tagline: "You see structure where others see noise. Keep pushing.",
    };
  }
  if (iq < 130) {
    return {
      label: "Exceptional",
      tagline: "Pattern, proof and nerve. You would survive an olympiad shortlist.",
    };
  }
  if (iq < 141) {
    return {
      label: "Profoundly Gifted",
      tagline: "This is rarefied air. Most brains never get here.",
    };
  }
  return {
    label: "Tao-Tier",
    tagline: "Frankly alarming. Somewhere, a Fields Medal is taking notes.",
  };
}

export function scoreAnswers(
  answers: Record<string, AnswerRecord>,
  timed: boolean
): Result {
  let weightedEarned = 0;
  let correctCount = 0;
  let totalSeconds = 0;

  const domains: DomainStat[] = DOMAIN_ORDER.map((domain) => ({
    domain,
    correct: 0,
    total: 0,
    weightEarned: 0,
    weightTotal: 0,
  }));

  for (const q of QUESTIONS) {
    const rec = answers[q.id];
    const stat = domains.find((d) => d.domain === q.domain)!;
    stat.total += 1;
    stat.weightTotal += q.weight;
    if (rec) {
      totalSeconds += rec.seconds;
      if (rec.correct) {
        weightedEarned += q.weight;
        correctCount += 1;
        stat.correct += 1;
        stat.weightEarned += q.weight;
      }
    }
  }

  const frac = Math.max(0, Math.min(1, weightedEarned / TOTAL_WEIGHT));
  const base = IQ_FLOOR + (IQ_CEILING - IQ_FLOOR - 3) * Math.pow(frac, 0.85);
  const rawSpeed =
    timed && weightedEarned > 0 && totalSeconds > 0
      ? 5 * (1 - totalSeconds / TOTAL_TARGET_SECONDS) * Math.min(1, frac * 2)
      : 0;
  const speedBonus = Math.max(-3, Math.min(5, rawSpeed));
  const iq = Math.round(Math.max(IQ_FLOOR, Math.min(IQ_CEILING, base + speedBonus)));
  const percentile = Math.max(0.1, Math.min(99.9, normalCdf((iq - 100) / 15) * 100));
  const { label, tagline } = classify(iq);

  return {
    iq,
    displayIq: iq >= IQ_CEILING ? `${IQ_CEILING}+` : `${iq}`,
    percentile,
    label,
    tagline,
    weightedEarned,
    maxWeighted: TOTAL_WEIGHT,
    correctCount,
    totalQuestions: QUESTIONS.length,
    totalSeconds,
    targetSeconds: TOTAL_TARGET_SECONDS,
    speedBonus,
    domains,
    answers,
  };
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export function isCorrect(question: (typeof QUESTIONS)[number], value: number | number[] | null): boolean {
  if (value === null) return false;
  if (question.type === "memory") {
    if (!Array.isArray(value)) return false;
    const want = [...question.lit].sort((a, b) => a - b);
    const got = [...value].sort((a, b) => a - b);
    return want.length === got.length && want.every((v, i) => v === got[i]);
  }
  return value === question.answer;
}