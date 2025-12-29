import { useState, useRef, useEffect } from 'react'
import './ChatSession.css'
import { generateChatResponse, generateFlashCardFromChat } from '../services/api'

function ChatSession({ onNavigate, onAddCard }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'assistant',
      content: '你好，我是你的心理专家。我会从你的表达中发现你自己都没意识到的优势和潜能。请随时分享你想聊的任何事情。',
      timestamp: new Date().toLocaleTimeString()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isGeneratingCard, setIsGeneratingCard] = useState(false)
  const [selectedMessages, setSelectedMessages] = useState([])
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping) return

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date().toLocaleTimeString()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsTyping(true)

    try {
      // 获取对话历史用于上下文
      const chatHistory = [...messages, userMessage]
      const response = await generateChatResponse(inputValue.trim(), chatHistory)
      
      if (response.success) {
        const assistantMessage = {
          id: Date.now() + 1,
          type: 'assistant',
          content: response.data.message,
          analysis: response.data.analysis,
          suggestions: response.data.suggestions,
          timestamp: new Date().toLocaleTimeString()
        }
        setMessages(prev => [...prev, assistantMessage])
      } else {
        // API调用成功但返回错误
        const errorMessage = {
          id: Date.now() + 1,
          type: 'assistant',
          content: `抱歉，${response.error || '服务暂时不可用'}。请稍后再试。`,
          timestamp: new Date().toLocaleTimeString()
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('发送消息失败:', error)
      const errorMessage = {
        id: Date.now() + 1,
        type: 'assistant',
        content: '抱歉，网络连接出现问题。请检查网络连接后重试。',
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const toggleMessageSelection = (messageId) => {
    setSelectedMessages(prev => {
      if (prev.includes(messageId)) {
        return prev.filter(id => id !== messageId)
      } else {
        return [...prev, messageId]
      }
    })
  }

  const generateFlashCard = async () => {
    if (selectedMessages.length === 0) {
      alert('请先选择要生成潜能卡片的对话内容')
      return
    }

    setIsGeneratingCard(true)
    
    try {
      const selectedContent = messages
        .filter(msg => selectedMessages.includes(msg.id))
        .map(msg => `${msg.type === 'user' ? '用户' : '心理专家'}: ${msg.content}`)
        .join('\n\n')

      const result = await generateFlashCardFromChat(selectedContent, messages)
      
      if (result.success) {
        onAddCard(result.data)
        setSelectedMessages([])
        
        // 显示成功提示
        const successMessage = {
          id: Date.now(),
          type: 'system',
          content: '✨ 潜能卡片已生成并保存！你可以在"我的潜能"页面查看。',
          timestamp: new Date().toLocaleTimeString()
        }
        setMessages(prev => [...prev, successMessage])
      }
    } catch (error) {
      console.error('生成闪光卡片失败:', error)
    } finally {
      setIsGeneratingCard(false)
    }
  }

  const clearSelection = () => {
    setSelectedMessages([])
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
            <button className="nav-link active" onClick={() => onNavigate('chat')}>
              心理对话
            </button>
            <button className="nav-link" onClick={() => onNavigate('collector')}>
              潜能发现
            </button>
            <button className="nav-link" onClick={() => onNavigate('cards')}>
              我的潜能
            </button>
          </div>
        </div>
      </nav>

      <div className="chat-container">
        <div className="chat-header">
          <h1>心理专家对话</h1>
          <p>深入交流，随时发现你身上的潜能和优势</p>
        </div>

        <div className="chat-messages">
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={`message ${message.type} ${selectedMessages.includes(message.id) ? 'selected' : ''}`}
              onClick={() => message.type !== 'system' && toggleMessageSelection(message.id)}
            >
              <div className="message-avatar">
                {message.type === 'user' ? '👤' : message.type === 'assistant' ? '🧠' : '✨'}
              </div>
              <div className="message-content">
                <div className="message-text">{message.content}</div>
                {message.analysis && (
                  <div className="message-analysis">
                    <span className="analysis-label">💡 心理分析：</span>
                    <span className="analysis-text">{message.analysis}</span>
                  </div>
                )}
                {message.suggestions && message.suggestions.length > 0 && (
                  <div className="message-suggestions">
                    <span className="suggestions-label">🌱 建议：</span>
                    <ul>
                      {message.suggestions.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="message-time">{message.timestamp}</div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="message assistant typing">
              <div className="message-avatar">🧠</div>
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <div className="typing-text">心理专家正在思考...</div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {selectedMessages.length > 0 && (
          <div className="selection-toolbar">
            <div className="selection-info">
              已选择 {selectedMessages.length} 条对话
            </div>
            <div className="selection-actions">
              <button 
                className="btn btn-primary"
                onClick={generateFlashCard}
                disabled={isGeneratingCard}
              >
                {isGeneratingCard ? '发现中...' : '发现潜能 ✨'}
              </button>
              <button 
                className="btn btn-secondary"
                onClick={clearSelection}
              >
                取消选择
              </button>
            </div>
          </div>
        )}

        <div className="chat-input-container">
          <div className="chat-input-wrapper">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="分享你的想法、感受或困扰...按 Enter 发送，Shift+Enter 换行"
              className="chat-input"
              rows="1"
              disabled={isTyping}
            />
            <button 
              className="send-button"
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping}
            >
              {isTyping ? '💭' : '📤'}
            </button>
          </div>
          <div className="input-tips">
            💡 提示：点击对话消息可以选择内容，然后发现其中的潜能
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatSession