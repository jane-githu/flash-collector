import { useState, useEffect } from 'react'
import './App.css'
import HomePage from './components/HomePage'
import FlashCollector from './components/FlashCollector'
import ChatSession from './components/ChatSession'
import FlashCards from './components/FlashCards'
import { getCardsFromLocal, saveCardToLocal } from './services/api'

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [flashCards, setFlashCards] = useState([])

  // 从本地存储加载卡片
  useEffect(() => {
    const savedCards = getCardsFromLocal()
    setFlashCards(savedCards)
  }, [])

  const addFlashCard = (card) => {
    // 保存到本地存储
    saveCardToLocal(card)
    // 更新状态
    setFlashCards(prev => [card, ...prev])
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />
      case 'collector':
        return <FlashCollector onNavigate={setCurrentPage} onAddCard={addFlashCard} />
      case 'chat':
        return <ChatSession onNavigate={setCurrentPage} onAddCard={addFlashCard} />
      case 'cards':
        return <FlashCards cards={flashCards} onNavigate={setCurrentPage} />
      default:
        return <HomePage onNavigate={setCurrentPage} />
    }
  }

  return (
    <div className="app">
      {renderPage()}
    </div>
  )
}

export default App