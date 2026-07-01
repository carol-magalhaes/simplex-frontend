// ============================================================
// MOTOR DO MÉTODO SIMPLEX — Quinta-Feira
// Suporta: max/min, 2 variáveis de decisão, restrições <=
// Retorna: tableau em cada iteração, solução ótima, tipo de solução
// ============================================================

export type ConstraintType = "<=" | ">=" | "=";

export interface Constraint {
  coeffs: number[]; // ex: [2, 3] para 2x1 + 3x2
  type: ConstraintType;
  rhs: number;
}

export interface SimplexInput {
  objective: number[]; // coeficientes da função objetivo
  objectiveType: "max" | "min";
  constraints: Constraint[];
  variableNames?: string[];
}

export interface TableauRow {
  basicVar: string;
  coeffs: number[];
  rhs: number;
}

export interface SimplexIteration {
  tableau: TableauRow[];
  headers: string[];
  pivotCol: number | null;
  pivotRow: number | null;
  objectiveRow: number[];
  objectiveRhs: number;
  message: string;
}

export type SolutionType = "optimal" | "unbounded" | "infeasible" | "multiple";

export interface SimplexResult {
  iterations: SimplexIteration[];
  solutionType: SolutionType;
  optimalValue: number | null;
  solution: Record<string, number>;
  feasibleVertices: { x: number; y: number }[];
  dualSolution?: Record<string, number>;
}

function formatNum(n: number): number {
  return Math.round(n * 1e9) / 1e9;
}

export function solveSimplex(input: SimplexInput): SimplexResult {
  const { objective, objectiveType, constraints } = input;
  const numVars = objective.length;
  const numConstraints = constraints.length;

  const varNames = input.variableNames ?? objective.map((_, i) => `x${i + 1}`);

  // Para MIN, multiplica objetivo por -1 e resolve como MAX
  const sign = objectiveType === "min" ? -1 : 1;
  const objCoeffs = objective.map((c) => c * sign);

  // Nomes das variáveis de folga
  const slackNames = constraints.map((_, i) => `s${i + 1}`);
  const allVarNames = [...varNames, ...slackNames];

  // Montar tableau inicial [A | I | b]
  // Cada linha: [coefs das variáveis de decisão, coefs das folgas, rhs]
  const tableau: number[][] = constraints.map((c, i) => {
    const row = [...c.coeffs];
    // Adicionar colunas de folga
    for (let j = 0; j < numConstraints; j++) {
      row.push(i === j ? 1 : 0);
    }
    row.push(c.rhs);
    return row;
  });

  // Linha objetivo: -c (para maximização)
  let objRow = [...objCoeffs.map((c) => -c), ...new Array(numConstraints).fill(0)];
  let objRhs = 0;

  // Variáveis básicas iniciais: folgas
  const basicVars = slackNames.map((s) => s);

  const iterations: SimplexIteration[] = [];
  const totalCols = numVars + numConstraints;

  const headers = [...allVarNames];

  const captureIteration = (
    pivotCol: number | null,
    pivotRow: number | null,
    message: string
  ) => {
    iterations.push({
      tableau: tableau.map((row, i) => ({
        basicVar: basicVars[i],
        coeffs: row.slice(0, totalCols).map(formatNum),
        rhs: formatNum(row[totalCols]),
      })),
      headers: [...headers],
      pivotCol,
      pivotRow,
      objectiveRow: objRow.slice(0, totalCols).map(formatNum),
      objectiveRhs: formatNum(objRhs),
      message,
    });
  };

  captureIteration(null, null, "Tableau inicial com variáveis de folga.");

  const maxIter = 30;
  let iter = 0;

  while (iter < maxIter) {
    iter++;

    // Encontrar coluna pivô: menor valor negativo na linha objetivo
    let pivotCol = -1;
    let minVal = -1e-9;
    for (let j = 0; j < totalCols; j++) {
      if (objRow[j] < minVal) {
        minVal = objRow[j];
        pivotCol = j;
      }
    }

    if (pivotCol === -1) {
      // Solução ótima
      captureIteration(null, null, "Todos os custos reduzidos são não-negativos. Solução ótima encontrada.");
      break;
    }

    // Teste da razão mínima para encontrar linha pivô
    let pivotRow = -1;
    let minRatio = Infinity;
    for (let i = 0; i < numConstraints; i++) {
      const elem = tableau[i][pivotCol];
      if (elem > 1e-9) {
        const ratio = tableau[i][totalCols] / elem;
        if (ratio < minRatio) {
          minRatio = ratio;
          pivotRow = i;
        }
      }
    }

    if (pivotRow === -1) {
      captureIteration(pivotCol, null, "Problema ilimitado (unbounded): nenhuma restrição limita a direção de melhora.");
      return {
        iterations,
        solutionType: "unbounded",
        optimalValue: null,
        solution: {},
        feasibleVertices: computeVertices(constraints, numVars),
      };
    }

    captureIteration(
      pivotCol,
      pivotRow,
      `Coluna pivô: ${allVarNames[pivotCol]} entra. Linha pivô: ${basicVars[pivotRow]} sai. Razão mínima = ${formatNum(minRatio)}.`
    );

    // Operação de pivoteamento
    const pivElem = tableau[pivotRow][pivotCol];
    tableau[pivotRow] = tableau[pivotRow].map((v) => v / pivElem);

    for (let i = 0; i < numConstraints; i++) {
      if (i !== pivotRow) {
        const factor = tableau[i][pivotCol];
        tableau[i] = tableau[i].map((v, j) => v - factor * tableau[pivotRow][j]);
      }
    }

    // Atualizar linha objetivo
    const objFactor = objRow[pivotCol];
    objRow = objRow.map((v, j) => v - objFactor * tableau[pivotRow][j]);
    objRhs = objRhs - objFactor * tableau[pivotRow][totalCols];

    basicVars[pivotRow] = allVarNames[pivotCol];
  }

  // Extrair solução
  const solution: Record<string, number> = {};
  for (const name of allVarNames) solution[name] = 0;
  for (let i = 0; i < numConstraints; i++) {
    solution[basicVars[i]] = formatNum(tableau[i][totalCols]);
  }

  const optimalValue = formatNum(objRhs * sign);

  // Detectar solução múltipla: custo reduzido zero em variável não-básica
  let isMultiple = false;
  for (let j = 0; j < numVars; j++) {
    if (!basicVars.includes(allVarNames[j]) && Math.abs(objRow[j]) < 1e-9) {
      isMultiple = true;
      break;
    }
  }

  // Solução dual: leitura das colunas de folga na linha objetivo
  const dualSolution: Record<string, number> = {};
  for (let i = 0; i < numConstraints; i++) {
    dualSolution[`y${i + 1}`] = formatNum(objRow[numVars + i] * sign);
  }

  return {
    iterations,
    solutionType: isMultiple ? "multiple" : "optimal",
    optimalValue,
    solution,
    feasibleVertices: computeVertices(constraints, numVars),
    dualSolution,
  };
}

// Calcula vértices da região viável para 2 variáveis (para plotar o gráfico)
function computeVertices(
  constraints: Constraint[],
  numVars: number
): { x: number; y: number }[] {
  if (numVars !== 2) return [];

  const lines: { a: number; b: number; c: number }[] = [
    { a: 1, b: 0, c: 0 }, // x1 >= 0
    { a: 0, b: 1, c: 0 }, // x2 >= 0
    ...constraints.map((c) => ({ a: c.coeffs[0], b: c.coeffs[1], c: c.rhs })),
  ];

  const vertices: { x: number; y: number }[] = [];

  // Intersecção de cada par de retas
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const det = lines[i].a * lines[j].b - lines[j].a * lines[i].b;
      if (Math.abs(det) < 1e-10) continue;
      const x = (lines[i].c * lines[j].b - lines[j].c * lines[i].b) / det;
      const y = (lines[i].a * lines[j].c - lines[j].a * lines[i].c) / det;
      if (x < -1e-6 || y < -1e-6) continue;

      // Verificar se satisfaz todas as restrições
      let feasible = true;
      for (const c of constraints) {
        const val = c.coeffs[0] * x + c.coeffs[1] * y;
        if (c.type === "<=" && val > c.rhs + 1e-6) { feasible = false; break; }
        if (c.type === ">=" && val < c.rhs - 1e-6) { feasible = false; break; }
      }
      if (feasible) {
        vertices.push({ x: formatNum(x), y: formatNum(y) });
      }
    }
  }

  // Remover duplicatas e ordenar em sentido anti-horário
  const unique = vertices.filter(
    (v, i, arr) => arr.findIndex((u) => Math.abs(u.x - v.x) < 1e-6 && Math.abs(u.y - v.y) < 1e-6) === i
  );

  const cx = unique.reduce((s, v) => s + v.x, 0) / unique.length;
  const cy = unique.reduce((s, v) => s + v.y, 0) / unique.length;
  unique.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));

  return unique;
}
