const express = require('express');
const {
  createAnonymousUser,
  register,
  login,
  getProfile,
  updateProfile,
  deleteAccount
} = require('../controllers/userController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

const router = express.Router();

// 创建匿名用户
router.post('/anonymous', createAnonymousUser);

// 用户注册
router.post('/register', validate(schemas.register), register);

// 用户登录
router.post('/login', validate(schemas.login), login);

// 获取用户信息（需要认证）
router.get('/profile', authenticate, getProfile);

// 更新用户信息（需要认证）
router.put('/profile', authenticate, validate(schemas.updateProfile), updateProfile);

// 删除用户账户（需要认证）
router.delete('/account', authenticate, deleteAccount);

module.exports = router;