export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function errorHandler(err, _req, res, _next) {
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'record';
    return res.status(409).json({ message: `Duplicate value for ${field}` });
  }
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages[0] || 'Validation failed', errors: messages });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier' });
  }
  if (err.message && err.message.includes('Aadhaar upload')) {
    return res.status(400).json({ message: err.message });
  }
  const status = err.statusCode || 500;
  return res.status(status).json({
    message: err.message || 'Internal server error'
  });
}
