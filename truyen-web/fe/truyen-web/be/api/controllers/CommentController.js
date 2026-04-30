// api/controllers/CommentController.js
const CommentService = require('../service/CommentService');

module.exports = {
  getByStory: async (req, res) => {
    try {
      const { storyId } = req.params;
      const userId = req.user ? req.user.id : null;
      const comments = await CommentService.getByStory(storyId, userId);
      return res.ok(comments);
    } catch (err) {
      return res.serverError(err);
    }
  },
  
  getByChapter: async (req, res) => {
    try {
      const { storyId, chapterNumber } = req.params;
      const userId = req.user ? req.user.id : null;
      const comments = await CommentService.getByChapter(storyId, chapterNumber, userId);
      return res.ok(comments);
    } catch (err) {
      return res.serverError(err);
    }
  },
  
  create: async (req, res) => {
    try {
      const { story, content, chapter, chapterNumber, parentId } = req.body;
      
      if (!story || !content) {
        return res.badRequest({ message: 'Story and content are required' });
      }
      
      const comment = await CommentService.create(
        { story, content, chapter, chapterNumber, parentId },
        req.user.id
      );
      
      return res.status(201).json(comment);
    } catch (err) {
      if (err.message === 'Story not found') {
        return res.badRequest({ message: err.message });
      }
      return res.serverError(err);
    }
  },
  
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { content } = req.body;
      
      if (!content || content.trim() === '') {
        return res.badRequest({ message: 'Content cannot be empty' });
      }
      
      const updated = await CommentService.update(id, content, req.user.id, req.user.role);
      
      return res.ok(updated);
    } catch (err) {
      if (err.message === 'Comment not found') {
        return res.notFound({ message: err.message });
      }
      if (err.message === 'Forbidden') {
        return res.status(403).json({ message: err.message });
      }
      return res.serverError(err);
    }
  },
  
  delete: async (req, res) => {
    try {
      const { id } = req.params;
      await CommentService.delete(id, req.user.id, req.user.role);
      
      return res.ok({ message: 'Comment deleted' });
    } catch (err) {
      if (err.message === 'Comment not found') {
        return res.notFound({ message: err.message });
      }
      if (err.message === 'Forbidden') {
        return res.status(403).json({ message: err.message });
      }
      return res.serverError(err);
    }
  },
  
  // ========== LIKE/DISLIKE ACTIONS ==========
  
  // Like comment
  like: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const result = await CommentService.likeComment(id, userId, 'like');
      return res.ok(result);
    } catch (err) {
      if (err.message === 'Comment not found') {
        return res.notFound({ message: err.message });
      }
      return res.serverError(err);
    }
  },
  
  // Dislike comment
  dislike: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const result = await CommentService.likeComment(id, userId, 'dislike');
      return res.ok(result);
    } catch (err) {
      if (err.message === 'Comment not found') {
        return res.notFound({ message: err.message });
      }
      return res.serverError(err);
    }
  }
};