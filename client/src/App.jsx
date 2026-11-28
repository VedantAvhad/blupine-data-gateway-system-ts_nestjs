// src/App.jsx

import React from "react";
import { Routes, Route } from "react-router-dom";

// Pages
import HomePage from "./pages/HomePage";
import ConfigPage from "./pages/ConfigPage";
import DevicesPage from "./pages/DevicesPage";
import LivePage from "./pages/LivePage";

// Layout
import { AppNavbar } from "./components/NavbarComponent";
import { Footer } from "./components/Footer";

// Auth
import { AuthProvider } from "./components/auth/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";

// Modular routes
import { authRoutes } from "./routes/authRoutes";
import EventsPage from "./pages/EventsPage";
import AdminDashboard from "./pages/AdminDashboard";
import Profile from "./pages/Profile";

function App() {
  return (
      <div className="app d-flex flex-column min-vh-100">
        
        {/* NAVBAR */}
        <AppNavbar />

        {/* MAIN CONTENT */}
        <div className="flex-grow-1">
          <Routes>

            {/* ================= PUBLIC ================= */}
            <Route path="/" element={<HomePage />} />

            {/* ================= AUTH ================= */}
            {authRoutes}

            {/* ================= PROTECTED ================= */}
            <Route
              path="/config"
              element={
                <ProtectedRoute>
                  <ConfigPage />
                </ProtectedRoute>
              }
            />

            {/* OPTIONAL: future deep links (same page handles state) */}
            <Route
              path="/config/device-types"
              element={
                <ProtectedRoute>
                  <ConfigPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/config/makes"
              element={
                <ProtectedRoute>
                  <ConfigPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/config/registers"
              element={
                <ProtectedRoute>
                  <ConfigPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/devices"
              element={
                <ProtectedRoute>
                  <DevicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/live"
              element={
                <ProtectedRoute>
                  <LivePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/events"
              element={
                <ProtectedRoute>
                  <EventsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* ================= FALLBACK ================= */}
            <Route path="*" element={<h1>404 Not Found</h1>} />

          </Routes>
        </div>

        {/* FOOTER */}
        <Footer />
      </div>
  );
}

export default App;