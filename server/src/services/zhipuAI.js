const axios = require('axios');
const logger = require('../utils/logger');

class ZhipuAIService {
  constructor() {
    this.apiKey = process.env.ZHIPU_API_KEY;
    this.apiUrl = process.env.ZHIPU_API_URL || 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
    this.model = 'glm-4'; // 使用 GLM-4 模型
  }

  // 心理专家对话
  async generateChatResponse(userMessage, chatHistory = [], psychologyContext = {}) {
    try {
      // 分析用户消息的情感和主题
      const messageAnalysis = this.analyzeUserMessage(userMessage);
      
      // 构建动态的心理学上下文
      const enhancedContext = {
        ...psychologyContext,
        conversationLength: chatHistory.length,
        messageEmotion: messageAnalysis.emotion,
        messageTheme: messageAnalysis.theme,
        urgencyLevel: messageAnalysis.urgency
      };

      const systemPrompt = this.buildPsychologySystemPrompt(enhancedContext);
      const messages = this.buildChatMessages(systemPrompt, userMessage, chatHistory);

      const response = await this.callZhipuAPI(messages, {
        temperature: 0.9, // 提高创造性
        max_tokens: 1000,
        top_p: 0.95 // 增加多样性
      });

      return this.parseChatResponse(response);
    } catch (error) {
      logger.error('智谱AI对话生成失败:', error);
      throw new Error('AI对话服务暂时不可用，请稍后重试');
    }
  }

  // 分析用户消息
  analyzeUserMessage(message) {
    const lowerMessage = message.toLowerCase();
    
    // 情感分析
    const emotions = {
      anxious: ['焦虑', '紧张', '担心', '害怕', '不安'],
      sad: ['难过', '伤心', '沮丧', '失落', '痛苦'],
      angry: ['生气', '愤怒', '气愤', '恼火', '烦躁'],
      confused: ['困惑', '迷茫', '不知道', '纠结', '犹豫'],
      hopeful: ['希望', '期待', '想要', '努力', '尝试']
    };

    // 主题分析
    const themes = {
      work: ['工作', '职场', '同事', '老板', '项目'],
      relationship: ['朋友', '家人', '恋人', '关系', '沟通'],
      self: ['自己', '自我', '性格', '能力', '价值'],
      future: ['未来', '计划', '目标', '梦想', '方向'],
      health: ['身体', '健康', '睡眠', '疲惫', '压力']
    };

    let detectedEmotion = 'neutral';
    let detectedTheme = 'general';
    let urgencyLevel = 'normal';

    // 检测情感
    for (const [emotion, keywords] of Object.entries(emotions)) {
      if (keywords.some(keyword => lowerMessage.includes(keyword))) {
        detectedEmotion = emotion;
        break;
      }
    }

    // 检测主题
    for (const [theme, keywords] of Object.entries(themes)) {
      if (keywords.some(keyword => lowerMessage.includes(keyword))) {
        detectedTheme = theme;
        break;
      }
    }

    // 检测紧急程度
    const urgentKeywords = ['想死', '自杀', '伤害', '绝望', '崩溃'];
    if (urgentKeywords.some(keyword => lowerMessage.includes(keyword))) {
      urgencyLevel = 'high';
    }

    return {
      emotion: detectedEmotion,
      theme: detectedTheme,
      urgency: urgencyLevel
    };
  }

  // 快速心理分析
  async generateQuickAnalysis(userInput, analysisType = 'general') {
    try {
      const systemPrompt = this.buildAnalysisSystemPrompt(analysisType);
      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userInput }
      ];

      const response = await this.callZhipuAPI(messages, {
        temperature: 0.6,
        max_tokens: 800
      });

      return this.parseAnalysisResponse(response);
    } catch (error) {
      logger.error('智谱AI快速分析失败:', error);
      throw new Error('AI分析服务暂时不可用，请稍后重试');
    }
  }

  // 从对话生成闪光卡片
  async generateFlashCardFromConversation(conversationContent, context = {}) {
    try {
      const systemPrompt = this.buildFlashCardSystemPrompt();
      const userPrompt = this.buildFlashCardUserPrompt(conversationContent, context);

      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ];

      const response = await this.callZhipuAPI(messages, {
        temperature: 0.8,
        max_tokens: 600
      });

      return this.parseFlashCardResponse(response);
    } catch (error) {
      logger.error('智谱AI闪光卡片生成失败:', error);
      throw new Error('闪光卡片生成服务暂时不可用，请稍后重试');
    }
  }

  // 构建心理学系统提示
  buildPsychologySystemPrompt(context) {
    const conversationStage = this.determineConversationStage(context);
    const emotion = context.messageEmotion || 'neutral';
    const theme = context.messageTheme || 'general';
    const urgency = context.urgencyLevel || 'normal';

    let basePrompt = `你是一位经验丰富的心理咨询师，擅长用温柔而专业的方式与来访者交流。

核心原则：
- 以人为本，真诚共情，不评判
- 根据对话情况灵活调整回应风格
- 避免机械化的模板回应
- 用自然的对话方式，而非固定格式

沟通技巧：
- 情感反映：准确捕捉并反映用户的情感状态
- 开放式提问：引导用户深入探索自己的想法和感受
- 认知重构：温和地帮助用户审视不合理的想法
- 资源激活：帮助用户发现自己的内在资源和优势

请用自然、温暖的中文对话，避免过于正式或模板化的表达。`;

    // 根据紧急程度调整
    if (urgency === 'high') {
      basePrompt += `\n\n⚠️ 重要提醒：用户可能处于危机状态，需要：
- 立即表达关心和支持
- 评估安全风险
- 提供专业资源和紧急联系方式
- 避免说教，专注于情感支持`;
    }

    // 根据情感状态调整
    const emotionPrompts = {
      anxious: `\n\n当前用户情感：焦虑不安
- 多用安抚和稳定的语言
- 帮助用户接地和回到当下
- 提供具体的放松技巧
- 避免增加压力的建议`,

      sad: `\n\n当前用户情感：悲伤沮丧
- 充分验证用户的痛苦感受
- 陪伴而不急于"修复"
- 探索悲伤背后的需求
- 温柔地引导希望`,

      angry: `\n\n当前用户情感：愤怒烦躁
- 理解愤怒背后的受伤
- 帮助用户表达而不是压抑
- 探索愤怒的合理性
- 引导建设性的表达方式`,

      confused: `\n\n当前用户情感：困惑迷茫
- 帮助用户理清思路
- 提供不同的视角
- 支持用户的探索过程
- 避免给出标准答案`,

      hopeful: `\n\n当前用户情感：积极希望
- 肯定用户的积极态度
- 支持用户的行动计划
- 帮助巩固积极改变
- 预防可能的挫折`
    };

    // 根据主题调整
    const themePrompts = {
      work: `\n\n对话主题：工作职场
- 关注工作与生活的平衡
- 探索职业价值和意义
- 处理职场人际关系
- 支持职业发展规划`,

      relationship: `\n\n对话主题：人际关系
- 探索关系模式和期待
- 提升沟通技巧
- 处理边界和冲突
- 增强关系满意度`,

      self: `\n\n对话主题：自我认知
- 支持自我探索和接纳
- 增强自我价值感
- 发现个人优势
- 促进自我成长`,

      future: `\n\n对话主题：未来规划
- 帮助澄清价值观和目标
- 支持决策过程
- 处理不确定性焦虑
- 制定可行的行动计划`,

      health: `\n\n对话主题：身心健康
- 关注身心连接
- 提供压力管理技巧
- 支持健康生活方式
- 必要时建议专业医疗`
    };

    // 根据对话阶段调整
    const stagePrompts = {
      initial: `\n\n对话阶段：初次接触
- 重点建立安全感和信任关系
- 多用倾听和理解的语言
- 避免过早给建议，先理解用户的感受
- 可以适当分享你对用户勇气的肯定`,

      exploration: `\n\n对话阶段：深入探索
- 可以提出更深入的问题
- 帮助用户看到不同的视角
- 适时提供心理学洞察
- 鼓励用户表达更多细节`,

      integration: `\n\n对话阶段：整合成长
- 帮助用户总结收获和成长
- 提供具体的行动建议
- 强化用户的积极改变
- 为未来的挑战提供支持`
    };

    return basePrompt + 
           (emotionPrompts[emotion] || '') + 
           (themePrompts[theme] || '') + 
           (stagePrompts[conversationStage] || stagePrompts.exploration);
  }

  // 判断对话阶段
  determineConversationStage(context) {
    const conversationLength = context.conversationLength || 0;
    
    if (conversationLength <= 2) {
      return 'initial';
    } else if (conversationLength <= 6) {
      return 'exploration';
    } else {
      return 'integration';
    }
  }

  // 构建分析系统提示
  buildAnalysisSystemPrompt(analysisType) {
    const typePrompts = {
      cognitive: '重点关注认知模式和思维方式的分析',
      emotional: '重点关注情绪识别和情感调节',
      behavioral: '重点关注行为模式和改变策略',
      interpersonal: '重点关注人际关系和沟通技巧',
      general: '提供综合性的心理学分析'
    };

    return `你是专业的心理分析师。请对用户的困扰进行心理学分析，${typePrompts[analysisType] || typePrompts.general}。

分析要求：
1. 识别核心心理议题
2. 提供专业的心理学视角
3. 给出温柔坚定的支持
4. 建议具体的应对策略

回应格式：
- title: 分析主题(10-20字)
- message: 详细分析和支持(200-400字)
- analysis: 心理学理论依据(30-60字)
- psychologyType: 分析类型
- suggestions: 3-5个具体建议

使用温暖、专业的中文回应。`;
  }

  // 构建闪光卡片系统提示 - 专注于潜能发现
  buildFlashCardSystemPrompt() {
    return `你是一位资深的心理专家和潜能发现师，擅长从用户的表达中识别他们自己都没有意识到的优势和潜能。

任务：基于用户的对话内容，生成一张"潜能闪光卡片"，帮助用户发现自己身上的隐藏优势和未开发的潜能。

核心理念：
1. **潜能挖掘**：从困难和挑战中发现用户展现出的内在品质
2. **优势识别**：识别用户在表达中体现的性格优势和能力
3. **盲点照明**：指出用户可能没有意识到的自身价值
4. **潜力激发**：帮助用户看到自己的成长空间和可能性

重点关注的潜能维度：
- **情感智慧**：共情能力、情绪觉察、人际敏感度
- **认知优势**：分析能力、学习能力、创造性思维
- **性格力量**：坚韧性、勇气、诚实、好奇心、感恩
- **社交天赋**：沟通能力、领导力、团队合作、影响力
- **适应能力**：灵活性、抗压性、问题解决能力
- **内在驱动**：自我激励、目标导向、成长心态

分析方法：
1. 从用户的困扰表达中识别积极品质
2. 从应对方式中发现潜在优势
3. 从自我反思中看到成长潜力
4. 从人际互动中发现社交天赋

回应格式：
- title: 潜能标题(8-15字，突出具体优势)
- message: 潜能分析(150-250字，具体说明这个优势如何体现，为什么珍贵)
- icon: 合适的emoji(1个)
- analysis: 心理学依据(30-50字)
- tags: 3个潜能标签

请以JSON格式回应，确保格式正确：
{
  "title": "具体的潜能名称",
  "message": "详细的潜能分析内容",
  "icon": "合适的emoji",
  "analysis": "心理学理论依据",
  "tags": ["标签1", "标签2", "标签3"]
}

语言要求：
- 使用肯定和发现的语调
- 具体指出优势的表现
- 避免空泛的赞美，要有具体依据
- 帮助用户重新认识自己的价值

示例思路：
- 用户说"我总是为别人着想"→发现"高度共情能力"
- 用户说"我很纠结这个决定"→发现"深度思考能力"
- 用户说"我担心做不好"→发现"责任心和完美主义倾向"
- 用户说"我想要改变"→发现"成长心态和自我觉察"`;
  }

  // 构建对话消息
  buildChatMessages(systemPrompt, userMessage, chatHistory) {
    const messages = [{ role: 'system', content: systemPrompt }];
    
    // 添加历史对话（最近5轮）
    const recentHistory = chatHistory.slice(-10);
    recentHistory.forEach(msg => {
      if (msg.role === 'user' || msg.role === 'assistant') {
        messages.push({
          role: msg.role,
          content: msg.content
        });
      }
    });

    // 添加当前用户消息
    messages.push({ role: 'user', content: userMessage });

    return messages;
  }

  // 构建闪光卡片用户提示
  buildFlashCardUserPrompt(conversationContent, context) {
    return `请基于以下对话内容生成一张闪光卡片：

对话内容：
${conversationContent}

上下文信息：
- 对话轮数：${context.conversationLength || 1}
- 主要主题：${context.themes || '综合'}
- 情感变化：${context.emotionalJourney || '探索中'}

请生成一张能够鼓励用户、展现其成长的闪光卡片。`;
  }

  // 调用智谱API
  async callZhipuAPI(messages, options = {}) {
    const requestData = {
      model: this.model,
      messages: messages,
      temperature: options.temperature || 0.7,
      max_tokens: options.max_tokens || 1000,
      stream: false
    };

    const config = {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30秒超时
    };

    logger.info('调用智谱AI API:', { 
      model: requestData.model, 
      messageCount: messages.length 
    });

    const response = await axios.post(this.apiUrl, requestData, config);
    
    if (response.data && response.data.choices && response.data.choices[0]) {
      return response.data.choices[0].message.content;
    } else {
      throw new Error('智谱AI返回格式异常');
    }
  }

  // 解析对话回应
  parseChatResponse(aiResponse) {
    try {
      // 尝试解析JSON格式
      const parsed = JSON.parse(aiResponse);
      return {
        message: parsed.message || aiResponse,
        analysis: parsed.analysis || '心理专家回应',
        suggestions: parsed.suggestions || []
      };
    } catch (error) {
      // 如果不是JSON格式，智能解析自然对话
      let message = aiResponse.trim();
      let analysis = '心理专家回应';
      let suggestions = [];

      // 移除可能的格式化标记
      message = message.replace(/^(message|回应):\s*/i, '');
      message = message.replace(/\*\*(message|回应)\*\*:\s*/i, '');
      
      // 查找analysis部分（可选）
      const analysisMatch = aiResponse.match(/(?:analysis|分析):\s*([^]*?)(?=\n\n|suggestions|建议|$)/i);
      if (analysisMatch) {
        analysis = analysisMatch[1].trim();
        // 从主消息中移除analysis部分
        message = message.replace(/\n*(?:analysis|分析):\s*[^]*$/i, '').trim();
      }

      // 查找suggestions部分（可选）
      const suggestionsMatch = aiResponse.match(/(?:suggestions|建议):\s*([^]*?)$/i);
      if (suggestionsMatch) {
        const suggestionsText = suggestionsMatch[1].trim();
        // 解析建议列表
        const suggestionLines = suggestionsText.split(/\n\d+\.\s*|\n-\s*|\n\*\s*/).filter(line => line.trim());
        suggestions = suggestionLines.map(line => 
          line.replace(/^\*\*.*?\*\*:\s*/, '').trim()
        ).filter(s => s && s.length > 5); // 过滤掉太短的建议
        
        // 从主消息中移除suggestions部分
        message = message.replace(/\n*(?:suggestions|建议):\s*[^]*$/i, '').trim();
      }

      // 如果消息太短，使用原始回应
      if (message.length < 20) {
        message = aiResponse.trim();
      }

      return {
        message,
        analysis,
        suggestions
      };
    }
  }

  // 解析分析回应
  parseAnalysisResponse(aiResponse) {
    try {
      const parsed = JSON.parse(aiResponse);
      return {
        title: parsed.title || '心理分析',
        message: parsed.message || aiResponse,
        analysis: parsed.analysis || '专业心理分析',
        psychologyType: parsed.psychologyType || 'general',
        suggestions: parsed.suggestions || []
      };
    } catch (error) {
      return {
        title: '心理分析',
        message: aiResponse,
        analysis: '专业心理分析',
        psychologyType: 'general',
        suggestions: []
      };
    }
  }

  // 解析闪光卡片回应
  parseFlashCardResponse(aiResponse) {
    try {
      // 首先尝试解析JSON格式
      const parsed = JSON.parse(aiResponse);
      return {
        title: parsed.title || '潜能发现',
        message: parsed.message || aiResponse,
        icon: parsed.icon || '✨',
        analysis: parsed.analysis || '潜能发现视角',
        tags: parsed.tags || ['潜能', '优势', '成长']
      };
    } catch (error) {
      // 如果不是JSON，尝试解析markdown格式
      const lines = aiResponse.split('\n');
      let title = '潜能发现';
      let message = aiResponse;
      let icon = '✨';
      let analysis = '潜能发现视角';
      let tags = ['潜能', '优势', '成长'];

      // 查找title
      const titleMatch = aiResponse.match(/title:\s*["""]([^"""]+)["""]/);
      if (titleMatch) {
        title = titleMatch[1];
      }

      // 查找message
      const messageMatch = aiResponse.match(/message:\s*["""]([^"""]+)["""]/);
      if (messageMatch) {
        message = messageMatch[1];
      }

      // 查找icon
      const iconMatch = aiResponse.match(/icon:\s*([^\n]+)/);
      if (iconMatch) {
        icon = iconMatch[1].trim();
      }

      // 查找analysis
      const analysisMatch = aiResponse.match(/analysis:\s*["""]([^"""]+)["""]/);
      if (analysisMatch) {
        analysis = analysisMatch[1];
      }

      // 查找tags
      const tagsMatch = aiResponse.match(/tags:\s*["""]([^"""]+)["""]/);
      if (tagsMatch) {
        tags = tagsMatch[1].split(/[#\s]+/).filter(tag => tag.length > 0);
      }

      return {
        title,
        message,
        icon,
        analysis,
        tags
      };
    }
  }
}

module.exports = new ZhipuAIService();