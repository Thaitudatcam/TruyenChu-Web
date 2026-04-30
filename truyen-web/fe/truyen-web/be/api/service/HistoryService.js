// api/services/HistoryService.js

module.exports = {
  // Lấy lịch sử đọc của user
  getMyHistory: async (userId) => {
    // Lấy tất cả lịch sử của user, sắp xếp theo thời gian đọc gần nhất
    const histories = await History.find({ user: userId })
      .sort('lastReadAt DESC');
    
    // Nhóm các chapter đã đọc theo story
    const readChaptersMap = {};//tạo ra một object rỗng để lưu trữ danh sách các chapter đã đọc, được nhóm theo từng truyện.
    
    for (let history of histories) {
      // Lấy thông tin chapter
      const chapter = await Chapter.findOne({ id: history.chapter });
      if (chapter) {
        // Nhóm chapter theo story
        if (!readChaptersMap[history.story]) {
          readChaptersMap[history.story] = [];
        }
        readChaptersMap[history.story].push({
          id: chapter.id,
          chapterNumber: chapter.chapterNumber
        });
        // Gắn thông tin chapter vào history
        history.chapter = chapter;
      }
      
      // Lấy thông tin story để có tên truyện
      const story = await Story.findOne({ slug: history.story });
      if (story) {
        history.storyTitle = story.title;
        history.storyCover = story.coverImage;
      }
    }
    
    // Trả về cả histories và readChaptersMap
    return {
      histories: histories,
      readChapters: readChaptersMap
    };
  },
  
  // Xóa toàn bộ lịch sử của user
  clearHistory: async (userId) => {
    await History.destroy({ user: userId });
    return { message: 'History cleared' };
  },
  
  // Xóa 1 lịch sử cụ thể
  deleteHistory: async (historyId, userId) => {
    await History.destroyOne({ id: historyId, user: userId });
    return { message: 'History entry deleted' };
  }
};