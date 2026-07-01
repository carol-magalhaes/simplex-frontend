import { useCallback, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { BsChevronDown, BsChevronUp, BsDashLg, BsPlayFill, BsPlusLg, BsTrash3 } from "react-icons/bs";
import { MdAutoGraph, MdOutlineTableChart } from "react-icons/md";
import { TbMathIntegralX } from "react-icons/tb";
import { FiAlertCircle, FiCheckCircle, FiInfo, FiMaximize2, FiMinimize2 } from "react-icons/fi";
import { EXAMPLE_PROBLEMS, type ExampleConstraint, type ObjectiveType } from "../data/projectExamples";
import { solveSimplex, type Constraint, type SimplexInput, type SimplexResult } from "./simplexEngine";
import { FeasibilityChart } from "./FeasibilityChart";
import { TableauDisplay } from "./TableauDisplay";
import {
  hasCompleteBackendSolution,
  solveSimplexOnBackend,
  type BackendGraphData,
  type BackendSolveResult,
} from "../services/simplexApi";

type FormConstraint = ExampleConstraint;

type ResultTab = "tableau" | "graph" | "dual" | "integer";

type SolverNavigationState = {
  objective?: string[];
  objectiveType?: ObjectiveType;
  constraints?: FormConstraint[];
};

type IntegerCandidate = {
  values: number[];
  z: number;
};

type IntegerSearch = {
  candidates: IntegerCandidate[];
  truncated: boolean;
  evaluated: number;
};

type ChartRenderData = {
  vertices: { x: number; y: number }[];
  constraints: Array<{ coeffs: number[]; rhs: number; type?: "<=" | ">=" | "=" }>;
  objective: number[];
  solution: { x: number; y: number } | null;
  optimalValue: number | null;
  viewport?: { xMax?: number; yMax?: number } | null;
  levelCurves?: Array<{ z: number; label?: string }> | null;
  sourceLabel: string;
};


const subscriptDigits: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
};

const variableName = (index: number) => `x${String(index + 1).replace(/\d/g, (digit) => subscriptDigits[digit])}`;
const formatConstraintType = (type: string) => (type === "<=" ? "≤" : type === ">=" ? "≥" : "=");
const isNumber = (value: number) => !Number.isNaN(value) && Number.isFinite(value);

const normalizeConstraint = (constraint: FormConstraint, variableCount: number): FormConstraint => ({
  coeffs: Array.from({ length: variableCount }, (_, index) => constraint.coeffs[index] ?? ""),
  type: constraint.type,
  rhs: constraint.rhs,
});
const getPointCoordinate = (point: { x1?: number; x2?: number; x?: number; y?: number } | null | undefined, axis: "x" | "y") => {
  if (!point) return null;
  const value = axis === "x" ? point.x1 ?? point.x : point.x2 ?? point.y;
  return typeof value === "number" && Number.isFinite(value) ? value : null;
};

const buildChartDataFromBackend = (graphData: BackendGraphData | undefined, fallbackObjective: number[]): ChartRenderData | null => {
  if (!graphData?.available) return null;

  const rawVertices = graphData.feasibleRegion?.vertices ?? [];
  const verticesById = new Map(rawVertices.map((vertex) => [vertex.id, vertex]));
  const orderedVertices = graphData.feasibleRegion?.polygon?.length
    ? graphData.feasibleRegion.polygon.map((id) => verticesById.get(id)).filter(Boolean)
    : rawVertices;

  const vertices = orderedVertices.flatMap((vertex) => {
    const x = getPointCoordinate(vertex, "x");
    const y = getPointCoordinate(vertex, "y");
    return x === null || y === null ? [] : [{ x, y }];
  });

  if (vertices.length === 0) return null;

  const constraints = (graphData.constraints ?? []).flatMap((constraint) => {
    const coeffs = constraint.coefficients ?? constraint.coeffs;
    if (!Array.isArray(coeffs) || coeffs.length < 2 || typeof constraint.rhs !== "number") return [];
    return [{ coeffs: coeffs.slice(0, 2), rhs: constraint.rhs, type: "<=" as const }];
  });

  const objective = graphData.objectiveFunction?.coefficients?.slice(0, 2) ?? fallbackObjective.slice(0, 2);
  const optimalX = getPointCoordinate(graphData.optimalPoint, "x");
  const optimalY = getPointCoordinate(graphData.optimalPoint, "y");
  const backendOptimalValue = graphData.optimalPoint?.optimalValue;

  return {
    vertices,
    constraints,
    objective,
    solution: optimalX === null || optimalY === null ? null : { x: optimalX, y: optimalY },
    optimalValue: typeof backendOptimalValue === "number" ? backendOptimalValue : null,
    viewport: graphData.viewport ?? null,
    levelCurves: graphData.objectiveFunction?.levelCurves ?? null,
    sourceLabel: "Dados do modelo",
  };
};


const Solver = () => {
  const location = useLocation();
  const navigationState = (location.state ?? {}) as SolverNavigationState;
  const defaultExample = EXAMPLE_PROBLEMS[0];
  const initialObjective = navigationState.objective?.length ? [...navigationState.objective] : [...defaultExample.objective];
  const initialConstraints = navigationState.constraints?.length
    ? navigationState.constraints.map((constraint) => normalizeConstraint(constraint, initialObjective.length))
    : defaultExample.constraints.map((constraint) => normalizeConstraint(constraint, initialObjective.length));

  const [obj, setObj] = useState<string[]>(initialObjective);
  const [objType, setObjType] = useState<ObjectiveType>(navigationState.objectiveType ?? defaultExample.objectiveType);
  const [constraints, setConstraints] = useState<FormConstraint[]>(initialConstraints);

  const [result, setResult] = useState<SimplexResult | null>(null);
  const [resultVariableNames, setResultVariableNames] = useState<string[]>([]);
  const [error, setError] = useState<string>("");
  const [activeTab, setActiveTab] = useState<ResultTab>("tableau");
  const [expandedIter, setExpandedIter] = useState<number>(0);
  const [showAllIter, setShowAllIter] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [backendSolveResult, setBackendSolveResult] = useState<BackendSolveResult | null>(null);
  const [decimalPlaces, setDecimalPlaces] = useState(4);
  const [chartZoom, setChartZoom] = useState(1);
  const [chartFullscreen, setChartFullscreen] = useState(false);

  const variableNames = useMemo(() => obj.map((_, index) => variableName(index)), [obj]);
  const graphAvailable = obj.length === 2;

  const formatNumber = useCallback(
    (value: number | null | undefined) => {
      if (value === null || value === undefined || Number.isNaN(value) || !Number.isFinite(value)) return "—";
      const safeValue = Math.abs(value) < 1e-10 ? 0 : value;
      return safeValue.toFixed(decimalPlaces);
    },
    [decimalPlaces]
  );

  const updateChartZoom = (delta: number) => {
    setChartZoom((currentZoom) => Math.min(2, Math.max(0.6, Number((currentZoom + delta).toFixed(2)))));
  };

  const resetComputedResult = () => {
    setResult(null);
    setResultVariableNames([]);
    setError("");
    setExpandedIter(0);
    setShowAllIter(false);
    setActiveTab("tableau");
    setBackendSolveResult(null);
  };

  const addVariable = () => {
    setObj((prev) => [...prev, ""]);
    setConstraints((prev) => prev.map((constraint) => ({ ...constraint, coeffs: [...constraint.coeffs, ""] })));
    resetComputedResult();
  };

  const removeVariable = () => {
    if (obj.length <= 2) return;
    setObj((prev) => prev.slice(0, -1));
    setConstraints((prev) => prev.map((constraint) => ({ ...constraint, coeffs: constraint.coeffs.slice(0, -1) })));
    resetComputedResult();
  };

  const updateObjective = (index: number, value: string) => {
    setObj((prev) => prev.map((coefficient, i) => (i === index ? value : coefficient)));
    resetComputedResult();
  };

  const changeObjectiveType = (type: ObjectiveType) => {
    setObjType(type);
    resetComputedResult();
  };

  const addConstraint = () => {
    setConstraints((prev) => [...prev, { coeffs: Array.from({ length: obj.length }, () => ""), type: "<=", rhs: "" }]);
    resetComputedResult();
  };

  const removeConstraint = (idx: number) => {
    setConstraints((prev) => prev.filter((_, i) => i !== idx));
    resetComputedResult();
  };

  const updateConstraintCoeff = (constraintIndex: number, variableIndex: number, value: string) => {
    setConstraints((prev) =>
      prev.map((constraint, i) =>
        i === constraintIndex
          ? {
              ...constraint,
              coeffs: constraint.coeffs.map((coefficient, j) => (j === variableIndex ? value : coefficient)),
            }
          : constraint
      )
    );
    resetComputedResult();
  };

  const updateConstraint = (idx: number, field: "type" | "rhs", value: string) => {
    setConstraints((prev) => prev.map((constraint, i) => (i === idx ? { ...constraint, [field]: value } : constraint)));
    resetComputedResult();
  };

  const loadExample = (example: (typeof EXAMPLE_PROBLEMS)[number]) => {
    setObj([...example.objective]);
    setObjType(example.objectiveType);
    setConstraints(example.constraints.map((constraint) => normalizeConstraint(constraint, example.objective.length)));
    setResult(null);
    setResultVariableNames([]);
    setError("");
    setExpandedIter(0);
    setShowAllIter(false);
    setActiveTab("tableau");
    setBackendSolveResult(null);
  };

  const solve = useCallback(async () => {
    setError("");
    setResult(null);
    setResultVariableNames([]);
    setBackendSolveResult(null);
    setIsAnimating(true);

    try {
      const objective = obj.map((coefficient) => parseFloat(coefficient));
      if (objective.some((coefficient) => !isNumber(coefficient))) {
        throw new Error("Coeficientes da função objetivo inválidos.");
      }

      const parsedConstraints: Constraint[] = constraints.map((constraint, i) => {
        const coeffs = constraint.coeffs.map((coefficient) => parseFloat(coefficient));
        const rhs = parseFloat(constraint.rhs);
        if (coeffs.some((coefficient) => !isNumber(coefficient)) || !isNumber(rhs)) {
          throw new Error(`Restrição ${i + 1} contém valores inválidos.`);
        }
        return { coeffs, type: constraint.type, rhs };
      });

      const currentVariableNames = objective.map((_, index) => variableName(index));
      const input: SimplexInput = {
        objective,
        objectiveType: objType,
        constraints: parsedConstraints,
        variableNames: currentVariableNames,
      };

      const simplexResult = solveSimplex(input);
      const apiResult = await solveSimplexOnBackend({
        objective,
        objectiveType: objType,
        constraints: parsedConstraints,
      });

      setResult(simplexResult);
      setBackendSolveResult(apiResult);
      setResultVariableNames(currentVariableNames);
      setExpandedIter(simplexResult.iterations.length - 1);
      setActiveTab("tableau");
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setIsAnimating(false);
    }
  }, [constraints, obj, objType]);

  const clearAll = () => {
    setResult(null);
    setResultVariableNames([]);
    setError("");
    setObj(["", ""]);
    setConstraints([{ coeffs: ["", ""], type: "<=", rhs: "" }]);
    setExpandedIter(0);
    setShowAllIter(false);
    setActiveTab("tableau");
    setBackendSolveResult(null);
  };

  const objCoeffs = useMemo(() => obj.map((coefficient) => parseFloat(coefficient) || 0), [obj]);

  const parsedConstraintsForChart = useMemo(
    () =>
      constraints.map((constraint) => ({
        coeffs: [parseFloat(constraint.coeffs[0]) || 0, parseFloat(constraint.coeffs[1]) || 0],
        rhs: parseFloat(constraint.rhs) || 0,
        type: constraint.type,
      })),
    [constraints]
  );

  const chartSolution =
    result && result.solution && graphAvailable
      ? {
          x: result.solution[resultVariableNames[0]] ?? 0,
          y: result.solution[resultVariableNames[1]] ?? 0,
        }
      : null;

  const integerSearch = useMemo<IntegerSearch>(() => {
    if (!result || result.solutionType === "unbounded") return { candidates: [], truncated: false, evaluated: 0 };

    const parsed = constraints.map((constraint) => ({
      coeffs: constraint.coeffs.map((coefficient) => parseFloat(coefficient)),
      rhs: parseFloat(constraint.rhs),
      type: constraint.type,
    }));

    if (
      parsed.some(
        (constraint) => constraint.coeffs.some((coefficient) => !isNumber(coefficient)) || !isNumber(constraint.rhs)
      )
    ) {
      return { candidates: [], truncated: false, evaluated: 0 };
    }

    const maxAbsRhs = Math.max(10, ...parsed.map((constraint) => Math.abs(constraint.rhs)));
    const bounds = objCoeffs.map((_, variableIndex) => {
      const upperBounds = parsed
        .filter((constraint) => constraint.type === "<=" && constraint.coeffs[variableIndex] > 1e-9)
        .map((constraint) => constraint.rhs / constraint.coeffs[variableIndex])
        .filter((value) => isNumber(value) && value >= 0);
      const rawBound = upperBounds.length ? Math.min(...upperBounds) : maxAbsRhs;
      return Math.min(80, Math.max(0, Math.ceil(rawBound) + 3));
    });

    const maxEvaluations = 180_000;
    const candidates: IntegerCandidate[] = [];
    const values = Array.from({ length: objCoeffs.length }, () => 0);
    let evaluated = 0;
    let truncated = false;

    const search = (variableIndex: number) => {
      if (evaluated >= maxEvaluations) {
        truncated = true;
        return;
      }

      if (variableIndex === objCoeffs.length) {
        evaluated += 1;
        const feasible = parsed.every((constraint) => {
          const value = constraint.coeffs.reduce((sum, coefficient, index) => sum + coefficient * values[index], 0);
          if (constraint.type === "<=") return value <= constraint.rhs + 1e-9;
          if (constraint.type === ">=") return value >= constraint.rhs - 1e-9;
          return Math.abs(value - constraint.rhs) <= 1e-9;
        });

        if (feasible) {
          const z = objCoeffs.reduce((sum, coefficient, index) => sum + coefficient * values[index], 0);
          candidates.push({ values: [...values], z });
        }
        return;
      }

      for (let value = 0; value <= bounds[variableIndex]; value += 1) {
        values[variableIndex] = value;
        search(variableIndex + 1);
        if (truncated) return;
      }
    };

    search(0);

    return {
      candidates: candidates.sort((a, b) => (objType === "max" ? b.z - a.z : a.z - b.z)).slice(0, 12),
      truncated,
      evaluated,
    };
  }, [constraints, objCoeffs, objType, result]);

  const integerCandidates = integerSearch.candidates;
  const bestIntegerSolution = integerCandidates[0] ?? null;
  const backendData = backendSolveResult?.ok ? backendSolveResult.response.data : null;
  const backendGraphData = backendData?.graphData;
  const backendComplete = hasCompleteBackendSolution(backendData);
  const backendChartData = useMemo(
    () => buildChartDataFromBackend(backendGraphData, objCoeffs),
    [backendGraphData, objCoeffs]
  );

  const localChartData: ChartRenderData | null =
    result && graphAvailable
      ? {
          vertices: result.feasibleVertices,
          constraints: parsedConstraintsForChart,
          objective: objCoeffs.slice(0, 2),
          solution: chartSolution,
          optimalValue: result.optimalValue,
          sourceLabel: "Dados do modelo",
        }
      : null;

  const chartRenderData = backendChartData ?? localChartData;
  const graphUnavailableReason =
    !graphAvailable
      ? `O método gráfico 2D só está disponível para problemas com 2 variáveis. Este problema possui ${obj.length}.`
      : backendGraphData?.available === false
        ? backendGraphData.unavailableReason
        : null;

  const displayOptimalValue = backendComplete && typeof backendData?.optimalValue === "number" ? backendData.optimalValue : result?.optimalValue;
  const displaySolutionValue = (variable: string, index: number) => {
    const backendSolution = backendData?.solution;
    if (backendComplete && Array.isArray(backendSolution) && typeof backendSolution[index] === "number") return backendSolution[index];
    if (backendComplete && backendSolution && !Array.isArray(backendSolution) && typeof backendSolution === "object") {
      const value = backendSolution[variable] ?? backendSolution[`x${index + 1}`];
      if (typeof value === "number") return value;
    }
    return result?.solution[variable] ?? 0;
  };

  const visibleIterations = result
    ? result.iterations.filter((_, index) => {
        if (showAllIter) return true;
        return index === 0 || index === result.iterations.length - 1 || index === expandedIter;
      })
    : [];

  const solutionBadge = () => {
    if (!result) return null;
    const map = {
      optimal: { color: "bg-green-100 text-green-800 border-green-300", icon: <FiCheckCircle />, label: "Solução Ótima" },
      multiple: { color: "bg-blue-100 text-blue-800 border-blue-300", icon: <FiInfo />, label: "Soluções Múltiplas" },
      unbounded: { color: "bg-red-100 text-red-800 border-red-300", icon: <FiAlertCircle />, label: "Problema Ilimitado" },
      infeasible: { color: "bg-orange-100 text-orange-800 border-orange-300", icon: <FiAlertCircle />, label: "Inviável" },
    };
    const status = map[result.solutionType];
    return (
      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${status.color}`}>
        {status.icon} {status.label}
      </span>
    );
  };

  const resultTabs = [
    { id: "tableau", label: "Tableau Simplex", icon: <MdOutlineTableChart size={16} /> },
    ...(graphAvailable ? [{ id: "graph" as const, label: "Região de Viabilidade", icon: <MdAutoGraph size={16} /> }] : []),
    { id: "integer", label: "Solução Inteira", icon: <FiCheckCircle size={16} /> },
    { id: "dual", label: "Solução Dual", icon: <FiInfo size={16} /> },
  ] as const;

  const chartZoomLabel = `${Math.round(chartZoom * 100)}%`;

  const renderChartControls = (fullscreen = false) => (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Visualização do gráfico</p>
        <p className="text-xs text-slate-400">Use o zoom para aproximar ou afastar a região viável.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center overflow-hidden rounded-lg border border-slate-300 bg-white">
          <button
            type="button"
            onClick={() => updateChartZoom(-0.15)}
            className="px-3 py-2 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
            disabled={chartZoom <= 0.6}
            title="Diminuir gráfico"
          >
            <BsDashLg size={13} />
          </button>
          <button
            type="button"
            onClick={() => setChartZoom(1)}
            className="border-x border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
            title="Restaurar tamanho"
          >
            {chartZoomLabel}
          </button>
          <button
            type="button"
            onClick={() => updateChartZoom(0.15)}
            className="px-3 py-2 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
            disabled={chartZoom >= 2}
            title="Aumentar gráfico"
          >
            <BsPlusLg size={13} />
          </button>
        </div>
        {!fullscreen && (
          <button
            type="button"
            onClick={() => setChartFullscreen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-purple-200 bg-white px-3 py-2 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-50"
          >
            <FiMaximize2 size={14} /> Tela cheia
          </button>
        )}
      </div>
    </div>
  );

  const renderChartArea = (fullscreen = false) => {
    if (!chartRenderData) return null;

    return (
      <div className={`overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 ${fullscreen ? "h-full" : ""}`}>
        <div
          className="mx-auto transition-[width,min-width] duration-200"
          style={{
            width: `${Math.round(chartZoom * 100)}%`,
            minWidth: `${Math.round((fullscreen ? 720 : 480) * chartZoom)}px`,
            maxWidth: chartZoom <= 1 ? "100%" : "none",
          }}
        >
          <FeasibilityChart
            vertices={chartRenderData.vertices}
            constraints={chartRenderData.constraints}
            objective={chartRenderData.objective}
            solution={chartRenderData.solution}
            optimalValue={chartRenderData.optimalValue}
            integerSolution={bestIntegerSolution ? { x: bestIntegerSolution.values[0], y: bestIntegerSolution.values[1] } : null}
            viewport={chartRenderData.viewport}
            levelCurves={chartRenderData.levelCurves}
            decimalPlaces={decimalPlaces}
            maxHeight={fullscreen ? "calc(100vh - 250px)" : 400}
          />
        </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30">
      <div className="bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-800 text-white px-6 py-10 lg:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-white/20 rounded-lg p-2">
              <TbMathIntegralX size={24} />
            </div>
            <p className="text-purple-200 text-sm font-semibold tracking-widest uppercase">
              Quinta-Feira · Método Simplex
            </p>
          </div>
          <h1 className="text-4xl font-bold mb-2 tracking-tight">Solver de Programação Linear</h1>
          <p className="text-purple-200 max-w-2xl">
            Insira seu problema, execute o Simplex passo a passo e visualize tableaux, solução dual e candidata inteira. O gráfico aparece somente para problemas com 2 variáveis.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 xl:grid-cols-[420px_1fr] gap-8">
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Carregar exemplo</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROBLEMS.map((example) => (
                <button
                  key={example.id}
                  onClick={() => loadExample(example)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-400 transition-colors font-medium"
                >
                  {example.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Casas decimais</p>
                <p className="text-xs text-slate-400 mt-1">Controla resultados, tableaux e rótulos do gráfico.</p>
              </div>
              <select
                value={decimalPlaces}
                onChange={(event) => setDecimalPlaces(Number(event.target.value))}
                className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
              >
                {Array.from({ length: 9 }, (_, index) => (
                  <option key={index} value={index}>{index}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Função objetivo</p>
                <p className="text-xs text-slate-400 mt-1">{obj.length} variável(eis) de decisão</p>
              </div>
              <div className="flex rounded-lg overflow-hidden border border-slate-200">
                <button
                  onClick={removeVariable}
                  disabled={obj.length <= 2}
                  className="px-2.5 py-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Remover última variável"
                >
                  <BsDashLg size={13} />
                </button>
                <button
                  onClick={addVariable}
                  className="px-2.5 py-2 text-purple-700 hover:bg-purple-50 border-l border-slate-200"
                  title="Adicionar variável"
                >
                  <BsPlusLg size={13} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex rounded-lg overflow-hidden border border-slate-200">
                {(["max", "min"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => changeObjectiveType(type)}
                    className={`px-3 py-2 text-sm font-bold uppercase transition-colors ${
                      objType === type ? "bg-purple-700 text-white" : "bg-white text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <span className="text-slate-400 text-sm">Z =</span>
              {obj.map((coefficient, index) => (
                <span key={variableNames[index]} className="inline-flex items-center gap-1.5">
                  <input
                    value={coefficient}
                    onChange={(e) => updateObjective(index, e.target.value)}
                    placeholder={`c${index + 1}`}
                    className="w-16 text-center border border-slate-300 rounded-lg py-2 text-sm font-mono focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
                  />
                  <span className="text-slate-500 font-semibold">
                    {variableNames[index]}{index < obj.length - 1 ? " +" : ""}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex justify-between items-center mb-3 gap-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Restrições</p>
              <span className="text-xs text-slate-400">{variableNames.join(", ")} ≥ 0 implícito</span>
            </div>

            <div className="space-y-3">
              {constraints.map((constraint, i) => (
                <div key={`${i}-${constraint.type}-${obj.length}`} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    <span className="text-xs font-bold text-slate-400 shrink-0 w-6">R{i + 1}</span>
                    {constraint.coeffs.map((coefficient, variableIndex) => (
                      <span key={`${i}-${variableIndex}`} className="inline-flex items-center gap-1.5 shrink-0">
                        <input
                          value={coefficient}
                          onChange={(e) => updateConstraintCoeff(i, variableIndex, e.target.value)}
                          placeholder={`a${variableIndex + 1}`}
                          className="w-14 text-center border border-slate-300 rounded-lg py-2 text-sm font-mono focus:border-purple-500 outline-none bg-white"
                        />
                        <span className="text-slate-500 text-sm">
                          {variableName(variableIndex)}{variableIndex < constraint.coeffs.length - 1 ? " +" : ""}
                        </span>
                      </span>
                    ))}
                    <select
                      value={constraint.type}
                      onChange={(e) => updateConstraint(i, "type", e.target.value)}
                      className="border border-slate-300 rounded-lg py-2 px-1 text-sm font-semibold text-slate-600 focus:border-purple-500 outline-none cursor-pointer bg-white shrink-0"
                    >
                      <option value="<=">≤</option>
                      <option value=">=">≥</option>
                      <option value="=">=</option>
                    </select>
                    <input
                      value={constraint.rhs}
                      onChange={(e) => updateConstraint(i, "rhs", e.target.value)}
                      placeholder="b"
                      className="w-16 text-center border border-slate-300 rounded-lg py-2 text-sm font-mono focus:border-purple-500 outline-none bg-white shrink-0"
                    />
                    {constraints.length > 1 && (
                      <button onClick={() => removeConstraint(i)} className="text-slate-300 hover:text-red-400 transition-colors shrink-0">
                        <BsTrash3 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={addConstraint}
              className="mt-3 flex items-center gap-1.5 text-xs text-purple-600 hover:text-purple-800 font-semibold transition-colors"
            >
              <BsPlusLg size={12} /> Adicionar restrição
            </button>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 leading-relaxed">
            O modo tabular atual é focado no caso didático com restrições ≤, como o modelo radioterápico. O método gráfico é exibido apenas quando existem exatamente 2 variáveis de decisão.
          </div>


          <div className="flex gap-3">
            <button
              onClick={solve}
              disabled={isAnimating}
              className="flex-1 flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-600 disabled:bg-purple-400 text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
            >
              {isAnimating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Calculando...
                </>
              ) : (
                <>
                  <BsPlayFill size={16} />
                  Resolver
                </>
              )}
            </button>
            <button
              onClick={clearAll}
              className="px-4 py-3 rounded-xl border border-slate-300 text-slate-500 hover:text-slate-700 hover:border-slate-400 transition-colors"
            >
              <BsTrash3 size={16} />
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
              <FiAlertCircle className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}
        </div>

        <div className="space-y-5">
          {!result && !isAnimating && (
            <div className="h-full flex flex-col items-center justify-center text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
              <div className="bg-purple-50 rounded-2xl p-6 mb-4">
                <MdAutoGraph size={48} className="text-purple-300 mx-auto" />
              </div>
              <p className="text-slate-500 font-medium">Configure o problema e clique em Resolver</p>
              <p className="text-slate-400 text-sm mt-1">O tableau, gráfico e solução aparecerão aqui</p>
            </div>
          )}

          {result && (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-start justify-between mb-4 gap-4">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Resultado</p>
                    <div className="flex items-center gap-3 flex-wrap">
                      {solutionBadge()}
                      {result.solutionType === "multiple" && (
                        <span className="text-xs text-blue-600 font-medium">
                          Existem infinitas soluções ótimas: custo reduzido nulo em variável não básica.
                        </span>
                      )}
                      {!graphAvailable && (
                        <span className="text-xs text-slate-500 font-medium">
                          Gráfico oculto: visualização 2D só vale para 2 variáveis.
                        </span>
                      )}
                   </div>
                  </div>
                  <span className="text-xs text-slate-400">{result.iterations.length} iteração(ões)</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {displayOptimalValue !== null && displayOptimalValue !== undefined && (
                    <div className="col-span-2 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-4 border border-amber-200">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide mb-1">Z ótimo</p>
                      </div>
                      <p className="text-3xl font-bold text-amber-800">{formatNumber(displayOptimalValue)}</p>
                    </div>
                  )}
                  {resultVariableNames.map((variable, index) => (
                    <div key={variable} className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-purple-500 font-semibold uppercase tracking-wide mb-1">{variable}</p>
                      </div>
                      <p className="text-2xl font-bold text-purple-800">{formatNumber(displaySolutionValue(variable, index))}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="flex border-b border-slate-200 overflow-x-auto">
                  {resultTabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                        activeTab === tab.id
                          ? "border-purple-700 text-purple-700 bg-purple-50/50"
                          : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="p-5">
                  {activeTab === "tableau" && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center gap-4">
                        <p className="text-sm text-slate-600">
                          {result.iterations.length} iteração(ões) — clique para expandir
                        </p>
                        <button
                          onClick={() => setShowAllIter((value) => !value)}
                          className="text-xs text-purple-600 hover:text-purple-800 font-semibold flex items-center gap-1"
                        >
                          {showAllIter ? (
                            <>
                              <BsChevronUp size={12} /> Ver menos
                            </>
                          ) : (
                            <>
                              <BsChevronDown size={12} /> Ver todas
                            </>
                          )}
                        </button>
                      </div>

                      {visibleIterations.map((iteration) => {
                        const iterationIndex = result.iterations.indexOf(iteration);
                        return (
                          <div key={iterationIndex}>
                            <button className="w-full text-left" onClick={() => setExpandedIter(iterationIndex === expandedIter ? -1 : iterationIndex)}>
                              <div
                                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border transition-colors ${
                                  expandedIter === iterationIndex
                                    ? "bg-purple-50 border-purple-200"
                                    : "bg-slate-50 border-slate-200 hover:border-purple-200"
                                }`}
                              >
                                <span
                                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                    expandedIter === iterationIndex ? "bg-purple-700 text-white" : "bg-slate-200 text-slate-600"
                                  }`}
                                >
                                  {iterationIndex === 0 ? "T0" : `T${iterationIndex}`}
                                </span>
                                <span className="text-sm text-slate-600 flex-1 text-left">{iteration.message}</span>
                                {expandedIter === iterationIndex ? (
                                  <BsChevronUp size={12} className="text-slate-400" />
                                ) : (
                                  <BsChevronDown size={12} className="text-slate-400" />
                                )}
                              </div>
                            </button>
                            {expandedIter === iterationIndex && (
                              <div className="mt-2">
                                <TableauDisplay iteration={iteration} iterIndex={iterationIndex} decimalPlaces={decimalPlaces} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeTab === "graph" && graphAvailable && (
                    <div>
                      {graphUnavailableReason && !chartRenderData && (
                        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                          {graphUnavailableReason}
                        </div>
                      )}

                      <div className="mb-4 flex flex-wrap items-center gap-2">
                        {chartRenderData?.constraints.map((constraint, i) => {
                          const colors = ["text-violet-700", "text-cyan-700", "text-emerald-700", "text-amber-700", "text-rose-700"];
                          return (
                            <span key={i} className={`text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 ${colors[i % colors.length]}`}>
                              R{i + 1}: {formatNumber(constraint.coeffs[0])}x₁ + {formatNumber(constraint.coeffs[1])}x₂ {formatConstraintType(constraint.type ?? "<=")} {formatNumber(constraint.rhs)}
                            </span>
                          );
                        })}
                      </div>

                      {chartRenderData ? (
                        <>
                          {renderChartControls()}
                          {renderChartArea()}
                          {chartFullscreen && (
                            <div className="fixed inset-0 z-50 bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6">
                              <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
                                  <div>
                                    <p className="text-sm font-bold text-slate-800">Região de Viabilidade</p>
                                    <p className="text-xs text-slate-500">Modo tela cheia para apresentação e leitura dos pontos.</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setChartFullscreen(false)}
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
                                  >
                                    <FiMinimize2 size={14} /> Sair da tela cheia
                                  </button>
                                </div>
                                <div className="flex-1 overflow-hidden p-4">
                                  {renderChartControls(true)}
                                  <div className="h-[calc(100%-86px)]">{renderChartArea(true)}</div>
                                </div>
                              </div>
                            </div>
                          )}
                          {chartRenderData.vertices.length > 0 && (
                            <div className="mt-4 bg-slate-50 rounded-xl p-4 border border-slate-200">
                              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Vértices da Região Viável</p>
                              <div className="flex flex-wrap gap-2">
                                {chartRenderData.vertices.map((vertex, i) => {
                                  const zVal = chartRenderData.objective[0] * vertex.x + chartRenderData.objective[1] * vertex.y;
                                  const optimalValueForComparison = chartRenderData.optimalValue ?? result.optimalValue ?? 0;
                                  const isOpt =
                                    Math.abs(zVal - optimalValueForComparison) < 1e-6 ||
                                    (objType === "max"
                                      ? zVal >= optimalValueForComparison - 1e-6
                                      : zVal <= optimalValueForComparison + 1e-6);
                                  return (
                                    <div
                                      key={i}
                                      className={`text-xs px-3 py-2 rounded-lg border font-mono ${
                                        isOpt ? "bg-amber-50 border-amber-300 text-amber-800 font-bold" : "bg-white border-slate-200 text-slate-600"
                                      }`}
                                    >
                                      ({formatNumber(vertex.x)}, {formatNumber(vertex.y)}) → Z={formatNumber(zVal)}
                                      {isOpt && " ★"}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
                          Não há dados suficientes para renderizar o gráfico deste problema.
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "integer" && (
                    <div className="space-y-4">
                      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                        <p className="text-sm font-semibold text-green-800 mb-1">Busca por solução inteira viável</p>
                        <p className="text-xs text-green-700 leading-relaxed">
                          O frontend percorre pontos inteiros não negativos dentro de limites estimados pelas restrições e ordena pelo valor da função objetivo.
                          Essa é uma candidata inteira para demonstração, não substitui um branch and bound completo.
                        </p>
                        {integerSearch.truncated && (
                          <p className="text-xs text-amber-700 mt-2 font-semibold">
                            A busca atingiu o limite de {integerSearch.evaluated.toLocaleString("pt-BR")} combinações. O ranking mostra as melhores candidatas encontradas nesse limite.
                          </p>
                        )}
                      </div>

                      {bestIntegerSolution ? (
                        <>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                            {resultVariableNames.map((variable, index) => (
                              <div key={variable} className="rounded-xl border border-green-200 bg-green-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-green-700">{variable} inteiro</p>
                                <p className="text-3xl font-bold text-green-900">{bestIntegerSolution.values[index]}</p>
                              </div>
                            ))}
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Z inteiro</p>
                              <p className="text-3xl font-bold text-amber-900">{formatNumber(bestIntegerSolution.z)}</p>
                            </div>
                          </div>

                          <div className="rounded-xl border border-slate-200 overflow-x-auto">
                            <table className="w-full min-w-max text-sm">
                              <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                                <tr>
                                  <th className="px-4 py-3 text-left">Ranking</th>
                                  {resultVariableNames.map((variable) => (
                                    <th key={variable} className="px-4 py-3 text-center">{variable}</th>
                                  ))}
                                  <th className="px-4 py-3 text-center">Z</th>
                                </tr>
                              </thead>
                              <tbody>
                                {integerCandidates.map((candidate, index) => (
                                  <tr key={`${candidate.values.join("-")}-${index}`} className="border-t border-slate-100">
                                    <td className="px-4 py-3 font-semibold text-slate-600">#{index + 1}</td>
                                    {candidate.values.map((value, variableIndex) => (
                                      <td key={`${index}-${variableIndex}`} className="px-4 py-3 text-center font-mono">{value}</td>
                                    ))}
                                    <td className="px-4 py-3 text-center font-mono font-bold text-purple-700">{formatNumber(candidate.z)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      ) : (
                        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
                          Nenhum ponto inteiro viável foi encontrado dentro do limite de busca.
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "dual" && (
                    <div className="space-y-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <p className="text-sm font-semibold text-blue-800 mb-1">Solução Dual (Preços-Sombra)</p>
                        <p className="text-xs text-blue-600">
                          Os preços-sombra indicam o quanto o valor ótimo melhoraria se o RHS de cada restrição aumentasse em 1 unidade.
                        </p>
                      </div>
                      {result.dualSolution && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {Object.entries(result.dualSolution).map(([key, value]) => (
                            <div key={key} className="bg-white border border-slate-200 rounded-xl p-4">
                              <p className="text-xs text-slate-400 font-semibold uppercase mb-1">Preço-sombra {key}</p>
                              <p className="text-2xl font-bold text-slate-800">{formatNumber(value)}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Teorema da Dualidade</p>
                        <p className="text-sm text-slate-600">
                          Pelo Teorema Forte da Dualidade, o valor ótimo do problema dual é igual ao valor ótimo do primal:{" "}
                          <span className="font-bold text-purple-700">Z* = {formatNumber(displayOptimalValue)}</span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default Solver;
