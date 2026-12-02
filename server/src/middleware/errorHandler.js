export function notFound(req, res) {
  res.status(404).json({ message: 'Not found' });
}

// Express needs all 4 arguments to know this is the error handler
export function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
}
