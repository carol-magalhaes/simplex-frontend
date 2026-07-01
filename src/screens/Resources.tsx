import { BsGraphUpArrow } from "react-icons/bs";
import Card from "../components/Card";
import { MdAutoGraph } from "react-icons/md";
import { CiCalculator1 } from "react-icons/ci";

export const Resources = () => {
    return (
        <section id="resources" className='px-4 py-12 sm:px-6 sm:py-16 lg:px-8'>
            <div className='mx-auto max-w-7xl'>
                <div className='mx-auto max-w-3xl text-center'>
                    <h1 className='text-3xl font-bold text-slate-800 sm:text-4xl'>Recursos Principais</h1>
                    <p className='mt-3 text-base leading-relaxed text-slate-600 sm:text-lg'>
                        Tudo que você precisa para dominar o Método Simplex com uma interface moderna e intuitiva.
                    </p>
                </div>
                <div className='mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'>
                    <Card icon={BsGraphUpArrow} name="Tableau Simplex" description="Visualize cada iteração do algoritmo com destaque automático de pivôs e operações de linha."/>
                    <Card icon={MdAutoGraph} name="Gráficos Interativos" description="Explore a região de viabilidade, curvas de nível e identifique a solução ótima graficamente."/>
                    <Card icon={CiCalculator1} name="Soluções Especiais" description="Detecte soluções múltiplas, inteiras, degeneradas e explore a dualidade."/>
                </div>
            </div>
        </section>
    )
}
