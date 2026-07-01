import { FiActivity, FiBarChart2, FiCheckSquare, FiGitBranch, FiLayers, FiRepeat } from "react-icons/fi";

const steps = [
  {
    title: "1. Modelagem do problema",
    icon: FiLayers,
    description:
      "O usuário informa MAX ou MIN, coeficientes da função objetivo, restrições e lado direito. As variáveis x₁ e x₂ são não negativas.",
  },
  {
    title: "2. Forma tabular",
    icon: FiGridSafe,
    description:
      "O sistema adiciona variáveis de folga, monta a matriz inicial e exibe a linha Z com os custos reduzidos.",
  },
  {
    title: "3. Escolha do pivô",
    icon: FiGitBranch,
    description:
      "A coluna pivô vem do custo reduzido mais negativo e a linha pivô usa o teste da razão mínima positiva.",
  },
  {
    title: "4. Iterações simplex",
    icon: FiRepeat,
    description:
      "Cada pivoteamento normaliza a linha pivô, zera os demais elementos da coluna e atualiza a base.",
  },
  {
    title: "5. Interpretação gráfica",
    icon: FiBarChart2,
    description:
      "Com duas variáveis, o sistema calcula vértices da região viável, desenha restrições e compara curvas de nível.",
  },
  {
    title: "6. Análise final",
    icon: FiCheckSquare,
    description:
      "A tela final destaca Z*, x₁, x₂, solução dual, solução múltipla quando existir e candidata inteira viável.",
  },
];

function FiGridSafe({ size = 20 }: { size?: number }) {
  return <FiActivity size={size} />;
}

const Methodology = () => {
  return (
    <main className="min-h-screen px-6 py-8 lg:px-10">
      <section className="max-w-6xl mx-auto">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-700 mb-3">Documentação do algoritmo</p>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Metodologia de resolução</h1>
          <p className="mt-3 max-w-3xl text-slate-500 leading-relaxed">
            Esta tela serve como apoio visual para a apresentação oral e para explicar como o frontend representa o método simplex
            na forma tabular, gráfica e interpretativa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <article key={step.title} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                  <Icon size={20} />
                </div>
                <h2 className="font-bold text-slate-900 mb-2">{step.title}</h2>
                <p className="text-sm text-slate-500 leading-relaxed">{step.description}</p>
              </article>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-5">
          <article className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Critérios atendidos no frontend</h2>
            <div className="space-y-3">
              {[
                "Entrada do modelo de programação linear com duas variáveis de decisão.",
                "Tableau simplex com destaque visual de coluna, linha e elemento pivô.",
                "Gráfico da região de viabilidade, restrições, vértices e curvas de nível.",
                "Identificação de solução ótima e indicação de soluções múltiplas.",
                "Leitura da solução dual por preços-sombra.",
                "Busca visual por solução inteira candidata para apoiar a bonificação.",
              ].map((item) => (
                <div key={item} className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  <span className="mt-1 h-2 w-2 rounded-full bg-purple-600 shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-300 mb-3">Roteiro para seminário</p>
            <h2 className="text-2xl font-bold mb-4">Demonstração sugerida</h2>
            <ol className="space-y-3 text-sm text-slate-300">
              <li><span className="font-bold text-white">01.</span> Abrir um modelo radioterápico na tela Modelos.</li>
              <li><span className="font-bold text-white">02.</span> Executar o solver e mostrar o tableau inicial.</li>
              <li><span className="font-bold text-white">03.</span> Expandir a iteração do pivô e explicar entrada/saída da base.</li>
              <li><span className="font-bold text-white">04.</span> Alternar para o gráfico e apontar o vértice ótimo.</li>
              <li><span className="font-bold text-white">05.</span> Finalizar mostrando dual, múltipla ou solução inteira quando o exemplo permitir.</li>
            </ol>
          </article>
        </div>
      </section>
    </main>
  );
};

export default Methodology;
