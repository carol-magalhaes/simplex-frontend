import { Link } from "react-router";
import { BsArrowUpRight } from "react-icons/bs";
import { FiCheckCircle, FiCopy, FiTarget } from "react-icons/fi";
import { EXAMPLE_PROBLEMS } from "../data/projectExamples";

const formatType = (type: string) => (type === "<=" ? "≤" : type === ">=" ? "≥" : "=");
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

const formatExpression = (coeffs: string[]) =>
  coeffs.map((coefficient, index) => `${coefficient || "0"}${variableName(index)}`).join(" + ");

const Examples = () => {
  return (
    <main className="min-h-screen px-6 py-8 lg:px-10">
      <section className="max-w-6xl mx-auto">
        <div className="mb-8 rounded-3xl bg-slate-900 p-8 text-white overflow-hidden relative">
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl translate-x-16 -translate-y-16" />
          <div className="relative max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-300 mb-3">
              Biblioteca de testes
            </p>
            <h1 className="text-4xl font-bold tracking-tight mb-3">Modelos prontos para validar o Simplex</h1>
            <p className="text-slate-300 leading-relaxed">
              Use estes problemas para demonstrar o fluxo completo do sistema: entrada do modelo, tableau, região de viabilidade,
              curvas de nível, solução dual, solução múltipla e candidata inteira.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {EXAMPLE_PROBLEMS.map((example) => (
            <article key={example.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {example.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{example.label}</h2>
                  <p className="text-sm text-slate-500 leading-relaxed mt-2">{example.description}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 text-purple-700 border border-slate-100">
                  <FiTarget size={22} />
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 font-mono text-sm text-slate-700 space-y-2 overflow-x-auto">
                <p className="whitespace-nowrap">
                  <span className="font-sans text-xs uppercase tracking-wide text-slate-400 mr-2">Objetivo</span>
                  {example.objectiveType.toUpperCase()} Z = {formatExpression(example.objective)}
                </p>
                <div className="min-w-max">
                  <p className="font-sans text-xs uppercase tracking-wide text-slate-400 mb-1">Restrições</p>
                  {example.constraints.map((constraint, index) => (
                    <p key={`${example.id}-${index}`}>
                      R{index + 1}: {formatExpression(constraint.coeffs)} {formatType(constraint.type)} {constraint.rhs}
                    </p>
                  ))}
                  <p>{example.objective.map((_, index) => variableName(index)).join(", ")} ≥ 0</p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2 text-sm text-slate-500">
                  <FiCheckCircle className="mt-0.5 shrink-0 text-green-600" />
                  <span>{example.expected}</span>
                </div>
                <Link
                  to="/solver"
                  state={{
                    objective: example.objective,
                    objectiveType: example.objectiveType,
                    constraints: example.constraints,
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-purple-600"
                >
                  <FiCopy size={15} />
                  Abrir no Solver
                  <BsArrowUpRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Examples;
