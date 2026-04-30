module.exports.security = {
  cors: {
    allRoutes: true,
    allowOrigins: ['http://localhost:3000', 'http://localhost:1337'],
    allowCredentials: false,
    allowRequestMethods: 'GET,POST,PUT,DELETE,OPTIONS',
    allowRequestHeaders: 'Content-Type,Authorization'
  },
  csrf: false
};