const express = require('express');
const {
  quickAnalysis,
  getAnalysisHistory,
  getAnalysisStats
} = require('../controllers/analysisController');
const { optionalAuth, authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

const router = express.Router();

// 快速心理分析（支持匿名用户）
router.post('/quick', optionalAuth, validate(schemas.quickAnalysis), quickAnalysis);

// 获取分析历史（需要认证）
router.get('/history', authenticate, getAnalysisHistory);

// 获取分析统计（需要认证）
router.get('/stats', authenticate, getAnalysisStats);

module.exports = router;