export function handleError(err, req, res, next) {
  if (!err.status) console.error(err.message);
  res.status(err.status || 400).json({
    error: err.status
      ? err.message
      : "Could not save. Check your input and try again.",
  });
}
