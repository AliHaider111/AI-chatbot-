import jwt from "jsonwebtoken";

export const requireAuth = (req, _res, next) => {
  const header = req.headers.authorization || "";
  const [, token] = header.split(" ");

  if (!token) {
    return next({ status: 401, message: "Missing auth token" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
    req.user = payload;
    return next();
  } catch (error) {
    return next({ status: 401, message: "Invalid or expired token" });
  }
};
