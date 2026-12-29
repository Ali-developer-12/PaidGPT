import React, { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import {assets} from '../assets/assets'
import moment from 'moment'

const Sidebar = ({isMenuOpen, setIsMenuOpen}) => {
    const {chats, setSelectedChat, theme, setTheme, user, navigate, credits, createChat, deleteChat, resetDemoCredits} = useAppContext()
    const [search, setSearch] = useState('')
    const visibleChats = chats.filter(chat => (chat.name || '').toLowerCase().includes(search.toLowerCase()))

    const handleNewChat = () => { createChat(); navigate('/'); setIsMenuOpen(false) }
    const handleSelectChat = (chat) => { setSelectedChat(chat); navigate('/'); setIsMenuOpen(false) }
    const handleDeleteChat = (e, chatId) => { e.stopPropagation(); deleteChat(chatId) }

    return (
        <div className={`flex flex-col h-screen min-w-72 p-5 bg-white dark:bg-transparent border-r border-[#80609F]/30 backdrop-blur-3xl transition-all duration-500 max-md:absolute left-0 z-50 ${!isMenuOpen && 'max-md:-translate-x-full'}`}>
            <img src={theme === 'dark' ? assets.logo_full : assets.logo_full_dark} alt='PaidGPT logo' className='w-full max-w-48'/>
            <button type='button' onClick={handleNewChat} aria-label='Start a new chat' className='flex justify-center items-center w-full py-2 mt-10 text-white bg-gradient-to-r from-[#A456F7] to-[#3D81F6] text-sm rounded-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500'>
                <span className='mr-2 text-xl'>+</span> New Chat
            </button>
            <div className='flex items-center gap-2 p-3 mt-4 border border-gray-400 dark:border-white/20 rounded-md'>
                <img src={assets.search_icon} alt='' className='w-4 not-dark:invert'/>
                <input onChange={(e)=>setSearch(e.target.value)} value={search} type='text' placeholder='Search conversations' aria-label='Search conversations' className='flex-1 min-w-0 text-xs outline-none bg-transparent'/>
            </div>
            {visibleChats.length>0 && <p className='mt-4 text-sm'>Recent Chats</p>}
            <div className='flex-1 overflow-y-scroll mt-3 text-sm space-y-3 min-h-0'>
                {visibleChats.map((chat)=>(<div key={chat._id} onClick={()=>handleSelectChat(chat)} className='p-2 px-4 rounded-md cursor-pointer flex justify-between items-center gap-2 group hover:bg-gray-500/10 dark:hover:bg-[#a456f714] focus:outline-none focus:ring-2 focus:ring-purple-500' role='button' tabIndex={0} aria-label={'Open chat '+(chat.name||'New chat')} onKeyDown={(e)=>{ if(e.key==='Enter'){ handleSelectChat(chat) } }}>
                    <div className='flex gap-2 items-center min-w-0'>
                        <img src={assets.chat_icon} alt='' className='w-4'/>
                        <p className='flex-1 max-w-36 truncate'>{chat.name}</p>
                    </div>
                    <button type='button' onClick={(e)=>handleDeleteChat(e, chat._id)} aria-label={'Delete chat '+(chat.name||'New chat')} className='opacity-60 hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-purple-500 rounded p-1'>
                        <img src={assets.bin_icon} alt='' className='w-4'/>
                    </button>
                    <p className='text-xs text-gray-500 dark:text-[#B1A6C0]'>{moment(chat.createdAt).fromNow()}</p>
                </div>))}
                {visibleChats.length===0 && <p className='text-xs text-gray-400 px-2'>No chats found. Start a new chat to begin.</p>}
            </div>
            <div onClick={()=>{navigate('/credits'); setIsMenuOpen(false)}} className='flex items-center gap-2 p-3 mt-4 border border-gray-400 dark:border-white/20 rounded-md cursor-pointer hover:bg-gray-500/10 dark:hover:bg-[#a456f714]'>
                <img src={assets.diamond_icon} alt='' className='w-5'/>
                <div className='flex-1 min-w-0'>
                    <p className='text-sm'>Credits : <span className='text-sm text-violet-500 dark:text-[#B1A6C0]'>{credits ?? user?.credits ?? 0}</span></p>
                    <p className='text-xs text-gray-400 truncate'>Get more credits</p>
                </div>
            </div>
            <button type='button' onClick={()=>resetDemoCredits()} className='mt-2 text-xs px-3 py-2 rounded-md border border-purple-300/60 dark:border-purple-400/40 hover:bg-purple-100/60 dark:hover:bg-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500'>Demo top-up: reset to 20 credits</button>
            <div onClick={()=>navigate('/community')} className='flex items-center gap-2 p-3 mt-4 border border-gray-400 dark:border-white/20 rounded-md cursor-pointer hover:bg-gray-500/10 dark:hover:bg-[#a456f714]'>
                <img src={assets.gallery_icon} alt='' className='w-5'/>
                <div className='flex-1 text-sm'>Community Images</div>
                <img src={assets.arrow_icon} alt='' className='w-4'/>
            </div>
            <div onClick={()=>{navigate('/', {state:{mode:'image'}}); setIsMenuOpen(false)}} className='flex items-center gap-2 p-3 mt-2 border border-gray-400 dark:border-white/20 rounded-md cursor-pointer hover:bg-gray-500/10 dark:hover:bg-[#a456f714]' role='button' tabIndex={0} aria-label='Create an image' onKeyDown={(e)=>{ if(e.key==='Enter'){ navigate('/', {state:{mode:'image'}}) } }}>
                <img src={assets.logo_icon} alt='' className='w-5'/>
                <div className='flex-1 text-sm'>Create Image</div>
                <img src={assets.arrow_icon} alt='' className='w-4'/>
            </div>
            <div className='flex items-center justify-between gap-2 p-3 mt-2 border border-gray-400 dark:border-white/20 rounded-md'>
                <div className='flex items-center gap-2 min-w-0'>
                    <img src={assets.user_icon} alt='' className='w-7 rounded-full'/>
                    <div className='truncate'><p className='text-sm truncate'>{user?.name}</p><p className='text-xs text-gray-500 dark:text-[#B1A6C0] truncate'>See plan details</p></div>
                </div>
                <img onClick={()=>setTheme(theme === 'dark' ? 'light' : 'dark')} src={theme === 'dark' ? assets.sun_icon : assets.moon_icon} alt={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} role='button' tabIndex={0} aria-label='Toggle theme' className='w-5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-full' onKeyDown={(e)=>{ if(e.key==='Enter'){ setTheme(theme === 'dark' ? 'light' : 'dark') } }}/>
            </div>
        </div>
    )
}
export default Sidebar
