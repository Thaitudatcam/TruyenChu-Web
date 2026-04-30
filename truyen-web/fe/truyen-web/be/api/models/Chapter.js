module.exports = {
  tableName: 'chapters',
  attributes: {
    id: { type: 'string', columnName: '_id' },
    story: { type: 'string', required: true },
    chapterNumber: { type: 'number', required: true },
    title: { type: 'string' },
    content: { type: 'string', required: true },
    views: { type: 'number', defaultsTo: 0 }
  }
};