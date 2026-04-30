// api/controllers/StoryController.js
const StoryService = require('../service/StoryService');

module.exports = {
  find: async (req, res) => {
    try {
      const { 
        page = 1, 
        limit = 12, 
        keyword, 
        categories, 
        status, 
        sortBy = 'createdAt' 
      } = req.query;
      
      const result = await StoryService.findWithFilters({
        page: parseInt(page),
        limit: parseInt(limit),
        keyword,
        categories: categories ? categories.split(',') : [],
        status,
        sortBy,
        userId: req.user?.id
      });
      
      return res.ok(result);
    } catch (err) {
      console.error('Error in find stories:', err);
      return res.serverError(err);
    }
  },

  findOne: async (req, res) => {
    try {
      const isEdit = req.query.edit === 'true';
      const story = await StoryService.findOne(req.params.id, isEdit, req.user?.id);
      if (!story) return res.notFound();
      return res.ok(story);
    } catch (err) {
      console.error('Error in findOne:', err);
      return res.serverError(err);
    }
  },

  findBySlug: async (req, res) => {
    try {
      const story = await StoryService.findBySlug(req.params.slug, req.user?.id);
      if (!story) return res.notFound();
      return res.ok(story);
    } catch (err) {
      console.error('Error in findBySlug:', err);
      return res.serverError(err);
    }
  },

  rate: async (req, res) => {
    try {
      const { id } = req.params;
      const { value } = req.body;
      const userId = req.user.id;
      
      if (!value || value < 1 || value > 5) {
        return res.badRequest({ message: 'Rating must be between 1 and 5' });
      }
      
      const result = await StoryService.rateStory(id, userId, parseInt(value));
      return res.ok(result);
    } catch (err) {
      if (err.message === 'Story not found') {
        return res.notFound({ message: err.message });
      }
      console.error('Error in rate:', err);
      return res.serverError(err);
    }
  },

  readChapter: async (req, res) => {
    try {
      const chapter = await StoryService.readChapter(req.params.id, req.user?.id);
      if (!chapter) return res.notFound();
      return res.ok(chapter);
    } catch (err) {
      console.error('Error in readChapter:', err);
      return res.serverError(err);
    }
  },

  getCategories: async (req, res) => {
    try {
      const categories = await StoryService.getCategories();
      return res.ok(categories);
    } catch (err) {
      console.error('Error in getCategories:', err);
      return res.serverError(err);
    }
  },

  // ===== SỬA: Thêm author từ req.user =====
  create: async (req, res) => {
    try {
      const { title, slug, description, coverImage, categories } = req.body;
      
      if (!title) return res.badRequest({ message: 'Title is required' });
      if (title.length < 3) return res.badRequest({ message: 'Title must be at least 3 characters' });
      if (title.length > 200) return res.badRequest({ message: 'Title must not exceed 200 characters' });
      
      if (!slug) return res.badRequest({ message: 'Slug is required' });
      if (slug.length < 3) return res.badRequest({ message: 'Slug must be at least 3 characters' });
      if (slug.length > 100) return res.badRequest({ message: 'Slug must not exceed 100 characters' });
      
      if (description && description.length > 5000) {
        return res.badRequest({ message: 'Description must not exceed 5000 characters' });
      }
      
      // THÊM author từ user đang đăng nhập
      const story = await StoryService.create({ 
        title, 
        slug, 
        description, 
        coverImage, 
        categories,
        author: req.user.id
      });
      
      return res.status(201).json(story);
    } catch (err) {
      if (err.message === 'Slug already exists') {
        return res.badRequest({ message: err.message });
      }
      console.error('Error in create:', err);
      return res.serverError(err);
    }
  },

  update: async (req, res) => {
    try {
      const updated = await StoryService.update(req.params.id, req.body, req.user);
      return res.ok(updated);
    } catch (err) {
      if (err.message === 'Forbidden') {
        return res.status(403).json({ message: err.message });
      }
      if (err.message === 'Story not found') {
        return res.notFound({ message: err.message });
      }
      console.error('Error in update:', err);
      return res.serverError(err);
    }
  },

  delete: async (req, res) => {
    try {
      const deleted = await StoryService.delete(req.params.id, req.user);
      if (!deleted) return res.notFound();
      return res.ok({ message: 'Deleted' });
    } catch (err) {
      if (err.message === 'Forbidden') {
        return res.status(403).json({ message: err.message });
      }
      console.error('Error in delete:', err);
      return res.serverError(err);
    }
  },

  createChapter: async (req, res) => {
    try {
      const { story, chapterNumber, title, content } = req.body;
      
      if (!story) return res.badRequest({ message: 'Story slug is required' });
      if (!chapterNumber) return res.badRequest({ message: 'Chapter number is required' });
      if (chapterNumber < 1) return res.badRequest({ message: 'Chapter number must be at least 1' });
      if (!content) return res.badRequest({ message: 'Content is required' });
      if (content.length < 10) return res.badRequest({ message: 'Content must be at least 10 characters' });
      if (title && title.length > 200) return res.badRequest({ message: 'Title must not exceed 200 characters' });
      
      const chapter = await StoryService.createChapter({ story, chapterNumber, title, content }, req.user);
      return res.status(201).json(chapter);
    } catch (err) {
      if (err.message === 'Story not found') {
        return res.badRequest({ message: err.message });
      }
      if (err.message === 'Forbidden') {
        return res.status(403).json({ message: err.message });
      }
      if (err.message.includes('already exists')) {
        return res.badRequest({ message: err.message });
      }
      console.error('Error in createChapter:', err);
      return res.serverError(err);
    }
  },

  updateChapter: async (req, res) => {
    try {
      const updated = await StoryService.updateChapter(req.params.id, req.body, req.user);
      return res.ok(updated);
    } catch (err) {
      if (err.message === 'Forbidden') {
        return res.status(403).json({ message: err.message });
      }
      console.error('Error in updateChapter:', err);
      return res.serverError(err);
    }
  },

  deleteChapter: async (req, res) => {
    try {
      await StoryService.deleteChapter(req.params.id, req.user);
      return res.ok({ message: 'Deleted' });
    } catch (err) {
      if (err.message === 'Forbidden') {
        return res.status(403).json({ message: err.message });
      }
      console.error('Error in deleteChapter:', err);
      return res.serverError(err);
    }
  },

  getStoryForEdit: async (req, res) => {
    try {
      const story = await StoryService.getForEdit(req.params.id);
      if (!story) return res.notFound({ message: 'Story not found' });
      return res.ok(story);
    } catch (err) {
      console.error('Error in getStoryForEdit:', err);
      return res.serverError(err);
    }
  }
};