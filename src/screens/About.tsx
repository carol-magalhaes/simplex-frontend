export const About = () => {
    return (
        <section id="about" className='px-4 py-12 sm:px-6 sm:py-16 lg:px-8'>
            <div className='mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10'>
                <h1 className='mb-5 text-center text-3xl font-bold text-slate-900 sm:text-4xl'>Sobre</h1>
                <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
                    Esse projeto consiste no desenvolvimento de um sistema web interativo para resolução de problemas de Programação Linear utilizando o Método Simplex.
                    A aplicação será capaz de calcular soluções ótimas de forma algébrica e gráfica, exibindo região de viabilidade, curvas de nível e diferentes tipos
                    de soluções. Além do foco matemático, o sistema prioriza uma interface moderna, intuitiva e acessível, unindo otimização matemática,
                    desenvolvimento web e experiência do usuário em uma solução prática e didática. O projeto foi desenvolvido para a disciplina de Pesquisa
                    Operacional da Universidade Estadual de Montes Claros, vinculada ao curso de Sistemas de Informação.
                </p>
            </div>
        </section>
    )
}
