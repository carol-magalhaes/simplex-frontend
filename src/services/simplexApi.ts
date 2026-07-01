import type { Constraint } from "../screens/simplexEngine";
import { requestJson } from "./api";

export type BackendSimplexInput = {
  objective: number[];
  objectiveType: "max" | "min";
  constraints: Constraint[];
};

export type BackendGraphPoint = {
  id?: string;
  x1: number;
  x2: number;
  x?: number;
  y?: number;
  optimalValue?: number;
  vertexId?: string;
};

export type BackendGraphConstraint = {
  index?: number;
  coefficients?: number[];
  coeffs?: number[];
  rhs: number;
  interceptX1?: BackendGraphPoint | null;
  interceptX2?: BackendGraphPoint | null;
  validSide?: "origin" | "opposite" | string;
};

export type BackendGraphData = {
  available: boolean;
  unavailableReason?: string;
  viewport?: { xMax?: number; yMax?: number; xMin?: number; yMin?: number };
  constraints?: BackendGraphConstraint[];
  feasibleRegion?: {
    vertices?: BackendGraphPoint[];
    polygon?: string[];
    isBounded?: boolean;
    unboundedReason?: string;
  };
  objectiveFunction?: {
    coefficients?: number[];
    type?: "max" | "min";
    levelCurves?: Array<{ z: number; label?: string }>;
  };
  optimalPoint?: BackendGraphPoint | null;
};

export type BackendSimplexData = {
  // Formato do backend enviado agora.
  objective?: number[];
  constraints?: number[][];
  rhs?: number[];
  type?: "max" | "min";
  tableau?: number[][];
  pivotColumn?: number;
  pivotRow?: number;
  nextTableau?: number[][];

  // Campos de resultado completo retornados pela API.
  status?: string;
  solution?: number[] | Record<string, number>;
  optimalValue?: number;
  hasMultipleSolutions?: boolean;
  iterationsCount?: number;
  graphData?: BackendGraphData;
  iterations?: unknown[];
  tableaux?: number[][][];
  dualSolution?: Record<string, number> | number[];
  integerSolution?: { values?: number[]; solution?: number[]; optimalValue?: number; z?: number } | null;
  branchAndBound?: unknown;
};

export type BackendSimplexResponse = {
  message?: string;
  data: BackendSimplexData;
};

type BackendSimplexSuccess = {
  ok: true;
  skipped: false;
  durationMs: number;
  warnings: string[];
  response: BackendSimplexResponse;
};

type BackendSimplexFailure = {
  ok: false;
  skipped: boolean;
  durationMs: number;
  warnings: string[];
  error: string;
};

export type BackendSolveResult = BackendSimplexSuccess | BackendSimplexFailure;

export const hasCompleteBackendSolution = (data?: BackendSimplexData | null) =>
  Boolean(data && data.solution !== undefined && typeof data.optimalValue === "number");

export const hasBackendGraph = (data?: BackendSimplexData | null) => Boolean(data?.graphData?.available);

const getCompatibilityWarnings = (input: BackendSimplexInput) => {
  void input;
  return [] as string[];
};

const normalizeBackendResponse = (payload: BackendSimplexResponse | BackendSimplexData | { data?: { result?: BackendSimplexData } }): BackendSimplexResponse => {
  if (payload && typeof payload === "object" && "data" in payload && payload.data && typeof payload.data === "object") {
    const data = payload.data as BackendSimplexData | { result?: BackendSimplexData };

    if ("result" in data && data.result && typeof data.result === "object") {
      return {
        message: (payload as BackendSimplexResponse).message ?? "Resposta normalizada pelo frontend.",
        data: data.result,
      };
    }

    return payload as BackendSimplexResponse;
  }

  return {
    message: "Resposta normalizada pelo frontend.",
    data: payload as BackendSimplexData,
  };
};

const buildBackendPayload = (input: BackendSimplexInput) => ({
  // Campos aceitos pela main atual.
  objective: input.objective,
  constraints: input.constraints.map((constraint) => constraint.coeffs),
  rhs: input.constraints.map((constraint) => constraint.rhs),
  type: input.objectiveType,

  // Campos extras pensados para as branches futuras. A main atual ignora estes campos.
  objectiveType: input.objectiveType,
  constraintTypes: input.constraints.map((constraint) => constraint.type),
  operators: input.constraints.map((constraint) => constraint.type),
  constraintsDetailed: input.constraints.map((constraint) => ({
    coefficients: constraint.coeffs,
    coeffs: constraint.coeffs,
    type: constraint.type,
    operator: constraint.type,
    rhs: constraint.rhs,
  })),
  variableCount: input.objective.length,
});

export async function solveSimplexOnBackend(input: BackendSimplexInput): Promise<BackendSolveResult> {
  const start = performance.now();
  const warnings = getCompatibilityWarnings(input);

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const payload = await requestJson<BackendSimplexResponse | BackendSimplexData | { data?: { result?: BackendSimplexData } }>("/simplex/solve", {
      method: "POST",
      body: JSON.stringify(buildBackendPayload(input)),
      signal: controller.signal,
    });

    return {
      ok: true,
      skipped: false,
      durationMs: Math.round(performance.now() - start),
      warnings,
      response: normalizeBackendResponse(payload),
    };
  } catch (error) {
    return {
      ok: false,
      skipped: false,
      durationMs: Math.round(performance.now() - start),
      warnings,
      error: error instanceof Error ? error.message : "Não foi possível concluir a requisição.",
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
