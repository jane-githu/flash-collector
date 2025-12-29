const { User, FlashCard } = require('../models');
const { sequelize } = require('../database/connection');
const zhipuAI = require('../services/zhipuAI');
const logger = require('../utils/logger');

// 快速心理分析
const quickAnalysis = async (req, res) => {
  try {
    const { content, analysisType = 'general' } = req.body;
    
    // 如果没有用户，创建匿名用户
    let user = req.user;
    if (!user) {
      const { v4: uuidv4 } = require('uuid');
      user = await User.create({
        username: `anonymous_${uuidv4().slice(0, 8)}`,
        is_anonymous: true,
        status: 'active'
      });
    }

    const startTime = Date.now();

    // 调用智谱AI进行潜能发现分析
    const flashCardData = await zhipuAI.generateFlashCardFromConversation(content, {
      conversationLength: 1,
      themes: 'quick_analysis',
      emotionalJourney: 'initial'
    });
    
    const processingTime = Date.now() - startTime;

    // 生成闪光卡片数据
    const flashCardDataForDB = {
      user_id: user.id,
      title: flashCardData.title,
      message: flashCardData.message,
      icon: flashCardData.icon || getIconForAnalysisType(analysisType),
      color: getColorForAnalysisType(analysisType),
      analysis: flashCardData.analysis,
      psychology_type: analysisType,
      original_text: content,
      tags: flashCardData.tags || ['潜能发现', '优势识别'],
      source: 'quick_analysis',
      metadata: {
        processing_time: processingTime,
        ai_model: 'zhipu-glm4',
        analysis_type: analysisType
      }
    };

    // 保存闪光卡片
    const flashCard = await FlashCard.create(flashCardDataForDB);

    logger.info('潜能发现分析完成:', {
      userId: user.id,
      analysisType,
      processingTime,
      flashCardId: flashCard.id
    });

    res.json({
      success: true,
      data: {
        analysis: {
          title: flashCardData.title,
          message: flashCardData.message,
          analysis: flashCardData.analysis,
          tags: flashCardData.tags || [],
          icon: flashCardData.icon
        },
        flashCard,
        user,
        processingTime
      }
    });

  } catch (error) {
    logger.error('潜能发现分析失败:', error);
    res.status(500).json({
      success: false,
      error: '潜能发现服务暂时不可用，请稍后重试'
    });
  }
};

// 根据分析类型获取图标
function getIconForAnalysisType(analysisType) {
  const icons = {
    cognitive: '🧠',
    emotional: '💝',
    behavioral: '🌱',
    interpersonal: '🤝',
    general: '✨'
  };
  return icons[analysisType] || '✨';
}

// 根据分析类型获取颜色
function getColorForAnalysisType(analysisType) {
  const colors = {
    cognitive: 'linear-gradient(135deg, #667eea, #764ba2)',
    emotional: 'linear-gradient(135deg, #ff6b6b, #ffa726)',
    behavioral: 'linear-gradient(135deg, #4ecdc4, #44a08d)',
    interpersonal: 'linear-gradient(135deg, #f093fb, #f5576c)',
    general: 'linear-gradient(135deg, #ffecd2, #fcb69f)'
  };
  return colors[analysisType] || colors.general;
}

// 获取分析历史
const getAnalysisHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, analysisType } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = { 
      user_id: userId, 
      source: 'quick_analysis' 
    };

    if (analysisType && analysisType !== 'all') {
      whereClause.psychology_type = analysisType;
    }

    const { count, rows: analyses } = await FlashCard.findAndCountAll({
      where: whereClause,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: offset
    });

    res.json({
      success: true,
      data: {
        analyses,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    logger.error('获取分析历史失败:', error);
    res.status(500).json({
      success: false,
      error: '获取分析历史失败'
    });
  }
};

// 获取分析统计
const getAnalysisStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // 获取各类型分析数量
    const stats = await FlashCard.findAll({
      where: { 
        user_id: userId, 
        source: 'quick_analysis' 
      },
      attributes: [
        'psychology_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['psychology_type'],
      raw: true
    });

    // 获取总数和最近分析
    const totalCount = await FlashCard.count({
      where: { 
        user_id: userId, 
        source: 'quick_analysis' 
      }
    });

    const recentAnalysis = await FlashCard.findOne({
      where: { 
        user_id: userId, 
        source: 'quick_analysis' 
      },
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        totalCount,
        typeStats: stats,
        recentAnalysis
      }
    });

  } catch (error) {
    logger.error('获取分析统计失败:', error);
    res.status(500).json({
      success: false,
      error: '获取分析统计失败'
    });
  }
};

module.exports = {
  quickAnalysis,
  getAnalysisHistory,
  getAnalysisStats
};