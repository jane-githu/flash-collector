// 确保在最开始加载环境变量
require('dotenv').config();

const { sequelize } = require('./connection');
const logger = require('../utils/logger');

async function migrate() {
  try {
    logger.info('开始数据库迁移...');
    
    // 打印连接信息用于调试
    logger.info('数据库连接配置:', {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'flash_collector',
      username: process.env.DB_USER || 'postgres'
    });

    // 测试数据库连接
    await sequelize.authenticate();
    logger.info('数据库连接成功');

    // 同步所有模型（需要先导入模型）
    const { User, Conversation, Message, FlashCard } = require('../models');
    
    await sequelize.sync({ force: false, alter: true });
    logger.info('数据库模型同步完成');

    // 创建索引（如果需要额外的索引）
    await createAdditionalIndexes();

    logger.info('数据库迁移完成');
    process.exit(0);

  } catch (error) {
    logger.error('数据库迁移失败:', error);
    process.exit(1);
  }
}

async function createAdditionalIndexes() {
  try {
    // 创建复合索引（使用 IF NOT EXISTS 避免重复创建错误）
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_messages_conversation_created 
      ON messages (conversation_id, created_at DESC);
    `);

    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_flash_cards_user_source_created 
      ON flash_cards (user_id, source, created_at DESC);
    `);

    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_conversations_user_status_updated 
      ON conversations (user_id, status, last_message_at DESC);
    `);

    logger.info('额外索引创建完成');
  } catch (error) {
    logger.warn('创建额外索引时出现警告:', error.message);
  }
}

// 如果直接运行此文件
if (require.main === module) {
  migrate();
}

module.exports = { migrate };