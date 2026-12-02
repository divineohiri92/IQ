import { useEffect, useRef, useState } from "react";
import { Check, EyeOff } from "lucide-react";
import type { RecallQuestion as RecallQuestionData } from "../data/questions";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

interface RecallQuestionProps {
  question: RecallQuestionData;
  savedValue: number | null;
  disabled: boolean;
  studyAvailable: boolean;
  onStudyStart: (id: string) => void;
  onAnswer: (value: number) => void;
  sound: (freq?: number) => void;
}

export function RecallQuestion({
  question,
  savedValue,
  disabled,
  studyAvailable,
  onStudyStart,
  onAnswer,
  sound,
}: RecallQuestionProps) {
  const [phase, setPhase] = useState<"study" | "answer">(
    savedValue !== null ? "answer" : studyAvailable ? "study" : "answer"
  );
  const [remaining, setRemaining] = useState(question.studySeconds);
  const startedAt = useRef(0);

  useEffect(() => {
    if (phase === "study") onStudyStart(question.id);
  }, [phase, onStudyStart, question.id]);

  useEffect(() => {
    if (phase !== "study") return;
    startedAt.current = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      const left = Math.max(0, question.studySeconds - elapsed);
      setRemaining(left);
      if (left <= 0) {
        window.clearInterval(interval);
        setPhase("answer");
        sound(320);
      }
    }, 80);
    return () => window.clearInterval(interval);
  }, [phase, question.studySeconds, sound]);

  if (phase === "study") {
    return (
      <div className="recall-stage">
        <div className="memory-status">
          <span>Encoding…</span>
          <span>{remaining.toFixed(1)}s</span>
        </div>
        <div className="study-bar" aria-hidden="true">
          <div style={{ width: `${(remaining / question.studySeconds) * 100}%` }} />
        </div>
        <div className={`recall-sequence ${question.mode}`} aria-label="Memorise this sequence">
          {question.sequence.map((item, i) => (
            <span key={i} className="recall-item">
              {item}
            </span>
          ))}
        </div>
        <button
          className="btn btn-ghost"
          onClick={() => {
            setPhase("answer");
            sound(300);
          }}
        >
          <EyeOff size={15} /> I’ve got it — hide the sequence
        </button>
      </div>
    );
  }

  return (
    <div className="recall-answer">
      <div className="memory-status">
        {savedValue !== null ? (
          <span style={{ color: "var(--accent-2)" }}>
            <Check size={14} style={{ verticalAlign: "-3px", marginRight: 6 }} />
            Answer saved — you can still change it
          </span>
        ) : (
          <span>Choose your answer</span>
        )}
      </div>
      <div className="options-grid">
        {question.options.map((opt, i) => (
          <button
            key={i}
            className={`option ${savedValue === i ? "selected" : ""}`}
            onClick={() => {
              if (disabled) return;
              onAnswer(i);
              sound(500 + i * 35);
            }}
            disabled={disabled}
          >
            <span className="option-letter">{LETTERS[i]}</span>
            <span>{opt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}