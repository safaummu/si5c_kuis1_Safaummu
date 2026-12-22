
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/database');
const logger = require('./middlewares/logger');

const {
  notFoundHandler,
  errorHandler
} = require('./middlewares/errorHandler');

const gymMemberRoutes = require('./routes/gymMemberRoutes');
const authRoutes = require('./routes/authRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const userModel = require('./models/userModel');
const migrateMembershipExpiry = require('./utils/migrateMembershipExpiry');

const app = express();
const PORT = process.env.PORT || 3000;
let initialization;

app.use(logger);

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

app.use(async (req, res, next) => {
  try {
    await initializeApp();
    next();
  } catch (error) {
    next(error);
  }
});

app.get('/', (req, res) => {
  res.json({
    message: 'RESTful API Gym Members berjalan',
    npm: '2428240131'
  });
});

// Route autentikasi User
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);

// Route data Member Gym
app.use('/api/gym-members', gymMemberRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const initializeApp = () => {
  if (!initialization) {
    initialization = (async () => {
      await connectDB();
      await migrateMembershipExpiry();
      await userModel.ensureOwner();
    })().catch((error) => {
      initialization = null;
      throw error;
    });
  }

  return initialization;
};

const startServer = async () => {
  await initializeApp();
  return app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Server gagal dijalankan:', error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
