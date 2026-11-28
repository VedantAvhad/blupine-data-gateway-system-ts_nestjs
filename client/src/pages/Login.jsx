import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/auth/AuthProvider";
import { Link } from "react-router-dom";
import "./login.css";

export const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend domain validation
    if (!formData.email.endsWith("@blupineenergy.com")) {
      setMessage("❌ Email must be a @blupineenergy.com address");
      return;
    }

    try {
      await loginUser(formData.email, formData.password);
      setMessage("✅ Login successful!");
      navigate("/");
    } catch (err) {
      setMessage(`❌ ${err.message || "Login failed"}`);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="text-center mb-3">Welcome Back 👋</h2>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          {/* Forgot Password link */}
          <div className="forgot-password-container">
            <button
              type="button"
              className="forgot-password-btn"
              onClick={() => navigate("/forgot-password/verify")}
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" className="login-btn">
            Login
          </button>

          <p className="login-footer">
            Don’t have an account? <Link to="/register">Register</Link>
          </p>

          {message && (
            <p
              className={`mt-2 ${
                message.includes("✅") ? "msg-success" : "msg-error"
              }`}
            >
              {message}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
