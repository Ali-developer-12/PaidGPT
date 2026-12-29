import React from 'react'
import { useAppContext, CHAT_COST, IMAGE_COST, STARTING_CREDITS } from '../context/AppContext'
import { assets } from '../assets/assets'

const Credits = () => {
    const {credits, resetDemoCredits, navigate} = useAppContext()
    return (
        <div className='flex-1 h-full flex flex-col gap-4 p-5 md:p-10 overflow-y-scroll min-w-0'>
            <div className='mx-auto w-full max-w-3xl'>
                <h1 className='text-2xl font-medium'>Credits</h1>
                <p className='text-sm text-gray-500 dark:text-white/60 mt-1'>Demo balance only — no real payments are taken in this frontend.</p>
                <div className='mt-6 border border-[#80609F]/30 rounded-lg p-6 bg-white/40 dark:bg-[#57317C]/20'>
                    <div className='flex items-center gap-3'>
                        <img src={assets.diamond_icon} alt='' className='w-8'/>
                        <p className='text-3xl font-medium'>{credits} <span className='text-base text-gray-500 dark:text-white/60'>demo credits</span></p>
                    </div>
                    <ul className='mt-4 text-sm space-y-1 text-gray-600 dark:text-white/70'>
                        <li>Chat message: {CHAT_COST} credit</li>
                        <li>Image generation: {IMAGE_COST} credits</li>
                        <li>Starting balance: {STARTING_CREDITS} credits, saved in this browser</li>
                    </ul>
                    <div className='flex flex-wrap gap-2 mt-6'>
                        <button type='button' onClick={()=>resetDemoCredits()} className='px-4 py-2 rounded-md text-white bg-gradient-to-r from-[#A456F7] to-[#3D81F6] text-sm focus:outline-none focus:ring-2 focus:ring-purple-500'>Demo top-up: reset to {STARTING_CREDITS}</button>
                        <button type='button' onClick={()=>navigate('/')} className='px-4 py-2 rounded-md border border-purple-300/60 dark:border-purple-400/40 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500'>Back to chat</button>
                    </div>
                    {credits < IMAGE_COST && <p role='alert' className='mt-4 text-sm text-red-600 dark:text-red-300'>You do not have enough credits for an image yet. Use the demo top-up above.</p>}
                </div>
            </div>
        </div>
    )
}
export default Credits
