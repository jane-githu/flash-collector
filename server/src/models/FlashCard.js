const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

const FlashCard = sequelize.define('FlashCard', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  conversation_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'conversations',
      key: 'id'
    }
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  icon: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: '✨'
  },
  color: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: 'linear-gradient(135deg, #667eea, #764ba2)'
  },
  analysis: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  psychology_type: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  original_text: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  source: {
    type: DataTypes.ENUM('conversation', 'quick_analysis', 'manual'),
    defaultValue: 'conversation'
  },
  is_favorite: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  view_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  shared_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  tableName: 'flash_cards',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['conversation_id']
    },
    {
      fields: ['psychology_type']
    },
    {
      fields: ['source']
    },
    {
      fields: ['is_favorite']
    },
    {
      fields: ['tags'],
      using: 'gin'
    },
    {
      fields: ['created_at']
    }
  ]
});

module.exports = FlashCard;