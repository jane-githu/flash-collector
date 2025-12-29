const express = require('express');
const userRoutes = require('./userRoutes');
const chatRoutes = require('./chatRoutes');
const analysisRoutes = require('./analysisRoutes');
const flashCardRoutes = require('./flashCardRoutes');
const healthRoutes = require('./healthRoutes');

const router = express.Router();

// 健康检查路由
router.use('/', healthRoutes);

// API 版本信息
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: '闪光收集器 API - 心理专家版',
    version: '1.0.0',
    features: [
      '智谱AI心理对话',
      '专业心理分析',
      '闪光卡片生成',
      '用户数据管理'
    ],
    endpoints: {
      users: '/api/users',
      chat: '/api/chat',
      analysis: '/api/analysis',
      flashCards: '/api/flash-cards',
      health: '/health'
    }
  });
});

// 路由模块
router.use('/users', userRoutes);
router.use('/chat', chatRoutes);
router.use('/analysis', analysisRoutes);
router.use('/flash-cards', flashCardRoutes);

module.exports = router;