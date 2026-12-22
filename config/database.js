
const mongoose = require('mongoose');

let connectionPromise;

mongoose.connection.on('disconnected', () => {
  connectionPromise = null;
});

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI wajib diatur untuk menghubungkan MongoDB.');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGO_URI)
      .then((connection) => {
        console.log('MongoDB berhasil terhubung');
        return connection;
      })
      .catch((error) => {
        connectionPromise = null;
        console.error('Koneksi MongoDB gagal:', error.message);
        throw error;
      });
  }

  return connectionPromise;
};

module.exports = connectDB;
