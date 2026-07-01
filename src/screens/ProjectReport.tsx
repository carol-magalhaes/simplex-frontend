import { Link } from "react-router";
import { FiCalendar, FiCheckCircle, FiClipboard, FiFileText, FiUsers } from "react-icons/fi";

const checkpoints = [
  { date: "30/04/2026", title: "Nome, tecnologias, tarefas e wireframe", status: "Entregue" },
  { date: "28/05/2026", title: "Evolução do projeto por área", status: "Controle" },
  { date: "11/06/2026", title: "Nova evolução conforme conteúdos", status: "Controle" },
  { date: "25/06/2026", title: "Última evolução antes da entrega", status: "Controle" },
  { date: "03/07/2026", title: "Entrega final: algoritmo, slides e documentação", status: "Final" },
];

const deliverables = [
  "Slides com introdução, objetivo, materiais e metodologia, análise de resultados, conclusão e referências.",
  "Interface web com entrada do modelo, tableau, gráfico, dualidade e solução inteira candidata.",
  "Algoritmo simplex validado com problema proposto pelo professor no dia da apresentação.",
  "Divisão de tarefas por integrante e evidências de evolução contínua.",
];

const ProjectReport = () => {
  return (
    <main className="min-h-screen px-6 py-8 lg:px-10">
      <section className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 mb-8">
          <div className="rounded-3xl bg-white border border-slate-200 p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-700 mb-3">Central de entrega</p>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-3">Checklist do projeto final</h1>
            <p className="text-slate-500 leading-relaxed max-w-3xl">
              Uma tela de apoio para a equipe acompanhar o que será demonstrado no seminário e manter o frontend alinhado com os
              critérios de avaliação do trabalho de Pesquisa Operacional.
            </p>
          </div>

          <div className="rounded-3xl bg-purple-800 p-6 text-white shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <FiCalendar size={24} />
            </div>
            <p className="text-sm text-purple-200">Data limite final</p>
            <p className="text-4xl font-bold mt-1">03/07/2026</p>
            <p className="text-sm text-purple-100 mt-2">sexta-feira · sem extrapolação de prazo</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[0.9fr_1.1fr] gap-6">
          <article className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-700"><FiClipboard size={20} /></div>
              <h2 className="text-xl font-bold text-slate-900">Linha do tempo</h2>
            </div>
            <div className="space-y-3">
              {checkpoints.map((checkpoint) => (
                <div key={checkpoint.date} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-bold text-slate-900">{checkpoint.date}</p>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-purple-700 border border-purple-100">
                      {checkpoint.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{checkpoint.title}</p>
                </div>
              ))}
            </div>
          </article>

          <div className="space-y-6">
            <article className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="rounded-xl bg-green-50 p-3 text-green-700"><FiCheckCircle size={20} /></div>
                <h2 className="text-xl font-bold text-slate-900">Itens da demonstração</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {deliverables.map((item) => (
                  <div key={item} className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600 leading-relaxed">
                    {item}
                  </div>
                ))}
              </div>
            </article>

            <article className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl bg-purple-50 p-4 border border-purple-100">
                  <FiUsers className="text-purple-700 mb-3" size={22} />
                  <p className="font-bold text-slate-900">Equipe</p>
                  <p className="text-sm text-slate-500 mt-1">Frontend, UI/UX, backend e apresentação oral.</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-4 border border-amber-100">
                  <FiFileText className="text-amber-700 mb-3" size={22} />
                  <p className="font-bold text-slate-900">Documentação</p>
                  <p className="text-sm text-slate-500 mt-1">Metodologia e resultados ficam navegáveis no sistema.</p>
                </div>
                <div className="rounded-xl bg-slate-900 p-4 text-white">
                  <p className="font-bold">Próximo passo</p>
                  <p className="text-sm text-slate-300 mt-1 mb-4">Executar os modelos e capturar prints para os slides.</p>
                  <Link to="/examples" className="text-sm font-bold text-purple-200 hover:text-white">
                    Abrir modelos →
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProjectReport;
