const { User } = require('../models');
const { generateToken } = require('../middleware/auth');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');

// 创建匿名用户
const createAnonymousUser = async (req, res) => {
  try {
    const anonymousUser = await User.create({
      username: `anonymous_${uuidv4().slice(0, 8)}`,
      is_anonymous: true,
      status: 'active'
    });

    const token = generateToken(anonymousUser.id);

    logger.info('创建匿名用户成功:', { userId: anonymousUser.id });

    res.status(201).json({
      success: true,
      data: {
        user: anonymousUser,
        token
      }
    });
  } catch (error) {
    logger.error('创建匿名用户失败:', error);
    res.status(500).json({
      success: false,
      error: '创建用户失败'
    });
  }
};

// 用户注册
const register = async (req, res) => {
  try {
    const { username, email, password, nickname } = req.body;

    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: '用户名已存在'
      });
    }

    // 检查邮箱是否已存在
    if (email) {
      const existingEmail = await User.findOne({ where: { email } });
      if (existingEmail) {
        return res.status(400).json({
          success: false,
          error: '邮箱已被使用'
        });
      }
    }

    const user = await User.create({
      username,
      email,
      password_hash: password,
      nickname: nickname || username,
      is_anonymous: false,
      status: 'active'
    });

    const token = generateToken(user.id);

    logger.info('用户注册成功:', { userId: user.id, username });

    res.status(201).json({
      success: true,
      data: {
        user,
        token
      }
    });
  } catch (error) {
    logger.error('用户注册失败:', error);
    res.status(500).json({
      success: false,
      error: '注册失败'
    });
  }
};

// 用户登录
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username } });
    if (!user || user.is_anonymous) {
      return res.status(401).json({
        success: false,
        error: '用户名或密码错误'
      });
    }

    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: '用户名或密码错误'
      });
    }

    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        error: '账户已被禁用'
      });
    }

    const token = generateToken(user.id);

    // 更新最后登录时间
    await user.update({ last_active: new Date() });

    logger.info('用户登录成功:', { userId: user.id, username });

    res.json({
      success: true,
      data: {
        user,
        token
      }
    });
  } catch (error) {
    logger.error('用户登录失败:', error);
    res.status(500).json({
      success: false,
      error: '登录失败'
    });
  }
};

// 获取用户信息
const getProfile = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: req.user
      }
    });
  } catch (error) {
    logger.error('获取用户信息失败:', error);
    res.status(500).json({
      success: false,
      error: '获取用户信息失败'
    });
  }
};

// 更新用户信息
const updateProfile = async (req, res) => {
  try {
    const { nickname, email, preferences } = req.body;
    const user = req.user;

    const updateData = {};
    if (nickname !== undefined) updateData.nickname = nickname;
    if (email !== undefined) updateData.email = email;
    if (preferences !== undefined) updateData.preferences = preferences;

    await user.update(updateData);

    logger.info('用户信息更新成功:', { userId: user.id });

    res.json({
      success: true,
      data: {
        user: await user.reload()
      }
    });
  } catch (error) {
    logger.error('更新用户信息失败:', error);
    res.status(500).json({
      success: false,
      error: '更新用户信息失败'
    });
  }
};

// 删除用户账户
const deleteAccount = async (req, res) => {
  try {
    const user = req.user;

    // 软删除：更新状态为 inactive
    await user.update({ status: 'inactive' });

    logger.info('用户账户删除成功:', { userId: user.id });

    res.json({
      success: true,
      message: '账户已删除'
    });
  } catch (error) {
    logger.error('删除用户账户失败:', error);
    res.status(500).json({
      success: false,
      error: '删除账户失败'
    });
  }
};

module.exports = {
  createAnonymousUser,
  register,
  login,
  getProfile,
  updateProfile,
  deleteAccount
};