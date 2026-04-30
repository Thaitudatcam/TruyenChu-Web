const FavoriteService = require('../service/FavoriteService');

module.exports = {
  // Thêm hoặc xóa yêu thích
  toggle: async (req, res) => {
    try {
      const { storyId, storySlug, storyTitle, coverImage } = req.body;
      const userId = req.user.id;
      
      const result = await FavoriteService.toggle(
        userId, storyId, storySlug, storyTitle, coverImage
      );
      
      return res.ok(result);
    } catch (err) {
      return res.serverError(err);
    }
  },
  
  // Lấy danh sách yêu thích của user
  getFavorites: async (req, res) => {
    try {
      const favorites = await FavoriteService.getFavorites(req.user.id);
      return res.ok(favorites);
    } catch (err) {
      console.error(err);
      return res.serverError(err);
    }
  },
  
  // Kiểm tra trạng thái yêu thích của 1 truyện
  check: async (req, res) => {
    try {
      const { storyId } = req.params;
      const result = await FavoriteService.check(req.user.id, storyId);
      return res.ok(result);
    } catch (err) {
      return res.serverError(err);
    }
  }
};