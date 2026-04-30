const jwt = require('jsonwebtoken');

module.exports = async (req, res, proceed) => {
  console.log('=== isAdmin policy ===');
  const auth = req.headers.authorization;
  console.log('Auth header:', auth);
  
  if (!auth || !auth.startsWith('Bearer ')) {
    console.log('No token');
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  try {
    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, 'secretkey');
    console.log('Decoded:', decoded);
    
    if (decoded.role === 'admin') {
      console.log('Is admin, proceed');
      req.user = decoded;  // Dòng này đã có
      console.log('req.user after assign:', req.user); // THÊM DÒNG NÀY
      return proceed();
    }
    console.log('Not admin');
    return res.status(403).json({ message: 'Admin only' });
  } catch (err) {
    console.log('Error:', err.message);
    return res.status(401).json({ message: 'Invalid token' });
  }
};