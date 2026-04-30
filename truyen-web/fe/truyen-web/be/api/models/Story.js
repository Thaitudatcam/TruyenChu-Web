// api/models/Story.js
module.exports = {
  tableName: 'stories',
  attributes: {
    id: { type: 'string', columnName: '_id' },
    title: { type: 'string', required: true },
    slug: { type: 'string', required: true, unique: true },
    author: { model: 'user', required: true },
    description: { type: 'string' },
    coverImage: { type: 'string' },
    categories: { type: 'json', defaultsTo: [] },
    status: { type: 'string', defaultsTo: 'approved' },
    views: { type: 'number', defaultsTo: 0 },
    // ===== THÊM 2 TRƯỜNG RATING =====
    ratingAvg: { type: 'number', defaultsTo: 0 },
    ratingCount: { type: 'number', defaultsTo: 0 }
  }
};