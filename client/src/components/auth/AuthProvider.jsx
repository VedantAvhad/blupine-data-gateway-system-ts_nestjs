// src/components/auth/AuthProvider.jsx

import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [token, setToken] = useState(localStorage.getItem("token"));
  useEffect(() => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      // decode JWT manually
      const payload = JSON.parse(atob(token.split(".")[1]));

      const currentTime = Date.now() / 1000;
      if (payload.exp < currentTime) {
        // token expired
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
        return;
      }

      setUser({
        id: payload.id,
        email: payload.email,
        role: payload.role,
        username: payload.username || payload.email.split("@")[0],
      });

    } catch (err) {
      localStorage.removeItem("token"); // cleanup invalid token
      setToken(null);
      setUser(null);
    }

    setIsLoading(false);
  }, [token]);

  const loginUser = async (email, password) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ email, password }),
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

    localStorage.setItem("token", data.token);

    setToken(data.token);
  };

  const registerUser = async (username, email, password, dob) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ username, email, password, dob }),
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
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, loginUser, registerUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
};

const logoutUser = () => {
  localStorage.removeItem("token");
  setToken(null);
  setUser(null);
};

export const useAuth = () => useContext(AuthContext);