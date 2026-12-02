import type { Result } from "./scoring";
import { DOMAIN_META } from "../data/questions";
import { formatTime } from "./scoring";

export function downloadResultCard(result: Result, name: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, 1200, 630);
  bg.addColorStop(0, "#0b0d13");
  bg.addColorStop(1, "#07080c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 630);

  const glow = ctx.createRadialGradient(980, 80, 0, 980, 80, 620);
  glow.addColorStop(0, "rgba(232,176,106,0.18)");
  glow.addColorStop(1, "rgba(232,176,106,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 630);

  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1200; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 630);
    ctx.stroke();
  }
  for (let y = 0; y <= 630; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#8b5cf6";
  ctx.font = "600 20px ui-monospace, Menlo, Consolas, monospace";
  ctx.fillText("TERENCE / IQ GAUNTLET", 70, 82);

  ctx.fillStyle = "#777d8c";
  ctx.font = "16px ui-monospace, Menlo, Consolas, monospace";
  ctx.fillText(`CANDIDATE: ${(name || "ANONYMOUS").toUpperCase()}`, 70, 122);

  ctx.fillStyle = "#f5f3ff";
  ctx.font = "500 150px Georgia, 'Times New Roman', serif";
  ctx.fillText(result.displayIq, 62, 320);

  ctx.fillStyle = "#8b5cf6";
  ctx.font = "italic 500 44px Georgia, 'Times New Roman', serif";
  ctx.fillText(result.label, 70, 388);

  ctx.fillStyle = "#a7acb9";
  ctx.font = "20px -apple-system, Segoe UI, Roboto, sans-serif";
  const percentileText = `Estimated IQ ${result.displayIq} · ${result.percentile.toFixed(
    1
  )}th percentile · ${result.correctCount}/${result.totalQuestions} correct`;
  ctx.fillText(percentileText, 70, 434);

  ctx.font = "13px ui-monospace, Menlo, Consolas, monospace";
  result.domains.forEach((d, i) => {
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    const barX = 70 + col * 560;
    const barY = 492 + row * 25;
    ctx.textAlign = "left";
    ctx.fillStyle = "#777d8c";
    ctx.fillText(d.domain.toUpperCase(), barX, barY);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(barX + 200, barY - 11, 300, 7);
    ctx.fillStyle = DOMAIN_META[d.domain].color;
    const ratio = d.total ? d.correct / d.total : 0;
    ctx.fillRect(barX + 200, barY - 11, 300 * ratio, 7);
  });

  ctx.textAlign = "right";
  ctx.fillStyle = "#777d8c";
  ctx.font = "14px ui-monospace, Menlo, Consolas, monospace";
  ctx.fillText(`TIME ${formatTime(result.totalSeconds)}`, 1130, 82);
  ctx.fillText(`TARGET ${formatTime(result.targetSeconds)}`, 1130, 108);
  ctx.fillText(new Date().toLocaleDateString(), 1130, 134);

  ctx.fillStyle = "#565b68";
  ctx.font = "12px ui-monospace, Menlo, Consolas, monospace";
  ctx.fillText("A challenging brain game — not a clinical instrument.", 1130, 596);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `terence-iq-${result.displayIq.replace("+", "plus")}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, "image/png");
}