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

// Serve static frontend assets if built
const frontendDistPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(frontendDistPath, 'index.html');
  res.sendFile(indexPath, err => {
    if (err) {
      res.status(200).send(`
        <html>
          <head><title>Smart Transportation Ecosystem API</title></head>
          <body style="font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 40px;">
            <h1 style="color: #38bdf8;">Smart Transportation Ecosystem API</h1>
            <p>Backend API server is running successfully on port ${PORT}.</p>
            <p>Frontend is running via Vite Dev Server at <a href="http://localhost:5173" style="color: #4ade80;">http://localhost:5173</a>.</p>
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
            </ul>
          </body>
        </html>
      `);
    }
  });
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Smart Transportation Ecosystem API Server Online`);
  console.log(`🌐 Server URL: http://localhost:${PORT}`);
  console.log(`📊 Health Endpoint: http://localhost:${PORT}/api/health`);
  console.log(`⚡ Mode: PROTOTYPE DEMO SIMULATION ENGINE`);
  console.log(`=======================================================`);
});
