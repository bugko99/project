import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration - Must be before other middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting - more permissive in development
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000, // 1000 requests in dev, 100 in prod
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Assist Researcher API is running',
    timestamp: new Date().toISOString()
  });
});

// API routes
app.get('/api', (req, res) => {
  res.json({ 
    message: 'Welcome to Assist Researcher System API',
    version: '1.0.0'
  });
});

// Import database and models
import { syncDatabase } from './src/model/index.js';

// Sync database on startup
syncDatabase();

// Import routes
import authRoutes from './api/auth.js';
import userRoutes from './api/users.js';
import projectRoutes from './api/projects.js';
import roleRequestRoutes from './api/roleRequests.js';
import dashboardRoutes from './api/dashboard.js';
import researcherRoutes from './api/researcher.js';
import reportRoutes from './api/reports.js';
import expertRoutes from './api/expert.js';
import messageRoutes from './api/messages.js';
import notificationRoutes from './api/notifications.js';
import { sendAutoStatusNotifications } from './api/notifications.js';

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/role-requests', roleRequestRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/researcher', researcherRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/expert', expertRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    message: 'API endpoint not found' 
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL}`);
  if (process.env.DB_PATH) {
    console.log(`💾 Database: SQLite (${process.env.DB_PATH})`);
  } else {
    console.log(`💾 Database: ${process.env.DB_NAME}@${process.env.DB_HOST}`);
  }

  // Start auto-notification scheduler - checks every 5 minutes
  const AUTO_NOTIFY_CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes (for minute-level support)
  setInterval(async () => {
    try {
      const result = await sendAutoStatusNotifications();
      if (result.sent) {
        console.log(`✅ Auto notifications sent: ${result.count} notifications`);
      }
    } catch (err) {
      console.error('❌ Scheduler error:', err);
    }
  }, AUTO_NOTIFY_CHECK_INTERVAL);

  console.log('⏰ Auto notification scheduler started (checks every 5 minutes)');
});

export default app;
