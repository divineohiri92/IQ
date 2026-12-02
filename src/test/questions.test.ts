import { describe, expect, it } from "vitest";
import { DOMAIN_ORDER, QUESTIONS } from "../data/questions";
import type { CellSpec } from "../data/questions";
import { isCorrect, scoreAnswers } from "../lib/scoring";
import type { AnswerRecord } from "../lib/scoring";

const byId = (id: string) => {
  const q = QUESTIONS.find((x) => x.id === id);
  if (!q) throw new Error(`Missing question ${id}`);
  return q;
};

describe("question bank integrity", () => {
  it("has 24 unique questions across 8 balanced domains", () => {
    expect(QUESTIONS).toHaveLength(24);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(24);
    expect(DOMAIN_ORDER).toHaveLength(8);
    for (const domain of DOMAIN_ORDER) {
      expect(QUESTIONS.filter((q) => q.domain === domain)).toHaveLength(3);
    }
  });

  it("has valid answer indices and figures", () => {
    for (const q of QUESTIONS) {
      if (q.type === "choice" || q.type === "recall") {
        expect(q.options.length).toBeGreaterThanOrEqual(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
      }
      if (q.type === "matrix") {
        expect(q.grid).toHaveLength(9);
        expect(q.grid.filter((c) => c === null)).toHaveLength(1);
        expect(q.options).toHaveLength(6);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(6);
      }
      if (q.type === "figure") {
        expect(q.options.length).toBeGreaterThanOrEqual(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
      }
      if (q.type === "memory") {
        expect(q.lit.length).toBeGreaterThan(0);
        for (const cell of q.lit) {
          expect(cell).toBeGreaterThanOrEqual(0);
          expect(cell).toBeLessThan(q.size * q.size);
        }
      }
      if (q.type === "recall") {
        expect(q.sequence.length).toBeGreaterThanOrEqual(4);
        expect(q.studySeconds).toBeGreaterThan(0);
      }
    }
  });

  it("contains no advanced-mathematics questions", () => {
    const prompts = QUESTIONS.map((q) => `${q.prompt} ${q.sub ?? ""}`).join(" ");
    expect(prompts).not.toMatch(/factorial|modulo|100!|TERENCE|Fibonacci/i);
  });

  it("m1 uses third = first + second", () => {
    const q = byId("m1");
    if (q.type !== "matrix") throw new Error("wrong type");
    for (const r of [0, 3, 6]) {
      const a = q.grid[r] as Extract<CellSpec, { kind: "shapes" }>;
      const b = q.grid[r + 1] as Extract<CellSpec, { kind: "shapes" }>;
      const c = r === 6 ? q.options[q.answer] : (q.grid[r + 2] as Extract<CellSpec, { kind: "shapes" }>);
      if (c.kind !== "shapes") throw new Error("wrong cell");
      expect(c.count).toBe(a.count + b.count);
    }
    expect((q.options[q.answer] as Extract<CellSpec, { kind: "shapes" }>).count).toBe(7);
  });

  it("m2 rotation is right +90, down +45", () => {
    const q = byId("m2");
    if (q.type !== "matrix") throw new Error("wrong type");
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (r === 2 && c === 2) continue;
        const cell = q.grid[r * 3 + c] as Extract<CellSpec, { kind: "arrow" }>;
        expect(cell.rotation).toBe((r * 45 + c * 90) % 360);
      }
    }
    expect((q.options[q.answer] as Extract<CellSpec, { kind: "arrow" }>).rotation).toBe(270);
  });

  it("m3 is symmetric difference of line sets", () => {
    const q = byId("m3");
    if (q.type !== "matrix") throw new Error("wrong type");
    const xor = (a: string[], b: string[]) =>
      [...new Set([...a.filter((x) => !b.includes(x)), ...b.filter((x) => !a.includes(x))])].sort();
    for (const r of [0, 3]) {
      const a = q.grid[r] as Extract<CellSpec, { kind: "lines" }>;
      const b = q.grid[r + 1] as Extract<CellSpec, { kind: "lines" }>;
      const c = q.grid[r + 2] as Extract<CellSpec, { kind: "lines" }>;
      expect([...c.lines].sort()).toEqual(xor(a.lines, b.lines));
    }
    const a = q.grid[6] as Extract<CellSpec, { kind: "lines" }>;
    const b = q.grid[7] as Extract<CellSpec, { kind: "lines" }>;
    const answer = q.options[q.answer] as Extract<CellSpec, { kind: "lines" }>;
    expect([...answer.lines].sort()).toEqual(xor(a.lines, b.lines));
    expect([...answer.lines].sort()).toEqual(["L", "R", "T"]);
  });

  it("m4 is a Latin square in both shape and shading", () => {
    const q = byId("m4");
    if (q.type !== "matrix") throw new Error("wrong type");
    const full = [...q.grid.slice(0, 8), q.options[q.answer]] as Extract<
      CellSpec,
      { kind: "latin" }
    >[];
    for (let r = 0; r < 3; r++) {
      const row = full.slice(r * 3, r * 3 + 3);
      expect(new Set(row.map((c) => c.shape)).size).toBe(3);
      expect(new Set(row.map((c) => c.fill)).size).toBe(3);
    }
    for (let c = 0; c < 3; c++) {
      const col = [full[c], full[c + 3], full[c + 6]];
      expect(new Set(col.map((x) => x.shape)).size).toBe(3);
      expect(new Set(col.map((x) => x.fill)).size).toBe(3);
    }
    expect(q.options[q.answer]).toMatchObject({ shape: "square", fill: "outline" });
  });

  it("s2 has exactly one unmirrored option", () => {
    const q = byId("s2");
    if (q.type !== "figure") throw new Error("wrong type");
    const unmirrored = q.options.filter(
      (o) => o.kind === "polyomino" && !o.mirror
    );
    expect(unmirrored).toHaveLength(1);
    const answer = q.options[q.answer];
    expect(answer.kind === "polyomino" && !answer.mirror).toBe(true);
  });

  it("s3 unfolds the hole across both centre lines", () => {
    const q = byId("s3");
    if (q.type !== "figure" || q.figure.kind !== "fold") throw new Error("wrong type");
    const answer = q.options[q.answer];
    if (answer.kind !== "holes") throw new Error("wrong cell");
    const [x, y] = q.figure.hole;
    const expected = [
      [x, y],
      [3 - x, y],
      [x, 3 - y],
      [3 - x, 3 - y],
    ];
    expect(answer.holes).toEqual(expected);
  });

  it("numerical answers are arithmetically correct", () => {
    const n1 = byId("n1");
    if (n1.type !== "choice") throw new Error("wrong type");
    expect(n1.options[n1.answer]).toBe(String(6 * 7));

    const n2 = byId("n2");
    if (n2.type !== "choice") throw new Error("wrong type");
    expect(n2.options[n2.answer]).toBe(String(32 * 256));

    const n3 = byId("n3");
    if (n3.type !== "choice") throw new Error("wrong type");
    expect(n3.options[n3.answer]).toBe(String(95 * 2 + 1));
  });

  it("abstract codes and sequences are correct", () => {
    const a2 = byId("a2");
    if (a2.type !== "choice") throw new Error("wrong type");
    const encode = (word: string) =>
      word
        .split("")
        .map((ch) => String.fromCharCode(ch.charCodeAt(0) + 1))
        .join("");
    expect(encode("BRAIN")).toBe("CSBJO");
    expect(a2.options[a2.answer]).toBe(encode("LOGIC"));

    const a3 = byId("a3");
    if (a3.type !== "choice") throw new Error("wrong type");
    const positions = [1, 3, 6, 10, 15];
    const next = positions[positions.length - 1] + 6;
    expect(a3.options[a3.answer]).toBe(String.fromCharCode(64 + next));
  });

  it("processing-speed answers are correct", () => {
    const p1 = byId("p1");
    if (p1.type !== "choice") throw new Error("wrong type");
    const row = ["☾", "☀", "☾", "☾", "☀", "☾", "☀", "☾"];
    expect(p1.options[p1.answer]).toBe(String(row.filter((x) => x === "☾").length));

    const p3 = byId("p3");
    if (p3.type !== "choice") throw new Error("wrong type");
    const symbols = ["☂", "☀", "☂", "☁", "☀", "☁", "☂", "☁"];
    const counts = symbols.reduce<Record<string, number>>((acc, s) => {
      acc[s] = (acc[s] ?? 0) + 1;
      return acc;
    }, {});
    expect(counts[p3.options[p3.answer]]).toBe(2);
  });

  it("memory pattern has 180° rotational symmetry", () => {
    const q = byId("w1");
    if (q.type !== "memory") throw new Error("wrong type");
    const rotated = q.lit.map((i) => q.size * q.size - 1 - i).sort((a, b) => a - b);
    expect(rotated).toEqual([...q.lit].sort((a, b) => a - b));
  });

  it("recall questions have the advertised answer", () => {
    const w2 = byId("w2");
    if (w2.type !== "recall") throw new Error("wrong type");
    expect(w2.options[w2.answer]).toBe(w2.sequence[3]);

    const w3 = byId("w3");
    if (w3.type !== "recall") throw new Error("wrong type");
    expect(w3.sequence).not.toContain(w3.options[w3.answer]);
  });
});

describe("scoring", () => {
  const blank = (): Record<string, AnswerRecord> =>
    Object.fromEntries(
      QUESTIONS.map((q) => [q.id, { value: null, correct: false, seconds: 30 }])
    );

  it("scores a zero paper at the floor", () => {
    const r = scoreAnswers(blank(), true);
    expect(r.iq).toBe(55);
    expect(r.correctCount).toBe(0);
  });

  it("scores a perfect timed paper at the ceiling", () => {
    const answers: Record<string, AnswerRecord> = {};
    for (const q of QUESTIONS) {
      const value = q.type === "memory" ? q.lit : q.answer;
      answers[q.id] = { value, correct: isCorrect(q, value), seconds: 20 };
    }
    const r = scoreAnswers(answers, true);
    expect(r.correctCount).toBe(24);
    expect(r.iq).toBe(148);
    expect(r.displayIq).toBe("148+");
    expect(r.percentile).toBeGreaterThan(99);
  });

  it("is monotonic in weighted correct answers", () => {
    let prev = 0;
    const answers = blank();
    for (const q of QUESTIONS) {
      const value = q.type === "memory" ? q.lit : q.answer;
      answers[q.id] = { value, correct: true, seconds: 30 };
      const r = scoreAnswers(answers, false);
      expect(r.iq).toBeGreaterThanOrEqual(prev);
      prev = r.iq;
    }
  });
});
