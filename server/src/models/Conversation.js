const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

const Conversation = sequelize.define('Conversation', {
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
  title: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('active', 'completed', 'archived'),
    defaultValue: 'active'
  },
  session_data: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  total_messages: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  last_message_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  psychology_tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  sentiment_analysis: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  tableName: 'conversations',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['status']
    },
    {
      fields: ['last_message_at']
    },
    {
      fields: ['psychology_tags'],
      using: 'gin'
    }
  ]
});

module.exports = Conversation;