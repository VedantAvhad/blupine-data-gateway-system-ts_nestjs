import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Alert, Spinner } from "react-bootstrap";
import { useAuth } from "../components/auth/AuthProvider";

const AdminDashboard = () => {
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [users, setUsers] = useState([]);

  const [editingUser, setEditingUser] = useState(null);
  const [deleteUserId, setDeleteUserId] = useState(null);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    role: "USER"
  });

  // ================= FETCH USERS =================
  const fetchUsers = async () => {
    try {

      setLoading(true);
      setError("");

      const res = await fetch(
        `${API}/api/auth/users`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      let data = {};

      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid server response");
      }

      if (!res.ok) {
        throw new Error(
          data.message || "Failed to fetch users"
        );
      }

      setUsers(data.users || []);

    } catch (err) {

      setError(
        err.message || "Failed to load users"
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ================= EDIT USER =================
  const updateUser = async () => {
    try {

      setSaving(true);
      setError("");
      setSuccess("");

      const res = await fetch(
        `${API}/api/auth/users/${editingUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            username: formData.username.trim(),
            email: formData.email.trim(),
            role: formData.role
          })
        }
      );

      let data = {};

      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid server response");
      }

      if (!res.ok) {
        throw new Error(
          data.message || "Update failed"
        );
      }

      setSuccess("User updated successfully");

      setEditingUser(null);

      fetchUsers();

    } catch (err) {

      setError(
        err.message || "Failed to update user"
      );

    } finally {

      setSaving(false);

    }
  };

  // ================= DELETE USER =================
  const deleteUser = async (id) => {
    try {

      setSaving(true);
      setError("");
      setSuccess("");

      const res = await fetch(
        `${API}/api/auth/users/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      let data = {};

      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid server response");
      }

      if (!res.ok) {
        throw new Error(
          data.message || "Delete failed"
        );
      }

      setSuccess("User deleted successfully");

      setDeleteUserId(null);

      fetchUsers();

    } catch (err) {

      setError(
        err.message || "Failed to delete user"
      );

    } finally {

      setSaving(false);

    }
  };

  // ================= PREFILL FORM =================
  useEffect(() => {

    if (!editingUser) return;

    setFormData({
      username: editingUser.username,
      email: editingUser.email,
      role: editingUser.role
    });

  }, [editingUser]);

  return (
    <div className="container mt-3">

      <div className="d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          Admin Dashboard
        </h4>

        {loading && (
          <Spinner
            animation="border"
            size="sm"
          />
        )}
      </div>

      {/* ================= ALERTS ================= */}
      {error && (
        <Alert
          variant="danger"
          className="mt-3"
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          variant="success"
          className="mt-3"
        >
          {success}
        </Alert>
      )}

      {/* ================= USERS TABLE ================= */}
      <div className="table-responsive">
        <table className="table table-bordered table-hover mt-3 align-middle">

          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th width="180">
                Action
              </th>
            </tr>
          </thead>

          <tbody>

            {!loading && users.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="text-center text-muted py-4"
                >
                  No users found
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>

                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>

                  <td>
                    <div className="d-flex gap-2">

                      <button
                        className="btn btn-warning btn-sm"
                        disabled={
                          !user ||
                          u.id === user.id ||
                          u.role === "ADMIN" ||
                          saving
                        }
                        onClick={() => setEditingUser(u)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        disabled={
                          !user ||
                          u.id === user.id ||
                          u.role === "ADMIN" ||
                          saving
                        }
                        onClick={() => setDeleteUserId(u.id)}
                      >
                        Delete
                      </button>

                    </div>
                  </td>

                </tr>
              ))
            )}

          </tbody>

        </table>
      </div>

      {/* ================= EDIT MODAL ================= */}
      <Modal
        show={!!editingUser}
        onHide={() => setEditingUser(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Edit User
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>

          <Form>

            <Form.Group className="mb-2">
              <Form.Label>
                Username
              </Form.Label>

              <Form.Control
                type="text"
                value={formData.username}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    username: e.target.value
                  })
                }
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>
                Email
              </Form.Label>

              <Form.Control
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email: e.target.value
                  })
                }
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>
                Role
              </Form.Label>

              <Form.Select
                value={formData.role}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    role: e.target.value
                  })
                }
              >
                <option value="USER">
                  USER
                </option>

                <option value="ADMIN">
                  ADMIN
                </option>

              </Form.Select>
            </Form.Group>

          </Form>

        </Modal.Body>

        <Modal.Footer>

          <Button
            variant="secondary"
            onClick={() => setEditingUser(null)}
          >
            Cancel
          </Button>

          <Button
            variant="success"
            disabled={saving}
            onClick={updateUser}
          >
            {saving
              ? "Saving..."
              : "Save Changes"}
          </Button>

        </Modal.Footer>
      </Modal>

      {/* ================= DELETE MODAL ================= */}
      <Modal
        show={!!deleteUserId}
        onHide={() => setDeleteUserId(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Confirm Delete
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Are you sure you want to delete this user?
        </Modal.Body>

        <Modal.Footer>

          <Button
            variant="secondary"
            onClick={() => setDeleteUserId(null)}
          >
            Cancel
          </Button>

          <Button
            variant="danger"
            disabled={saving}
            onClick={() =>
              deleteUser(deleteUserId)
            }
          >
            {saving
              ? "Deleting..."
              : "Delete"}
          </Button>

        </Modal.Footer>
      </Modal>

    </div>
  );
};

export default AdminDashboard;