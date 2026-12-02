export type Domain =
  | "Pattern Recognition"
  | "Verbal Reasoning"
  | "Spatial Reasoning"
  | "Logical Reasoning"
  | "Numerical Reasoning"
  | "Abstract Thinking"
  | "Working Memory"
  | "Processing Speed";

export type LineId = "T" | "R" | "B" | "L";

export type CellSpec =
  | {
      kind: "shapes";
      shape: "circle" | "triangle" | "square" | "diamond";
      count: number;
      fill?: "solid" | "outline";
    }
  | { kind: "arrow"; rotation: number }
  | { kind: "lines"; lines: LineId[] }
  | {
      kind: "latin";
      shape: "triangle" | "square" | "pentagon";
      fill: "outline" | "solid" | "striped";
    }
  | {
      kind: "polyomino";
      cells: [number, number][];
      rotation: number;
      mirror?: boolean;
    }
  | { kind: "fold"; hole: [number, number] }
  | { kind: "holes"; size: number; holes: [number, number][] };

interface BaseQuestion {
  id: string;
  domain: Domain;
  difficulty: 1 | 2 | 3 | 4;
  weight: number;
  targetSeconds: number;
  prompt: string;
  sub?: string;
  explanation: string;
}

export interface ChoiceQuestion extends BaseQuestion {
  type: "choice";
  options: string[];
  answer: number;
}

export interface MatrixQuestion extends BaseQuestion {
  type: "matrix";
  grid: (CellSpec | null)[];
  options: CellSpec[];
  answer: number;
}

export interface FigureQuestion extends BaseQuestion {
  type: "figure";
  figure: CellSpec;
  options: CellSpec[];
  answer: number;
  optionColumns?: 2 | 3;
}

export interface MemoryQuestion extends BaseQuestion {
  type: "memory";
  size: number;
  lit: number[];
  studySeconds: number;
}

export interface RecallQuestion extends BaseQuestion {
  type: "recall";
  mode: "digits" | "words";
  sequence: string[];
  studySeconds: number;
  options: string[];
  answer: number;
}

export type Question =
  | ChoiceQuestion
  | MatrixQuestion
  | FigureQuestion
  | MemoryQuestion
  | RecallQuestion;

export interface DomainMeta {
  color: string;
  soft: string;
  icon: "grid" | "message" | "cube" | "scale" | "sigma" | "sparkles" | "brain" | "zap";
  blurb: string;
}

export const DOMAIN_META: Record<Domain, DomainMeta> = {
  "Pattern Recognition": {
    color: "#fbbf24",
    soft: "rgba(251,191,36,.14)",
    icon: "grid",
    blurb: "Matrices, annihilation and Latin-square constraints.",
  },
  "Verbal Reasoning": {
    color: "#fb7185",
    soft: "rgba(251,113,133,.14)",
    icon: "message",
    blurb: "Analogies, odd-one-out and precision with language.",
  },
  "Spatial Reasoning": {
    color: "#a78bfa",
    soft: "rgba(167,139,250,.16)",
    icon: "cube",
    blurb: "Mental rotation and folding — no formulas allowed.",
  },
  "Logical Reasoning": {
    color: "#34d399",
    soft: "rgba(52,211,153,.14)",
    icon: "scale",
    blurb: "Knights, knaves and arguments that actually follow.",
  },
  "Numerical Reasoning": {
    color: "#38bdf8",
    soft: "rgba(56,189,248,.14)",
    icon: "sigma",
    blurb: "Number patterns using everyday arithmetic only.",
  },
  "Abstract Thinking": {
    color: "#f472b6",
    soft: "rgba(244,114,182,.14)",
    icon: "sparkles",
    blurb: "Letter codes, sequences and symbols with hidden rules.",
  },
  "Working Memory": {
    color: "#fb923c",
    soft: "rgba(251,146,60,.14)",
    icon: "brain",
    blurb: "Hold a vanishing grid, digits or words in mind.",
  },
  "Processing Speed": {
    color: "#a3e635",
    soft: "rgba(163,230,53,.14)",
    icon: "zap",
    blurb: "Fast, friendly visual puzzles against the clock.",
  },
};

export const QUESTIONS: Question[] = [
  // ───────────────────────────── PATTERN RECOGNITION
  {
    id: "m1",
    type: "matrix",
    domain: "Pattern Recognition",
    difficulty: 1,
    weight: 1,
    targetSeconds: 45,
    prompt: "Which figure completes the matrix?",
    sub: "Each row obeys the same rule.",
    grid: [
      { kind: "shapes", shape: "circle", count: 1 },
      { kind: "shapes", shape: "circle", count: 2 },
      { kind: "shapes", shape: "circle", count: 3 },
      { kind: "shapes", shape: "triangle", count: 2 },
      { kind: "shapes", shape: "triangle", count: 3 },
      { kind: "shapes", shape: "triangle", count: 5 },
      { kind: "shapes", shape: "diamond", count: 3 },
      { kind: "shapes", shape: "diamond", count: 4 },
      null,
    ],
    options: [
      { kind: "shapes", shape: "diamond", count: 5 },
      { kind: "shapes", shape: "diamond", count: 6 },
      { kind: "shapes", shape: "diamond", count: 7 },
      { kind: "shapes", shape: "diamond", count: 8 },
      { kind: "shapes", shape: "diamond", count: 1 },
      { kind: "shapes", shape: "diamond", count: 12 },
    ],
    answer: 2,
    explanation:
      "In every row the third cell contains exactly as many shapes as the first two cells combined: 1 + 2 = 3 and 2 + 3 = 5. Therefore the missing cell holds 3 + 4 = 7 diamonds.",
  },
  {
    id: "m3",
    type: "matrix",
    domain: "Pattern Recognition",
    difficulty: 3,
    weight: 1.4,
    targetSeconds: 80,
    prompt: "Which figure completes the matrix?",
    sub: "Lines that collide annihilate.",
    grid: [
      { kind: "lines", lines: ["T"] },
      { kind: "lines", lines: ["R"] },
      { kind: "lines", lines: ["T", "R"] },
      { kind: "lines", lines: ["T", "L"] },
      { kind: "lines", lines: ["R", "B"] },
      { kind: "lines", lines: ["T", "R", "B", "L"] },
      { kind: "lines", lines: ["T", "R", "B"] },
      { kind: "lines", lines: ["L", "B"] },
      null,
    ],
    options: [
      { kind: "lines", lines: ["T", "R", "L"] },
      { kind: "lines", lines: ["T", "R", "B", "L"] },
      { kind: "lines", lines: ["R", "L"] },
      { kind: "lines", lines: ["T", "B", "L"] },
      { kind: "lines", lines: ["T", "R", "B"] },
      { kind: "lines", lines: ["L"] },
    ],
    answer: 0,
    explanation:
      "The third cell keeps only the lines that appear in exactly one of the first two cells — a shared line cancels. Row 1: top + right. Row 2: nothing shared, so all four survive. Row 3: bottom appears twice and cancels, leaving top, right and left.",
  },
  {
    id: "m4",
    type: "matrix",
    domain: "Pattern Recognition",
    difficulty: 4,
    weight: 1.5,
    targetSeconds: 90,
    prompt: "Which figure completes the matrix?",
    sub: "Every row and every column is a complete set — no repeats.",
    grid: [
      { kind: "latin", shape: "triangle", fill: "outline" },
      { kind: "latin", shape: "square", fill: "solid" },
      { kind: "latin", shape: "pentagon", fill: "striped" },
      { kind: "latin", shape: "square", fill: "striped" },
      { kind: "latin", shape: "pentagon", fill: "outline" },
      { kind: "latin", shape: "triangle", fill: "solid" },
      { kind: "latin", shape: "pentagon", fill: "solid" },
      { kind: "latin", shape: "triangle", fill: "striped" },
      null,
    ],
    options: [
      { kind: "latin", shape: "square", fill: "outline" },
      { kind: "latin", shape: "square", fill: "solid" },
      { kind: "latin", shape: "pentagon", fill: "outline" },
      { kind: "latin", shape: "triangle", fill: "outline" },
      { kind: "latin", shape: "square", fill: "striped" },
      { kind: "latin", shape: "pentagon", fill: "solid" },
    ],
    answer: 0,
    explanation:
      "Each row and column must contain each shape once and each shading once. The bottom row already has a pentagon and a triangle, so the shape must be a square. The right column already has striped and solid shading, so the shading must be outline.",
  },

  // ───────────────────────────── VERBAL REASONING
  {
    id: "v1",
    type: "choice",
    domain: "Verbal Reasoning",
    difficulty: 1,
    weight: 0.8,
    targetSeconds: 35,
    prompt: "Scalpel is to surgeon as quill is to …",
    options: ["Ink", "Paper", "Scribe", "Feather", "Library", "Notebook"],
    answer: 2,
    explanation:
      "A scalpel is the characteristic tool of a surgeon; a quill is the characteristic tool of a scribe. The relationship is tool → user.",
  },
  {
    id: "v2",
    type: "choice",
    domain: "Verbal Reasoning",
    difficulty: 2,
    weight: 1,
    targetSeconds: 40,
    prompt: "Which word is the odd one out?",
    sub: "Five of these words are close neighbours. One is an impostor.",
    options: ["Justify", "Corroborate", "Substantiate", "Fabricate", "Validate", "Attest"],
    answer: 3,
    explanation:
      "Justify, corroborate, substantiate, validate and attest all mean to support something with evidence. Fabricate means to invent — often falsely — so it is the impostor.",
  },
  {
    id: "v3",
    type: "choice",
    domain: "Verbal Reasoning",
    difficulty: 3,
    weight: 1.1,
    targetSeconds: 40,
    prompt: "Which word is most nearly opposite to OBFUSCATE?",
    options: ["Clarify", "Confuse", "Hide", "Complicate", "Delay", "Decorate"],
    answer: 0,
    explanation:
      "To obfuscate is to deliberately make something unclear. Its opposite is to clarify. Confuse, hide and complicate all lean the same way as obfuscate.",
  },

  // ───────────────────────────── SPATIAL REASONING
  {
    id: "m2",
    type: "matrix",
    domain: "Spatial Reasoning",
    difficulty: 2,
    weight: 1.2,
    targetSeconds: 60,
    prompt: "Which figure completes the matrix?",
    sub: "Track the arrow across rows and down columns.",
    grid: [
      { kind: "arrow", rotation: 0 },
      { kind: "arrow", rotation: 90 },
      { kind: "arrow", rotation: 180 },
      { kind: "arrow", rotation: 45 },
      { kind: "arrow", rotation: 135 },
      { kind: "arrow", rotation: 225 },
      { kind: "arrow", rotation: 90 },
      { kind: "arrow", rotation: 180 },
      null,
    ],
    options: [
      { kind: "arrow", rotation: 225 },
      { kind: "arrow", rotation: 270 },
      { kind: "arrow", rotation: 315 },
      { kind: "arrow", rotation: 180 },
      { kind: "arrow", rotation: 0 },
      { kind: "arrow", rotation: 135 },
    ],
    answer: 1,
    explanation:
      "Moving one cell to the right rotates the arrow 90° clockwise; moving one cell down rotates it 45° clockwise. The bottom-right cell is two steps right and two steps down from the first: 2 × 90° + 2 × 45° = 270°.",
  },
  {
    id: "s2",
    type: "figure",
    domain: "Spatial Reasoning",
    difficulty: 3,
    weight: 1.3,
    targetSeconds: 60,
    prompt: "Which piece is the same shape rotated — not flipped over?",
    sub: "Imagine turning the dark piece in your head. Mirrors do not count.",
    figure: { kind: "polyomino", cells: [[0, 0], [1, 0], [0, 1], [0, 2]], rotation: 0 },
    options: [
      { kind: "polyomino", cells: [[0, 0], [1, 0], [0, 1], [0, 2]], rotation: 90, mirror: true },
      { kind: "polyomino", cells: [[0, 0], [1, 0], [0, 1], [0, 2]], rotation: 180 },
      { kind: "polyomino", cells: [[0, 0], [1, 0], [0, 1], [0, 2]], rotation: 0, mirror: true },
      { kind: "polyomino", cells: [[0, 0], [1, 0], [0, 1], [0, 2]], rotation: 270, mirror: true },
    ],
    answer: 1,
    optionColumns: 2,
    explanation:
      "The L-shaped piece has a long leg of three squares and a foot of two. Only option B keeps that handedness while rotating it 180°. The others are mirror images — you would have to flip the piece over to make them.",
  },
  {
    id: "s3",
    type: "figure",
    domain: "Spatial Reasoning",
    difficulty: 3,
    weight: 1.4,
    targetSeconds: 75,
    prompt: "A square sheet is folded left-over-right, then bottom-over-top. One hole is punched through the folded packet. Which pattern appears when it is unfolded?",
    sub: "The dot shows where the hole goes through the folded packet.",
    figure: { kind: "fold", hole: [0, 1] },
    options: [
      { kind: "holes", size: 4, holes: [[0, 1], [3, 1], [0, 2], [3, 2]] },
      { kind: "holes", size: 4, holes: [[0, 1], [3, 1], [1, 2], [2, 2]] },
      { kind: "holes", size: 4, holes: [[1, 1], [2, 1], [1, 2], [2, 2]] },
      { kind: "holes", size: 4, holes: [[0, 0], [3, 0], [0, 3], [3, 3]] },
    ],
    answer: 0,
    optionColumns: 2,
    explanation:
      "Unfolding reverses both folds. The single hole reflects across the vertical centre line and then the horizontal centre line, producing four holes: two on the left edge and their mirrors on the right edge. No hole can land in the middle because the punch is on an outer folded edge.",
  },

  // ───────────────────────────── LOGICAL REASONING
  {
    id: "l1",
    type: "choice",
    domain: "Logical Reasoning",
    difficulty: 1,
    weight: 0.9,
    targetSeconds: 45,
    prompt:
      "Four sprinters — Kira, Jo, Lex and Mira — finish a race with no ties. Kira finishes before Jo but after Lex. Mira finishes after Jo. Who finishes third?",
    options: [
      "Lex",
      "Kira",
      "Jo",
      "Mira",
      "Cannot be determined",
      "It depends on the distance",
    ],
    answer: 2,
    explanation:
      "Lex must precede Kira, Kira must precede Jo, and Mira must follow Jo. The only possible order is Lex → Kira → Jo → Mira, so Jo finishes third.",
  },
  {
    id: "l2",
    type: "choice",
    domain: "Logical Reasoning",
    difficulty: 3,
    weight: 1.2,
    targetSeconds: 75,
    prompt:
      "On the Island of Knights and Knaves, knights always tell the truth and knaves always lie. Ada says: “We are both knaves.” Ben says nothing. What are they?",
    options: [
      "Ada is a knight, Ben is a knight",
      "Ada is a knight, Ben is a knave",
      "Ada is a knave, Ben is a knight",
      "Ada is a knave, Ben is a knave",
      "Both are knights",
      "It cannot be determined",
    ],
    answer: 2,
    explanation:
      "If Ada were a knight, her statement would be true — making her a knave, a contradiction. So Ada is a knave and her statement is false: they are not both knaves. Therefore Ben is a knight.",
  },
  {
    id: "l3",
    type: "choice",
    domain: "Logical Reasoning",
    difficulty: 3,
    weight: 1.3,
    targetSeconds: 75,
    prompt:
      "Every member of the Council is a logician or a poet (or both). No poet is a logician. Some Council members are poets. Which statement must be true?",
    options: [
      "Some logicians are poets.",
      "At least one Council member is not a logician.",
      "Every poet is a Council member.",
      "Some Council members are neither logicians nor poets.",
      "The Council has more poets than logicians.",
      "No logician sits on the Council.",
    ],
    answer: 1,
    explanation:
      "Take any Council member who is a poet. Since no poet is a logician, that member is not a logician. So at least one Council member is not a logician — exactly statement B. The other options either contradict the premises or add information we do not have.",
  },

  // ───────────────────────────── NUMERICAL REASONING
  {
    id: "n1",
    type: "choice",
    domain: "Numerical Reasoning",
    difficulty: 1,
    weight: 0.9,
    targetSeconds: 45,
    prompt: "2, 6, 12, 20, 30, ?",
    sub: "Everyday arithmetic only — no formulas required.",
    options: ["36", "40", "42", "44", "48", "50"],
    answer: 2,
    explanation:
      "The gaps are 4, 6, 8 and 10 — increasing by two each time. Add 12 to 30 and the next term is 42. Equivalently, the terms are 1×2, 2×3, 3×4 … so the next is 6×7.",
  },
  {
    id: "n2",
    type: "choice",
    domain: "Numerical Reasoning",
    difficulty: 2,
    weight: 1.2,
    targetSeconds: 60,
    prompt: "1, 2, 2, 4, 8, 32, 256, ?",
    sub: "Find the next term.",
    options: ["512", "1024", "4096", "8192", "65536", "5120"],
    answer: 3,
    explanation:
      "Each term is the product of the two before it: 1×2 = 2, 2×2 = 4, 2×4 = 8, and so on. The missing term is 32 × 256 = 8192.",
  },
  {
    id: "n3",
    type: "choice",
    domain: "Numerical Reasoning",
    difficulty: 3,
    weight: 1.2,
    targetSeconds: 60,
    prompt: "5, 11, 23, 47, 95, ?",
    sub: "Find the next term.",
    options: ["181", "189", "190", "191", "192", "196"],
    answer: 3,
    explanation:
      "Each term is twice the previous term plus one: 5×2+1 = 11, 11×2+1 = 23, … , 47×2+1 = 95. Hence the next term is 95×2+1 = 191.",
  },

  // ───────────────────────────── ABSTRACT THINKING
  {
    id: "a1",
    type: "choice",
    domain: "Abstract Thinking",
    difficulty: 2,
    weight: 0.9,
    targetSeconds: 50,
    prompt: "O, T, T, F, F, S, S, ?",
    sub: "Which letter comes next?",
    options: ["E", "F", "N", "O", "S", "T"],
    answer: 0,
    explanation:
      "These are the initials of One, Two, Three, Four, Five, Six, Seven — so the next letter is E, for Eight.",
  },
  {
    id: "a2",
    type: "choice",
    domain: "Abstract Thinking",
    difficulty: 2,
    weight: 1,
    targetSeconds: 50,
    prompt: "In a secret code, BRAIN is written as CSBJO. How is LOGIC written?",
    sub: "Crack the substitution, then apply it.",
    options: ["MPHJD", "MPHIC", "KNFHB", "NPIKE", "MPHJE", "LPHJD"],
    answer: 0,
    explanation:
      "Every letter moves one step forward in the alphabet: B→C, R→S, A→B, I→J, N→O. Apply the same rule to LOGIC and you get M-P-H-J-D.",
  },
  {
    id: "a3",
    type: "choice",
    domain: "Abstract Thinking",
    difficulty: 3,
    weight: 1.2,
    targetSeconds: 60,
    prompt: "A, C, F, J, O, ?",
    sub: "Which letter comes next?",
    options: ["S", "T", "U", "V", "W", "X"],
    answer: 2,
    explanation:
      "The alphabet positions are 1, 3, 6, 10, 15. The jumps are +2, +3, +4, +5, so the next jump is +6: position 21, the letter U.",
  },

  // ───────────────────────────── WORKING MEMORY
  {
    id: "w1",
    type: "memory",
    domain: "Working Memory",
    difficulty: 3,
    weight: 1.3,
    targetSeconds: 60,
    prompt: "Memorise the illuminated cells.",
    sub: "The grid will vanish in a few seconds. Then rebuild it from memory.",
    size: 4,
    lit: [0, 5, 6, 9, 10, 15],
    studySeconds: 5,
    explanation:
      "The illuminated cells formed the main diagonal (top-left to bottom-right) plus the two centre cells of the opposite diagonal — a pattern with 180° rotational symmetry, which is far easier to encode than six arbitrary positions.",
  },
  {
    id: "w2",
    type: "recall",
    domain: "Working Memory",
    difficulty: 2,
    weight: 1.1,
    targetSeconds: 40,
    prompt: "Which digit was in the fourth position?",
    sub: "Hold the sequence still. It disappears quickly.",
    mode: "digits",
    sequence: ["7", "2", "9", "4", "1", "8", "3"],
    studySeconds: 4,
    options: ["1", "2", "3", "4", "7", "8"],
    answer: 3,
    explanation:
      "The sequence was 7 · 2 · 9 · 4 · 1 · 8 · 3. Counting positions from the left, the fourth digit is 4. Chunking the digits into 729 and 4183 makes sequences like this much easier to hold.",
  },
  {
    id: "w3",
    type: "recall",
    domain: "Working Memory",
    difficulty: 2,
    weight: 1.1,
    targetSeconds: 45,
    prompt: "Which word was NOT in the list?",
    sub: "Read the words, build a little story with them, then choose.",
    mode: "words",
    sequence: ["Cobalt", "Harbor", "Velvet", "Compass", "Meadow", "Lantern"],
    studySeconds: 5,
    options: ["Harbor", "Compass", "Lantern", "Blanket", "Velvet", "Meadow"],
    answer: 3,
    explanation:
      "The list was Cobalt, Harbor, Velvet, Compass, Meadow, Lantern. Blanket never appeared — it is the intruder.",
  },

  // ───────────────────────────── PROCESSING SPEED
  {
    id: "p1",
    type: "choice",
    domain: "Processing Speed",
    difficulty: 1,
    weight: 0.7,
    targetSeconds: 25,
    prompt: "How many crescent moons are in the row?",
    sub: "☾  ☀  ☾  ☾  ☀  ☾  ☀  ☾",
    options: ["3", "4", "5", "6", "7", "8"],
    answer: 2,
    explanation:
      "The crescents are at positions 1, 3, 4, 6 and 8 — five in total. A quick left-to-right tally is all this one needs.",
  },
  {
    id: "p2",
    type: "choice",
    domain: "Processing Speed",
    difficulty: 2,
    weight: 0.9,
    targetSeconds: 30,
    prompt: "Which pair is exactly identical?",
    sub: "Trust your eyes, not your assumptions.",
    options: [
      "◐◑◒  /  ◐◑◓",
      "△○□  /  △○□",
      "↗↘↙  /  ↗↘↘",
      "MWNOP  /  MWNQP",
      "♠♣♥♦  /  ♠♣♥♠",
      "38519  /  38591",
    ],
    answer: 1,
    explanation:
      "Only pair B matches symbol for symbol. Every other pair has one character swapped, rotated or replaced.",
  },
  {
    id: "p3",
    type: "choice",
    domain: "Processing Speed",
    difficulty: 2,
    weight: 0.9,
    targetSeconds: 30,
    prompt: "Which symbol appears exactly twice?",
    sub: "☂  ☀  ☂  ☁  ☀  ☁  ☂  ☁",
    options: ["☂", "☀", "☁", "☃", "☄", "★"],
    answer: 1,
    explanation:
      "The umbrella appears three times and the cloud appears three times. The sun appears exactly twice, in positions 2 and 5.",
  },
];

export const DOMAIN_ORDER: Domain[] = [
  "Pattern Recognition",
  "Verbal Reasoning",
  "Spatial Reasoning",
  "Logical Reasoning",
  "Numerical Reasoning",
  "Abstract Thinking",
  "Working Memory",
  "Processing Speed",
];

export const TOTAL_WEIGHT = QUESTIONS.reduce((s, q) => s + q.weight, 0);
export const TOTAL_TARGET_SECONDS = QUESTIONS.reduce(
  (s, q) => s + q.targetSeconds,
  0
);