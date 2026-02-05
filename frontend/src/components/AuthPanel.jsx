import React, { useState } from "react";
import { login, signup } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const initialState = { name: "", email: "", password: "" };

export const AuthPanel = () => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login: loginContext } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload =
        mode === "signup"
          ? await signup(form)
          : await login({ email: form.email, password: form.password });
      loginContext(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Welcome</h2>
      <p className="muted">
        Sign in to start scheduling. Demo uses in-memory auth on the backend.
      </p>
      <form className="auth" onSubmit={handleSubmit}>
        <select value={mode} onChange={(event) => setMode(event.target.value)}>
          <option value="login">Login</option>
          <option value="signup">Signup</option>
        </select>
        {mode === "signup" ? (
          <input
            placeholder="Full name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        ) : null}
        <input
          placeholder="Email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
        <input
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Continue"}
        </button>
        {error ? <span className="muted">{error}</span> : null}
      </form>
    </div>
  );
};
