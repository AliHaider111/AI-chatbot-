export const errorHandler = (err, _req, res, _next) => {
  const status = err.status || 500;
  const message = err.message || "Unexpected server error";
  console.error("API error:", err);
  res.status(status).json({ error: message });
};
