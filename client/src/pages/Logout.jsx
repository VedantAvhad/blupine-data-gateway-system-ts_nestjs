import { useEffect } from "react";
import { Navigate } from "react-router-dom";

export const Logout = () => {
  useEffect(() => {
    // Remove token from localStorage
    localStorage.removeItem("token");

    // Optionally clear any app state (redux, context, etc.)
  }, []);

  // Redirect to login page
  return <Navigate to="/login" replace />;
};
