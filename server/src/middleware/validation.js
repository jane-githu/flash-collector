const Joi = require('joi');

// 验证中间件工厂
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: '请求数据验证失败',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    
    next();
  };
};

// 验证模式定义
const schemas = {
  // 用户注册
  register: Joi.object({
    username: Joi.string().min(3).max(50).required(),
    email: Joi.string().email().optional(),
    password: Joi.string().min(6).max(100).optional(),
    nickname: Joi.string().max(50).optional()
  }),

  // 用户登录
  login: Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
  }),

  // 发送消息
  sendMessage: Joi.object({
    content: Joi.string().min(1).max(5000).required(),
    conversationId: Joi.string().uuid().allow(null).optional()
  }),

  // 快速分析
  quickAnalysis: Joi.object({
    content: Joi.string().min(1).max(5000).required(),
    analysisType: Joi.string().valid('cognitive', 'emotional', 'behavioral', 'interpersonal', 'general').optional()
  }),

  // 生成闪光卡片
  generateFlashCard: Joi.object({
    conversationId: Joi.string().uuid().optional(),
    selectedMessages: Joi.array().items(Joi.string().uuid()).min(1).required(),
    customTitle: Joi.string().max(200).optional()
  }),

  // 更新用户信息
  updateProfile: Joi.object({
    nickname: Joi.string().max(50).optional(),
    email: Joi.string().email().optional(),
    preferences: Joi.object().optional()
  }),

  // 更新闪光卡片
  updateFlashCard: Joi.object({
    title: Joi.string().max(200).optional(),
    isFavorite: Joi.boolean().optional(),
    tags: Joi.array().items(Joi.string().max(50)).optional()
  })
};

module.exports = {
  validate,
  schemas
};