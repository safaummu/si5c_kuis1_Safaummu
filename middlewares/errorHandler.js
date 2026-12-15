
function notFoundHandler(req, res) {
  res.status(404).json({
    message: 'Endpoint tidak ditemukan'
  });
}

function errorHandler(err, req, res, next) {
  console.error(err.message);

  if (err.statusCode) {
    return res.status(err.statusCode).json({
      message: err.message
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Data yang dikirim tidak valid'
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'ID tidak valid'
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      message: 'Data sudah terdaftar'
    });
  }

  res.status(500).json({
    message: 'Terjadi kesalahan pada server'
  });
}

function errorHttp(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

module.exports = {
  notFoundHandler,
  errorHandler,
  errorHttp
};
