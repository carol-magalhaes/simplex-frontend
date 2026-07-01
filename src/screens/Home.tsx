import { Link } from 'react-router'
import Button from '../components/Button'

export const Home = () => {
    return (
       <section id="home" className='px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20'>
            <div className='mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14'>
                <div className='text-center lg:text-left'>
                    <p className='mb-4 text-xs font-bold uppercase tracking-[0.22em] text-purple-700 sm:text-sm'>Simplex · Pesquisa Operacional</p>
                    <h1 className='text-4xl font-bold leading-tight text-slate-900 sm:text-5xl lg:text-6xl'>
                        Otimização Linear
                        <br />
                        <span className='text-purple-800'>Inteligente</span>
                    </h1>
                    <p className='mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0'>
                        Resolva problemas de programação linear com o Método Simplex. Visualize tableaus, gráficos de viabilidade e soluções ótimas em tempo real.
                    </p>
                    <div className='mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start'>
                        <Link to='/solver' className='sm:inline-flex'>
                            <Button label='Começar Agora' className='w-full sm:w-auto' />
                        </Link>
                        <a href='#resources' className='inline-flex items-center justify-center rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:border-purple-200 hover:bg-purple-50 hover:text-purple-800 sm:text-base'>
                            Ver recursos
                        </a>
                    </div>
                </div>

                <div className='mx-auto w-full max-w-2xl rounded-3xl border border-slate-200 bg-slate-100 p-2 shadow-sm lg:max-w-none'>
                   <img src='/banner.webp' alt='Visualização do sistema Quinta-Feira' className='aspect-video w-full rounded-2xl object-cover'/>
                </div>
            </div>
        </section>
    )
}
