import { useEffect, useRef, useState } from "react";
import { Check, EyeOff, Lock } from "lucide-react";
import type { MemoryQuestion } from "../data/questions";

interface MemoryGridProps {
  question: MemoryQuestion;
  savedValue: number[] | null;
  disabled: boolean;
  studyAvailable: boolean;
  onStudyStart: (id: string) => void;
  onAnswer: (value: number[]) => void;
  sound: (freq?: number) => void;
}

export function MemoryGrid({
  question,
  savedValue,
  disabled,
  studyAvailable,
  onStudyStart,
  onAnswer,
  sound,
}: MemoryGridProps) {
  const alreadyAnswered = Array.isArray(savedValue);
  const [phase, setPhase] = useState<"study" | "recall" | "locked">(
    alreadyAnswered ? "locked" : studyAvailable ? "study" : "recall"
  );

  useEffect(() => {
    if (phase === "study") onStudyStart(question.id);
  }, [phase, onStudyStart, question.id]);
  const [selected, setSelected] = useState<number[]>(savedValue ?? []);
  const [remaining, setRemaining] = useState(question.studySeconds);
  const startedAt = useRef(0);

  useEffect(() => {
    if (phase !== "study") return;
    startedAt.current = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      const left = Math.max(0, question.studySeconds - elapsed);
      setRemaining(left);
      if (left <= 0) {
        window.clearInterval(interval);
        setPhase("recall");
        sound(300);
      }
    }, 80);
    return () => window.clearInterval(interval);
  }, [phase, question.studySeconds, sound]);

  const toggle = (i: number) => {
    if (phase !== "recall" || disabled) return;
    sound(440 + i * 20);
    setSelected((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  };

  const lock = () => {
    onAnswer(selected);
    setPhase("locked");
    sound(660);
  };

  const cells = Array.from({ length: question.size * question.size }, (_, i) => i);
  const needed = question.lit.length;

  return (
    <div className="memory-stage">
      <div className="memory-status">
        {phase === "study" && (
          <>
            <span>Encoding…</span>
            <span>{remaining.toFixed(1)}s</span>
          </>
        )}
        {phase === "recall" && (
          <span>
            Rebuild the pattern · {selected.length}/{needed} cells
          </span>
        )}
        {phase === "locked" && (
          <span style={{ color: "var(--accent-2)" }}>
            <Check size={14} style={{ verticalAlign: "-3px", marginRight: 6 }} />
            Pattern locked in
          </span>
        )}
      </div>

      {phase === "study" && (
        <div className="study-bar" aria-hidden="true">
          <div style={{ width: `${(remaining / question.studySeconds) * 100}%` }} />
        </div>
      )}

      <div
        className="memory-grid"
        style={{ gridTemplateColumns: `repeat(${question.size}, 1fr)` }}
        role="grid"
        aria-label="Memory grid"
      >
        {cells.map((i) => {
          const isLit = phase === "study" && question.lit.includes(i);
          const isOn = (phase === "recall" || phase === "locked") && selected.includes(i);
          return (
            <button
              key={i}
              role="gridcell"
              aria-label={`Cell ${i + 1}`}
              aria-pressed={isOn}
              className={`memory-cell ${isLit ? "lit" : ""} ${
                phase !== "study" ? "recall" : ""
              } ${isOn ? "on" : ""}`}
              onClick={() => toggle(i)}
              disabled={phase === "study" || phase === "locked" || disabled}
              style={phase === "study" ? { cursor: "default" } : undefined}
            />
          );
        })}
      </div>

      {phase === "study" && (
        <button
          className="btn btn-ghost"
          onClick={() => {
            setPhase("recall");
            sound(300);
          }}
        >
          <EyeOff size={15} /> I’ve got it — hide the grid
        </button>
      )}

      {phase === "recall" && (
        <button
          className="btn btn-primary"
          disabled={selected.length !== needed || disabled}
          onClick={lock}
        >
          <Lock size={15} /> Lock in {needed} cells
        </button>
      )}

      {phase === "locked" && !disabled && (
        <button className="btn btn-ghost" onClick={() => setPhase("recall")}>
          Edit answer (no second look)
        </button>
      )}
    </div>
  );
}