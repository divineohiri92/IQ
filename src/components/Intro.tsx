import type { CSSProperties } from "react";
import {
  ArrowRight,
  Box,
  Brain,
  Clock,
  Grid3X3,
  MessageSquareText,
  Scale,
  ShieldAlert,
  Sigma,
  Sparkles,
  Timer,
  Zap,
} from "lucide-react";
import { DOMAIN_META, DOMAIN_ORDER } from "../data/questions";
import { AnimatedNumber } from "./AnimatedNumber";
import { Logo } from "./Logo";
import { tiltHandlers } from "../lib/tilt";

interface IntroProps {
  name: string;
  setName: (v: string) => void;
  timed: boolean;
  setTimed: (v: boolean) => void;
  onStart: () => void;
  hasSaved: boolean;
  onResume: () => void;
  onDiscardSaved: () => void;
}

const ICONS = {
  grid: Grid3X3,
  message: MessageSquareText,
  cube: Box,
  scale: Scale,
  sigma: Sigma,
  sparkles: Sparkles,
  brain: Brain,
  zap: Zap,
} as const;

const DOMAINS = DOMAIN_ORDER.map((domain, i) => ({
  n: String(i + 1).padStart(2, "0"),
  title: domain,
  body: DOMAIN_META[domain].blurb,
  color: DOMAIN_META[domain].color,
  icon: ICONS[DOMAIN_META[domain].icon],
}));

const TICKER = [
  "Pattern recognition",
  "Verbal reasoning",
  "Spatial rotation",
  "Knights & knaves",
  "Number patterns",
  "Abstract codes",
  "Working memory",
  "Processing speed",
];

const scrollToId = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export function Intro({
  name,
  setName,
  timed,
  setTimed,
  onStart,
  hasSaved,
  onResume,
  onDiscardSaved,
}: IntroProps) {
  return (
    <div className="shell">
      <header className="topbar">
        <a
          className="brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <Logo size={42} />
          <span className="brand-word">
            Terence<span className="brand-slash">/</span><em>IQ</em>
          </span>
        </a>

        <nav className="topnav" aria-label="Sections">
          <button onClick={() => scrollToId("domains")}>Domains</button>
          <button onClick={() => scrollToId("intake")}>Conditions</button>
        </nav>

        <div className="topbar-meta">
          <span>FORM T–24</span>
          <span>·</span>
          <span>REV 2.0</span>
        </div>
      </header>

      <main className="intro">
        <section className="hero-copy">
          <div className="hero-emblem">
            <Logo size={74} />
          </div>
          <span className="eyebrow">Eight disciplines · zero advanced maths</span>
          <h1>
            Your brain is more than maths. <em>Prove it.</em>
          </h1>
          <p className="lede">
            Twenty-four questions across eight cognitive domains — patterns, words, space, logic,
            numbers, memory and speed.{" "}
            <strong>No advanced maths, no obscure trivia, no calculators.</strong> Just a fair fight
            between you and a very rude little test.
          </p>

          <div className="intro-stats">
            <div className="stat" {...tiltHandlers(9)}>
              <div className="stat-value">
                <AnimatedNumber value={24} />
              </div>
              <div className="stat-label">Questions</div>
            </div>
            <div className="stat" {...tiltHandlers(9)}>
              <div className="stat-value">
                <AnimatedNumber value={8} />
              </div>
              <div className="stat-label">Domains</div>
            </div>
            <div className="stat" {...tiltHandlers(9)}>
              <div className="stat-value">≈24</div>
              <div className="stat-label">Minutes</div>
            </div>
            <div className="stat" {...tiltHandlers(9)}>
              <div className="stat-value">
                <AnimatedNumber value={148} />
                <sup>+</sup>
              </div>
              <div className="stat-label">Ceiling</div>
            </div>
          </div>
        </section>

        <aside className="panel start-panel" id="intake">
          {hasSaved && (
            <div className="resume-banner">
              <span>An unfinished gauntlet was found.</span>
              <span style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-primary" onClick={onResume}>
                  Resume
                </button>
                <button className="btn btn-ghost" onClick={onDiscardSaved}>
                  Discard
                </button>
              </span>
            </div>
          )}
          <span className="mono-label">Candidate intake</span>
          <h2>Enter the arena</h2>
          <p>
            Answer what you can. Skip what you can’t. Flag the ones that keep you up at night.
            Every category is learn-as-you-go — no specialist knowledge required.
          </p>

          <label className="field-label" htmlFor="candidate-name">
            Name or alias (optional)
          </label>
          <input
            id="candidate-name"
            className="text-input"
            value={name}
            maxLength={32}
            placeholder="e.g. Ada Lovelace"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onStart();
            }}
          />

          <span className="field-label">Conditions</span>
          <div className="mode-switch" role="radiogroup" aria-label="Test conditions">
            <button
              role="radio"
              aria-checked={timed}
              className={`mode-option ${timed ? "active" : ""}`}
              onClick={() => setTimed(true)}
            >
              <strong>
                <Timer size={13} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                Tao Mode
              </strong>
              <span>Timed. Speed nudges your score. Recommended.</span>
            </button>
            <button
              role="radio"
              aria-checked={!timed}
              className={`mode-option ${!timed ? "active" : ""}`}
              onClick={() => setTimed(false)}
            >
              <strong>
                <Clock size={13} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                Untimed
              </strong>
              <span>No clock. No speed bonus. Pure accuracy.</span>
            </button>
          </div>

          <button className="btn btn-primary btn-lg" onClick={onStart}>
            Begin the assessment <ArrowRight size={17} />
          </button>

          <p className="disclaimer">
            <ShieldAlert size={12} style={{ verticalAlign: "-2px", marginRight: 6 }} />
            This is a challenging brain game, not a clinically normed psychometric instrument. A
            real IQ score requires a licensed psychologist. Your result here is an estimate for
            entertainment — and ego calibration.
          </p>
        </aside>
      </main>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <span key={copy} style={{ display: "flex", alignItems: "center", gap: 34 }}>
              {TICKER.map((item, i) => (
                <span key={item} style={{ display: "flex", alignItems: "center", gap: 34 }}>
                  <span>{item}</span>
                  <i style={{ color: DOMAINS[i % DOMAINS.length].color }}>✦</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <section className="domain-section" id="domains">
        <div className="section-head">
          <span className="mono-label">The eight domains</span>
          <h2>
            Eight ways to prove you are <em>dangerously</em> smart
          </h2>
          <p>
            Each domain is scored separately, so you will find out exactly where your mind is sharp
            — and exactly where it quietly panics.
          </p>
        </div>

        <div className="domain-grid" aria-label="Tested domains">
          {DOMAINS.map((d, i) => (
            <article
              className="domain-card"
              key={d.n}
              style={
                { "--domain-color": d.color, animationDelay: `${i * 55}ms` } as CSSProperties
              }
              {...tiltHandlers(6)}
            >
              <span className="num">
                {d.n}
                <d.icon size={20} strokeWidth={1.6} />
              </span>
              <h3>{d.title}</h3>
              <p>{d.body}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <span>Built for every kind of mind — not just the mathematical ones</span>
        <span>No calculators · No specialist knowledge · No mercy</span>
      </footer>
    </div>
  );
}
