import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { QUESTIONS } from "../data/questions";

vi.mock("canvas-confetti", () => ({ default: vi.fn() }));

const LETTERS = ["A", "B", "C", "D", "E", "F"];

function clickOption(text: string) {
  const normalized = text.replace(/\s+/g, " ").trim();
  const option = screen
    .getAllByText(normalized, { exact: true })
    .find((el) => el.closest(".option"));
  if (!option) throw new Error(`Option not found: ${text}`);
  fireEvent.click(option);
}

describe("full attempt flow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("lets a candidate answer every question and see a scored result", () => {
    render(<App />);
    fireEvent.click(screen.getByText(/Begin the assessment/i));

    for (let i = 0; i < QUESTIONS.length; i++) {
      const q = QUESTIONS[i];
      expect(screen.getByText(`Q${String(i + 1).padStart(2, "0")}`)).toBeInTheDocument();

      if (q.type === "choice") {
        clickOption(q.options[q.answer]);
      } else if (q.type === "matrix" || q.type === "figure") {
        fireEvent.click(screen.getByLabelText(`Option ${LETTERS[q.answer]}`));
      } else if (q.type === "memory") {
        act(() => {
          vi.advanceTimersByTime(5400);
        });
        for (const cell of q.lit) {
          fireEvent.click(screen.getByLabelText(`Cell ${cell + 1}`));
        }
        fireEvent.click(screen.getByText(new RegExp(`Lock in ${q.lit.length} cells`, "i")));
      } else {
        act(() => {
          vi.advanceTimersByTime(6000);
        });
        clickOption(q.options[q.answer]);
      }

      const nextLabel = i === QUESTIONS.length - 1 ? /Finish & score/i : /Next question/i;
      fireEvent.click(screen.getByText(nextLabel));
    }

    expect(screen.getByText(/Estimated intelligence quotient/i)).toBeInTheDocument();
    expect(document.body.textContent).toContain("24/24");
    expect(screen.getByText("Tao-Tier")).toBeInTheDocument();
    expect(screen.getByText(/Question-by-question review/i)).toBeInTheDocument();

    const heads = document.querySelectorAll(".review-head");
    expect(heads).toHaveLength(24);
    heads.forEach((h) => fireEvent.click(h));
    expect(screen.getAllByText(/Why:/)).toHaveLength(24);
  });

  it("auto-advances when the Tao-mode clock expires", () => {
    render(<App />);
    fireEvent.click(screen.getByText(/Begin the assessment/i));
    expect(screen.getByText("Q01")).toBeInTheDocument();
    expect(localStorage.getItem("terence-iq-session-v1")).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(46000);
    });
    expect(screen.getByText("Q02")).toBeInTheDocument();
  });

  it("can resume an unfinished attempt after a refresh", () => {
    const saved = {
      name: "Ada",
      timed: true,
      answers: {
        m1: { value: 2, correct: true, seconds: 12 },
      },
      elapsedByQuestion: { m1: 12 },
      index: 1,
      flagged: [],
    };
    localStorage.setItem("terence-iq-session-v1", JSON.stringify(saved));
    render(<App />);
    fireEvent.click(screen.getByText("Resume"));
    expect(screen.getByText("Q02")).toBeInTheDocument();
    expect(screen.getByText(/Ada/)).toBeInTheDocument();
  });
});