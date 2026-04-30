const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = {
  // Đăng ký
  register: async (name, email, password) => {
    // Kiểm tra email tồn tại
    const existing = await User.findOne({ email });
    if (existing) {
      throw new Error('Email already exists');
    }
    
    // Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Tạo user mới
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'reader'
    }).fetch();
    
    
    return user;
  },
  
  // Đăng nhập
  login: async (email, password) => {
    // Tìm user theo email
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('Invalid email or password');
    }
    
    // Kiểm tra mật khẩu
    const isValid = await bcrypt.compare(password, user.password);//kiểm tra mật khẩu đã mã hóa
    if (!isValid) {
      throw new Error('Invalid email or password');
    }
    
    // Tạo token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      'secretkey',
      { expiresIn: '7d' }
    );
    
    
    return { user, token };
  },
  
  // Lấy thông tin user hiện tại
  getMe: async (userId) => {
    const user = await User.findOne({ id: userId });
    if (!user) {
      throw new Error('User not found');
    }
    
    return user;
  }
};