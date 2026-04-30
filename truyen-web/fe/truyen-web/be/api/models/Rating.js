// api/models/Rating.js
module.exports = {
  tableName: 'ratings',
  attributes: {
    id: { type: 'string', columnName: '_id' },
    storyId: { type: 'string', required: true },
    userId: { type: 'string', required: true },
    value: { type: 'number', required: true, min: 1, max: 5 },
    createdAt: { type: 'number', autoCreatedAt: true },
    updatedAt: { type: 'number', autoUpdatedAt: true }
  }
};