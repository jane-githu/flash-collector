// 确保在最开始加载环境变量
require('dotenv').config();

const { User, Conversation, Message, FlashCard } = require('../models');
const logger = require('../utils/logger');

async function seed() {
  try {
    logger.info('开始创建种子数据...');

    // 创建测试用户
    const testUser = await User.findOrCreate({
      where: { username: 'test_user' },
      defaults: {
        username: 'test_user',
        email: 'test@example.com',
        password_hash: 'test123456',
        nickname: '测试用户',
        is_anonymous: false,
        status: 'active',
        preferences: {
          theme: 'default',
          language: 'zh-CN',
          notifications: true
        }
      }
    });

    logger.info('测试用户创建完成:', { userId: testUser[0].id });

    // 创建示例对话
    const conversation = await Conversation.findOrCreate({
      where: { 
        user_id: testUser[0].id,
        title: '关于工作压力的对话' 
      },
      defaults: {
        user_id: testUser[0].id,
        title: '关于工作压力的对话',
        status: 'active',
        total_messages: 4,
        psychology_tags: ['工作压力', '情绪调节']
      }
    });

    // 创建示例消息
    const messages = [
      {
        conversation_id: conversation[0].id,
        user_id: testUser[0].id,
        role: 'user',
        content: '最近工作压力很大，总是感觉做不完，很焦虑。',
        emotion_detected: 'anxious',
        keywords: ['工作压力', '焦虑']
      },
      {
        conversation_id: conversation[0].id,
        user_id: testUser[0].id,
        role: 'assistant',
        content: '我理解你现在的焦虑感受。工作压力确实会让人感到不安。让我们一起探索一下，这些压力的具体来源是什么？',
        analysis: '情感验证，建立安全对话空间',
        suggestions: ['识别具体压力源', '探索应对策略', '关注自我关怀'],
        psychology_type: 'emotional_validation'
      },
      {
        conversation_id: conversation[0].id,
        user_id: testUser[0].id,
        role: 'user',
        content: '主要是任务太多，时间不够用，而且总担心做不好被批评。',
        emotion_detected: 'worried',
        keywords: ['时间管理', '完美主义', '担心']
      },
      {
        conversation_id: conversation[0].id,
        user_id: testUser[0].id,
        role: 'assistant',
        content: '你提到了两个重要的点：时间管理和对批评的担心。这种想要把事情做好的心态是很珍贵的，同时我们也可以学习如何更好地管理这种压力。',
        analysis: '认知重构，肯定积极意图',
        suggestions: ['时间管理技巧', '调整完美主义思维', '建立自信心'],
        psychology_type: 'cognitive_reframe'
      }
    ];

    for (const messageData of messages) {
      await Message.findOrCreate({
        where: {
          conversation_id: messageData.conversation_id,
          role: messageData.role,
          content: messageData.content
        },
        defaults: messageData
      });
    }

    logger.info('示例对话创建完成');

    // 创建示例闪光卡片
    const flashCards = [
      {
        user_id: testUser[0].id,
        conversation_id: conversation[0].id,
        title: '面对压力的勇气',
        message: '能够意识到工作压力并主动寻求帮助，这展现了你面对困难的勇气。这种自我觉察能力是心理健康的重要基础。',
        icon: '💪',
        color: 'linear-gradient(135deg, #667eea, #764ba2)',
        analysis: '自我觉察能力的肯定',
        psychology_type: 'self_awareness',
        original_text: '最近工作压力很大，总是感觉做不完，很焦虑。',
        tags: ['勇气', '自我觉察', '成长'],
        source: 'conversation'
      },
      {
        user_id: testUser[0].id,
        title: '完美主义的智慧',
        message: '你对工作的认真态度体现了责任心和专业精神。学会在追求卓越和自我关怀之间找到平衡，是成熟的表现。',
        icon: '⚖️',
        color: 'linear-gradient(135deg, #ff6b6b, #ffa726)',
        analysis: '完美主义的积极重构',
        psychology_type: 'cognitive_reframe',
        original_text: '总担心做不好被批评',
        tags: ['平衡', '智慧', '成长'],
        source: 'quick_analysis'
      }
    ];

    for (const cardData of flashCards) {
      await FlashCard.findOrCreate({
        where: {
          user_id: cardData.user_id,
          title: cardData.title
        },
        defaults: cardData
      });
    }

    logger.info('示例闪光卡片创建完成');

    // 创建匿名用户示例
    const anonymousUser = await User.findOrCreate({
      where: { username: 'anonymous_demo' },
      defaults: {
        username: 'anonymous_demo',
        is_anonymous: true,
        status: 'active'
      }
    });

    logger.info('匿名用户示例创建完成');

    logger.info('种子数据创建完成');

  } catch (error) {
    logger.error('创建种子数据失败:', error);
    throw error;
  }
}

// 如果直接运行此文件
if (require.main === module) {
  seed()
    .then(() => {
      logger.info('种子数据脚本执行完成');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('种子数据脚本执行失败:', error);
      process.exit(1);
    });
}

module.exports = { seed };