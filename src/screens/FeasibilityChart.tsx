import React, { useMemo } from "react";

interface Vertex {
  x: number;
  y: number;
}

interface Constraint {
  coeffs: number[];
  rhs: number;
  type?: "<=" | ">=" | "=";
  label?: string;
}

interface FeasibilityChartProps {
  vertices: Vertex[];
  constraints: Constraint[];
  objective: number[];
  solution: { x: number; y: number } | null;
  optimalValue: number | null;
  integerSolution?: { x: number; y: number } | null;
  viewport?: { xMax?: number; yMax?: number } | null;
  levelCurves?: Array<{ z: number; label?: string }> | null;
  dataSourceLabel?: string;
  decimalPlaces?: number;
  maxHeight?: number | string;
}

const W = 480;
const H = 400;
const PAD = 60;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const formatDecimal = (value: number, decimalPlaces: number) => {
  const safeValue = Math.abs(value) < 1e-10 ? 0 : value;
  return safeValue.toFixed(decimalPlaces);
};

export const FeasibilityChart: React.FC<FeasibilityChartProps> = ({
  vertices,
  constraints,
  objective,
  solution,
  optimalValue,
  integerSolution = null,
  viewport = null,
  levelCurves: backendLevelCurves = null,
  dataSourceLabel,
  decimalPlaces = 2,
  maxHeight = 400,
}) => {
  const { toSvg, xMax, yMax } = useMemo(() => {
    const allX = vertices.map((v) => v.x).concat([0]);
    const allY = vertices.map((v) => v.y).concat([0]);
    const xMax = viewport?.xMax && viewport.xMax > 0 ? viewport.xMax : Math.max(...allX) * 1.3 || 10;
    const yMax = viewport?.yMax && viewport.yMax > 0 ? viewport.yMax : Math.max(...allY) * 1.3 || 10;

    const toSvg = (x: number, y: number) => ({
      sx: PAD + (x / xMax) * (W - PAD * 2),
      sy: H - PAD - (y / yMax) * (H - PAD * 2),
    });

    return { toSvg, xMax, yMax };
  }, [vertices, viewport]);

  const polyPoints = vertices
    .map((v) => {
      const { sx, sy } = toSvg(v.x, v.y);
      return `${sx},${sy}`;
    })
    .join(" ");

  const xTicks = 5;
  const yTicks = 5;

  const getLinePoints = (a: number, b: number, c: number) => {
    const pts: { x: number; y: number }[] = [];
    if (Math.abs(b) > 1e-9) {
      pts.push({ x: 0, y: c / b });
      pts.push({ x: xMax, y: (c - a * xMax) / b });
    }
    if (Math.abs(a) > 1e-9) {
      pts.push({ x: c / a, y: 0 });
      pts.push({ x: (c - b * yMax) / a, y: yMax });
    }
    return pts
      .filter((p) => p.x >= -0.01 && p.x <= xMax + 0.01 && p.y >= -0.01 && p.y <= yMax + 0.01)
      .slice(0, 2);
  };

  const levelCurves = useMemo(() => {
    if (backendLevelCurves?.length) return backendLevelCurves.map((curve) => curve.z);
    if (!solution || objective.length < 2) return [];
    const zOpt = optimalValue ?? 0;
    return [-0.6, -0.3, 0, 0.3, 0.6].map((f) => zOpt + f * Math.abs(zOpt || 1));
  }, [backendLevelCurves, solution, objective, optimalValue]);

  const { sx: optX, sy: optY } = solution ? toSvg(solution.x, solution.y) : { sx: 0, sy: 0 };
  const { sx: intX, sy: intY } = integerSolution ? toSvg(integerSolution.x, integerSolution.y) : { sx: 0, sy: 0 };

  const optimalLabel = useMemo(() => {
    if (!solution) return null;

    const width = 88;
    const height = 34;
    const chartMinX = PAD + 6;
    const chartMaxX = W - PAD - width - 6;
    const chartMinY = PAD + 6;
    const chartMaxY = H - PAD - height - 6;

    const candidateOffsets = [
      { x: -width - 10, y: -height - 10, bias: 0 },
      { x: 12, y: -height - 10, bias: 2 },
      { x: -width - 10, y: 12, bias: 4 },
      { x: 12, y: 12, bias: 6 },
      { x: -width / 2, y: -height - 16, bias: 8 },
    ];

    const importantPoints = vertices
      .map((v) => toSvg(v.x, v.y))
      .concat(integerSolution ? [toSvg(integerSolution.x, integerSolution.y)] : []);

    const candidates = candidateOffsets.map((offset) => {
      const x = clamp(optX + offset.x, chartMinX, chartMaxX);
      const y = clamp(optY + offset.y, chartMinY, chartMaxY);
      let score = offset.bias + Math.abs(x - (optX + offset.x)) * 0.4 + Math.abs(y - (optY + offset.y)) * 0.4;

      importantPoints.forEach((point) => {
        const insideX = point.sx >= x - 14 && point.sx <= x + width + 14;
        const insideY = point.sy >= y - 14 && point.sy <= y + height + 14;
        if (insideX && insideY) score += 80;
      });

      return { x, y, width, height, score };
    });

    return candidates.sort((a, b) => a.score - b.score)[0];
  }, [integerSolution, optX, optY, solution, toSvg, vertices]);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full rounded-xl border border-slate-200 bg-white"
      style={{ maxHeight }}
    >

      {dataSourceLabel && (
        <g transform={`translate(${PAD + 8}, ${PAD - 34})`}>
          <rect width={118} height={24} rx={12} fill="white" stroke="#c7d2fe" strokeWidth={1} />
          <text x={59} y={16} textAnchor="middle" fontSize="10" fill="#4338ca" fontWeight="700">
            {dataSourceLabel}
          </text>
        </g>
      )}

      {/* Grid */}
      {Array.from({ length: xTicks + 1 }, (_, i) => {
        const xVal = (i / xTicks) * xMax;
        const { sx } = toSvg(xVal, 0);
        return <line key={`gx-${i}`} x1={sx} y1={PAD} x2={sx} y2={H - PAD} stroke="#e2e8f0" strokeWidth={1} />;
      })}
      {Array.from({ length: yTicks + 1 }, (_, i) => {
        const yVal = (i / yTicks) * yMax;
        const { sy } = toSvg(0, yVal);
        return <line key={`gy-${i}`} x1={PAD} y1={sy} x2={W - PAD} y2={sy} stroke="#e2e8f0" strokeWidth={1} />;
      })}

      {/* Região viável */}
      {vertices.length >= 3 && (
        <polygon
          points={polyPoints}
          fill="rgba(139,92,246,0.15)"
          stroke="rgba(109,40,217,0.5)"
          strokeWidth={2}
          strokeDasharray="6 3"
        />
      )}

      {/* Curvas de nível ficam atrás das restrições para não cobrir as retas principais. */}
      {objective.length >= 2 &&
        levelCurves.map((z, i) => {
          const [a, b] = objective;
          const pts = getLinePoints(a, b, z);
          if (pts.length < 2) return null;
          const { sx: x1, sy: y1 } = toSvg(pts[0].x, pts[0].y);
          const { sx: x2, sy: y2 } = toSvg(pts[1].x, pts[1].y);
          const isOpt = i === 2;
          return (
            <line
              key={`level-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isOpt ? "#fb923c" : "#fcd34d"}
              strokeWidth={isOpt ? 2 : 1}
              strokeDasharray={isOpt ? "7 4" : "4 4"}
              opacity={isOpt ? 0.75 : 0.5}
            />
          );
        })}

      {/* Linhas das restrições */}
      {constraints.map((c, i) => {
        const pts = getLinePoints(c.coeffs[0], c.coeffs[1], c.rhs);
        if (pts.length < 2) return null;
        const { sx: x1, sy: y1 } = toSvg(pts[0].x, pts[0].y);
        const { sx: x2, sy: y2 } = toSvg(pts[1].x, pts[1].y);
        const colors = ["#7c3aed", "#0891b2", "#059669", "#d97706", "#e11d48"];
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colors[i % colors.length]} strokeWidth={2.4} />
            <text x={(x1 + x2) / 2 + 4} y={(y1 + y2) / 2 - 6} fill={colors[i % colors.length]} fontSize="11" fontWeight="600">
              R{i + 1}
            </text>
          </g>
        );
      })}

      {/* Eixos */}
      <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke="#1e293b" strokeWidth={2} />
      <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="#1e293b" strokeWidth={2} />

      {/* Rótulos dos eixos */}
      {Array.from({ length: xTicks + 1 }, (_, i) => {
        const xVal = (i / xTicks) * xMax;
        const { sx } = toSvg(xVal, 0);
        return (
          <text key={`xl-${i}`} x={sx} y={H - PAD + 18} textAnchor="middle" fontSize="10" fill="#64748b">
            {formatDecimal(xVal, decimalPlaces)}
          </text>
        );
      })}
      {Array.from({ length: yTicks + 1 }, (_, i) => {
        const yVal = (i / yTicks) * yMax;
        const { sy } = toSvg(0, yVal);
        return (
          <text key={`yl-${i}`} x={PAD - 8} y={sy + 4} textAnchor="end" fontSize="10" fill="#64748b">
            {formatDecimal(yVal, decimalPlaces)}
          </text>
        );
      })}

      {/* Título dos eixos */}
      <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="12" fill="#475569" fontWeight="600">x₁</text>
      <text x={14} y={H / 2} textAnchor="middle" fontSize="12" fill="#475569" fontWeight="600"
        transform={`rotate(-90, 14, ${H / 2})`}>x₂</text>

      {/* Vértices */}
      {vertices.map((v, i) => {
        const { sx, sy } = toSvg(v.x, v.y);
        const isOptimalVertex = solution && Math.abs(v.x - solution.x) < 1e-6 && Math.abs(v.y - solution.y) < 1e-6;
        const isIntegerVertex = integerSolution && Math.abs(v.x - integerSolution.x) < 1e-6 && Math.abs(v.y - integerSolution.y) < 1e-6;
        return (
          <g key={i}>
            <circle cx={sx} cy={sy} r={5} fill="#7c3aed" stroke="white" strokeWidth={2} />
            {!isOptimalVertex && !isIntegerVertex && (
              <text x={sx + 8} y={sy - 6} fontSize="10" fill="#5b21b6" fontWeight="500">
                ({formatDecimal(v.x, decimalPlaces)}, {formatDecimal(v.y, decimalPlaces)})
              </text>
            )}
          </g>
        );
      })}

      {/* Solução inteira candidata */}
      {integerSolution && (
        <g>
          <rect
            x={intX - 7}
            y={intY - 7}
            width={14}
            height={14}
            rx={3}
            fill="#16a34a"
            stroke="white"
            strokeWidth={3}
          />
          <text x={intX + 12} y={intY + 18} fontSize="11" fill="#166534" fontWeight="700">
            Inteira: ({integerSolution.x.toFixed(0)}, {integerSolution.y.toFixed(0)})
          </text>
        </g>
      )}

      {/* Ponto ótimo */}
      {solution && optimalLabel && (
        <g>
          <line
            x1={optX}
            y1={optY}
            x2={optimalLabel.x + optimalLabel.width / 2}
            y2={optimalLabel.y + optimalLabel.height / 2}
            stroke="#ea580c"
            strokeWidth={1}
            strokeDasharray="3 3"
            opacity={0.45}
          />

          <g transform={`translate(${optimalLabel.x}, ${optimalLabel.y})`}>
            <rect width={optimalLabel.width} height={optimalLabel.height} rx={8} fill="rgba(255,247,237,0.96)" stroke="#fdba74" strokeWidth={1.2} />
            <text x={10} y={14} fontSize="10" fill="#9a3412" fontWeight="800">
              Ótimo
            </text>
            <text x={10} y={27} fontSize="10" fill="#7c2d12" fontWeight="700">
              Z = {optimalValue === null || optimalValue === undefined ? "—" : formatDecimal(optimalValue, decimalPlaces)}
            </text>
          </g>

          <circle cx={optX} cy={optY} r={8} fill="rgba(249,115,22,0.16)" />
          <circle cx={optX} cy={optY} r={6.2} fill="white" stroke="#ea580c" strokeWidth={2.6} />
          <circle cx={optX} cy={optY} r={3.2} fill="#ea580c" />
        </g>
      )}

      {/* Legenda */}
      <g transform={`translate(${W - PAD - 120}, ${PAD + 10})`}>
        <rect x={0} y={0} width={115} height={88} rx={6} fill="white" stroke="#e2e8f0" strokeWidth={1} />
        <rect x={8} y={12} width={16} height={8} rx={2} fill="rgba(139,92,246,0.2)" stroke="rgba(109,40,217,0.5)" strokeWidth={1} />
        <text x={30} y={20} fontSize="10" fill="#475569">Região Viável</text>
        <line x1={8} y1={35} x2={24} y2={35} stroke="#fb923c" strokeWidth={2} strokeDasharray="7 4" />
        <text x={30} y={39} fontSize="10" fill="#475569">Curva de Nível</text>
        <circle cx={16} cy={55} r={5.5} fill="#ea580c" stroke="#7c2d12" strokeWidth={1.5} />
        <text x={30} y={59} fontSize="10" fill="#475569">Solução Ótima</text>
        <rect x={11} y={70} width={10} height={10} rx={2} fill="#16a34a" />
        <text x={30} y={79} fontSize="10" fill="#475569">Inteira</text>
      </g>
    </svg>
  );
};
