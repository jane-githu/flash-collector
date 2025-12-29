import { useState } from 'react'
import './FlashCards.css'

function FlashCards({ cards, onNavigate }) {
  const [selectedCard, setSelectedCard] = useState(null)

  const openCardDetail = (card) => {
    setSelectedCard(card)
  }

  const closeCardDetail = () => {
    setSelectedCard(null)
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
            <button className="nav-link" onClick={() => onNavigate('collector')}>
              潜能发现
            </button>
            <button className="nav-link active" onClick={() => onNavigate('cards')}>
              我的潜能
            </button>
          </div>
        </div>
      </nav>

      <div className="cards-container">
        <div className="cards-header">
          <h1>我的潜能发现卡片</h1>
          <p>你的隐藏优势记录 ({cards.length} 个已发现的潜能)</p>
        </div>

        {cards.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💎</div>
            <h2>还没有发现潜能卡片</h2>
            <p>分享一些让你困扰的事情，让心理专家帮你发现自己身上的隐藏优势吧</p>
            <button 
              className="btn btn-primary"
              onClick={() => onNavigate('chat')}
            >
              开始心理对话 💬
            </button>
          </div>
        ) : (
          <div className="cards-grid">
            {cards.map((card) => (
              <div 
                key={card.id} 
                className="card-preview"
                onClick={() => openCardDetail(card)}
                style={{ background: card.color }}
              >
                <div className="card-preview-icon">{card.icon}</div>
                <h3 className="card-preview-title">{card.title}</h3>
                <p className="card-preview-message">
                  {card.message.substring(0, 80)}...
                </p>
                <div className="card-preview-date">
                  {card.createdAt}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedCard && (
        <div className="card-modal" onClick={closeCardDetail}>
          <div className="card-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={closeCardDetail}>×</button>
            <div className="modal-card" style={{ background: selectedCard.color }}>
              <div className="modal-card-icon">{selectedCard.icon}</div>
              <h2 className="modal-card-title">{selectedCard.title}</h2>
              <p className="modal-card-message">{selectedCard.message}</p>
              
              {selectedCard.analysis && (
                <div className="psychology-analysis">
                  <div className="analysis-badge">
                    <span className="analysis-icon">✨</span>
                    <span className="analysis-text">{selectedCard.analysis}</span>
                  </div>
                </div>
              )}
              
              {selectedCard.tags && (
                <div className="modal-psychology-tags">
                  {selectedCard.tags.map((tag, index) => (
                    <span key={index} className="modal-psychology-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              
              <div className="modal-card-footer">
                <div className="original-text">
                  <strong>原始表达：</strong>
                  <p>{selectedCard.originalText}</p>
                </div>
                <div className="created-date">
                  发现时间：{selectedCard.createdAt}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FlashCards