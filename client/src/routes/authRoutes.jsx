import React from "react";
import { Route } from "react-router-dom";

import { Register } from "../pages/Register";
import { Login } from "../pages/Login";
import { Logout } from "../pages/Logout";
import { ForgotPasswordVerify } from "../pages/ForgotPasswordVerify";
import { ResetPassword } from "../pages/ResetPassword";

export const authRoutes = (
  <>
    <Route path="/register" element={<Register />} />
    <Route path="/login" element={<Login />} />
    <Route path="/logout" element={<Logout />} />

    <Route path="/forgot-password/verify" element={<ForgotPasswordVerify />} />
    <Route path="/forgot-password/reset/:userId" element={<ResetPassword />} />
  </>
);