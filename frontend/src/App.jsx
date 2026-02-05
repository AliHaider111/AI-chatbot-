import React from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { AuthPanel } from "./components/AuthPanel.jsx";
import { ChatWindow } from "./components/ChatWindow.jsx";

const Content = () => {
  const { token } = useAuth();
  return <div className="grid">{token ? <ChatWindow /> : <AuthPanel />}</div>;
};

const App = () => {
  return (
    <AuthProvider>
      <div className="app">
        <div className="header">
          <h1>Appointment Booking Assistant</h1>
          <span className="muted">AI-assisted scheduling flow</span>
        </div>
        <Content />
      </div>
    </AuthProvider>
  );
};

export default App;
