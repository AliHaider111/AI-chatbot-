const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

const request = async (path, { method = "GET", body, token } = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
};

export const signup = (payload) => request("/api/auth/signup", { method: "POST", body: payload });
export const login = (payload) => request("/api/auth/login", { method: "POST", body: payload });
export const requestChatbotToken = (token) =>
  request("/api/chatbot/token", { method: "POST", token });
export const sendChatMessage = (token, payload) =>
  request("/api/chatbot/chat", { method: "POST", token, body: payload });
export const fetchMessages = (token, sessionId) =>
  request(`/api/chatbot/messages?sessionId=${encodeURIComponent(sessionId)}`, { token });
