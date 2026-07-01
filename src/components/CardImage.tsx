interface CardImageProps {
    image?: string,
    name: string,
    roles: string
}

export const CardImage = ({ image, name, roles }: CardImageProps) => {
    return (
        <article className='flex h-full flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-purple-200 hover:shadow-md'>
            <img src={image} alt={`Foto de ${name}`} className='h-32 w-32 rounded-full border-2 border-purple-800 object-cover shadow-md sm:h-40 sm:w-40 lg:h-44 lg:w-44' />
            <div className='mt-4'>
                <h1 className='font-bold leading-snug text-slate-800'>{name}</h1>
                <p className='mt-1 text-sm text-slate-600'>{roles}</p>
            </div>
        </article>
    )
}
