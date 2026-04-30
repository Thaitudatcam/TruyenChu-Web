// api/services/FavoriteService.js

module.exports = {
  // Thêm hoặc xóa yêu thích
  toggle: async (userId, storyId, storySlug, storyTitle, coverImage) => {
    // Kiểm tra đã yêu thích chưa
    const existing = await Favorite.findOne({ user: userId, story: storyId });
    
    if (existing) {
      // Nếu đã yêu thích -> xóa
      await Favorite.destroyOne({ id: existing.id });
      return { favorited: false, message: 'Đã xóa khỏi yêu thích' };
    } else {
      // Nếu chưa yêu thích -> thêm mới
      await Favorite.create({
        user: userId,
        story: storyId,
        storySlug,
        storyTitle,
        coverImage: coverImage || ''
      });
      return { favorited: true, message: 'Đã thêm vào yêu thích' };
    }
  },
  
  // Lấy danh sách yêu thích của user
  getFavorites: async (userId) => {
    // Lấy danh sách yêu thích
    const favorites = await Favorite.find({ user: userId }).sort('createdAt DESC');
    
    // Lấy thêm thông tin chapter mới nhất cho mỗi truyện
    for (let fav of favorites) {
      const story = await Story.findOne({ id: fav.story });
      if (story) {
        // Lấy danh sách chapters và đếm
        const chapters = await Chapter.find({ story: story.slug }).sort('chapterNumber DESC');
        fav.totalChapters = chapters.length;
        fav.latestChapter = chapters[0] || null; // Chapter mới nhất (số lớn nhất)
        fav.storyStatus = story.status;
      }
    }
    
    return favorites;
  },
  
  // Kiểm tra trạng thái yêu thích của 1 truyện
  check: async (userId, storyId) => {
    const existing = await Favorite.findOne({ user: userId, story: storyId });
    return { favorited: !!existing };
  }
};