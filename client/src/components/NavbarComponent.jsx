// src/components/NavbarComponent.jsx

import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../components/auth/AuthProvider";
import "./Navbar.css";

export const AppNavbar = () => {
  const { user, isLoading, logoutUser } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark navbar-custom">
        <div className="container">
          <span className="navbar-brand">Loading...</span>
        </div>
      </nav>
    );
  }

  const username = user?.username || "Guest";
  const firstLetter = username.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark navbar-custom">
      <div className="container navbar-content">

        {/* BRAND */}
        <Link className="navbar-brand fw-semibold" to="/">
          Data Gateway
        </Link>

        {/* TOGGLE */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* NAVBAR CONTENT */}
        <div className="collapse navbar-collapse" id="navbarNav">

          {/* LEFT LINKS */}
          <ul className="navbar-nav me-auto">

            <li className="nav-item">
              <NavLink
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active fw-semibold" : ""}`
                }
                to="/"
              >
                Home
              </NavLink>
            </li>

            {user && (
              <>
                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active fw-semibold" : ""}`
                    }
                    to="/config"
                  >
                    Config
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active fw-semibold" : ""}`
                    }
                    to="/live"
                  >
                    Live
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active fw-semibold" : ""}`
                    }
                    to="/events"
                  >
                    Events
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          {/* RIGHT SIDE */}
          <div className="d-flex align-items-center gap-3">

            {/* LOGIN */}
            {!user && (
              <Link
                to="/login"
                className="btn btn-outline-light btn-sm"
              >
                Login
              </Link>
            )}

            {/* USER DROPDOWN */}
            {user && (
              <div className="dropdown">

                <button
                  className="btn dropdown-toggle navbar-profile-circle"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  {firstLetter}
                </button>

                <ul className="dropdown-menu dropdown-menu-end">

                  <li className="dropdown-item-text small">
                    Signed in as <strong>{username}</strong>
                  </li>

                  <li>
                    <hr className="dropdown-divider" />
                  </li>

                  {user.role === "ADMIN" && (
                    <li>
                      <Link className="dropdown-item" to="/admin">
                        Admin Dashboard
                      </Link>
                    </li>
                  )}

                  <li>
                    <Link className="dropdown-item" to="/profile">
                      Profile
                    </Link>
                  </li>

                  <li>
                    <Link className="dropdown-item" to="/">
                      Home
                    </Link>
                  </li>

                  <li>
                    <Link className="dropdown-item" to="/config">
                      Config
                    </Link>
                  </li>

                  <li>
                    <Link className="dropdown-item" to="/live">
                      Live
                    </Link>
                  </li>

                  <li>
                    <Link className="dropdown-item" to="/events">
                      Events
                    </Link>
                  </li>

                  <li>
                    <hr className="dropdown-divider" />
                  </li>

                  <li>
                    <button
                      className="dropdown-item text-danger"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </li>

                </ul>
              </div>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
};