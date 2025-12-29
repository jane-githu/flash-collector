const express = require('express');
const { sequelize } = require('../database/connection');

const router = express.Router();

// 健康检查端点
router.get('/health', async (req, res) => {
  try {
    // 检查数据库连接
    await sequelize.authenticate();
    
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      database: 'connected',
      services: {
        zhipu_ai: process.env.ZHIPU_API_KEY ? 'configured' : 'missing'
      }
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error.message,
      database: 'disconnected'
    });
  }
});

module.exports = router;