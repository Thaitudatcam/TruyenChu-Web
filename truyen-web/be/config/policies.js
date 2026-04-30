// config/policies.js
module.exports.policies = {
  AuthController: { 
    register: true,
    login: true,
    me: 'isAuthenticated'
  },
  
  StoryController: {
    find: true,
    findOne: true,
    findBySlug: true,
    readChapter: 'isAuthenticated',
    getCategories: true,
    rate: 'isAuthenticated',  // ← THÊM DÒNG NÀY
    create: 'isAdmin',
    update: 'isAdmin',
    delete: 'isAdmin',
    createChapter: 'isAdmin',
    updateChapter: 'isAdmin',
    deleteChapter: 'isAdmin',
    getStoryForEdit: 'isAdmin'
  },
  
  HistoryController: {
    '*': 'isAuthenticated'
  },
  
  CommentController: {
    getByStory: true,
    getByChapter: true,
    create: 'isAuthenticated',
    update: 'isAuthenticated',
    delete: 'isAuthenticated',
    like: 'isAuthenticated',
    dislike: 'isAuthenticated',
  },

  UserController: {
    me: 'isAuthenticated',
    list: 'isAdmin',
    updateRole: 'isAdmin',
    changePassword: 'isAuthenticated',
    updateProfile: 'isAuthenticated'
  },

  FavoriteController: {
    toggle: 'isAuthenticated',
    getFavorites: 'isAuthenticated',
    check: 'isAuthenticated'
  },
};