module.exports = {
  tableName: 'histories',
  attributes: {
    id: { type: 'string', columnName: '_id' },
    user: { type: 'string', required: true },      // ID của user
    story: { type: 'string', required: true },     // Slug của truyện
    chapter: { type: 'string', required: true },   // ID của chapter
    chapterNumber: { type: 'number', required: true },
    lastReadAt: { type: 'number', autoCreatedAt: true }
  }
};