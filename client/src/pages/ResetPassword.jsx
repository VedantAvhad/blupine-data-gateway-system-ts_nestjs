import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./login.css";

export const ResetPassword = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const API = import.meta.env.VITE_API_URL;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    // ✅ Validation
    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    try {
      const res = await fetch(
        `${API}/api/auth/forgot-password/reset/${userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            password: formData.password,
          }),
        }
      );

      let data = {};
      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid server response");
      }

      if (!res.ok) {
        setMessage(data.message || "Password reset failed");
        return;
      }

      setMessage("Password reset successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      setMessage("Password reset failed: " + err.message);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="text-center mb-3">Reset Password</h2>

        <form className="login-form" onSubmit={handleSubmit}>
          
          {/* NEW PASSWORD */}
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter new password"
              required
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="form-group">
            <label>Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm new password"
              required
            />
          </div>

          {/* SUBMIT */}
          <button type="submit" className="login-btn">
            Reset Password
          </button>

          {/* MESSAGE */}
          {message && (
            <p
              className={`mt-2 ${
                message.includes("successful")
                  ? "msg-success"
                  : "msg-error"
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