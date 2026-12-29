import {createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {dummyChats, dummyUserData} from '../assets/assets'

const AppContext = createContext()

// Demo-only costs. Real billing will replace these when a backend exists.
export const CHAT_COST = 1
export const IMAGE_COST = 5
export const STARTING_CREDITS = 20

const loadJson = (key, fallback) => {
    try {
        const saved = localStorage.getItem(key)
        return saved ? JSON.parse(saved) : fallback
    } catch {
        return fallback
    }
}
const saveJson = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* demo still works in memory */ }
}

export const AppContextProvider = ({children}) => {
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [chats, setChats] = useState(() => {
        const saved = loadJson('paidgpt_chats', null)
        return Array.isArray(saved) ? saved : dummyChats
    })
    const [selectedChat, setSelectedChat] = useState(null)
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light')
    const [credits, setCredits] = useState(() => {
        const saved = parseInt(localStorage.getItem('paidgpt_credits'), 10)
        return Number.isFinite(saved) ? saved : STARTING_CREDITS
    })
    const [generatedImages, setGeneratedImages] = useState(() => {
        const saved = loadJson('paidgpt_images', [])
        return Array.isArray(saved) ? saved : []
    })

    const fetchUser = async () => { setUser(dummyUserData) }

    const fetchUserChats = async () => {
        const saved = loadJson('paidgpt_chats', null)
        const list = Array.isArray(saved) ? saved : dummyChats
        setChats(list)
        setSelectedChat(list[0] || null)
    }

    useEffect(() => {
        if (!chats.length) { setSelectedChat(null); return }
        setSelectedChat(prev => chats.find(chat => chat._id === prev?._id) || chats[0])
    }, [chats])

    useEffect(() => { saveJson('paidgpt_chats', chats) }, [chats])
    useEffect(() => { saveJson('paidgpt_images', generatedImages) }, [generatedImages])
    useEffect(() => {
        try { localStorage.setItem('paidgpt_credits', String(credits)) } catch { /* ignore */ }
    }, [credits])

    const spendCredits = (cost) => {
        if (credits < cost) return false
        setCredits(prev => Math.max(0, prev - cost))
        return true
    }
    const resetDemoCredits = () => setCredits(STARTING_CREDITS)

    const createChat = () => {
        const chat = {_id: `chat-${Date.now()}`, name: 'New chat', messages: [], createdAt: Date.now()}
        setChats(prev => [chat, ...prev])
        setSelectedChat(chat)
        return chat
    }
    const deleteChat = (chatId) => {
        setChats(prev => prev.filter(chat => chat._id !== chatId))
    }
    const updateChatMessages = (chatId, messages) => {
        setChats(prev => prev.map(chat => chat._id === chatId ? {...chat, messages, name: messages[0]?.content?.slice(0, 42) || chat.name} : chat))
    }
    const addGeneratedImage = (image) => setGeneratedImages(prev => [image, ...prev])
    const deleteGeneratedImage = (id) => setGeneratedImages(prev => prev.filter(img => img.id !== id))

    useEffect(() => { fetchUser() }, [])

    useEffect(() => {
        if(theme === 'dark'){
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
        localStorage.setItem('theme', theme)
    }, [theme])

    const value = {
        navigate, user, setUser, chats, setChats, selectedChat, setSelectedChat,
        theme, setTheme, fetchUser, fetchUserChats,
        credits, setCredits, spendCredits, resetDemoCredits,
        createChat, deleteChat, updateChatMessages,
        generatedImages, addGeneratedImage, deleteGeneratedImage,
    }
    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}

export const useAppContext = () => useContext(AppContext)
