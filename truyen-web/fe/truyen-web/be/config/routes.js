// config/routes.js
module.exports.routes = {
  // ==================== AUTH ====================
  'POST /api/register': 'AuthController.register',
  'POST /api/login': 'AuthController.login',
  'GET /api/me': 'AuthController.me',
  
  // ==================== PUBLIC - TRUYỆN ====================
  'GET /api/stories': 'StoryController.find',
  'GET /api/stories/:id': 'StoryController.findOne',
  'GET /api/stories/slug/:slug': 'StoryController.findBySlug',
  
  // ==================== RATING ====================
  'POST /api/stories/:id/rate': 'StoryController.rate',
  
  // ==================== PUBLIC - CHAPTER ====================
  'GET /api/chapters/:id': 'StoryController.readChapter',
  
  // ==================== PUBLIC - BÌNH LUẬN ====================
  'GET /api/comments/story/:storyId': 'CommentController.getByStory',
  'GET /api/comments/story/:storyId/chapter/:chapterNumber': 'CommentController.getByChapter',
  
  // ==================== ADMIN - TRUYỆN ====================
  'POST /api/stories': 'StoryController.create',
  'PUT /api/stories/:id': 'StoryController.update',
  'DELETE /api/stories/:id': 'StoryController.delete',
  'GET /api/admin/stories/:id': 'StoryController.getStoryForEdit',
  
  // ==================== ADMIN - CHAPTER ====================
  'POST /api/chapters': 'StoryController.createChapter',
  'PUT /api/chapters/:id': 'StoryController.updateChapter',
  'DELETE /api/chapters/:id': 'StoryController.deleteChapter',
  
  // ==================== BÌNH LUẬN ====================
  'POST /api/comments': 'CommentController.create',
  'PUT /api/comments/:id': 'CommentController.update',
  'DELETE /api/comments/:id': 'CommentController.delete',
  
  // ==================== COMMENT LIKE/DISLIKE ====================
  'POST /api/comments/:id/like': 'CommentController.like',
  'POST /api/comments/:id/dislike': 'CommentController.dislike',
  
  // ==================== LỊCH SỬ ĐỌC ====================
  'GET /api/history': 'HistoryController.getMyHistory',
  'DELETE /api/history': 'HistoryController.clearHistory',
  'DELETE /api/history/:id': 'HistoryController.deleteHistory',
  
  // ==================== ADMIN - USERS ====================
  'GET /api/users': 'UserController.list',
  'PUT /api/users/:id/role': 'UserController.updateRole',
  
  // ==================== USER PROFILE ====================
  'PUT /api/user/change-password': 'UserController.changePassword',
  'PUT /api/user/profile': 'UserController.updateProfile',
  
  // ==================== CATEGORIES ====================
  'GET /api/categories': 'StoryController.getCategories',
  
  // ==================== FAVORITES ====================
  'POST /api/favorites/toggle': 'FavoriteController.toggle',
  'GET /api/favorites': 'FavoriteController.getFavorites',
  'GET /api/favorites/check/:storyId': 'FavoriteController.check',
};