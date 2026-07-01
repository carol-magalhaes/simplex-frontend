import { Link } from "react-router";
import { BsArrowUpRight } from "react-icons/bs";
import { FiBookOpen, FiFileText, FiTarget } from "react-icons/fi";
import { MdAutoGraph, MdOutlineTableChart } from "react-icons/md";

const featureCards = [
  {
    to: "/solver",
    title: "Resolver agora",
    eyebrow: "Solver principal",
    desc: "Entrada do modelo, tableau, gráfico, dual e solução inteira candidata.",
    icon: MdOutlineTableChart,
    dark: true,
  },
  {
    to: "/examples",
    title: "Modelos de teste",
    eyebrow: "Validação",
    desc: "Radioterápico, produção, múltipla, inteira e minimização.",
    icon: MdAutoGraph,
    dark: false,
  },
  {
    to: "/methodology",
    title: "Metodologia",
    eyebrow: "Seminário",
    desc: "Roteiro visual para explicar o método simplex passo a passo.",
    icon: FiBookOpen,
    dark: false,
  },
];

const Dashboard = () => {
  return (
    <main className="min-h-screen px-6 py-8 lg:px-10">
      <section className="max-w-6xl mx-auto">
        <div className="mb-10 rounded-3xl bg-white border border-slate-200 p-8 shadow-sm overflow-hidden relative">
          <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-purple-100 blur-3xl translate-x-20 -translate-y-20" />
          <div className="relative max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-purple-700 uppercase mb-4">
              Pesquisa Operacional · UNIMONTES
            </p>
            <h1 className="text-5xl font-bold text-slate-900 leading-[1.08] mb-5">
              Método Simplex<br />
              <span className="text-slate-300">em forma tabular.</span>
            </h1>
            <p className="text-slate-500 text-lg max-w-2xl leading-relaxed">
              Área de trabalho do projeto Quinta-Feira: execute problemas, acompanhe iterações, visualize a região viável e prepare a demonstração final.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
          {featureCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.to} to={card.to} className="group block">
                <article
                  className={`h-full rounded-2xl p-6 shadow-sm border transition-all duration-200 group-hover:-translate-y-1 ${
                    card.dark
                      ? "bg-slate-900 border-slate-900 text-white group-hover:bg-purple-950"
                      : "bg-white border-slate-200 text-slate-900 group-hover:border-purple-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 mb-8">
                    <div className={card.dark ? "text-purple-200" : "text-purple-700"}>
                      <p className="text-xs uppercase tracking-[0.18em] font-semibold">{card.eyebrow}</p>
                    </div>
                    <div className={`rounded-xl p-3 ${card.dark ? "bg-white/10 text-white" : "bg-purple-50 text-purple-700"}`}>
                      <Icon size={22} />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold mb-2">{card.title}</h2>
                  <p className={card.dark ? "text-slate-300 text-sm leading-relaxed" : "text-slate-500 text-sm leading-relaxed"}>
                    {card.desc}
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold">
                    Abrir <BsArrowUpRight size={14} />
                  </div>
                </article>
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-slate-200 rounded-2xl overflow-hidden border border-slate-200">
            {[
              {
                num: "01",
                title: "Tableau",
                desc: "Cada iteração detalhada com destaque automático do elemento pivô.",
              },
              {
                num: "02",
                title: "Região Viável",
                desc: "Gráfico SVG com vértices, curvas de nível e ponto ótimo identificado.",
              },
              {
                num: "03",
                title: "Dual e Inteira",
                desc: "Preços-sombra e busca por solução inteira candidata no próprio resultado.",
              },
            ].map((item) => (
              <div key={item.num} className="bg-white px-7 py-8">
                <p className="text-xs font-bold text-slate-300 mb-4">{item.num}</p>
                <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <Link to="/report" className="group rounded-2xl bg-purple-800 p-6 text-white shadow-sm transition-all hover:bg-purple-700">
            <FiFileText size={26} className="mb-5 text-purple-200" />
            <p className="text-sm text-purple-200">Entrega final</p>
            <h2 className="text-3xl font-bold mt-1">03/07/2026</h2>
            <p className="text-sm text-purple-100 mt-3 leading-relaxed">
              Checklist de slides, algoritmo, documentação e critérios avaliativos.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm font-bold">
              Ver checklist <BsArrowUpRight size={14} />
            </div>
          </Link>
        </div>

        <div className="mt-8 flex items-center gap-2 text-xs text-slate-400 justify-center">
          <FiTarget size={14} />
          Sistemas de Informação · Pesquisa Operacional · Prof. Lenir Jr.
        </div>
      </section>
    </main>
  );
};

export default Dashboard;
