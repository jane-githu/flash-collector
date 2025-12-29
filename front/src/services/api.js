// API 服务配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api' // 后端 API 地址

// 心理学分析框架
const psychologyFrameworks = {
  // 认知行为疗法 (CBT) 视角
  cognitive: {
    keywords: ['想法', '认为', '觉得', '以为', '判断', '想象', '担心', '害怕'],
    approach: 'cognitive_reframe'
  },
  // 情绪调节视角
  emotional: {
    keywords: ['生气', '愤怒', '难过', '伤心', '焦虑', '紧张', '沮丧', '失望'],
    approach: 'emotional_validation'
  },
  // 行为改变视角
  behavioral: {
    keywords: ['做了', '行为', '习惯', '选择', '决定', '行动', '表现'],
    approach: 'behavioral_insight'
  },
  // 人际关系视角
  interpersonal: {
    keywords: ['朋友', '家人', '同事', '关系', '沟通', '冲突', '误解', '孤独'],
    approach: 'interpersonal_growth'
  },
  // 自我价值视角
  selfWorth: {
    keywords: ['自己', '能力', '价值', '不够好', '失败', '成功', '比较', '自信'],
    approach: 'self_compassion'
  }
}

// 心理专家分析模板
const psychologyTemplates = {
  cognitive_reframe: [
    {
      icon: '🧠',
      title: '重新审视想法',
      messageTemplate: '我理解你现在的想法让你感到困扰。让我们一起温柔地审视这个想法：它是基于事实还是假设？有没有其他角度来看待这件事？',
      analysis: '认知重构：帮助识别和调整不合理的思维模式',
      color: 'linear-gradient(135deg, #667eea, #764ba2)'
    },
    {
      icon: '💭',
      title: '思维的灵活性',
      messageTemplate: '你的大脑正在保护你，但有时保护机制会过度敏感。让我们练习用更平衡的视角来看待这个情况。',
      analysis: '认知灵活性：培养多角度思考的能力',
      color: 'linear-gradient(135deg, #4ecdc4, #44a08d)'
    }
  ],
  
  emotional_validation: [
    {
      icon: '💝',
      title: '情绪的智慧',
      messageTemplate: '你的情绪是有意义的信号，它们在告诉你什么对你很重要。让我们倾听这些情绪想要传达的信息。',
      analysis: '情绪验证：承认和理解情绪的合理性',
      color: 'linear-gradient(135deg, #ff6b6b, #ffa726)'
    },
    {
      icon: '🌊',
      title: '情绪的潮汐',
      messageTemplate: '情绪就像海浪，会有起伏，但终会平静。现在感受到的强烈情绪是暂时的，你有能力度过这个阶段。',
      analysis: '情绪调节：理解情绪的暂时性和可管理性',
      color: 'linear-gradient(135deg, #89f7fe, #66a6ff)'
    }
  ],
  
  behavioral_insight: [
    {
      icon: '🌱',
      title: '行为的意义',
      messageTemplate: '每个行为背后都有积极的意图。让我们探索这个行为想要满足什么需求，以及是否有更好的方式来满足它。',
      analysis: '行为分析：理解行为背后的积极意图',
      color: 'linear-gradient(135deg, #d299c2, #fef9d7)'
    },
    {
      icon: '🔄',
      title: '改变的可能',
      messageTemplate: '你已经意识到了这个模式，这是改变的第一步。小的调整可以带来大的不同，让我们从一个小改变开始。',
      analysis: '行为改变：从意识到行动的转化',
      color: 'linear-gradient(135deg, #a8edea, #fed6e3)'
    }
  ],
  
  interpersonal_growth: [
    {
      icon: '🤝',
      title: '关系的成长',
      messageTemplate: '人际关系中的挑战往往是成长的机会。这个经历可能在教你更深层的沟通技巧和边界设定。',
      analysis: '人际成长：从关系挑战中学习和成长',
      color: 'linear-gradient(135deg, #f093fb, #f5576c)'
    },
    {
      icon: '💫',
      title: '连接的力量',
      messageTemplate: '即使在困难的关系中，你也在学习如何更好地表达自己和理解他人。这些技能会让你的所有关系受益。',
      analysis: '社交技能：提升沟通和理解能力',
      color: 'linear-gradient(135deg, #ffecd2, #fcb69f)'
    }
  ],
  
  self_compassion: [
    {
      icon: '🌟',
      title: '内在的慈悲',
      messageTemplate: '请对自己温柔一些。你会如何安慰一个遇到同样困难的好朋友？把这份慈悲也给自己吧。',
      analysis: '自我慈悲：培养对自己的理解和接纳',
      color: 'linear-gradient(135deg, #667eea, #764ba2)'
    },
    {
      icon: '💎',
      title: '不完美的美好',
      messageTemplate: '完美不是目标，成长才是。你的价值不在于你的表现，而在于你作为人的存在本身。',
      analysis: '自我接纳：理解人类共同的不完美性',
      color: 'linear-gradient(135deg, #ff9a9e, #fecfef)'
    }
  ]
}

// 分析困扰类型
const analyzeConcernType = (text) => {
  const lowerText = text.toLowerCase()
  let maxScore = 0
  let dominantType = 'self_compassion' // 默认类型
  
  Object.entries(psychologyFrameworks).forEach(([type, framework]) => {
    const score = framework.keywords.reduce((acc, keyword) => {
      return acc + (lowerText.includes(keyword) ? 1 : 0)
    }, 0)
    
    if (score > maxScore) {
      maxScore = score
      dominantType = framework.approach
    }
  })
  
  return dominantType
}

// 生成个性化的心理分析
const generatePersonalizedAnalysis = (text, template) => {
  // 这里可以根据具体文本内容进行更细致的分析
  // 现在使用基础的模板替换
  let personalizedMessage = template.messageTemplate
  
  // 简单的个性化处理
  if (text.includes('工作') || text.includes('职场')) {
    personalizedMessage = personalizedMessage.replace('这个情况', '工作中的这个情况')
  } else if (text.includes('感情') || text.includes('恋爱')) {
    personalizedMessage = personalizedMessage.replace('这个情况', '感情中的这个情况')
  } else if (text.includes('家庭') || text.includes('父母')) {
    personalizedMessage = personalizedMessage.replace('这个情况', '家庭中的这个情况')
  }
  
  return personalizedMessage
}

// 生成潜能发现卡片 - 调用真实后端API
export const generateFlashCard = async (sadnessText) => {
  console.log('开始调用潜能发现API:', { sadnessText, apiUrl: `${API_BASE_URL}/analysis/quick` })
  
  try {
    const response = await fetch(`${API_BASE_URL}/analysis/quick`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: sadnessText,
        analysisType: 'general'
      })
    })
    
    console.log('潜能发现API响应状态:', response.status, response.statusText)
    
    if (!response.ok) {
      throw new Error(`HTTP错误: ${response.status} ${response.statusText}`)
    }
    
    const result = await response.json()
    console.log('潜能发现API响应数据:', result)
    
    if (result.success) {
      // 转换后端数据格式为前端期望的格式
      const flashCard = {
        id: result.data.flashCard.id,
        icon: result.data.analysis.icon,
        title: result.data.analysis.title,
        message: result.data.analysis.message,
        analysis: result.data.analysis.analysis,
        color: result.data.flashCard.color,
        originalText: result.data.flashCard.original_text,
        tags: result.data.analysis.tags || ['潜能发现', '优势识别'],
        createdAt: new Date().toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }),
        source: 'quick_analysis'
      }
      
      return {
        success: true,
        data: flashCard
      }
    } else {
      console.error('潜能发现API返回错误:', result.error)
      return {
        success: false,
        error: result.error || '潜能发现失败'
      }
    }
    
  } catch (error) {
    console.error('调用潜能发现API失败:', error)
    return {
      success: false,
      error: '网络连接失败，请检查后端服务是否正常运行'
    }
  }
}

// 将来接入智谱 API 的函数
export const callZhipuAPI = async (prompt) => {
  // 这里将来会实现真实的智谱 API 调用
  // const response = await fetch(`${API_BASE_URL}/generate-flash`, {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({ prompt })
  // })
  // return response.json()
  
  // 现在返回模拟数据
  return generateFlashCard(prompt)
}

// 本地存储管理
export const saveCardToLocal = (card) => {
  try {
    const existingCards = getCardsFromLocal()
    const updatedCards = [card, ...existingCards]
    localStorage.setItem('flashCards', JSON.stringify(updatedCards))
    return true
  } catch (error) {
    console.error('保存卡片失败:', error)
    return false
  }
}

export const getCardsFromLocal = () => {
  try {
    const cards = localStorage.getItem('flashCards')
    return cards ? JSON.parse(cards) : []
  } catch (error) {
    console.error('获取卡片失败:', error)
    return []
  }
}

export const deleteCardFromLocal = (cardId) => {
  try {
    const existingCards = getCardsFromLocal()
    const updatedCards = existingCards.filter(card => card.id !== cardId)
    localStorage.setItem('flashCards', JSON.stringify(updatedCards))
    return true
  } catch (error) {
    console.error('删除卡片失败:', error)
    return false
  }
}
// 心理专家对话回应模板
const chatResponseTemplates = {
  // 初始回应模板
  initial: [
    {
      message: "我听到了你的困扰。能告诉我更多关于这件事对你的影响吗？比如它让你产生了什么样的感受？",
      analysis: "建立安全的对话空间，鼓励深入分享",
      suggestions: ["描述具体的情绪感受", "分享事件的背景信息", "说说这件事对你最大的影响是什么"]
    },
    {
      message: "谢谢你愿意和我分享这些。我能感受到这对你来说并不容易。让我们一起慢慢理解这个情况。",
      analysis: "情感验证，建立信任关系",
      suggestions: ["继续分享你的想法", "描述你希望得到什么样的帮助", "说说你之前是如何处理类似情况的"]
    }
  ],
  
  // 深入探索模板
  exploration: [
    {
      message: "我注意到你提到了[关键词]。这让我想到，也许我们可以从不同的角度来看待这个情况。你觉得呢？",
      analysis: "认知重构，引导多角度思考",
      suggestions: ["尝试从他人的角度看这件事", "思考这个经历可能带来的学习", "考虑最坏和最好的情况分别是什么"]
    },
    {
      message: "你的感受完全可以理解。在这种情况下，很多人都会有类似的反应。让我们探索一下，什么样的应对方式可能对你更有帮助？",
      analysis: "情感正常化，探索应对策略",
      suggestions: ["分享你过去成功应对困难的经验", "思考你的支持系统", "考虑小步骤的改变"]
    }
  ],
  
  // 支持和鼓励模板
  supportive: [
    {
      message: "我看到了你的坚强和勇气。能够面对这些困难并寻求理解，这本身就是很大的进步。",
      analysis: "肯定用户的积极行为，增强自我效能感",
      suggestions: ["回顾你已经取得的进步", "思考你的内在资源", "设定一个小目标"]
    },
    {
      message: "每个人的成长路径都不同，你正在走属于自己的路。这个过程中的每一步，包括困难的时刻，都有它的意义。",
      analysis: "个性化成长视角，赋予困难积极意义",
      suggestions: ["思考这个经历教会了你什么", "考虑你想成为什么样的人", "想象克服困难后的自己"]
    }
  ]
}

// 生成对话回应 - 调用真实后端API
export const generateChatResponse = async (userMessage, chatHistory) => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: userMessage,
        conversationId: null
      })
    })
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error('API请求失败:', response.status, errorText)
      throw new Error(`HTTP错误: ${response.status}`)
    }
    
    const result = await response.json()
    
    if (result.success) {
      return {
        success: true,
        data: {
          message: result.data.assistantMessage.content,
          analysis: result.data.assistantMessage.analysis || '心理专家回应',
          suggestions: result.data.assistantMessage.suggestions || []
        }
      }
    } else {
      console.error('API返回错误:', result.error)
      return {
        success: false,
        error: result.error || '对话生成失败'
      }
    }
    
  } catch (error) {
    console.error('对话API调用失败:', error.message)
    // 如果API调用失败，使用备用的本地回应
    return generateFallbackResponse(userMessage, chatHistory)
  }
}

// 备用回应生成（当API不可用时）
const generateFallbackResponse = async (userMessage, chatHistory) => {
  // 模拟思考时间
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  const fallbackResponses = [
    {
      message: "我理解你的感受。虽然现在服务连接有些问题，但我想告诉你，你愿意分享这些想法本身就很有勇气。",
      analysis: "情感支持和鼓励",
      suggestions: ["继续表达你的想法", "关注当下的感受", "给自己一些时间"]
    },
    {
      message: "谢谢你的信任。即使在技术问题面前，你的感受和想法依然很重要。让我们继续这个对话。",
      analysis: "建立连接和信任",
      suggestions: ["分享更多细节", "思考这件事的积极面", "考虑你的应对资源"]
    }
  ]
  
  const response = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)]
  
  return {
    success: true,
    data: response
  }
}

// 分析对话阶段
const analyzeConversationStage = (chatHistory) => {
  const userMessages = chatHistory.filter(msg => msg.type === 'user')
  
  if (userMessages.length <= 1) {
    return 'initial'
  } else if (userMessages.length <= 3) {
    return 'exploration'
  } else {
    return 'supportive'
  }
}

// 个性化回应
const personalizeResponse = (template, userMessage, chatHistory) => {
  let personalizedMessage = template.message
  
  // 提取关键词进行个性化
  const keywords = extractKeywords(userMessage)
  if (keywords.length > 0) {
    personalizedMessage = personalizedMessage.replace('[关键词]', keywords[0])
  }
  
  // 根据情绪调整回应
  const emotion = detectEmotion(userMessage)
  if (emotion) {
    personalizedMessage = adjustResponseForEmotion(personalizedMessage, emotion)
  }
  
  return {
    message: personalizedMessage,
    analysis: template.analysis,
    suggestions: template.suggestions
  }
}

// 提取关键词
const extractKeywords = (text) => {
  const emotionKeywords = ['生气', '难过', '焦虑', '害怕', '失望', '愤怒', '沮丧', '紧张']
  const situationKeywords = ['工作', '学习', '感情', '家庭', '朋友', '健康', '未来', '选择']
  
  const foundKeywords = []
  const lowerText = text.toLowerCase()
  
  emotionKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      foundKeywords.push(keyword)
    }
  })
  
  situationKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      foundKeywords.push(keyword)
    }
  })
  
  return foundKeywords
}

// 检测情绪
const detectEmotion = (text) => {
  const emotionPatterns = {
    angry: ['生气', '愤怒', '气愤', '恼火'],
    sad: ['难过', '伤心', '悲伤', '沮丧'],
    anxious: ['焦虑', '紧张', '担心', '害怕'],
    confused: ['困惑', '不知道', '迷茫', '纠结']
  }
  
  const lowerText = text.toLowerCase()
  
  for (const [emotion, patterns] of Object.entries(emotionPatterns)) {
    if (patterns.some(pattern => lowerText.includes(pattern))) {
      return emotion
    }
  }
  
  return null
}

// 根据情绪调整回应
const adjustResponseForEmotion = (message, emotion) => {
  const emotionAdjustments = {
    angry: "我能理解你现在的愤怒。这些感受是完全正常的。",
    sad: "我感受到了你的难过。请知道，你并不孤单。",
    anxious: "我注意到你的担忧。让我们一起慢慢处理这些焦虑。",
    confused: "面对不确定性确实让人困惑。我们可以一步步理清思路。"
  }
  
  const adjustment = emotionAdjustments[emotion]
  if (adjustment) {
    return adjustment + " " + message
  }
  
  return message
}

// 从对话生成潜能卡片 - 调用真实后端API
export const generateFlashCardFromChat = async (selectedContent, fullChatHistory) => {
  try {
    const response = await fetch(`${API_BASE_URL}/analysis/quick`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: selectedContent,
        analysisType: 'conversation'
      })
    })
    
    const result = await response.json()
    
    if (result.success) {
      // 转换后端数据格式为前端期望的格式
      const flashCard = {
        id: result.data.flashCard.id,
        icon: result.data.analysis.icon,
        title: result.data.analysis.title,
        message: result.data.analysis.message,
        analysis: result.data.analysis.analysis,
        color: result.data.flashCard.color,
        originalText: selectedContent.substring(0, 200) + (selectedContent.length > 200 ? '...' : ''),
        tags: result.data.analysis.tags || ['对话洞察', '潜能发现'],
        createdAt: new Date().toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }),
        source: 'conversation',
        conversationLength: fullChatHistory.filter(msg => msg.type === 'user').length
      }
      
      return {
        success: true,
        data: flashCard
      }
    } else {
      return {
        success: false,
        error: result.error || '潜能发现失败'
      }
    }
    
  } catch (error) {
    console.error('从对话生成潜能卡片失败:', error)
    // 如果API调用失败，使用备用方法
    return generateFallbackCardFromChat(selectedContent, fullChatHistory)
  }
}

// 备用卡片生成（当API不可用时）
const generateFallbackCardFromChat = async (selectedContent, fullChatHistory) => {
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  return {
    success: true,
    data: {
      id: Date.now(),
      icon: '✨',
      title: '对话中的潜能',
      message: '虽然服务暂时不可用，但你在对话中展现的开放和真诚本身就是很珍贵的品质。这种愿意探索和分享的态度是个人成长的重要基础。',
      analysis: '对话参与度分析',
      color: 'linear-gradient(135deg, #ffecd2, #fcb69f)',
      originalText: selectedContent.substring(0, 200) + (selectedContent.length > 200 ? '...' : ''),
      tags: ['对话参与', '开放性', '成长潜能'],
      createdAt: new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      source: 'conversation'
    }
  }
}

// 分析对话内容
const analyzeConversationContent = (selectedContent, fullChatHistory) => {
  // 提取主要主题
  const themes = extractThemes(selectedContent)
  
  // 识别成长点
  const growthPoints = identifyGrowthPoints(selectedContent)
  
  // 分析情感变化
  const emotionalJourney = analyzeEmotionalJourney(fullChatHistory)
  
  return {
    themes,
    growthPoints,
    emotionalJourney,
    conversationLength: fullChatHistory.filter(msg => msg.type === 'user').length
  }
}

// 提取对话主题
const extractThemes = (content) => {
  const themeKeywords = {
    'self_worth': ['自己', '价值', '能力', '不够好', '自信'],
    'relationships': ['朋友', '家人', '同事', '关系', '沟通'],
    'career': ['工作', '职业', '事业', '同事', '老板'],
    'emotions': ['感受', '情绪', '心情', '感觉', '情感'],
    'growth': ['学习', '成长', '改变', '进步', '发展']
  }
  
  const foundThemes = []
  const lowerContent = content.toLowerCase()
  
  Object.entries(themeKeywords).forEach(([theme, keywords]) => {
    const score = keywords.reduce((acc, keyword) => {
      return acc + (lowerContent.includes(keyword) ? 1 : 0)
    }, 0)
    
    if (score > 0) {
      foundThemes.push({ theme, score })
    }
  })
  
  return foundThemes.sort((a, b) => b.score - a.score)
}

// 识别成长点
const identifyGrowthPoints = (content) => {
  const growthIndicators = [
    '意识到', '理解了', '学会了', '发现', '认识到',
    '尝试', '努力', '坚持', '面对', '接受'
  ]
  
  const foundGrowthPoints = []
  const lowerContent = content.toLowerCase()
  
  growthIndicators.forEach(indicator => {
    if (lowerContent.includes(indicator)) {
      foundGrowthPoints.push(indicator)
    }
  })
  
  return foundGrowthPoints
}

// 分析情感变化
const analyzeEmotionalJourney = (chatHistory) => {
  const userMessages = chatHistory.filter(msg => msg.type === 'user')
  
  if (userMessages.length < 2) {
    return 'initial'
  }
  
  // 简单的情感变化分析
  const firstMessage = userMessages[0].content.toLowerCase()
  const lastMessage = userMessages[userMessages.length - 1].content.toLowerCase()
  
  const negativeWords = ['难过', '生气', '焦虑', '害怕', '困难', '问题']
  const positiveWords = ['好', '理解', '清楚', '感谢', '帮助', '希望']
  
  const firstNegative = negativeWords.some(word => firstMessage.includes(word))
  const lastPositive = positiveWords.some(word => lastMessage.includes(word))
  
  if (firstNegative && lastPositive) {
    return 'positive_shift'
  } else if (userMessages.length > 3) {
    return 'deep_exploration'
  } else {
    return 'ongoing_process'
  }
}

// 基于对话生成闪光卡片
const generateCardFromConversation = (analysis, selectedContent) => {
  // 根据对话分析选择合适的卡片模板
  const conversationCardTemplates = {
    positive_shift: {
      icon: '🌅',
      title: '情感的转化',
      messageTemplate: '在我们的对话中，我看到了你情感的美好转化。从最初的困扰到现在的理解，这个过程展现了你内在的智慧和成长能力。',
      color: 'linear-gradient(135deg, #ff9a9e, #fecfef)'
    },
    deep_exploration: {
      icon: '🔍',
      title: '深度的自我探索',
      messageTemplate: '通过我们深入的对话，你展现了勇敢面对内心的勇气。这种自我探索的能力是珍贵的礼物，它会指引你走向更深层的自我理解。',
      color: 'linear-gradient(135deg, #667eea, #764ba2)'
    },
    ongoing_process: {
      icon: '🌱',
      title: '成长的过程',
      messageTemplate: '每一次真诚的对话都是成长的种子。你愿意分享、倾听和反思，这些都是内在成长的重要步骤。',
      color: 'linear-gradient(135deg, #4ecdc4, #44a08d)'
    }
  }
  
  const template = conversationCardTemplates[analysis.emotionalJourney] || conversationCardTemplates.ongoing_process
  
  // 个性化消息
  let personalizedMessage = template.messageTemplate
  
  // 如果有明确的主题，加入主题相关的内容
  if (analysis.themes.length > 0) {
    const mainTheme = analysis.themes[0].theme
    const themeMessages = {
      'self_worth': '特别是在自我价值的探索上，你展现了很大的勇气。',
      'relationships': '在人际关系的理解上，你获得了新的洞察。',
      'career': '对于职业发展的思考，体现了你的成熟和远见。',
      'emotions': '在情感管理方面，你正在学习更好地理解自己。',
      'growth': '你对成长的渴望和努力，是最珍贵的品质。'
    }
    
    if (themeMessages[mainTheme]) {
      personalizedMessage += ' ' + themeMessages[mainTheme]
    }
  }
  
  return {
    icon: template.icon,
    title: template.title,
    message: personalizedMessage,
    analysis: `对话分析：${analysis.themes.length > 0 ? analysis.themes[0].theme : '综合成长'}`,
    psychologyType: 'conversation_insight',
    color: template.color,
    id: Date.now(),
    originalText: selectedContent.substring(0, 200) + (selectedContent.length > 200 ? '...' : ''),
    conversationLength: analysis.conversationLength,
    createdAt: new Date().toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }),
    tags: ['对话洞察', '心理成长', '深度交流'],
    source: 'conversation'
  }
}