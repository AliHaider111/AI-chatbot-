const store = new Map();

export const rateLimiter = ({ windowMs, max }) => {
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const entry = store.get(key) || { count: 0, start: now };

    if (now - entry.start > windowMs) {
      entry.count = 0;
      entry.start = now;
    }

    entry.count += 1;
    store.set(key, entry);

    if (entry.count > max) {
      res.status(429).json({ error: "Rate limit exceeded. Try again later." });
      return;
    }

    next();
  };
};
