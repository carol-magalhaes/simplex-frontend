import { Link } from 'react-router'
import Button from './Button'

export const HeaderLandingPage = () => {
    return (
        <header className='sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur'>
            <div className='mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8'>
                <div className='flex items-center justify-between gap-4'>
                    <a href='#home' className='flex min-w-0 items-center gap-2 sm:gap-3'>
                        <img src='/logo.png' alt='Logo Quinta-Feira' className='h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14' />
                        <h1 className='truncate text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl'>Quinta-Feira</h1>
                    </a>

                    <Link to="/login" className='shrink-0 lg:hidden'>
                        <Button label='Iniciar' className='px-4 py-2 text-sm' />
                    </Link>
                </div>

                <nav className='flex items-center gap-2 overflow-x-auto pb-1 text-sm sm:justify-center sm:gap-4 lg:overflow-visible lg:pb-0'>
                    <a href='#resources' className='shrink-0 rounded-full px-3 py-2 text-slate-500 transition-colors hover:bg-purple-50 hover:text-purple-700'>Recursos</a>
                    <a href='#about' className='shrink-0 rounded-full px-3 py-2 text-slate-500 transition-colors hover:bg-purple-50 hover:text-purple-700'>Sobre</a>
                    <a href='#squad' className='shrink-0 rounded-full px-3 py-2 text-slate-500 transition-colors hover:bg-purple-50 hover:text-purple-700'>Equipe</a>
                    <Link to="/login" className='hidden lg:block'>
                        <Button label='Iniciar' />
                    </Link>
                </nav>
            </div>
        </header>
    )
}
