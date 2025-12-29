import './HomePage.css'

function HomePage({ onNavigate }) {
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
            <button className="nav-link" onClick={() => onNavigate('cards')}>
              我的潜能
            </button>
          </div>
        </div>
      </nav>

      <div className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            发现你身上的
            <span className="highlight">隐藏潜能</span>
          </h1>
          <p className="hero-subtitle">
            当你感到困扰时，让心理专家帮你发现自己都没意识到的优势和内在力量
          </p>
          <div className="hero-actions">
            <button 
              className="btn btn-primary"
              onClick={() => onNavigate('chat')}
            >
              开始心理对话 💬
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => onNavigate('collector')}
            >
              发现潜能 ✨
            </button>
          </div>
        </div>
        
        <div className="hero-visual">
          <div className="floating-cards">
            <div className="sample-card card-1">
              <div className="card-icon">🧠</div>
              <div className="card-text">深度思考能力：你的纠结其实体现了深度思考的珍贵品质</div>
            </div>
            <div className="sample-card card-2">
              <div className="card-icon">💝</div>
              <div className="card-text">高度共情能力：你为别人着想的心展现了罕见的情感智慧</div>
            </div>
            <div className="sample-card card-3">
              <div className="card-icon">🌱</div>
              <div className="card-text">成长心态：你想要改变的愿望显示了强大的自我觉察力</div>
            </div>
          </div>
        </div>
      </div>

      <div className="features">
        <h2 className="features-title">如何使用</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>深度心理对话</h3>
            <p>与心理专家进行多轮深入交流，随时发现你身上的潜能和优势</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>潜能快速发现</h3>
            <p>输入困扰即可发现你自己都没意识到的内在优势和隐藏潜能</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌱</div>
            <h3>优势记录追踪</h3>
            <p>保存发现的潜能卡片，追踪自我认知成长的每一个重要时刻</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage