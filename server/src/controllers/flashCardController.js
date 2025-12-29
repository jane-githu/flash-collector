const { FlashCard, Conversation, Message, User } = require('../models');
const { sequelize } = require('../database/connection');
const zhipuAI = require('../services/zhipuAI');
const logger = require('../utils/logger');

// 从对话生成闪光卡片
const generateFromConversation = async (req, res) => {
  try {
    const { conversationId, selectedMessages, customTitle } = req.body;
    const userId = req.user.id;

    // 验证对话是否存在且属于用户
    const conversation = await Conversation.findOne({
      where: { id: conversationId, user_id: userId }
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: '对话不存在'
      });
    }

    // 获取选中的消息
    const messages = await Message.findAll({
      where: {
        id: selectedMessages,
        conversation_id: conversationId,
        user_id: userId
      },
      order: [['created_at', 'ASC']]
    });

    if (messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: '未找到有效的消息'
      });
    }

    // 构建对话内容
    const conversationContent = messages.map(msg => 
      `${msg.role === 'user' ? '用户' : '心理专家'}: ${msg.content}`
    ).join('\n\n');

    // 获取对话上下文
    const allMessages = await Message.findAll({
      where: { conversation_id: conversationId },
      order: [['created_at', 'ASC']]
    });

    const context = {
      conversationLength: allMessages.length,
      themes: extractThemes(conversationContent),
      emotionalJourney: analyzeEmotionalJourney(allMessages)
    };

    const startTime = Date.now();

    // 调用智谱AI生成闪光卡片
    const cardData = await zhipuAI.generateFlashCardFromConversation(
      conversationContent,
      context
    );

    const processingTime = Date.now() - startTime;

    // 创建闪光卡片
    const flashCard = await FlashCard.create({
      user_id: userId,
      conversation_id: conversationId,
      title: customTitle || cardData.title,
      message: cardData.message,
      icon: cardData.icon,
      color: getRandomGradient(),
      analysis: cardData.analysis,
      psychology_type: 'conversation_insight',
      original_text: conversationContent.substring(0, 500),
      tags: cardData.tags || ['对话洞察', '心理成长'],
      source: 'conversation',
      metadata: {
        processing_time: processingTime,
        ai_model: 'zhipu-glm4',
        selected_message_count: messages.length,
        conversation_length: context.conversationLength
      }
    });

    logger.info('从对话生成闪光卡片成功:', {
      userId,
      conversationId,
      flashCardId: flashCard.id,
      processingTime
    });

    res.json({
      success: true,
      data: {
        flashCard,
        processingTime
      }
    });

  } catch (error) {
    logger.error('从对话生成闪光卡片失败:', error);
    res.status(500).json({
      success: false,
      error: '生成闪光卡片失败，请稍后重试'
    });
  }
};

// 获取用户的闪光卡片列表
const getFlashCards = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      page = 1, 
      limit = 20, 
      source, 
      psychologyType, 
      isFavorite,
      search 
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = { user_id: userId };

    // 添加筛选条件
    if (source && source !== 'all') {
      whereClause.source = source;
    }
    if (psychologyType && psychologyType !== 'all') {
      whereClause.psychology_type = psychologyType;
    }
    if (isFavorite === 'true') {
      whereClause.is_favorite = true;
    }

    // 搜索条件
    if (search) {
      whereClause[sequelize.Op.or] = [
        { title: { [sequelize.Op.iLike]: `%${search}%` } },
        { message: { [sequelize.Op.iLike]: `%${search}%` } },
        { tags: { [sequelize.Op.contains]: [search] } }
      ];
    }

    const { count, rows: flashCards } = await FlashCard.findAndCountAll({
      where: whereClause,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: offset,
      include: [
        {
          model: Conversation,
          as: 'conversation',
          attributes: ['id', 'title'],
          required: false
        }
      ]
    });

    res.json({
      success: true,
      data: {
        flashCards,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    logger.error('获取闪光卡片列表失败:', error);
    res.status(500).json({
      success: false,
      error: '获取闪光卡片列表失败'
    });
  }
};

// 获取单个闪光卡片详情
const getFlashCard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const userId = req.user.id;

    const flashCard = await FlashCard.findOne({
      where: { id: cardId, user_id: userId },
      include: [
        {
          model: Conversation,
          as: 'conversation',
          attributes: ['id', 'title'],
          required: false
        }
      ]
    });

    if (!flashCard) {
      return res.status(404).json({
        success: false,
        error: '闪光卡片不存在'
      });
    }

    // 增加查看次数
    await flashCard.increment('view_count');

    res.json({
      success: true,
      data: {
        flashCard
      }
    });

  } catch (error) {
    logger.error('获取闪光卡片详情失败:', error);
    res.status(500).json({
      success: false,
      error: '获取闪光卡片详情失败'
    });
  }
};

// 更新闪光卡片
const updateFlashCard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const { title, isFavorite, tags } = req.body;
    const userId = req.user.id;

    const flashCard = await FlashCard.findOne({
      where: { id: cardId, user_id: userId }
    });

    if (!flashCard) {
      return res.status(404).json({
        success: false,
        error: '闪光卡片不存在'
      });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (isFavorite !== undefined) updateData.is_favorite = isFavorite;
    if (tags !== undefined) updateData.tags = tags;

    await flashCard.update(updateData);

    logger.info('闪光卡片更新成功:', { userId, cardId });

    res.json({
      success: true,
      data: {
        flashCard: await flashCard.reload()
      }
    });

  } catch (error) {
    logger.error('更新闪光卡片失败:', error);
    res.status(500).json({
      success: false,
      error: '更新闪光卡片失败'
    });
  }
};

// 删除闪光卡片
const deleteFlashCard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const userId = req.user.id;

    const flashCard = await FlashCard.findOne({
      where: { id: cardId, user_id: userId }
    });

    if (!flashCard) {
      return res.status(404).json({
        success: false,
        error: '闪光卡片不存在'
      });
    }

    await flashCard.destroy();

    logger.info('闪光卡片删除成功:', { userId, cardId });

    res.json({
      success: true,
      message: '闪光卡片已删除'
    });

  } catch (error) {
    logger.error('删除闪光卡片失败:', error);
    res.status(500).json({
      success: false,
      error: '删除闪光卡片失败'
    });
  }
};

// 获取闪光卡片统计
const getFlashCardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // 总数统计
    const totalCount = await FlashCard.count({
      where: { user_id: userId }
    });

    // 收藏数统计
    const favoriteCount = await FlashCard.count({
      where: { user_id: userId, is_favorite: true }
    });

    // 来源统计
    const sourceStats = await FlashCard.findAll({
      where: { user_id: userId },
      attributes: [
        'source',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['source'],
      raw: true
    });

    // 心理类型统计
    const typeStats = await FlashCard.findAll({
      where: { user_id: userId },
      attributes: [
        'psychology_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['psychology_type'],
      raw: true
    });

    // 最近创建的卡片
    const recentCards = await FlashCard.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit: 5,
      attributes: ['id', 'title', 'icon', 'created_at']
    });

    res.json({
      success: true,
      data: {
        totalCount,
        favoriteCount,
        sourceStats,
        typeStats,
        recentCards
      }
    });

  } catch (error) {
    logger.error('获取闪光卡片统计失败:', error);
    res.status(500).json({
      success: false,
      error: '获取统计信息失败'
    });
  }
};

// 辅助函数：提取主题
function extractThemes(content) {
  const themeKeywords = {
    'self_worth': ['自己', '价值', '能力', '不够好', '自信'],
    'relationships': ['朋友', '家人', '同事', '关系', '沟通'],
    'career': ['工作', '职业', '事业', '同事', '老板'],
    'emotions': ['感受', '情绪', '心情', '感觉', '情感'],
    'growth': ['学习', '成长', '改变', '进步', '发展']
  };

  const foundThemes = [];
  const lowerContent = content.toLowerCase();

  Object.entries(themeKeywords).forEach(([theme, keywords]) => {
    const score = keywords.reduce((acc, keyword) => {
      return acc + (lowerContent.includes(keyword) ? 1 : 0);
    }, 0);

    if (score > 0) {
      foundThemes.push(theme);
    }
  });

  return foundThemes.join(', ') || 'general';
}

// 辅助函数：分析情感变化
function analyzeEmotionalJourney(messages) {
  if (messages.length < 2) return 'initial';

  const userMessages = messages.filter(msg => msg.role === 'user');
  if (userMessages.length < 2) return 'initial';

  const firstMessage = userMessages[0].content.toLowerCase();
  const lastMessage = userMessages[userMessages.length - 1].content.toLowerCase();

  const negativeWords = ['难过', '生气', '焦虑', '害怕', '困难', '问题'];
  const positiveWords = ['好', '理解', '清楚', '感谢', '帮助', '希望'];

  const firstNegative = negativeWords.some(word => firstMessage.includes(word));
  const lastPositive = positiveWords.some(word => lastMessage.includes(word));

  if (firstNegative && lastPositive) {
    return 'positive_shift';
  } else if (userMessages.length > 3) {
    return 'deep_exploration';
  } else {
    return 'ongoing_process';
  }
}

// 辅助函数：获取随机渐变色
function getRandomGradient() {
  const gradients = [
    'linear-gradient(135deg, #667eea, #764ba2)',
    'linear-gradient(135deg, #ff6b6b, #ffa726)',
    'linear-gradient(135deg, #4ecdc4, #44a08d)',
    'linear-gradient(135deg, #f093fb, #f5576c)',
    'linear-gradient(135deg, #ffecd2, #fcb69f)',
    'linear-gradient(135deg, #a8edea, #fed6e3)',
    'linear-gradient(135deg, #d299c2, #fef9d7)',
    'linear-gradient(135deg, #89f7fe, #66a6ff)'
  ];
  return gradients[Math.floor(Math.random() * gradients.length)];
}

module.exports = {
  generateFromConversation,
  getFlashCards,
  getFlashCard,
  updateFlashCard,
  deleteFlashCard,
  getFlashCardStats
};