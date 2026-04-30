const HistoryService = require('../service/HistoryService');

module.exports = {
  // Lấy lịch sử đọc của user hiện tại
  getMyHistory: async (req, res) => {
    try {
      const result = await HistoryService.getMyHistory(req.user.id);
      return res.ok(result);
    } catch (err) {
      console.error(err);
      return res.serverError(err);
    }
  },
  
  // Xóa toàn bộ lịch sử đọc
  clearHistory: async (req, res) => {
    try {
      const result = await HistoryService.clearHistory(req.user.id);
      return res.ok(result);
    } catch (err) {
      return res.serverError(err);
    }
  },
  
  // Xóa 1 lịch sử cụ thể
  deleteHistory: async (req, res) => {
    try {
      const { id } = req.params;
      const result = await HistoryService.deleteHistory(id, req.user.id);
      return res.ok(result);
    } catch (err) {
      return res.serverError(err);
    }
  }
};