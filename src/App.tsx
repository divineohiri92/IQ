import { useCallback, useEffect, useRef, useState } from "react";
import { Intro } from "./components/Intro";
import { Test } from "./components/Test";
import { Results } from "./components/Results";
import { NeuralBackground } from "./components/NeuralBackground";
import { QUESTIONS } from "./data/questions";
import { isCorrect, scoreAnswers } from "./lib/scoring";
import type { AnswerRecord, Result } from "./lib/scoring";

type Phase = "intro" | "test" | "results";

const STORAGE_KEY = "terence-iq-session-v1";

interface SavedSession {
  name: string;
  timed: boolean;
  answers: Record<string, AnswerRecord>;
  elapsedByQuestion: Record<string, number>;
  index: number;
  flagged: string[];
}

export default function App() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [name, setName] = useState("");
  const [timed, setTimed] = useState(true);
  const [answers, setAnswers] = useState<Record<string, AnswerRecord>>({});
  const [elapsedByQuestion, setElapsedByQuestion] = useState<Record<string, number>>({});
  const [index, setIndex] = useState(0);
  const [flagged, setFlagged] = useState<string[]>([]);
  const [soundOn, setSoundOn] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hasSaved, setHasSaved] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as SavedSession;
      return Boolean(parsed && Object.keys(parsed.answers ?? {}).length > 0);
    } catch {
      return false;
    }
  });
  const toastTimer = useRef<number | undefined>(undefined);

  // A light that follows the pointer, so the page feels physical.
  useEffect(() => {
    let frame = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 3;
    const flush = () => {
      frame = 0;
      const root = document.documentElement;
      root.style.setProperty("--cursor-x", `${x}px`);
      root.style.setProperty("--cursor-y", `${y}px`);
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(flush);
    };
    flush();
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Persist in-progress attempts so a refresh doesn't cost the candidate their run.
  // The clock ticks every 250ms, so writes are throttled rather than debounced —
  // a debounce would be perpetually postponed by the next tick.
  const lastSave = useRef(0);
  useEffect(() => {
    if (phase !== "test") return;
    const now = Date.now();
    if (now - lastSave.current < 1500) return;
    lastSave.current = now;
    const payload: SavedSession = {
      name,
      timed,
      answers,
      elapsedByQuestion,
      index,
      flagged,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* storage full / unavailable */
    }
  }, [phase, name, timed, answers, elapsedByQuestion, index, flagged]);

  const clearSaved = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* noop */
    }
    setHasSaved(false);
  }, []);

  const startTest = useCallback(() => {
    setAnswers({});
    setElapsedByQuestion({});
    setIndex(0);
    setFlagged([]);
    setResult(null);
    setPhase("test");
    clearSaved();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [clearSaved]);

  const resume = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SavedSession;
      setName(parsed.name ?? "");
      setTimed(parsed.timed ?? true);
      setAnswers(parsed.answers ?? {});
      setElapsedByQuestion(parsed.elapsedByQuestion ?? {});
      setIndex(Math.min(parsed.index ?? 0, QUESTIONS.length - 1));
      setFlagged(parsed.flagged ?? []);
      setResult(null);
      setPhase("test");
      setHasSaved(false);
      showToast("Attempt restored. Pick up exactly where you left off.");
    } catch {
      showToast("Saved attempt could not be read.");
    }
  }, [showToast]);

  const onTick = useCallback((id: string, delta: number) => {
    setElapsedByQuestion((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + delta }));
  }, []);

  const onAnswer = useCallback(
    (id: string, value: number | number[]) => {
      const question = QUESTIONS.find((q) => q.id === id);
      if (!question) return;
      const correct = isCorrect(question, value);
      setAnswers((prev) => ({
        ...prev,
        [id]: {
          value,
          correct,
          seconds: prev[id]?.seconds ?? elapsedByQuestion[id] ?? 0,
        },
      }));
    },
    [elapsedByQuestion]
  );

  const onNavigate = useCallback((next: number) => {
    setIndex(Math.max(0, Math.min(QUESTIONS.length - 1, next)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const onToggleFlag = useCallback((id: string) => {
    setFlagged((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const finish = useCallback(() => {
    const finalAnswers: Record<string, AnswerRecord> = { ...answers };
    for (const q of QUESTIONS) {
      const elapsed = elapsedByQuestion[q.id] ?? 0;
      if (!finalAnswers[q.id]) {
        finalAnswers[q.id] = {
          value: null,
          correct: false,
          seconds: elapsed,
          timedOut: timed && elapsed >= q.targetSeconds,
        };
      } else {
        finalAnswers[q.id] = { ...finalAnswers[q.id], seconds: elapsed };
      }
    }
    setResult(scoreAnswers(finalAnswers, timed));
    setPhase("results");
    clearSaved();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [answers, elapsedByQuestion, timed, clearSaved]);

  const exitToIntro = useCallback(() => {
    setPhase("intro");
    setResult(null);
    clearSaved();
  }, [clearSaved]);

  return (
    <div className="app">
      <NeuralBackground />
      <div className="aurora" />
      <div className="cursor-glow" aria-hidden="true" />
      <div className="grid-floor" />
      <div className="noise" />
      {phase === "intro" && (
        <Intro
          name={name}
          setName={setName}
          timed={timed}
          setTimed={setTimed}
          onStart={startTest}
          hasSaved={hasSaved}
          onResume={resume}
          onDiscardSaved={() => {
            clearSaved();
            showToast("Saved attempt discarded.");
          }}
        />
      )}
      {phase === "test" && (
        <Test
          name={name}
          timed={timed}
          answers={answers}
          elapsedByQuestion={elapsedByQuestion}
          index={index}
          flagged={flagged}
          soundOn={soundOn}
          onTick={onTick}
          onAnswer={onAnswer}
          onNavigate={onNavigate}
          onToggleFlag={onToggleFlag}
          onFinish={finish}
          onExit={exitToIntro}
          onToggleSound={() => setSoundOn((s) => !s)}
        />
      )}
      {phase === "results" && result && (
        <Results
          result={result}
          name={name}
          timed={timed}
          soundOn={soundOn}
          onRetake={startTest}
          onToast={showToast}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}