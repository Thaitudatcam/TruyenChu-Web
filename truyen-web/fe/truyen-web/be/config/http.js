module.exports.http = {
  middleware: {
    order: [
      'cookieParser',
      'session',
      'bodyParser',
      'compress',
      'poweredBy',
      'router',
      'www',
      'favicon',
      'serveStatic'
    ],
    
    serveStatic: (function() {
      const express = require('express');
      const path = require('path');
      const staticPath = path.resolve(__dirname, '../uploads');
      console.log('Static path:', staticPath); // Debug
      return express.static(staticPath);
    })()
  }
};