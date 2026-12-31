import React, { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import {useAppContext, CHAT_COST, IMAGE_COST} from '../context/AppContext'
import {assets} from '../assets/assets'
import Message from '../components/Message'

const MAX_CHARS = 2000
const SUGGESTIONS = ['Explain photosynthesis in simple words','Write a short poem about the sea','Give me 3 study tips for exams','Summarise how the web works']
const STYLES = {Gradient:['#7c3aed','#2563eb'],Sunset:['#f97316','#db2777'],Ocean:['#06b6d4','#2563eb'],Forest:['#16a34a','#0d9488']}
const SIZES = {Square:[1024,1024],Wide:[1280,720],Tall:[720,1280]}

const demoReply = (prompt) => {
  const topic = prompt.length > 80 ? prompt.slice(0,80)+'...' : prompt
  return '## Demo preview reply\n\nThis is a **placeholder response** shown until a real API is connected. You asked:\n\n> '+topic+'\n\n- This text is generated locally in your browser.\n- Nothing was sent to a server.\n- Connect an API later to replace this demo logic.'
}

const placeholderImage = (prompt, style, size) => {
  const dims = SIZES[size] || SIZES.Square
  const w = dims[0]; const h = dims[1]
  const colors = STYLES[style] || STYLES.Gradient
  let seed = 0
  for (let i=0;i<prompt.length;i++) seed = (seed*31+prompt.charCodeAt(i))%997
  const cx = 180+(seed%(Math.max(1,w-360)))
  const cy = 160+(seed%(Math.max(1,h-320)))
  const label = prompt.replace(/[<>&\"]/g,'').slice(0,60)
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='"+w+"' height='"+h+"'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='"+colors[0]+"'/><stop offset='1' stop-color='"+colors[1]+"'/></linearGradient></defs><rect width='100%' height='100%' fill='url(#g)'/><circle cx='"+cx+"' cy='"+cy+"' r='"+Math.round(w/5)+"' fill='white' fill-opacity='0.25'/><circle cx='"+(w-cx)+"' cy='"+(h-cy)+"' r='"+Math.round(w/8)+"' fill='white' fill-opacity='0.18'/><text x='50%' y='52%' font-family='sans-serif' font-size='42' fill='white' text-anchor='middle'>"+label+"</text><text x='50%' y='60%' font-family='sans-serif' font-size='22' fill='white' fill-opacity='0.8' text-anchor='middle'>PaidGPT demo placeholder</text></svg>"
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}

const Chatbox = () => {
    const {selectedChat, theme, credits, spendCredits, setCredits, createChat, updateChatMessages, addGeneratedImage} = useAppContext();
    const location = useLocation()
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [prompt, setPrompt] = useState('');
    const [mode, setMode] = useState(location.state?.mode === 'image' ? 'image' : 'text');
    const [isPublished, setIsPublished] = useState(false);
    const [style, setStyle] = useState('Gradient');
    const [size, setSize] = useState('Square');
    const [error, setError] = useState('');
    const bottomRef = useRef(null);

    useEffect(()=>{ if(location.state?.mode) setMode(location.state.mode) },[location.state])
    useEffect(()=>{ setMessages(selectedChat?.messages || []) },[selectedChat])
    useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:'smooth',block:'end'}) },[messages,loading])

    const sendPrompt = async (raw) => {
        const text = (raw ?? prompt).trim()
        if (loading) return
        if (!text) { setError('Please type a message first.'); return }
        const cost = mode === 'image' ? IMAGE_COST : CHAT_COST
        if (credits < cost) { setError('Not enough demo credits. Chat costs '+CHAT_COST+', images cost '+IMAGE_COST+'. Use the demo top-up in the sidebar.'); return }
        // Credits are updated from the server response below.
        setError('')
        let chatId = selectedChat?._id
        let base = selectedChat?.messages || messages
        if (!chatId) { const created = createChat(); chatId = created._id; base = [] }
        const next = [...base, {role:'user', content:text, timestamp:Date.now()}]
        setMessages(next); updateChatMessages(chatId, next); setPrompt(''); setLoading(true)
        ;(async () => { let content; try { const endpoint = mode === 'image' ? '/api/image' : '/api/chat'; const payload = mode === 'image' ? { prompt: text, style, size } : { message: text }; const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.error || 'Server returned an error.'); content = mode === 'image' ? data.imageUrl : data.reply; if (!content) throw new Error('Server response was incomplete.'); if (typeof data.creditsRemaining === 'number') setCredits(data.creditsRemaining); } catch (err) { setError('Server is offline or unreachable. Showing the demo fallback reply instead - start the server (see README) to use the real API.'); }
            // content is declared at the top of the async block above
            if (mode === 'image') {
                content = content || placeholderImage(text, style, size)
                addGeneratedImage({id:'img-'+Date.now(), prompt:text, style, size, image:content, createdAt:Date.now()})
            } else { content = content || demoReply(text) }
            const withReply = [...next, {role:'model', content, timestamp:Date.now(), isImage: mode==='image'}]
            setMessages(withReply); updateChatMessages(chatId, withReply); setLoading(false)
        })()
    }
    const onSubmit = (e) => { e.preventDefault(); sendPrompt(prompt) }

    return (
        <div className='flex flex-1 flex-col justify-between m-5 md:m-10 xl:mx-30 max-md:mt-14 2xl:pr-40 min-w-0'>
            <div className='flex-1 mb-5 overflow-y-scroll min-h-0'>
                {messages.length === 0 ? (
                    <div className='flex flex-col items-center justify-center h-full text-center px-4'>
                        <img src={theme === 'dark' ? assets.logo_full : assets.logo_full_dark} alt='PaidGPT' className='w-full max-w-sm'/>
                        <p className='text-2xl md:text-3xl text-gray-500 dark:text-white/80 font-medium mt-4'>Ask me anything</p>
                        <p className='text-sm text-gray-400 dark:text-white/50 mt-1'>Demo preview — replies are placeholders until an API is connected.</p>
                        <div className='flex flex-wrap justify-center gap-2 mt-5 max-w-xl'>
                            {SUGGESTIONS.map((s)=>(
                                <button key={s} type='button' disabled={loading} onClick={()=>sendPrompt(s)} className='text-xs md:text-sm px-3 py-2 rounded-full border border-purple-300/60 dark:border-purple-400/40 hover:bg-purple-100/60 dark:hover:bg-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50'>{s}</button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className='mx-auto w-full max-w-4xl'>
                        {messages.map((message,index)=>(<Message key={index} message={message}/>))}
                        {loading && (<div className='inline-flex items-center gap-2 p-3 px-4 bg-primary/20 dark:bg-[#57317C]/30 border border-[#80609F]/30 rounded-md my-4' aria-label='Demo reply loading'><span className='text-sm dark:text-primary'>Demo reply loading</span><span className='flex gap-1'><span className='w-2 h-2 rounded-full bg-purple-500 animate-bounce'></span><span className='w-2 h-2 rounded-full bg-purple-500 animate-bounce'></span><span className='w-2 h-2 rounded-full bg-purple-500 animate-bounce'></span></span></div>)}
                        <div ref={bottomRef}></div>
                    </div>
                )}
            </div>
            <div className='mx-auto w-full max-w-4xl'>
                <div className='flex flex-wrap items-center gap-2 mb-3'>
                    <div className='flex bg-gray-100 dark:bg-[#57317C]/30 p-1 rounded-full'>
                        <button type='button' onClick={()=>setMode('text')} aria-pressed={mode==='text'} className={mode==='text' ? 'px-4 py-1.5 rounded-full bg-white dark:bg-[#57317C] shadow text-sm focus:outline-none focus:ring-2 focus:ring-purple-500' : 'px-4 py-1.5 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-purple-500'}>Text</button>
                        <button type='button' onClick={()=>setMode('image')} aria-pressed={mode==='image'} className={mode==='image' ? 'px-4 py-1.5 rounded-full bg-white dark:bg-[#57317C] shadow text-sm focus:outline-none focus:ring-2 focus:ring-purple-500' : 'px-4 py-1.5 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-purple-500'}>Image</button>
                    </div>
                    {mode === 'image' && (<>
                        <label className='text-xs text-gray-500 dark:text-white/60' htmlFor='image-style'>Style</label>
                        <select id='image-style' value={style} onChange={(e)=>setStyle(e.target.value)} className='text-sm rounded-md border border-gray-300 dark:border-purple-400/40 bg-white dark:bg-[#57317C]/30 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500'><option>Gradient</option><option>Sunset</option><option>Ocean</option><option>Forest</option></select>
                        <label className='text-xs text-gray-500 dark:text-white/60' htmlFor='image-size'>Size</label>
                        <select id='image-size' value={size} onChange={(e)=>setSize(e.target.value)} className='text-sm rounded-md border border-gray-300 dark:border-purple-400/40 bg-white dark:bg-[#57317C]/30 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500'><option>Square</option><option>Wide</option><option>Tall</option></select>
                        <label className='flex items-center gap-1 text-xs text-gray-500 dark:text-white/60'><input type='checkbox' checked={isPublished} onChange={(e)=>setIsPublished(e.target.checked)} className='accent-purple-600'/>Publish</label>
                    </>)}
                    <span className='ml-auto text-xs text-gray-400 dark:text-white/50'>{credits} demo credits</span>
                </div>
                {error && <p role='alert' className='mb-2 text-sm text-red-600 dark:text-red-300'>{error}</p>}
                <form onSubmit={onSubmit} className='bg-primary/20 dark:bg-[#57317C]/30 border border-primary dark:border-[#80609F]/30 rounded-full pl-4'>
                    <div className='flex items-center gap-3'>
                        <input onChange={(e)=>setPrompt(e.target.value)} value={prompt} type='text' maxLength={MAX_CHARS} aria-label={mode==='image' ? 'Image prompt' : 'Chat message'} placeholder={mode==='image' ? 'Describe the placeholder image...' : 'Message PaidGPT...'} className='flex-1 min-w-0 outline-none bg-transparent py-3 text-gray-600 dark:text-white placeholder-gray-500 text-sm' required/>
                        <span className='text-[11px] text-gray-400 dark:text-white/40 hidden sm:block'>{prompt.length}/{MAX_CHARS}</span>
                        <button type='submit' disabled={loading || !prompt.trim()} aria-label={mode==='image' ? 'Generate image' : 'Send message'} className='bg-primary hover:bg-purple-600 text-white size-9 rounded-full flex justify-center items-center disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-purple-300 mr-1'>{loading ? <span className='w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin'></span> : <img src={assets.send_icon} alt='' className='w-4 h-4'/>}</button>
                    </div>
                </form>
                <p className='text-center text-xs text-gray-400 dark:text-white/40 mt-2 px-2'>Demo preview only: chat costs {CHAT_COST} credit, images cost {IMAGE_COST} credits. Replies are local placeholders until an API is connected.</p>
            </div>
        </div>
    )
}
export default Chatbox
