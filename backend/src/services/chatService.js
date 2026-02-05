import { dataStore } from "./dataStore.js";

const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";

export const getOrCreateSession = (sessionId, user) => {
  if (sessionId && dataStore.chatSessions.has(sessionId)) {
    return dataStore.chatSessions.get(sessionId);
  }

  const newSession = {
    id: sessionId || `chat_${Date.now()}`,
    userId: user.sub,
    messages: []
  };
  dataStore.chatSessions.set(newSession.id, newSession);
  return newSession;
};

export const appendMessage = (session, message) => {
  session.messages.push({ ...message, ts: new Date().toISOString() });
};

export const listMessages = (session) => session.messages;

export const sendToAiService = async ({ sessionId, user, message }) => {
  const response = await fetch(`${aiServiceUrl}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session_id: sessionId,
      user: { id: user.sub, email: user.email, name: user.name },
      message
    })
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw {
      status: response.status,
      message: errorBody.error || "AI service failed"
    };
  }

  return response.json();
};
