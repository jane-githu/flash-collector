const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  conversation_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'conversations',
      key: 'id'
    }
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  role: {
    type: DataTypes.ENUM('user', 'assistant', 'system'),
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  analysis: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  suggestions: {
    type: DataTypes.ARRAY(DataTypes.TEXT),
    defaultValue: []
  },
  psychology_type: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  emotion_detected: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  keywords: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  ai_model_used: {
    type: DataTypes.STRING(50),
    defaultValue: 'zhipu-ai'
  },
  processing_time: {
    type: DataTypes.INTEGER, // 毫秒
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  tableName: 'messages',
  indexes: [
    {
      fields: ['conversation_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['role']
    },
    {
      fields: ['psychology_type']
    },
    {
      fields: ['emotion_detected']
    },
    {
      fields: ['keywords'],
      using: 'gin'
    },
    {
      fields: ['created_at']
    }
  ]
});

module.exports = Message;