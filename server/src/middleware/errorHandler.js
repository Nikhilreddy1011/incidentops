function errorHandler(err, req, res, next) {
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid id' });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((fieldError) => fieldError.message);
    return res.status(400).json({ success: false, errors });
  }

  const status = err.status || 500;

  if (status === 500) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }

  return res.status(status).json({ success: false, message: err.message });
}

module.exports = errorHandler;
