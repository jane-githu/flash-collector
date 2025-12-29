const { Conversation, Message, User } = require('../models');
const zhipuAI = require('../services/zhipuAI');
const logger = require('../utils/logger');

// 发送消息
const sendMessage = async (req, res) => {
  try {
    const { content, conversationId } = req.body;
    const userId = req.user?.id;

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

    // 获取或创建对话
    let conversation;
    if (conversationId) {
      conversation = await Conversation.findOne({
        where: { id: conversationId, user_id: user.id }
      });
      if (!conversation) {
        return res.status(404).json({
          success: false,
          error: '对话不存在'
        });
      }
    } else {
      // 创建新对话
      conversation = await Conversation.create({
        user_id: user.id,
        title: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
        status: 'active'
      });
    }

    // 保存用户消息
    const userMessage = await Message.create({
      conversation_id: conversation.id,
      user_id: user.id,
      role: 'user',
      content: content
    });

    // 获取对话历史
    const chatHistory = await Message.findAll({
      where: { conversation_id: conversation.id },
      order: [['created_at', 'ASC']],
      limit: 20
    });

    const startTime = Date.now();

    // 调用智谱AI生成回应
    const aiResponse = await zhipuAI.generateChatResponse(
      content,
      chatHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      {
        conversationLength: chatHistory.length,
        userId: user.id
      }
    );

    const processingTime = Date.now() - startTime;

    // 保存AI回应
    const assistantMessage = await Message.create({
      conversation_id: conversation.id,
      user_id: user.id,
      role: 'assistant',
      content: aiResponse.message,
      analysis: aiResponse.analysis,
      suggestions: aiResponse.suggestions || [],
      psychology_type: aiResponse.psychologyType || 'general',
      ai_model_used: 'zhipu-glm4',
      processing_time: processingTime
    });

    // 更新对话信息
    await conversation.update({
      total_messages: chatHistory.length + 2,
      last_message_at: new Date()
    });

    logger.info('消息发送成功:', {
      userId: user.id,
      conversationId: conversation.id,
      processingTime
    });

    res.json({
      success: true,
      data: {
        conversation: {
          id: conversation.id,
          title: conversation.title
        },
        userMessage,
        assistantMessage,
        user: user
      }
    });

  } catch (error) {
    logger.error('发送消息失败:', error);
    res.status(500).json({
      success: false,
      error: '消息发送失败，请稍后重试'
    });
  }
};

// 获取对话列表
const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;

    const offset = (page - 1) * limit;

    const { count, rows: conversations } = await Conversation.findAndCountAll({
      where: { user_id: userId },
      order: [['last_message_at', 'DESC']],
      limit: parseInt(limit),
      offset: offset,
      include: [
        {
          model: Message,
          as: 'messages',
          limit: 1,
          order: [['created_at', 'DESC']],
          attributes: ['content', 'role', 'created_at']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        conversations,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    logger.error('获取对话列表失败:', error);
    res.status(500).json({
      success: false,
      error: '获取对话列表失败'
    });
  }
};

// 获取对话详情
const getConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;

    const conversation = await Conversation.findOne({
      where: { id: conversationId, user_id: userId },
      include: [
        {
          model: Message,
          as: 'messages',
          order: [['created_at', 'ASC']]
        }
      ]
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: '对话不存在'
      });
    }

    res.json({
      success: true,
      data: {
        conversation
      }
    });

  } catch (error) {
    logger.error('获取对话详情失败:', error);
    res.status(500).json({
      success: false,
      error: '获取对话详情失败'
    });
  }
};

// 删除对话
const deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;

    const conversation = await Conversation.findOne({
      where: { id: conversationId, user_id: userId }
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: '对话不存在'
      });
    }

    // 删除对话（级联删除消息）
    await conversation.destroy();

    logger.info('对话删除成功:', { userId, conversationId });

    res.json({
      success: true,
      message: '对话已删除'
    });

  } catch (error) {
    logger.error('删除对话失败:', error);
    res.status(500).json({
      success: false,
      error: '删除对话失败'
    });
  }
};

// 更新对话标题
const updateConversationTitle = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { title } = req.body;
    const userId = req.user.id;

    const conversation = await Conversation.findOne({
      where: { id: conversationId, user_id: userId }
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: '对话不存在'
      });
    }

    await conversation.update({ title });

    logger.info('对话标题更新成功:', { userId, conversationId, title });

    res.json({
      success: true,
      data: {
        conversation
      }
    });

  } catch (error) {
    logger.error('更新对话标题失败:', error);
    res.status(500).json({
      success: false,
      error: '更新对话标题失败'
    });
  }
};

module.exports = {
  sendMessage,
  getConversations,
  getConversation,
  deleteConversation,
  updateConversationTitle
};