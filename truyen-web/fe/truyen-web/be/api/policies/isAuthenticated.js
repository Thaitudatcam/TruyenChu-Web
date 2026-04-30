const jwt = require('jsonwebtoken');

module.exports = async (req, res, proceed) => {
  console.log('=== isAuthenticated policy ===');
  const authHeader = req.headers.authorization;
  console.log('Auth header:', authHeader);
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('No token, returning 401');
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, 'secretkey');
    console.log('Decoded user:', decoded);
    
    // QUAN TRỌNG: Gán vào req.user
    req.user = decoded;
    console.log('req.user after assign:', req.user);
    
    return proceed();
  } catch (err) {
    console.log('Invalid token:', err.message);
    return res.status(401).json({ message: 'Invalid token' });
  }
};