import { useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

type Point = [number, number];
const add = ([a, b]: Point, [x, y]: Point): Point => [a + x, b + y];
const scale = ([a, b]: Point, k: number): Point => [a * k, b * k];
const fmt = (p: Point[]) => p.map((v) => v.join(",")).join(" ");
export function Volume({ lesson = false }: { lesson?: boolean }) {
  const [h, setH] = useState(3);
  const O: Point = [245, 167],
    u: Point = [144, 56],
    v: Point = [-114, 51],
    w: Point = [36, 14 - h * 36];
  const A = add(O, u),
    B = add(O, v),
    C = add(A, v),
    D = add(O, w),
    E = add(A, w),
    F = add(B, w),
    G = add(C, w);
  function axis(p: Point, q: Point, k: number) {
    return (
      <line
        x1={p[0]}
        y1={p[1]}
        x2={q[0]}
        y2={q[1]}
        stroke={["#4974a9", "#3a71af", "#325589"][k]}
        strokeWidth="1.35"
        markerEnd="url(#axis)"
      />
    );
  }
  function arr(end: Point, color: string, label: string, shift: Point) {
    const delta: Point = [end[0] - O[0], end[1] - O[1]],
      d = scale(delta, 1 / Math.hypot(...delta)),
      r: Point = [-d[1], d[0]],
      base = add(end, scale(d, -16)),
      t = add(end, shift);
    return (
      <g fill={color}>
        <line
          x1={O[0]}
          y1={O[1]}
          x2={base[0]}
          y2={base[1]}
          stroke={color}
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <polygon
          points={fmt([
            end,
            add(base, scale(r, 6.6)),
            add(base, scale(r, -6.6)),
          ])}
        />
        <text
          x={t[0]}
          y={t[1]}
          fontSize="25"
          fontWeight="bold"
          stroke="var(--label-bg)"
          strokeWidth="3"
          paintOrder="stroke"
        >
          {label}
        </text>
        <path
          d={"M" + t[0] + " " + (t[1] - 16) + "h14l-4 -3"}
          stroke={color}
          strokeWidth="1.7"
          fill="none"
        />
      </g>
    );
  }
  return (
    <div className={"volume " + (lesson ? "embedded" : "")}>
      <svg
        viewBox="0 0 520 305"
        direction="ltr"
        role="img"
        aria-label={
          "متوازي سطوح مساحة قاعدته 12 وارتفاعه " + h + " وحجمه " + h * 12
        }
      >
        <defs>
          <marker
            id="axis"
            refX="6"
            refY="3"
            markerWidth="8"
            markerHeight="8"
            orient="auto"
          >
            <path fill="#4c6e9e" d="M0,0 7,3 0,6 2,3Z" />
          </marker>
          {["#1951fc", "#4c98ff", "#366dfd", "#85bcff"].map((col, i) => (
            <linearGradient key={i} id={"g" + i} x1="0" y1="0" x2="0.78" y2="1">
              <stop
                offset="0"
                stopColor={col}
                stopOpacity={[0.34, 0.16, 0.58, 0.45][i]}
              />
              <stop
                offset="1"
                stopColor={["#143fe0", "#20bdff", "#1f43ff", "#2766ff"][i]}
                stopOpacity={[0.73, 0.55, 0.22, 0.14][i]}
              />
            </linearGradient>
          ))}
          <radialGradient id="shade">
            <stop stopColor="#407bff" stopOpacity=".23" />
            <stop offset="1" stopColor="#69b2ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <defs>
          <radialGradient id="fade">
            <stop offset="0.5" stopColor="white" />
            <stop offset="1" stopColor="black" />
          </radialGradient>
          <mask id="plane">
            <rect width="520" height="305" fill="url(#fade)" />
          </mask>
        </defs>
        <ellipse cx="264" cy="221" rx="212" ry="76" fill="url(#shade)" />
        <g opacity=".55" mask="url(#plane)" stroke="#7ea5da" strokeWidth=".8">
          {Array.from({ length: 13 }, (_, i) => i - 6).map((i) => (
            <g key={i}>
              {[u, v].map((vec, j) => {
                const p = add(O, scale(j ? u : v, i / (j ? 4 : 3)));
                return (
                  <polyline
                    key={j}
                    fill="none"
                    points={fmt([
                      add(p, scale(vec, -1.7)),
                      add(p, scale(vec, 1.8)),
                    ])}
                  />
                );
              })}
            </g>
          ))}
        </g>
        <g fill="none" strokeDasharray="5 5" stroke="#7291ba">
          <polyline
            points={fmt([add(O, scale(u, -1.2)), O, add(O, scale(v, -1.65))])}
          />
          <path d="M245 167V305" />
        </g>
        {axis(O, add(O, scale(u, 1.61)), 0)}
        {axis(O, add(O, scale(v, 1.77)), 1)}
        {axis(O, [245, 15], 2)}
        <g fill="var(--axis)" fontSize="21">
          <text x="484" y="265">
            x
          </text>
          <text x="23" y="265">
            y
          </text>
          <text x="225" y="24">
            z
          </text>
        </g>
        <polygon points={fmt([O, A, C, B])} fill="#3c79ff" opacity=".16" />
        <g stroke="var(--wire)" strokeWidth="1.7" strokeLinejoin="round">
          <polyline
            points={fmt([B, O, D, E, A, O])}
            fill="none"
            strokeDasharray="5 4"
          />
          <polygon points={fmt([D, E, G, F])} fill="url(#g1)" />
          <polygon points={fmt([F, G, C, B])} fill="url(#g2)" />
          <polygon points={fmt([G, E, A, C])} fill="url(#g0)" />
          <polyline points={fmt([B, F, D, E, A])} fill="none" />
        </g>
        <path
          d={"M" + D[0] + " " + D[1] + "V181"}
          stroke="var(--wire)"
          strokeDasharray="4 4"
          opacity=".7"
          fill="none"
        />
        <g stroke="var(--wire)" strokeWidth="2" fill="white">
          {[E, F, G, C].map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r="4.1" />
          ))}
        </g>
        {arr(A, "var(--u)", "u", [7, -9])}
        {arr(B, "var(--v)", "v", [-17, -11])}
        {arr(D, "var(--w)", "w", [12, -1])}
        <circle
          cx="245"
          cy="167"
          r="5"
          stroke="white"
          strokeWidth="2"
          fill="#132e83"
        />
        <text x="227" y="185" fontSize="16" fill="var(--axis)">
          O
        </text>
      </svg>
      <div className="vol-control">
        <button
          aria-label="زيادة الارتفاع"
          disabled={h === 4}
          onClick={() => setH(h + 1)}
        >
          <Plus />
        </button>
        <span>
          الارتفاع <b>{h}</b>
        </span>
        <button
          aria-label="تقليل الارتفاع"
          disabled={h === 0}
          onClick={() => setH(h - 1)}
        >
          <Minus />
        </button>
        <i />
        <span aria-live="polite">
          الحجم <b>{h * 12}</b>
        </span>
        <button aria-label="إعادة الارتفاع" onClick={() => setH(3)}>
          <RotateCcw />
        </button>
      </div>
      {lesson && (
        <p>
          غيّر ارتفاع المتجه الثالث. مساحة القاعدة ١٢، وعندما يصبح الارتفاع صفرًا
          تقع المتجهات في مستوى واحد.
        </p>
      )}
    </div>
  );
}
export function Lines() {
  const [m, set] = useState(1);
  return (
    <div className="graph">
      <svg
        viewBox="0 0 280 182"
        role="img"
        aria-label="تقاطع مستقيمين أو توازيهما أو تطابقهما"
      >
        <defs>
          <pattern
            id="grid"
            patternUnits="userSpaceOnUse"
            width="26"
            height="26"
            x="10"
            y="12"
          >
            <path d="M26 0H0V26" stroke="var(--edge)" fill="none" />
          </pattern>
        </defs>
        <rect width="280" height="182" fill="url(#grid)" />
        <path d="M10 116H270M114 10V176" stroke="var(--muted)" />
        <path d="M10 12L270 272" stroke="var(--blue)" strokeWidth="3" />
        <path
          d={["M10 12L270 272", "M10 220L270 -40", "M10 -40L270 220"][m]}
          stroke="var(--w)"
          strokeWidth="3"
          strokeDasharray="7 4"
        />
        {m === 1 && (
          <circle cx="114" cy="116" r="5" fill="var(--ink)" stroke="white" />
        )}
      </svg>
      <div>
        <div className="switch">
          {["تطابق", "تقاطع", "توازٍ"].map((s, i) => (
            <button key={s} aria-pressed={i === m} onClick={() => set(i)}>
              {s}
            </button>
          ))}
        </div>
        <p dir="ltr">
          y = −x &nbsp; , &nbsp; {["2y = −2x", "y = x", "y = −x + 2"][m]}
        </p>
        <strong>
          {
            [
              "كل نقطة على الخط تحقق المعادلتين.",
              "حل واحد عند نقطة الأصل.",
              "لا توجد نقطة مشتركة.",
            ][m]
          }
        </strong>
      </div>
    </div>
  );
}
