// api/models/CommentLike.js
module.exports = {
  tableName: 'comment_likes',
  attributes: {
    id: { type: 'string', columnName: '_id' },
    commentId: { type: 'string', required: true },
    userId: { type: 'string', required: true },
    type: { type: 'string', isIn: ['like', 'dislike'], required: true },
    createdAt: { type: 'number', autoCreatedAt: true }
  },
  
  // Đảm bảo mỗi user chỉ có 1 reaction cho 1 comment
  customToJSON: function() {
    return this;
  }
};