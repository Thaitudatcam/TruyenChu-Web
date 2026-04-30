// api/models/Comment.js
module.exports = {
  tableName: 'comments',
  attributes: {
    id: { type: 'string', columnName: '_id' },
    user: { type: 'string', required: true },
    userEmail: { type: 'string', required: true },
    userName: { type: 'string', required: true },
    displayName: { type: 'string' },
    story: { type: 'string', required: true },
    storyTitle: { type: 'string', required: true },
    chapter: { type: 'string', defaultsTo: '' },
    chapterNumber: { type: 'number', defaultsTo: 0 },
    content: { type: 'string', required: true },
    createdAt: { type: 'number', autoCreatedAt: true },
    updatedAt: { type: 'number', autoUpdatedAt: true },
    
    // === THÊM 2 CỘT MỚI ===
    likesCount: { type: 'number', defaultsTo: 0 },
    dislikesCount: { type: 'number', defaultsTo: 0 }
  }
};