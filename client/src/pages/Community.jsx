import React from 'react'
import { useAppContext } from '../context/AppContext'

// Demo gallery: shows placeholder images generated locally on this device.
const Community = () => {
    const {generatedImages, deleteGeneratedImage, navigate} = useAppContext()
    return (
        <div className='flex-1 h-full flex flex-col gap-4 p-5 md:p-10 overflow-y-scroll min-w-0'>
            <div className='mx-auto w-full max-w-5xl'>
                <h1 className='text-2xl font-medium'>Community Images</h1>
                <p className='text-sm text-gray-500 dark:text-white/60 mt-1'>Demo gallery of placeholder artwork generated in this browser. Nothing here was uploaded.</p>
            </div>
            {generatedImages.length === 0 ? (
                <div className='mx-auto w-full max-w-5xl border border-dashed border-purple-300/60 dark:border-purple-400/40 rounded-lg p-8 text-center'>
                    <p className='text-gray-500 dark:text-white/60'>No images yet. Generate a placeholder image to see it here.</p>
                    <button type='button' onClick={()=>navigate('/', {state:{mode:'image'}})} className='mt-4 px-4 py-2 rounded-md text-white bg-gradient-to-r from-[#A456F7] to-[#3D81F6] text-sm focus:outline-none focus:ring-2 focus:ring-purple-500'>Create an image</button>
                </div>
            ) : (
                <div className='mx-auto w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                    {generatedImages.map((img)=>(
                        <div key={img.id} className='border border-[#80609F]/30 rounded-lg overflow-hidden bg-white/40 dark:bg-[#57317C]/20'>
                            <img src={img.image} alt={img.prompt} className='w-full aspect-square object-cover'/>
                            <div className='p-3'>
                                <p className='text-sm truncate' title={img.prompt}>{img.prompt}</p>
                                <p className='text-xs text-gray-400 mt-1'>{img.style} · {img.size}</p>
                                <div className='flex gap-2 mt-3'>
                                    <a href={img.image} download='paidgpt-placeholder.svg' className='text-xs px-3 py-1.5 rounded border border-purple-300/60 dark:border-purple-400/40 hover:bg-purple-100/60 dark:hover:bg-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500'>Download</a>
                                    <button type='button' onClick={()=>deleteGeneratedImage(img.id)} aria-label='Delete image' className='text-xs px-3 py-1.5 rounded border border-gray-300 dark:border-white/20 hover:bg-gray-100 dark:hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500'>Delete</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
export default Community
