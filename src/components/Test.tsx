import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flag,
  LogOut,
  Timer as TimerIcon,
  Volume2,
  VolumeX,
} from "lucide-react";
import { DOMAIN_META, QUESTIONS } from "../data/questions";
import type { AnswerRecord } from "../lib/scoring";
import { formatTime } from "../lib/scoring";
import { blip } from "../lib/sound";
import { Logo } from "./Logo";
import { MatrixCell } from "./MatrixCell";
import { MemoryGrid } from "./MemoryGrid";
import { RecallQuestion } from "./RecallQuestion";

interface TestProps {
  name: string;
  timed: boolean;
  answers: Record<string, AnswerRecord>;
  elapsedByQuestion: Record<string, number>;
  index: number;
  flagged: string[];
  soundOn: boolean;
  onTick: (id: string, delta: number) => void;
  onAnswer: (id: string, value: number | number[]) => void;
  onNavigate: (index: number) => void;
  onToggleFlag: (id: string) => void;
  onFinish: () => void;
  onExit: () => void;
  onToggleSound: () => void;
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function Test({
  name,
  timed,
  answers,
  elapsedByQuestion,
  index,
  flagged,
  soundOn,
  onTick,
  onAnswer,
  onNavigate,
  onToggleFlag,
  onFinish,
  onExit,
  onToggleSound,
}: TestProps) {
  const question = QUESTIONS[index];
  const record = answers[question.id];
  const elapsed = elapsedByQuestion[question.id] ?? 0;
  const remaining = question.targetSeconds - elapsed;
  const isExpired = timed && elapsed >= question.targetSeconds;
  const expiredHandled = useRef<Set<string>>(new Set());
  const [studyConsumed, setStudyConsumed] = useState<Set<string>>(() => new Set());
  const lastTick = useRef(0);

  const sound = useCallback(
    (freq = 520) => {
      if (soundOn) {
        blip(freq);
      }
    },
    [soundOn]
  );

  // Accurate wall-clock tick for the active question.
  useEffect(() => {
    lastTick.current = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const delta = (now - lastTick.current) / 1000;
      lastTick.current = now;
      onTick(question.id, delta);
    }, 250);
    return () => window.clearInterval(interval);
  }, [question.id, onTick]);

  // Hard timeout in Tao mode.
  useEffect(() => {
    if (!timed) return;
    if (elapsed >= question.targetSeconds && !expiredHandled.current.has(question.id)) {
      expiredHandled.current.add(question.id);
      sound(180);
      if (index < QUESTIONS.length - 1) onNavigate(index + 1);
      else onFinish();
    }
  }, [elapsed, timed, question.id, question.targetSeconds, index, onNavigate, onFinish, sound]);

  const markStudyConsumed = useCallback((id: string) => {
    setStudyConsumed((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const select = useCallback(
    (value: number | number[]) => {
      if (isExpired) return;
      onAnswer(question.id, value);
      sound(520 + (typeof value === "number" ? value * 35 : 0));
    },
    [isExpired, onAnswer, question.id, sound]
  );

  const goNext = useCallback(() => {
    sound(360);
    if (index < QUESTIONS.length - 1) onNavigate(index + 1);
    else {
      const unanswered = QUESTIONS.filter((q) => !answers[q.id]).length;
      if (unanswered > 0) {
        const ok = window.confirm(
          `${unanswered} question${unanswered > 1 ? "s" : ""} still unanswered. Finish anyway?`
        );
        if (!ok) return;
      }
      onFinish();
    }
  }, [answers, index, onFinish, onNavigate, sound]);

  // Keyboard: 1–6 answer, Enter next, F flag, arrows navigate.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
      if (e.key >= "1" && e.key <= "6") {
        const i = Number(e.key) - 1;
        if (question.type === "choice" && i < question.options.length) select(i);
        if (
          (question.type === "matrix" ||
            question.type === "figure" ||
            question.type === "recall") &&
          i < question.options.length
        )
          select(i);
      }
      if (e.key === "Enter") {
        e.preventDefault();
        goNext();
      }
      if (e.key.toLowerCase() === "f") onToggleFlag(question.id);
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft" && index > 0) onNavigate(index - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goNext, index, onNavigate, onToggleFlag, question, select]);

  const answeredCount = QUESTIONS.filter((q) => answers[q.id]).length;
  const progress = ((index + 1) / QUESTIONS.length) * 100;

  return (
    <div className="shell test-shell">
      <header className="topbar">
        <div className="brand">
          <Logo size={38} />
          <span>{name ? `${name} / ` : ""}T–24</span>
        </div>
        <div className="topbar-meta">
          <span className="elapsed-label">
            {answeredCount}/{QUESTIONS.length} answered
          </span>
          <div className={`timer ${timed && remaining <= 10 ? "danger" : ""}`}>
            <TimerIcon size={14} />
            {timed ? formatTime(Math.max(0, remaining)) : formatTime(elapsed)}
          </div>
          <button className="icon-btn" onClick={onToggleSound} aria-label="Toggle sound">
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            className="icon-btn"
            onClick={() => {
              if (window.confirm("Abandon this attempt and return to the start?")) onExit();
            }}
            aria-label="Exit test"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <div className="test-progress-row">
        <span className="mono-label" style={{ whiteSpace: "nowrap" }}>
          {String(index + 1).padStart(2, "0")} / {QUESTIONS.length}
        </span>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="mono-label" style={{ whiteSpace: "nowrap" }}>
          {Math.round(progress)}%
        </span>
      </div>

      <main
        className="question-card"
        key={question.id}
        style={{ "--domain-color": DOMAIN_META[question.domain].color } as CSSProperties}
      >
        <div className="question-head">
          <div className="question-tags">
            <span
              className="domain-tag"
              style={{ "--domain-color": DOMAIN_META[question.domain].color } as CSSProperties}
            >
              {question.domain}
            </span>
            <span className="difficulty" aria-label={`Difficulty ${question.difficulty} of 4`}>
              {[1, 2, 3, 4].map((d) => (
                <i key={d} className={d <= question.difficulty ? "on" : ""} />
              ))}
            </span>
          </div>
          <span className="question-index">
            Q{String(index + 1).padStart(2, "0")}
            {isExpired && " · TIME"}
          </span>
        </div>

        <h2 className="question-prompt">{question.prompt}</h2>
        {question.sub && <p className="question-sub">{question.sub}</p>}

        {question.type === "choice" && (
          <div className="options-grid">
            {question.options.map((opt, i) => (
              <button
                key={i}
                className={`option ${record?.value === i ? "selected" : ""}`}
                onClick={() => select(i)}
                disabled={isExpired}
              >
                <span className="option-letter">{LETTERS[i]}</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
        )}

        {question.type === "figure" && (
          <div className="figure-layout">
            <div className="figure-prompt">
              <span className="mono-label">Reference</span>
              <div className="matrix-cell">
                <MatrixCell spec={question.figure} />
              </div>
            </div>
            <div
              className="matrix-options"
              style={{ gridTemplateColumns: `repeat(${question.optionColumns ?? 3}, 1fr)` }}
            >
              {question.options.map((opt, i) => (
                <button
                  key={i}
                  className={`matrix-option ${record?.value === i ? "selected" : ""}`}
                  onClick={() => select(i)}
                  disabled={isExpired}
                  aria-label={`Option ${LETTERS[i]}`}
                >
                  <span className="matrix-option-label">{LETTERS[i]}</span>
                  <div className="matrix-cell">
                    <MatrixCell spec={opt} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {question.type === "matrix" && (
          <div className="matrix-layout">
            <div className="matrix-grid">
              {question.grid.map((cell, i) =>
                cell ? (
                  <div className="matrix-cell" key={i}>
                    <MatrixCell spec={cell} />
                  </div>
                ) : (
                  <div className="matrix-cell missing" key={i}>
                    ?
                  </div>
                )
              )}
            </div>
            <div className="matrix-options">
              {question.options.map((opt, i) => (
                <button
                  key={i}
                  className={`matrix-option ${record?.value === i ? "selected" : ""}`}
                  onClick={() => select(i)}
                  disabled={isExpired}
                  aria-label={`Option ${LETTERS[i]}`}
                >
                  <span className="matrix-option-label">{LETTERS[i]}</span>
                  <div className="matrix-cell">
                    <MatrixCell spec={opt} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {question.type === "memory" && (
          <MemoryGrid
            key={question.id}
            question={question}
            savedValue={Array.isArray(record?.value) ? (record?.value as number[]) : null}
            disabled={isExpired}
            studyAvailable={!studyConsumed.has(question.id)}
            onStudyStart={markStudyConsumed}
            onAnswer={(value) => select(value)}
            sound={sound}
          />
        )}

        {question.type === "recall" && (
          <RecallQuestion
            key={question.id}
            question={question}
            savedValue={typeof record?.value === "number" ? record.value : null}
            disabled={isExpired}
            studyAvailable={!studyConsumed.has(question.id)}
            onStudyStart={markStudyConsumed}
            onAnswer={(value) => select(value)}
            sound={sound}
          />
        )}

        <div className="test-controls">
          <div className="group">
            <button
              className="btn btn-ghost"
              onClick={() => onNavigate(index - 1)}
              disabled={index === 0}
            >
              <ArrowLeft size={15} /> Previous
            </button>
            <button
              className={`btn btn-ghost ${flagged.includes(question.id) ? "selected" : ""}`}
              onClick={() => onToggleFlag(question.id)}
              style={
                flagged.includes(question.id)
                  ? { borderColor: "var(--accent)", color: "var(--accent)" }
                  : undefined
              }
            >
              <Flag size={15} /> {flagged.includes(question.id) ? "Flagged" : "Flag"}
            </button>
          </div>
          <div className="group">
            {record && (
              <span className="mono-label" style={{ color: "var(--accent-2)" }}>
                <Check size={12} style={{ verticalAlign: "-2px" }} /> Saved
              </span>
            )}
            <button className="btn btn-primary" onClick={goNext}>
              {index === QUESTIONS.length - 1 ? "Finish & score" : "Next question"}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div className="palette" aria-label="Question palette">
          {QUESTIONS.map((q, i) => (
            <button
              key={q.id}
              className={`palette-btn ${answers[q.id] ? "answered" : ""} ${
                i === index ? "current" : ""
              } ${flagged.includes(q.id) ? "flagged" : ""}`}
              style={{ "--q-color": DOMAIN_META[q.domain].color } as CSSProperties}
              onClick={() => onNavigate(i)}
              aria-label={`Go to question ${i + 1}`}
              aria-current={i === index}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <div className="keyboard-hint">
          <span>
            <span className="keycap">1</span>–<span className="keycap">6</span> select
          </span>
          <span>
            <span className="keycap">Enter</span> next
          </span>
          <span>
            <span className="keycap">F</span> flag
          </span>
          <span>
            <span className="keycap">←</span> <span className="keycap">→</span> navigate
          </span>
        </div>
      </main>
    </div>
  );
}