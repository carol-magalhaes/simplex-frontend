export type ObjectiveType = "max" | "min";
export type ConstraintSymbol = "<=" | ">=" | "=";

export interface ExampleConstraint {
  coeffs: string[];
  type: ConstraintSymbol;
  rhs: string;
}

export interface SimplexExample {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  objective: string[];
  objectiveType: ObjectiveType;
  constraints: ExampleConstraint[];
  expected: string;
  tags: string[];
}

export const EXAMPLE_PROBLEMS: SimplexExample[] = [
  {
    id: "radioterapico",
    label: "Radioterápico (modelo de referência)",
    shortLabel: "Radioterápico",
    description:
      "Modelo didático com duas variáveis, duas restrições e região viável limitada, ideal para validar tableau e gráfico.",
    objective: ["5", "4"],
    objectiveType: "max",
    constraints: [
      { coeffs: ["6", "4"], type: "<=", rhs: "24" },
      { coeffs: ["1", "2"], type: "<=", rhs: "6" },
    ],
    expected: "Solução ótima em um vértice da região viável, com comparação visual pelas curvas de nível.",
    tags: ["MAX", "2 variáveis", "gráfico"],
  },
  {
    id: "producao-classica",
    label: "Produção clássica",
    shortLabel: "Produção",
    description:
      "Exemplo clássico para testar múltiplas restrições de capacidade e mudança de base ao longo das iterações.",
    objective: ["3", "5"],
    objectiveType: "max",
    constraints: [
      { coeffs: ["1", "0"], type: "<=", rhs: "4" },
      { coeffs: ["0", "2"], type: "<=", rhs: "12" },
      { coeffs: ["3", "2"], type: "<=", rhs: "18" },
    ],
    expected: "Tableau com mais variáveis de folga e ponto ótimo destacado no gráfico.",
    tags: ["MAX", "3 restrições", "tableau"],
  },
  {
    id: "solucao-multipla",
    label: "Soluções múltiplas",
    shortLabel: "Múltipla",
    description:
      "Caso criado para testar a identificação de custo reduzido nulo em variável não básica.",
    objective: ["2", "2"],
    objectiveType: "max",
    constraints: [
      { coeffs: ["1", "1"], type: "<=", rhs: "8" },
      { coeffs: ["1", "0"], type: "<=", rhs: "6" },
      { coeffs: ["0", "1"], type: "<=", rhs: "6" },
    ],
    expected: "Mais de um ponto ótimo sobre a mesma aresta da região viável.",
    tags: ["MAX", "múltipla", "curva de nível"],
  },
  {
    id: "solucao-inteira",
    label: "Solução inteira candidata",
    shortLabel: "Inteira",
    description:
      "Modelo com ótimo contínuo e busca por pontos inteiros viáveis para apoiar a bonificação gráfica.",
    objective: ["7", "5"],
    objectiveType: "max",
    constraints: [
      { coeffs: ["2", "1"], type: "<=", rhs: "9" },
      { coeffs: ["1", "2"], type: "<=", rhs: "8" },
      { coeffs: ["1", "0"], type: "<=", rhs: "5" },
    ],
    expected: "Lista de pontos inteiros viáveis ordenados pelo valor de Z.",
    tags: ["MAX", "inteira", "bonificação"],
  },
  {
    id: "minimizacao",
    label: "Minimização didática",
    shortLabel: "Minimização",
    description:
      "Tela de teste para validar a alternância MAX/MIN e a leitura do valor objetivo transformado.",
    objective: ["2", "3"],
    objectiveType: "min",
    constraints: [
      { coeffs: ["1", "1"], type: "<=", rhs: "10" },
      { coeffs: ["2", "1"], type: "<=", rhs: "14" },
      { coeffs: ["1", "2"], type: "<=", rhs: "14" },
    ],
    expected: "Execução em modo MIN com tableau convertido internamente.",
    tags: ["MIN", "validação", "dual"],
  },
  {
    id: "quatro-variaveis",
    label: "Produção com 4 variáveis",
    shortLabel: "4 variáveis",
    description:
      "Exemplo para demonstrar que o tableau aceita mais de duas variáveis. Nesse caso, o método gráfico é ocultado automaticamente.",
    objective: ["4", "6", "3", "5"],
    objectiveType: "max",
    constraints: [
      { coeffs: ["2", "1", "1", "0"], type: "<=", rhs: "18" },
      { coeffs: ["1", "3", "0", "2"], type: "<=", rhs: "24" },
      { coeffs: ["0", "1", "2", "1"], type: "<=", rhs: "16" },
    ],
    expected: "Tableau Simplex com x₁, x₂, x₃ e x₄; sem aba gráfica por ultrapassar duas dimensões.",
    tags: ["MAX", "4 variáveis", "sem gráfico"],
  },
];
