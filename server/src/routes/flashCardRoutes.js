const express = require('express');
const {
  generateFromConversation,
  getFlashCards,
  getFlashCard,
  updateFlashCard,
  deleteFlashCard,
  getFlashCardStats
} = require('../controllers/flashCardController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

const router = express.Router();

// 从对话生成闪光卡片（需要认证）
router.post('/generate', authenticate, validate(schemas.generateFlashCard), generateFromConversation);

// 获取闪光卡片列表（需要认证）
router.get('/', authenticate, getFlashCards);

// 获取闪光卡片统计（需要认证）
router.get('/stats', authenticate, getFlashCardStats);

// 获取单个闪光卡片详情（需要认证）
router.get('/:cardId', authenticate, getFlashCard);

// 更新闪光卡片（需要认证）
router.put('/:cardId', authenticate, validate(schemas.updateFlashCard), updateFlashCard);

// 删除闪光卡片（需要认证）
router.delete('/:cardId', authenticate, deleteFlashCard);

module.exports = router;