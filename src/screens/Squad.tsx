import { CardImage } from '../components/CardImage'

const Squad = () => {
  return (
   <section id="squad" className='px-4 py-12 sm:px-6 sm:py-16 lg:px-8'>
        <div className='mx-auto max-w-7xl'>
            <div className='mx-auto max-w-3xl text-center'>
                <h1 className='text-3xl font-bold text-slate-900 sm:text-4xl'>Equipe</h1>
                <p className='mt-3 text-base text-slate-600 sm:text-lg'>Integrantes e responsabilidades principais no desenvolvimento do projeto.</p>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <CardImage name="Ana Carolina Magalhães" roles="Frontend" image="/perfil_carol.jpg"/>
                <CardImage name="Késia Priscilla Bomfim" roles="UI/UX" image="/perfil_kesia.jpeg"/>
                <CardImage name="Pedro Lucas" roles="Backend" image='/perfil_pedro.jpeg'/>
                <CardImage name="Samuel Nascimento Focas" roles="Backend" image='/perfil_samuel.jpeg'/>
            </div>
        </div>
   </section>
  )
}

export default Squad
