const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../utils/logger');

// JWT 认证中间件
const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: '访问令牌缺失'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.userId);

    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        error: '用户不存在或已被禁用'
      });
    }

    // 更新最后活跃时间
    await user.update({ last_active: new Date() });

    req.user = user;
    next();
  } catch (error) {
    logger.error('JWT认证失败:', error);
    res.status(401).json({
      success: false,
      error: '无效的访问令牌'
    });
  }
};

// 可选认证中间件（支持匿名用户）
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.userId);
      
      if (user && user.status === 'active') {
        await user.update({ last_active: new Date() });
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // 认证失败时继续执行，但不设置 req.user
    logger.debug('可选认证失败:', error.message);
    next();
  }
};

// 生成 JWT 令牌
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

module.exports = {
  authenticate,
  optionalAuth,
  generateToken
};