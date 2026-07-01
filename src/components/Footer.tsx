const Footer = () => {
    return (
        <footer className='border-t border-slate-200 bg-white px-4 py-8 sm:px-6 lg:px-8'>
            <div className='mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 sm:items-start'>
                <div className='flex flex-col items-center text-center sm:items-start sm:text-left'>
                    <h1 className='mb-3 font-bold text-slate-900'>Quinta-Feira</h1>
                    <img src='/logo.png' alt='Logo Quinta-Feira' className='w-20 sm:w-24' />
                </div>

                <div className='flex flex-col items-center gap-2 text-center text-slate-500 sm:items-end sm:text-right'>
                    <h1 className='mb-2 font-bold text-slate-900'>Links Rápidos</h1>
                    <a href="#home" className='transition-colors hover:text-purple-800'>Início</a>
                    <a href="#resources" className='transition-colors hover:text-purple-800'>Recursos</a>
                    <a href="#about" className='transition-colors hover:text-purple-800'>Sobre</a>
                    <a href="#squad" className='transition-colors hover:text-purple-800'>Equipe</a>
                </div>
            </div>

            <div className='mx-auto mt-8 max-w-7xl border-t border-slate-100 pt-5 text-center text-xs text-slate-500 sm:text-sm'>
                <p>&copy; Quinta-Feira. Todos os direitos reservados.</p>
            </div>
        </footer>
    );
};

export default Footer;
