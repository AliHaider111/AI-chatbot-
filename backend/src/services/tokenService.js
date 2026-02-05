import jwt from "jsonwebtoken";

export const issueChatbotToken = (user) => {
  const payload = {
    sub: user.sub,
    email: user.email,
    scope: "chatbot"
  };

  return jwt.sign(payload, process.env.JWT_SECRET || "dev-secret", {
    expiresIn: "15m"
  });
};
