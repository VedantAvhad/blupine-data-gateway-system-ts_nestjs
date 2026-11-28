// src/components/Footer.jsx

import React from "react";

export const Footer = () => {
  return (
    <footer className="bg-dark text-light text-center py-3 mt-auto">
      <div className="container">
        <small>
          © {new Date().getFullYear()} Data Gateway System | Built for Monitoring
        </small>
      </div>
    </footer>
  );
};