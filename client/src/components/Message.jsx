import React, { useEffect, useState } from 'react'
import {assets} from '../assets/assets'
import moment from 'moment'
import Markdown from 'react-markdown'
import Prism from 'prismjs'

const Message = ({message}) => {
    const [copied, setCopied] = useState(false)
    useEffect(()=>{ Prism.highlightAll() },[message.content])

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(message.content)
            setCopied(true)
            setTimeout(()=>setCopied(false), 2000)
        } catch {
            setCopied(false)
        }
    }

    return (
        <div>
            {message.role === 'user' ? (
                <div className='flex items-start justify-end my-4 gap-2'>
                    <div className='flex flex-col gap-2 p-2 px-4 bg-slate-50 dark:bg-[#57317C]/30 border border-[#80609F]/30 rounded-md max-w-2xl'>
                        <p className='text-sm dark:text-primary whitespace-pre-wrap break-words'>{message.content}</p>
                        <span className='text-xs text-gray-400 dark:text-[#B1A6C0]'>{moment(message.timestamp).fromNow()}</span>
                    </div>
                    <img src={assets.user_icon} alt='' className='w-8 rounded-full'/>
                </div>
            ) : (
                <div className='inline-flex flex-col gap-2 p-2 px-4 max-w-2xl bg-primary/20 dark:bg-[#57317C]/30 border border-[#80609F]/30 rounded-md my-4'>
                    <div className='flex items-center gap-2'>
                        <img src={assets.logo_icon} alt='' className='w-6 rounded-sm'/>
                        <span className='text-[11px] uppercase tracking-wide text-gray-500 dark:text-[#B1A6C0]'>Demo preview</span>
                    </div>
                    {message.isImage ? (
                        <img src={message.content} alt='Generated placeholder artwork' className='w-full max-w-md mt-2 rounded-md'/>
                    ) : (
                        <div className='text-sm dark:text-primary reset-tw break-words'><Markdown>{message.content}</Markdown></div>
                    )}
                    <div className='flex items-center justify-between gap-3'>
                        <span className='text-xs text-gray-400 dark:text-[#B1A6C0]'>{moment(message.timestamp).fromNow()}</span>
                        {!message.isImage && (
                            <button type='button' onClick={handleCopy} aria-label='Copy assistant message' className='text-xs px-2 py-1 rounded border border-[#80609F]/40 hover:bg-white/40 dark:hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500'>{copied ? 'Copied' : 'Copy'}</button>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
export default Message
