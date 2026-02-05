import React, { useEffect, useMemo, useState } from "react";
import { fetchMessages, sendChatMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export const ChatWindow = () => {
  const { token, user, logout } = useAuth();
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const canSend = input.trim().length > 0 && status !== "loading";

  const sortedMessages = useMemo(() => messages, [messages]);

  useEffect(() => {
    if (!sessionId) return;
    const timer = setInterval(async () => {
      try {
        const data = await fetchMessages(token, sessionId);
        setMessages(data.messages || []);
        setError("");
      } catch (error) {
        console.error(error);
        setError(error?.message || "Unable to sync messages. Please try again.");
      }
    }, 2500);
    return () => clearInterval(timer);
  }, [sessionId, token]);

  const handleSend = async () => {
    if (!canSend) return;
    const message = input.trim();
    setInput("");
    setStatus("loading");
    setError("");
    try {
      const response = await sendChatMessage(token, { sessionId, message });
      setSessionId(response.sessionId);
      setMessages((prev) => [
        ...prev,
        { role: "user", content: message },
        { role: "assistant", content: response.reply }
      ]);
    } catch (error) {
      console.error(error);
      setError(error?.message || "Chat service is unavailable. Please try again.");
    } finally {
      setStatus("idle");
    }
  };

  return (
    <div className="card chat-window">
      <div className="header">
        <div>
          <h2>Chatbot Assistant</h2>
          <p className="muted">Signed in as {user?.email}</p>
        </div>
        <button onClick={logout}>Logout</button>
      </div>
      {error ? <div className="error-banner">{error}</div> : null}
      <div className="messages">
        {sortedMessages.length === 0 ? (
          <div className="muted">
            Start by asking for an appointment, e.g. "Book me a consult on March 5 at 3pm."
          </div>
        ) : null}
        {sortedMessages.map((msg, index) => (
          <div key={`${msg.role}-${index}`} className={`message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
      </div>
      <div className="composer">
        <input
          placeholder="Ask about scheduling..."
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSend();
            }
          }}
        />
        <button onClick={handleSend} disabled={!canSend}>
          {status === "loading" ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
};
