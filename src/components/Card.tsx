import type { IconType } from 'react-icons';

interface CardProps {
    name: string,
    description: string,
    icon: IconType
}

const Card = ({ name, description, icon: Icon }: CardProps) => {
    return (
        <article className='h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-purple-200 hover:shadow-md sm:p-6'>
            <div className='mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-700 text-white'>
                <Icon size={22} />
            </div>
            <h2 className='text-xl font-bold text-slate-900 sm:text-2xl'>{name}</h2>
            <p className='mt-3 text-sm leading-relaxed text-slate-600 sm:text-base'>{description}</p>
        </article>
    )
}

export default Card
