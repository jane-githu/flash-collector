import { useState } from 'react'
import './FlashCollector.css'
import { generateFlashCard } from '../services/api'

function FlashCollector({ onNavigate, onAddCard }) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [generatedCard, setGeneratedCard] = useState(null)

  // 调用 API 生成闪光卡片
  const handleGenerateCard = async (sadness) => {
    setIsLoading(true)
    
    try {
      const result = await generateFlashCard(sadness)
      
      if (result.success) {
        setGeneratedCard(result.data)
      } else {
        // 处理错误情况
        console.error('生成失败:', result.error)
        // 这里可以显示错误提示
      }
    } catch (error) {
      console.error('API 调用失败:', error)
      // 这里可以显示错误提示
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim()) {
      handleGenerateCard(input.trim())
    }
  }

  const saveCard = () => {
    if (generatedCard) {
      onAddCard(generatedCard)
      setGeneratedCard(null)
      setInput('')
      // 可以选择跳转到卡片页面或显示成功提示
    }
  }

  const regenerateCard = () => {
    if (input.trim()) {
      handleGenerateCard(input.trim())
    }
  }

  return (
    <div className="page">
      <nav className="nav">
        <div className="nav-content">
          <div className="logo">
            ✨ 闪光收集器
          </div>
          <div className="nav-links">
            <button className="nav-link" onClick={() => onNavigate('home')}>
              首页
            </button>
            <button className="nav-link" onClick={() => onNavigate('chat')}>
              心理对话
            </button>
            <button className="nav-link active" onClick={() => onNavigate('collector')}>
              潜能发现
            </button>
            <button className="nav-link" onClick={() => onNavigate('cards')}>
              我的潜能
            </button>
          </div>
        </div>
      </nav>

      <div className="collector-container">
        <div className="collector-header">
          <h1>发现你的隐藏潜能</h1>
          <p>作为你的心理专家，我会从你的困扰中发现你自己都没意识到的优势和内在潜能</p>
        </div>

        <form onSubmit={handleSubmit} className="input-form">
          <div className="input-group">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="请分享让你感到困扰的事情...可以是工作压力、人际关系、情绪困扰，或任何让你感到不安的想法。我会从中发现你身上的潜能和优势。"
              className="sadness-input"
              rows="6"
              disabled={isLoading}
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-primary generate-btn"
            disabled={!input.trim() || isLoading}
          >
            {isLoading ? '正在发现你的潜能...' : '发现我的隐藏潜能 ✨'}
          </button>
        </form>

        {isLoading && (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>心理专家正在从你的表达中发现隐藏的潜能...</p>
          </div>
        )}

        {generatedCard && (
          <div className="generated-card-container">
            <h2>发现的潜能闪光卡片</h2>
            <div className="psychology-badge">
              <span className="badge-icon">✨</span>
              <span className="badge-text">{generatedCard.analysis}</span>
            </div>
            <div className="flash-card" style={{ background: generatedCard.color }}>
              <div className="card-icon">{generatedCard.icon}</div>
              <h3 className="card-title">{generatedCard.title}</h3>
              <p className="card-message">{generatedCard.message}</p>
              <div className="psychology-tags">
                {generatedCard.tags && generatedCard.tags.map((tag, index) => (
                  <span key={index} className="psychology-tag">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="card-footer">
                <small>基于：{generatedCard.originalText.substring(0, 50)}...</small>
              </div>
            </div>
            <div className="card-actions">
              <button className="btn btn-primary" onClick={saveCard}>
                保存潜能卡片 💎
              </button>
              <button className="btn btn-secondary" onClick={regenerateCard}>
                重新发现 🔄
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default FlashCollector