const { app, initializeApp } = require('../app');

module.exports = async (req, res) => {
  try {
    const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const query = new URLSearchParams(requestUrl.searchParams);
    const rewrittenPath = query.get('__vercel_path');
    query.delete('__vercel_path');
    const queryString = query.toString();

    if (rewrittenPath) {
      const path = rewrittenPath.startsWith('/') ? rewrittenPath : `/${rewrittenPath}`;
      req.url = `${path}${queryString ? `?${queryString}` : ''}`;
    } else {
      const path = requestUrl.pathname
        .replace(/^\/api(?:\/index(?:\.js)?)?/, '') || '/';
      req.url = `${path}${queryString ? `?${queryString}` : ''}`;
    }

    await initializeApp();
    return app(req, res);
  } catch (error) {
    console.error('API gagal diinisialisasi:', error.message);
    return res.status(503).json({
      message: 'API belum siap. Periksa konfigurasi database dan environment.'
    });
  }
};
