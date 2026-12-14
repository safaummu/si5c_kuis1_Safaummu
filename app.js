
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
const userModel = require('./models/userModel');

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET minimal 32 karakter');
}

app.use(logger);

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
}));

app.use(express.json());

// Route dasar
app.get('/', (req, res) => {
  res.json({
    message: 'Server Express.js berjalan!',
    npm: '2428240131'
  });
});

// Route autentikasi
app.use('/auth', authRoutes);

// Route gym members
app.use('/gym-members', gymMemberRoutes);

// Handler error
app.use(notFoundHandler);
app.use(errorHandler);

// Jalankan server setelah database terhubung
const startServer = async () => {
  try {
    await connectDB();
    await userModel.seedAdmin();

    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Gagal menjalankan server:', error.message);
    process.exit(1);
  }
};

startServer();
