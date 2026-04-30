module.exports = {
  tableName: 'favorites',
  attributes: {
    id: { type: 'string', columnName: '_id' },
    user: { type: 'string', required: true },
    story: { type: 'string', required: true },
    storySlug: { type: 'string', required: true },
    storyTitle: { type: 'string', required: true },
    coverImage: { type: 'string' },
    createdAt: { type: 'number', autoCreatedAt: true }
  }
};