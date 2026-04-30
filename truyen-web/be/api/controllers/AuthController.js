const AuthService = require('../service/AuthService');
module.exports = {
  // Đăng ký
  register: async (req, res) => {
    try {
      const { name, email, password } = req.body;//lấy dữ liệu
      
      if (!name || !email || !password) {
        return res.badRequest({ message: 'Missing required fields' });//check trống
      }
      
      const user = await AuthService.register(name, email, password);//gọi service
      
      return res.status(201).json({ 
        message: 'Registration successful', 
        user 
      });
    } catch (err) {
      if (err.message === 'Email already exists') {
        return res.badRequest({ message: err.message });//check email có tồn tại không
      }
      return res.serverError(err);
    }
  },
  
  // Đăng nhập
  login: async (req, res) => {
    try {
      const { email, password } = req.body;//lấy dữ liệu
      
      if (!email || !password) {
        return res.badRequest({ message: 'Email and password required' });//check trống
      }
      
      const result = await AuthService.login(email, password);//gọi service
      
      return res.ok({ 
        message: 'Login successful',//trả về token
        token: result.token, 
        user: result.user 
      });
    } catch (err) {
      if (err.message === 'Invalid email or password') {
        return res.status(401).json({ message: err.message });//xử lí lỗi
      }
      return res.serverError(err);
    }
  },
  
  // Lấy thông tin user hiện tại
  me: async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Unauthorized' });//chưa log in thì thì không có quyền gì cả
      }
      
      const user = await AuthService.getMe(req.user.id);//gọi service
      
      return res.ok(user);
    } catch (err) {
      if (err.message === 'User not found') {
        return res.notFound({ message: err.message });//xử lí lỗi
      }
      return res.serverError(err);
    }
  }
};