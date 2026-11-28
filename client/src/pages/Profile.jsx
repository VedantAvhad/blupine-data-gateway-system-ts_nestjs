import React from "react";
import { Card, Badge } from "react-bootstrap";
import { useAuth } from "../components/auth/AuthProvider";

const Profile = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="container mt-4">
        <div className="alert alert-warning mb-0">
          User not loaded
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">

      <Card className="shadow-sm border-0">

        <Card.Body>

          {/* ================= HEADER ================= */}
          <div className="d-flex justify-content-between align-items-center mb-4">

            <div>
              <h4 className="mb-1">
                My Profile
              </h4>

              <p className="text-muted mb-0">
                Account information
              </p>
            </div>

            <Badge
              bg={
                user.role === "ADMIN"
                  ? "danger"
                  : "primary"
              }
            >
              {user.role || "USER"}
            </Badge>

          </div>

          {/* ================= DETAILS ================= */}
          <div className="row g-3">

            <div className="col-md-6">
              <div className="border rounded p-3 h-100">

                <small className="text-muted d-block">
                  User ID
                </small>

                <strong>
                  {user.id || "-"}
                </strong>

              </div>
            </div>

            <div className="col-md-6">
              <div className="border rounded p-3 h-100">

                <small className="text-muted d-block">
                  Username
                </small>

                <strong>
                  {user.username || "-"}
                </strong>

              </div>
            </div>

            <div className="col-md-6">
              <div className="border rounded p-3 h-100">

                <small className="text-muted d-block">
                  Email
                </small>

                <strong>
                  {user.email || "-"}
                </strong>

              </div>
            </div>

            <div className="col-md-6">
              <div className="border rounded p-3 h-100">

                <small className="text-muted d-block">
                  Role
                </small>

                <strong>
                  {user.role || "USER"}
                </strong>

              </div>
            </div>

          </div>

        </Card.Body>

      </Card>

    </div>
  );
};

export default Profile;