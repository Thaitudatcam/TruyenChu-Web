// api/services/CommentService.js (hoặc api/service/CommentService.js)

module.exports = {
  // Lấy bình luận theo story (kèm replies và like/dislike status)
  getByStory: async (storyId, userId = null) => {
    // Lấy comment gốc
    const comments = await Comment.find({ 
      story: storyId,
      parentId: ''//cmt gốc
    }).sort('createdAt DESC');
    
    // Lấy replies cho mỗi comment và thu thập tất cả comment IDs
    const allCommentIds = [];
    for (let comment of comments) {
      allCommentIds.push(comment.id);
      const replies = await Comment.find({ parentId: comment.id }).sort('createdAt ASC');
      comment.replies = replies;
      for (let reply of replies) {
        allCommentIds.push(reply.id);
      }
    }
    
    // Lấy reactions của user cho tất cả comments
    let userReactions = {};
    if (userId) {
      userReactions = await this.getUserReactionsForComments(allCommentIds, userId);
    }
    
    // Gắn userReaction vào từng comment (kể cả replies)
    const attachReaction = (comment) => {
      comment.userReaction = userReactions[comment.id] || null;
      if (comment.replies && comment.replies.length) {
        comment.replies.forEach(reply => attachReaction(reply));
      }
    };
    
    comments.forEach(comment => attachReaction(comment));
    
    return comments;
  },
  
  // Lấy bình luận theo chapter (kèm replies và like/dislike status)
  getByChapter: async (storyId, chapterNumber, userId = null) => {
    const comments = await Comment.find({ 
      story: storyId,
      chapterNumber: parseInt(chapterNumber),
      parentId: ''
    }).sort('createdAt DESC');
    
    // Lấy replies cho mỗi comment và thu thập tất cả comment IDs
    const allCommentIds = [];
    for (let comment of comments) {
      allCommentIds.push(comment.id);
      const replies = await Comment.find({ parentId: comment.id }).sort('createdAt ASC');
      comment.replies = replies;
      for (let reply of replies) {
        allCommentIds.push(reply.id);
      }
    }
    
    // Lấy reactions của user cho tất cả comments
    let userReactions = {};
    if (userId) {
      userReactions = await this.getUserReactionsForComments(allCommentIds, userId);
    }
    
    // Gắn userReaction vào từng comment (kể cả replies)
    const attachReaction = (comment) => {
      comment.userReaction = userReactions[comment.id] || null;
      if (comment.replies && comment.replies.length) {
        comment.replies.forEach(reply => attachReaction(reply));
      }
    };
    
    comments.forEach(comment => attachReaction(comment));
    
    return comments;
  },
  
  // Thêm bình luận mới
  create: async (data, userId) => {
    const { story, content, chapter, chapterNumber, parentId } = data;
    
    // Lấy thông tin story
    const storyObj = await Story.findOne({ slug: story });
    if (!storyObj) {
      throw new Error('Story not found');
    }
    
    // Lấy thông tin user để có displayName
    const user = await User.findOne({ id: userId });
    const displayName = user.displayName || user.name || user.email.split('@')[0];
    
    const commentData = {
      user: userId,
      userEmail: user.email,
      userName: displayName,
      displayName: displayName,
      story: story,
      storyTitle: storyObj.title,
      content: content,
      chapter: chapter || '',
      chapterNumber: chapterNumber || 0,
      parentId: parentId || '',
      likesCount: 0,
      dislikesCount: 0
    };
    
    const comment = await Comment.create(commentData).fetch();
    return comment;
  },
  
  // Cập nhật bình luận
  update: async (commentId, content, userId, userRole) => {
    // Tìm comment
    const comment = await Comment.findOne({ id: commentId });
    if (!comment) {
      throw new Error('Comment not found');
    }
    
    // Kiểm tra quyền
    if (comment.user !== userId && userRole !== 'admin') {
      throw new Error('Forbidden');
    }
    
    if (!content || content.trim() === '') {
      throw new Error('Content cannot be empty');
    }
    
    // Cập nhật
    const updated = await Comment.updateOne({ id: commentId }).set({ 
      content: content,
      updatedAt: Date.now()
    }).fetch();
    
    return updated;
  },
  
  // Xóa bình luận (xóa luôn replies và likes)
  delete: async (commentId, userId, userRole) => {
    // Tìm comment
    const comment = await Comment.findOne({ id: commentId });
    if (!comment) {
      throw new Error('Comment not found');
    }
    
    // Kiểm tra quyền
    if (comment.user !== userId && userRole !== 'admin') {
      throw new Error('Forbidden');
    }
    
    // Xóa tất cả likes của comment này
    await CommentLike.destroy({ commentId: commentId });
    
    // Xóa replies trước
    const replies = await Comment.find({ parentId: commentId });
    for (let reply of replies) {
      await CommentLike.destroy({ commentId: reply.id });
    }
    await Comment.destroy({ parentId: commentId });
    
    // Xóa comment chính
    await Comment.destroyOne({ id: commentId });
    
    return true;
  },
  
  // ========== LIKE/DISLIKE METHODS ==========
  
  // Like hoặc Dislike comment
  likeComment: async (commentId, userId, type) => {
    // type: 'like' hoặc 'dislike'
    
    // Kiểm tra comment tồn tại
    const comment = await Comment.findOne({ id: commentId });
    if (!comment) {
      throw new Error('Comment not found');
    }
    
    // Kiểm tra user đã reaction chưa
    const existingReaction = await CommentLike.findOne({
      commentId: commentId,
      userId: userId
    });
    
    let oldType = null;
    if (existingReaction) {
      oldType = existingReaction.type;
      
      // Nếu cùng loại -> hủy reaction (unlike/un-dislike)
      if (existingReaction.type === type) {
        await CommentLike.destroyOne({ id: existingReaction.id });
        
        // Cập nhật count
        if (type === 'like') {
          await Comment.updateOne({ id: commentId }).set({
            likesCount: Math.max(0, (comment.likesCount || 0) - 1)
          });
        } else {
          await Comment.updateOne({ id: commentId }).set({
            dislikesCount: Math.max(0, (comment.dislikesCount || 0) - 1)
          });
        }
        
        // Lấy comment mới nhất để trả về
        const updatedComment = await Comment.findOne({ id: commentId });
        
        return { 
          action: 'removed', 
          type: type, 
          commentId: commentId,
          likesCount: updatedComment.likesCount,
          dislikesCount: updatedComment.dislikesCount,
          userReaction: null
        };
      }
      
      // Nếu khác loại -> xóa cũ, thêm mới (chuyển từ like sang dislike hoặc ngược lại)
      await CommentLike.destroyOne({ id: existingReaction.id });
      
      // Cập nhật count cũ
      if (existingReaction.type === 'like') {
        await Comment.updateOne({ id: commentId }).set({
          likesCount: Math.max(0, (comment.likesCount || 0) - 1)
        });
      } else {
        await Comment.updateOne({ id: commentId }).set({
          dislikesCount: Math.max(0, (comment.dislikesCount || 0) - 1)
        });
      }
      
      // Cập nhật lại comment object sau khi thay đổi count
      const updatedCommentAfterRemove = await Comment.findOne({ id: commentId });
      
      // Thêm reaction mới
      await CommentLike.create({
        commentId: commentId,
        userId: userId,
        type: type
      });
      
      // Cập nhật count mới
      if (type === 'like') {
        await Comment.updateOne({ id: commentId }).set({
          likesCount: (updatedCommentAfterRemove.likesCount || 0) + 1
        });
      } else {
        await Comment.updateOne({ id: commentId }).set({
          dislikesCount: (updatedCommentAfterRemove.dislikesCount || 0) + 1
        });
      }
      
      const finalComment = await Comment.findOne({ id: commentId });
      
      return { 
        action: 'changed', 
        oldType: oldType,
        newType: type,
        commentId: commentId,
        likesCount: finalComment.likesCount,
        dislikesCount: finalComment.dislikesCount,
        userReaction: type
      };
    }
    
    // Chưa có reaction -> thêm mới
    await CommentLike.create({
      commentId: commentId,
      userId: userId,
      type: type
    });
    
    // Cập nhật count mới
    if (type === 'like') {
      await Comment.updateOne({ id: commentId }).set({
        likesCount: (comment.likesCount || 0) + 1
      });
    } else {
      await Comment.updateOne({ id: commentId }).set({
        dislikesCount: (comment.dislikesCount || 0) + 1
      });
    }
    
    const updatedComment = await Comment.findOne({ id: commentId });
    
    return { 
      action: 'added', 
      type: type, 
      commentId: commentId,
      likesCount: updatedComment.likesCount,
      dislikesCount: updatedComment.dislikesCount,
      userReaction: type
    };
  },
  
  // Lấy reaction của user cho 1 comment
  getUserReaction: async (commentId, userId) => {
    if (!userId) return null;
    
    const reaction = await CommentLike.findOne({
      commentId: commentId,
      userId: userId
    });
    
    return reaction ? reaction.type : null;
  },
  
  // Lấy reactions cho nhiều comments (tối ưu, tránh query N lần)
  getUserReactionsForComments: async (commentIds, userId) => {
    if (!userId || !commentIds.length) return {};
    
    const reactions = await CommentLike.find({
      commentId: commentIds,
      userId: userId
    });
    
    const result = {};
    reactions.forEach(r => {
      result[r.commentId] = r.type;
    });
    return result;
  }
};