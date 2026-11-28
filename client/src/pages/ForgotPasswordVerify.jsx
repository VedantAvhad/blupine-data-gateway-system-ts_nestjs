import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";

export const ForgotPasswordVerify = () => {
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    dob: "",
  });

  const [message, setMessage] = useState("");
  const navigate = useNavigate();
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

    try {
      const res = await fetch(`${API}/api/auth/forgot-password/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          username: formData.username.trim(),
          dob: formData.dob,
        }),
      });

      let data = {};
        try {
        data = await res.json();
        } catch (err) {
        throw new Error("Invalid server response");
        }

        if (!res.ok) {
        throw new Error(data.message || "Something went wrong");
        }


      navigate(`/forgot-password/reset/${data.userId}`);
    } catch (err) {
      setMessage("Verification failed: " + err.message);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="text-center mb-3">Forgot Password</h2>

        <form className="login-form" onSubmit={handleSubmit}>
          {/* EMAIL */}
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

          {/* USERNAME */}
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              required
            />
          </div>

          {/* DOB */}
          <div className="form-group">
            <label>Date of Birth</label>
            <input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              required
            />
          </div>

          {/* SUBMIT */}
          <button type="submit" className="login-btn">
            Verify
          </button>

          {/* MESSAGE */}
          {message && (
            <p className="msg-error mt-2">{message}</p>
          )}
        </form>
      </div>
    </div>
  );
};