import { useId } from "react";
import type { CellSpec, LineId } from "../data/questions";

function polygonPoints(
  shape: "triangle" | "square" | "diamond" | "pentagon",
  cx: number,
  cy: number,
  r: number
): string {
  const sides =
    shape === "triangle" ? 3 : shape === "square" ? 4 : shape === "diamond" ? 4 : 5;
  const rotation =
    shape === "square" ? Math.PI / 4 : shape === "diamond" ? 0 : -Math.PI / 2;
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const a = rotation + (i * 2 * Math.PI) / sides;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

function positions(count: number): [number, number][] {
  switch (count) {
    case 1:
      return [[50, 50]];
    case 2:
      return [
        [33, 50],
        [67, 50],
      ];
    case 3:
      return [
        [50, 30],
        [30, 68],
        [70, 68],
      ];
    case 4:
      return [
        [31, 31],
        [69, 31],
        [31, 69],
        [69, 69],
      ];
    case 5:
      return [
        [28, 28],
        [72, 28],
        [50, 50],
        [28, 72],
        [72, 72],
      ];
    case 6:
      return [
        [30, 27],
        [70, 27],
        [30, 50],
        [70, 50],
        [30, 73],
        [70, 73],
      ];
    case 7:
      return [
        [25, 28],
        [50, 28],
        [75, 28],
        [50, 50],
        [25, 72],
        [50, 72],
        [75, 72],
      ];
    case 8:
      return [
        [25, 26],
        [50, 26],
        [75, 26],
        [37, 50],
        [63, 50],
        [25, 74],
        [50, 74],
        [75, 74],
      ];
    default: {
      const pts: [number, number][] = [];
      const cols = 4;
      const rows = Math.ceil(count / cols);
      for (let i = 0; i < count; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        pts.push([22 + c * 19, rows === 1 ? 50 : 24 + (r * 52) / (rows - 1)]);
      }
      return pts;
    }
  }
}

function shapeRadius(count: number): number {
  if (count <= 2) return 21;
  if (count <= 4) return 16;
  if (count <= 6) return 12.5;
  return 9.5;
}

const STROKE = "currentColor";

function transformCells(
  cells: [number, number][],
  rotation: number,
  mirror: boolean
): [number, number][] {
  let pts = cells.map(([x, y]) => (mirror ? [-x, y] : [x, y]) as [number, number]);
  const turns = (((rotation % 360) + 360) % 360) / 90;
  for (let t = 0; t < turns; t++) {
    pts = pts.map(([x, y]) => [y, -x]);
  }
  const minX = Math.min(...pts.map((p) => p[0]));
  const minY = Math.min(...pts.map((p) => p[1]));
  return pts.map(([x, y]) => [x - minX, y - minY]);
}

export function MatrixCell({ spec, className = "" }: { spec: CellSpec; className?: string }) {
  const uid = useId().replace(/:/g, "");

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {spec.kind === "shapes" &&
        positions(spec.count).map(([cx, cy], i) => {
          const r = shapeRadius(spec.count);
          const fill = spec.fill === "outline" ? "none" : STROKE;
          if (spec.shape === "circle") {
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill={fill}
                stroke={STROKE}
                strokeWidth={3}
              />
            );
          }
          return (
            <polygon
              key={i}
              points={polygonPoints(spec.shape, cx, cy, r)}
              fill={fill}
              stroke={STROKE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          );
        })}

      {spec.kind === "arrow" && (
        <g transform={`rotate(${spec.rotation} 50 50)`}>
          <line
            x1={50}
            y1={78}
            x2={50}
            y2={28}
            stroke={STROKE}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <polygon points="50,14 34,36 66,36" fill={STROKE} stroke={STROKE} strokeLinejoin="round" />
          <line
            x1={38}
            y1={68}
            x2={62}
            y2={68}
            stroke={STROKE}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>
      )}

      {spec.kind === "lines" && (
        <g stroke={STROKE} strokeWidth={7} strokeLinecap="round">
          {(["T", "R", "B", "L"] as LineId[]).map((id) => {
            if (!spec.lines.includes(id)) return null;
            const coords: Record<LineId, [number, number, number, number]> = {
              T: [22, 22, 78, 22],
              R: [78, 22, 78, 78],
              B: [22, 78, 78, 78],
              L: [22, 22, 22, 78],
            };
            const [x1, y1, x2, y2] = coords[id];
            return <line key={id} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          {(spec.lines.length === 0) && (
            <circle cx={50} cy={50} r={3} fill={STROKE} stroke="none" />
          )}
        </g>
      )}

      {spec.kind === "polyomino" && (
        <g>
          {(() => {
            const pts = transformCells(spec.cells, spec.rotation, Boolean(spec.mirror));
            const w = Math.max(...pts.map((p) => p[0])) + 1;
            const h = Math.max(...pts.map((p) => p[1])) + 1;
            const size = Math.min(25, 74 / Math.max(w, h));
            const ox = 50 - (w * size) / 2;
            const oy = 50 - (h * size) / 2;
            return pts.map(([x, y], i) => (
              <rect
                key={i}
                x={ox + x * size + 1}
                y={oy + y * size + 1}
                width={size - 2}
                height={size - 2}
                rx={4}
                fill={STROKE}
                stroke={STROKE}
                strokeWidth={1.5}
              />
            ));
          })()}
        </g>
      )}

      {spec.kind === "fold" && (
        <g>
          <rect
            x={16}
            y={16}
            width={68}
            height={68}
            rx={5}
            fill="rgba(255,255,255,0.04)"
            stroke={STROKE}
            strokeWidth={2.5}
          />
          <line x1={50} y1={16} x2={50} y2={84} stroke={STROKE} strokeWidth={1.5} strokeDasharray="5 5" opacity={0.5} />
          <line x1={16} y1={50} x2={84} y2={50} stroke={STROKE} strokeWidth={1.5} strokeDasharray="5 5" opacity={0.5} />
          <circle
            cx={16 + spec.hole[0] * 34 + 17}
            cy={16 + spec.hole[1] * 34 + 17}
            r={7}
            fill={STROKE}
          />
          <circle
            cx={16 + spec.hole[0] * 34 + 17}
            cy={16 + spec.hole[1] * 34 + 17}
            r={12}
            fill="none"
            stroke={STROKE}
            strokeWidth={1.5}
            opacity={0.35}
          />
        </g>
      )}

      {spec.kind === "holes" && (
        <g>
          <rect
            x={10}
            y={10}
            width={80}
            height={80}
            rx={4}
            fill="rgba(255,255,255,0.035)"
            stroke={STROKE}
            strokeWidth={2}
          />
          {Array.from({ length: spec.size - 1 }, (_, i) => {
            const p = 10 + ((i + 1) * 80) / spec.size;
            return (
              <g key={i} stroke={STROKE} strokeWidth={1} strokeDasharray="4 5" opacity={0.3}>
                <line x1={p} y1={10} x2={p} y2={90} />
                <line x1={10} y1={p} x2={90} y2={p} />
              </g>
            );
          })}
          {spec.holes.map(([hx, hy], i) => {
            const cell = 80 / spec.size;
            return (
              <circle
                key={i}
                cx={10 + hx * cell + cell / 2}
                cy={10 + hy * cell + cell / 2}
                r={cell * 0.19}
                fill={STROKE}
              />
            );
          })}
        </g>
      )}

      {spec.kind === "latin" && (
        <g>
          <defs>
            <pattern
              id={`stripe-${uid}`}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="7" height="7" fill="var(--cell-bg, #10131a)" />
              <line x1={0} y1={0} x2={0} y2={7} stroke={STROKE} strokeWidth={3.2} />
            </pattern>
          </defs>
          <polygon
            points={polygonPoints(spec.shape, 50, 50, 32)}
            fill={
              spec.fill === "solid"
                ? STROKE
                : spec.fill === "striped"
                  ? `url(#stripe-${uid})`
                  : "none"
            }
            stroke={STROKE}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}