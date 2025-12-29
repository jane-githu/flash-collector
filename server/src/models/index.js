const User = require('./User');
const Conversation = require('./Conversation');
const Message = require('./Message');
const FlashCard = require('./FlashCard');

// 定义模型关联
// User 与 Conversation 的关联
User.hasMany(Conversation, {
  foreignKey: 'user_id',
  as: 'conversations',
  onDelete: 'CASCADE'
});
Conversation.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// Conversation 与 Message 的关联
Conversation.hasMany(Message, {
  foreignKey: 'conversation_id',
  as: 'messages',
  onDelete: 'CASCADE'
});
Message.belongsTo(Conversation, {
  foreignKey: 'conversation_id',
  as: 'conversation'
});

// User 与 Message 的关联
User.hasMany(Message, {
  foreignKey: 'user_id',
  as: 'messages',
  onDelete: 'CASCADE'
});
Message.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// User 与 FlashCard 的关联
User.hasMany(FlashCard, {
  foreignKey: 'user_id',
  as: 'flashCards',
  onDelete: 'CASCADE'
});
FlashCard.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// Conversation 与 FlashCard 的关联
Conversation.hasMany(FlashCard, {
  foreignKey: 'conversation_id',
  as: 'flashCards',
  onDelete: 'SET NULL'
});
FlashCard.belongsTo(Conversation, {
  foreignKey: 'conversation_id',
  as: 'conversation'
});

module.exports = {
  User,
  Conversation,
  Message,
  FlashCard
};