const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// API Routes
app.use('/api', apiRoutes);

// Serve static frontend assets from Vite production build
const frontendDistPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

// SPA Fallback: Send index.html for all non-API GET routes
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(frontendDistPath, 'index.html');
  res.sendFile(indexPath, err => {
    if (err) {
      res.status(200).send(`
        <html>
          <head><title>TrafficLens API Server</title></head>
          <body style="font-family: system-ui, sans-serif; background: #090d16; color: #f8fafc; padding: 40px;">
            <h1 style="color: #38bdf8;">TrafficLens API Server</h1>
            <p>Backend API server is running on port ${PORT}.</p>
            <p>To view the full user interface, ensure the frontend is built (<code>npm run build</code>).</p>
            <h3>Available Endpoints:</h3>
            <ul>
              <li><a href="/api/health" style="color: #38bdf8;">GET /api/health</a></li>
              <li><a href="/api/traffic" style="color: #38bdf8;">GET /api/traffic</a></li>
              <li><a href="/api/air-quality" style="color: #38bdf8;">GET /api/air-quality</a></li>
              <li><a href="/api/public-transport" style="color: #38bdf8;">GET /api/public-transport</a></li>
              <li><a href="/api/parking" style="color: #38bdf8;">GET /api/parking</a></li>
              <li><a href="/api/recommendation" style="color: #38bdf8;">GET /api/recommendation</a></li>
              <li><a href="/api/alerts" style="color: #38bdf8;">GET /api/alerts</a></li>
              <li><a href="/api/prediction" style="color: #38bdf8;">GET /api/prediction</a></li>
              <li><a href="/api/problems-solved" style="color: #38bdf8;">GET /api/problems-solved</a></li>
              <li><a href="/api/data-sources" style="color: #38bdf8;">GET /api/data-sources</a></li>
            </ul>
          </body>
        </html>
      `);
    }
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`🚀 TrafficLens Production Web Service Online`);
  console.log(`🌐 Server Port: ${PORT}`);
  console.log(`📊 Health Endpoint: http://0.0.0.0:${PORT}/api/health`);
  console.log(`⚡ Mode: PRODUCTION SINGLE-URL WEB SERVICE`);
  console.log(`=======================================================`);
});
