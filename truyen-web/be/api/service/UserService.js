// api/services/UserService.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = {
  // Lấy thông tin user hiện tại
  getMe: async (userId) => {
    const user = await User.findOne({ id: userId });
    if (!user) {
      throw new Error('User not found');
    }

    return user;
  },
  
  // Cập nhật displayName
  updateProfile: async (userId, displayName) => {
    const updateData = {};
    if (displayName !== undefined) updateData.displayName = displayName;
    
    const updated = await User.updateOne({ id: userId })
      .set(updateData)
      .fetch();
    
    if (!updated) {
      throw new Error('User not found');
    }
    

    return updated;
  },
  
  // Lấy danh sách user (chỉ admin)
  getAllUsers: async () => {
    const users = await User.find();
    users.forEach(user => delete user.password);
    return users;
  },
  
  // Đổi mật khẩu
  changePassword: async (userId, currentPassword, newPassword) => {
    // Tìm user
    const user = await User.findOne({ id: userId });
    if (!user) {
      throw new Error('User not found');
    }
    
    // Kiểm tra mật khẩu hiện tại
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      throw new Error('Mật khẩu hiện tại không đúng');
    }
    
    // Mã hóa mật khẩu mới
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Cập nhật
    await User.updateOne({ id: userId }).set({ password: hashedPassword });
    
    return { message: 'Đổi mật khẩu thành công' };
  },
  
  // Cập nhật role user (chỉ admin)
  updateRole: async (userId, newRole, currentUserRole) => {
    if (currentUserRole !== 'admin') {
      throw new Error('Admin only');
    }
    
    const validRoles = ['reader', 'admin'];
    if (!validRoles.includes(newRole)) {
      throw new Error('Invalid role');
    }
    
    const updated = await User.updateOne({ id: userId })
      .set({ role: newRole })
      .fetch();
    
    if (!updated) {
      throw new Error('User not found');
    }
    

    return updated;
  }
};