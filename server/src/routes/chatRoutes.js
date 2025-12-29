const express = require('express');
const {
  sendMessage,
  getConversations,
  getConversation,
  deleteConversation,
  updateConversationTitle
} = require('../controllers/chatController');
const { optionalAuth, authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

const router = express.Router();

// 发送消息（支持匿名用户）
router.post('/message', optionalAuth, validate(schemas.sendMessage), sendMessage);

// 获取对话列表（需要认证）
router.get('/conversations', authenticate, getConversations);

// 获取对话详情（需要认证）
router.get('/conversations/:conversationId', authenticate, getConversation);

// 更新对话标题（需要认证）
router.put('/conversations/:conversationId/title', authenticate, updateConversationTitle);

// 删除对话（需要认证）
router.delete('/conversations/:conversationId', authenticate, deleteConversation);

module.exports = router;