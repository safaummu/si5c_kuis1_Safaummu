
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

app.use(logger);

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
}));

app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    message: 'RESTful API Gym Members berjalan',
    npm: '2428240131'
  });
});

// Route autentikasi User
app.use('/auth', authRoutes);
app.use('/attendance', attendanceRoutes);

// Route data Member Gym
app.use('/gym-members', gymMemberRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  await migrateMembershipExpiry();
  await userModel.ensureOwner();

  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
};

startServer().catch((error) => {
  console.error('Server gagal dijalankan:', error.message);
  process.exit(1);
});
