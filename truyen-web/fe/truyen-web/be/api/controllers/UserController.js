const UserService = require('../service/UserService');

module.exports = {
  // Lấy thông tin user hiện tại
  me: async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      const user = await UserService.getMe(req.user.id);
      return res.ok(user);
    } catch (err) {
      console.error('Error in me:', err);
      if (err.message === 'User not found') {
        return res.notFound({ message: err.message });
      }
      return res.serverError(err);
    }
  },
  
  // Cập nhật displayName
  updateProfile: async (req, res) => {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      const { displayName } = req.body;
      const updated = await UserService.updateProfile(req.user.id, displayName);
      return res.ok(updated);
    } catch (err) {
      console.error('Error in updateProfile:', err);
      if (err.message === 'User not found') {
        return res.notFound({ message: err.message });
      }
      return res.serverError(err);
    }
  },
  
  // Lấy danh sách user (chỉ admin)
  list: async (req, res) => {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin only' });
      }
      
      const users = await UserService.getAllUsers();
      return res.ok(users);
    } catch (err) {
      console.error('Error in list:', err);
      return res.serverError(err);
    }
  },
  
  // Đổi mật khẩu
  changePassword: async (req, res) => {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.badRequest({ message: 'Vui lòng điền đầy đủ thông tin' });
      }
      
      if (newPassword.length < 6) {
        return res.badRequest({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
      }
      
      const result = await UserService.changePassword(
        req.user.id, 
        currentPassword, 
        newPassword
      );
      
      return res.ok(result);
    } catch (err) {
      console.error('Error in changePassword:', err);
      if (err.message === 'User not found') {
        return res.status(404).json({ message: err.message });
      }
      if (err.message === 'Mật khẩu hiện tại không đúng') {
        return res.status(400).json({ message: err.message });
      }
      return res.serverError(err);
    }
  },
  
  // Cập nhật role user (chỉ admin)
  updateRole: async (req, res) => {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin only' });
      }
      
      const { role } = req.body;
      const updated = await UserService.updateRole(
        req.params.id, 
        role, 
        req.user.role
      );
      
      return res.ok(updated);
    } catch (err) {
      if (err.message === 'Admin only') {
        return res.status(403).json({ message: err.message });
      }
      if (err.message === 'Invalid role') {
        return res.badRequest({ message: err.message });
      }
      if (err.message === 'User not found') {
        return res.notFound({ message: err.message });
      }
      return res.serverError(err);
    }
  }
};