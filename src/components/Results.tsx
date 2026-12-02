import { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  Download,
  RotateCcw,
  Target,
  X,
  Zap,
} from "lucide-react";
import { DOMAIN_META, QUESTIONS } from "../data/questions";
import type { Result } from "../lib/scoring";
import { formatTime } from "../lib/scoring";
import { downloadResultCard } from "../lib/resultCard";
import { chord } from "../lib/sound";
import { Logo } from "./Logo";
import { MatrixCell } from "./MatrixCell";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

interface ResultsProps {
  result: Result;
  name: string;
  timed: boolean;
  soundOn: boolean;
  onRetake: () => void;
  onToast: (msg: string) => void;
}

export function Results({ result, name, timed, soundOn, onRetake, onToast }: ResultsProps) {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState<Set<string>>(new Set());

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1500;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setCount(Math.round(result.iq * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [result.iq]);

  useEffect(() => {
    if (result.iq >= 130) {
      const end = Date.now() + 1100;
      const colors = ["#8b5cf6", "#22d3ee", "#f472b6", "#a3e635"];
      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 62,
          origin: { x: 0, y: 0.7 },
          colors,
          disableForReducedMotion: true,
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 62,
          origin: { x: 1, y: 0.7 },
          colors,
          disableForReducedMotion: true,
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      };
      frame();
    }
    if (soundOn) chord([392, 523.25, 659.25, 783.99], 0.6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shareText = useMemo(
    () =>
      `I scored ${result.displayIq} on TERENCE — eight disciplines, zero advanced maths, one very rude brain test. ${result.label} · ${result.percentile.toFixed(
        1
      )}th percentile · ${result.correctCount}/${result.totalQuestions} correct.`,
    [result]
  );

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      onToast("Result copied to clipboard.");
    } catch {
      onToast("Could not access clipboard — select and copy manually.");
    }
  };

  const toggle = (id: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="shell results">
      <header className="topbar">
        <div className="brand">
          <Logo size={38} />
          <span>Terence / Results</span>
        </div>
        <div className="topbar-meta">
          <span>{timed ? "TAO MODE" : "UNTIMED"}</span>
          <span>·</span>
          <span>FORM T–24</span>
        </div>
      </header>

      <section className="score-hero">
        <span className="mono-label">Estimated intelligence quotient</span>
        <div className="score-orbit">
          <div className="iq-number">{result.iq >= 148 ? `${count}+` : count}</div>
        </div>
        <div className="iq-caption">Mean 100 · SD 15 · Ceiling 148+</div>
        <h1 className="classification">{result.label}</h1>
        <p className="classification-tag">{result.tagline}</p>
        <div className="score-meta">
          <span className="meta-pill">
            Percentile <strong>{result.percentile.toFixed(1)}</strong>
          </span>
          <span className="meta-pill">
            Correct <strong>{result.correctCount}</strong>/{result.totalQuestions}
          </span>
          <span className="meta-pill">
            <Clock size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            <strong>{formatTime(result.totalSeconds)}</strong>
          </span>
          <span className="meta-pill">
            <Target size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Target <strong>{formatTime(result.targetSeconds)}</strong>
          </span>
          {timed && (
            <span className="meta-pill">
              <Zap size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} />
              Speed {result.speedBonus >= 0 ? "+" : ""}
              <strong>{result.speedBonus.toFixed(1)}</strong>
            </span>
          )}
        </div>
      </section>

      <div className="results-grid">
        <section className="result-panel">
          <h3>Domain autopsy</h3>
          {result.domains.map((d) => {
            const pct = d.total ? (d.correct / d.total) * 100 : 0;
            return (
              <div className="domain-row" key={d.domain}>
                <div className="domain-row-head">
                  <span>{d.domain}</span>
                  <span>
                    {d.correct}/{d.total}
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${DOMAIN_META[d.domain].color}, ${DOMAIN_META[d.domain].color}cc)`,
                      boxShadow: `0 0 14px ${DOMAIN_META[d.domain].color}66`,
                    }}
                  />
                </div>
              </div>
            );
          })}
          <p
            style={{
              fontSize: 12,
              lineHeight: 1.7,
              color: "var(--muted)",
              marginTop: 22,
              marginBottom: 0,
            }}
          >
            Weighted score {result.weightedEarned.toFixed(1)} / {result.maxWeighted.toFixed(1)}."
            Harder questions move the needle more. Speed can add up to five points — or take three
            away.
          </p>
        </section>

        <section className="result-panel">
          <h3>What this means</h3>
          <p style={{ color: "var(--muted-strong)", lineHeight: 1.8, fontSize: 14, marginTop: 0 }}>
            {result.iq >= 130
              ? "You cleared a gauntlet designed to punish guessing. The matrices, mental rotation and memory filters are the ones most people never pass. This is not proof you are the next Tao — but it is evidence you should be attempting harder problems."
              : result.iq >= 115
                ? "You have real horsepower. The gap between you and the top band is usually proof discipline: verifying a rule before committing, and not burning minutes on questions that are already solved."
                : result.iq >= 100
                  ? "A solid performance on a deliberately hostile test. Most errors at this level are encoding errors, not reasoning errors — slow down on the first ten seconds of each question."
                  : "This test is calibrated to be hard, and a low score here is not a verdict on your intelligence. Treat it as a map: the domain bars show exactly where to train."}
          </p>
          <p style={{ color: "var(--muted)", lineHeight: 1.8, fontSize: 13, marginBottom: 0 }}>
            A clinically valid IQ score requires a normed test administered by a licensed
            psychologist. This result is a challenging brain game’s estimate — useful for bragging
            rights and targeted practice, not for diagnosing anything.
          </p>
        </section>
      </div>

      <section style={{ marginTop: 44 }}>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
            marginBottom: 18,
          }}
        >
          <h2 className="review-title">Question-by-question review</h2>
          <span className="mono-label">Tap any row for the proof</span>
        </div>
        <div className="review-list">
          {QUESTIONS.map((q, i) => {
            const rec = result.answers[q.id];
            const ok = rec?.correct ?? false;
            const isOpen = open.has(q.id);
            const optionLabel = (value: number) =>
              q.type === "choice" || q.type === "recall"
                ? `${LETTERS[value]}. ${q.options[value]}`
                : `Option ${LETTERS[value]}`;
            const yourAnswer =
              rec?.value === null || rec?.value === undefined
                ? "No answer"
                : q.type === "memory"
                  ? `Cells ${(rec.value as number[]).map((c) => c + 1).join(", ")}`
                  : optionLabel(rec.value as number);
            const correctAnswer =
              q.type === "memory"
                ? `Cells ${q.lit.map((c) => c + 1).join(", ")}`
                : optionLabel(q.answer);

            return (
              <article className="review-item" data-open={isOpen} key={q.id}>
                <button className="review-head" onClick={() => toggle(q.id)}>
                  <span className={`review-status ${ok ? "ok" : "bad"}`}>
                    {ok ? <Check size={14} /> : <X size={14} />}
                  </span>
                  <span className="review-q">
                    <span className="mono-label" style={{ marginRight: 10 }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {q.prompt}
                  </span>
                  <span className="review-time">
                    {rec ? formatTime(rec.seconds) : "—"}
                    {rec?.timedOut ? " · timeout" : ""}
                  </span>
                  <ChevronDown
                    size={16}
                    style={{
                      color: "var(--muted)",
                      transform: isOpen ? "rotate(180deg)" : "none",
                      transition: "transform .2s",
                      flex: "0 0 auto",
                    }}
                  />
                </button>
                {isOpen && (
                  <div className="review-body">
                    <div>
                      <strong>Your answer:</strong> {yourAnswer}
                      {!ok && (
                        <>
                          {"  ·  "}
                          <strong style={{ color: "var(--accent-2)" }}>Correct:</strong>{" "}
                          {correctAnswer}
                        </>
                      )}
                    </div>

                    {(q.type === "matrix" || q.type === "figure") && (
                      <div className="review-cells">
                        {typeof rec?.value === "number" && (
                          <div className="review-cell-box">
                            <div className="matrix-cell">
                              <MatrixCell spec={q.options[rec.value]} />
                            </div>
                            <span style={{ color: ok ? "var(--accent-2)" : "#ff8f7d" }}>
                              Yours
                            </span>
                          </div>
                        )}
                        <div className="review-cell-box">
                          <div className="matrix-cell">
                            <MatrixCell spec={q.options[q.answer]} />
                          </div>
                          <span style={{ color: "var(--accent-2)" }}>Correct</span>
                        </div>
                      </div>
                    )}

                    {q.type === "memory" && (
                      <div className="review-cells">
                        {["Yours", "Correct"].map((label) => {
                          const cells =
                            label === "Yours"
                              ? Array.isArray(rec?.value)
                                ? (rec?.value as number[])
                                : []
                              : q.lit;
                          return (
                            <div key={label}>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: `repeat(${q.size}, 16px)`,
                                  gap: 3,
                                }}
                              >
                                {Array.from({ length: q.size * q.size }, (_, c) => (
                                  <div
                                    key={c}
                                    style={{
                                      width: 16,
                                      height: 16,
                                      borderRadius: 4,
                                      background: cells.includes(c)
                                        ? label === "Correct"
                                          ? "var(--accent-2)"
                                          : "#ff8f7d"
                                        : "rgba(255,255,255,.06)",
                                    }}
                                  />
                                ))}
                              </div>
                              <span
                                className="mono-label"
                                style={{ display: "block", marginTop: 7 }}
                              >
                                {label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div style={{ marginTop: 10 }}>
                      <strong style={{ color: "var(--text)" }}>Why:</strong> {q.explanation}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <div className="results-actions">
        <button className="btn btn-primary btn-lg" onClick={onRetake}>
          <RotateCcw size={16} /> Run it again
        </button>
        <button className="btn btn-ghost btn-lg" onClick={() => downloadResultCard(result, name)}>
          <Download size={16} /> Download result card
        </button>
        <button className="btn btn-ghost btn-lg" onClick={copyResult}>
          <Copy size={16} /> Copy result
        </button>
      </div>

      <footer className="footer" style={{ marginTop: 70 }}>
        <span>Terence / IQ Gauntlet</span>
        <span>Train the pattern. Verify the proof.</span>
      </footer>
    </div>
  );
}