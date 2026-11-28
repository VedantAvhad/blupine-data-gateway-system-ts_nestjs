// src/pages/DevicesPage.jsx

import React, { useEffect, useState } from "react";

const DevicesPage = () => {
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [devices, setDevices] = useState([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    modelId: "",
    plantId: "",
    ip: "",
    port: 502,
    slaveId: "",
  });

  /* ================= FETCH ================= */
  const fetchDevices = async () => {

    try {

      setLoading(true);
      setError("");

      const res = await fetch(
        `${API}/api/devices`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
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
          data.message || "Failed to load devices"
        );
      }

      setDevices(
        Array.isArray(data)
          ? data
          : data.data || []
      );

    } catch (err) {

      setError(
        err.message || "Failed to load devices"
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  /* ================= VALIDATION ================= */
  const isValidIP = (ip) =>
    /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/.test(ip);

  const validateForm = () => {

    if (
      !form.name ||
      !form.modelId ||
      !form.plantId ||
      !form.ip ||
      !form.slaveId
    ) {
      return "All fields are required";
    }

    if (!isValidIP(form.ip)) {
      return "Invalid IP address";
    }

    if (Number(form.port) < 1 || Number(form.port) > 65535) {
      return "Invalid port";
    }

    if (Number(form.slaveId) < 1 || Number(form.slaveId) > 255) {
      return "Invalid slave ID";
    }

    return null;
  };

  /* ================= HANDLE ================= */
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {

    setForm({
      name: "",
      modelId: "",
      plantId: "",
      ip: "",
      port: 502,
      slaveId: "",
    });

    setEditingId(null);
    setError("");
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {

      setSubmitting(true);
      setError("");

      const method = editingId ? "PUT" : "POST";

      const url = editingId
        ? `${API}/api/devices/${editingId}`
        : `${API}/api/devices`;

      const payload = {
        name: form.name.trim(),
        modelId: Number(form.modelId),
        plantId: Number(form.plantId),
        ip: form.ip.trim(),
        port: Number(form.port),
        slaveId: Number(form.slaveId),
      };

      const res = await fetch(
        url,
        {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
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
          data.message || "Operation failed"
        );
      }

      resetForm();

      fetchDevices();

    } catch (err) {

      setError(
        err.message || "Request failed"
      );

    } finally {

      setSubmitting(false);

    }
  };

  /* ================= EDIT ================= */
  const handleEdit = (device) => {

    setForm({
      name: device.name || "",
      modelId: device.model_id || "",
      plantId: device.plant_id || "",
      ip: device.ip || "",
      port: device.port || 502,
      slaveId: device.slave_id || "",
    });

    setEditingId(device.id);
    setError("");
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {

    const confirmed = window.confirm(
      "Delete this device?"
    );

    if (!confirmed) return;

    try {

      setSubmitting(true);
      setError("");

      const res = await fetch(
        `${API}/api/devices/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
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

      fetchDevices();

    } catch (err) {

      setError(
        err.message || "Delete failed"
      );

    } finally {

      setSubmitting(false);

    }
  };

  return (
    <div className="container mt-4">

      <h2>Devices</h2>

      {/* ERROR */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* ================= FORM ================= */}
      <form
        className="card p-3 mb-4"
        onSubmit={handleSubmit}
      >
        <div className="row g-2">

          <div className="col-md-2">
            <input
              name="name"
              value={form.name}
              placeholder="Device Name"
              className="form-control"
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-2">
            <input
              name="modelId"
              type="number"
              value={form.modelId}
              placeholder="Model ID"
              className="form-control"
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-2">
            <input
              name="plantId"
              type="number"
              value={form.plantId}
              placeholder="Plant ID"
              className="form-control"
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-2">
            <input
              name="ip"
              value={form.ip}
              placeholder="IP Address"
              className="form-control"
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-1">
            <input
              name="port"
              type="number"
              value={form.port}
              className="form-control"
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-1">
            <input
              name="slaveId"
              type="number"
              value={form.slaveId}
              placeholder="Slave ID"
              className="form-control"
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-2 d-flex gap-2">

            <button
              className="btn btn-primary w-100"
              disabled={submitting}
            >
              {submitting
                ? "Please wait..."
                : editingId
                ? "Update"
                : "Add"}
            </button>

            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
                disabled={submitting}
              >
                Cancel
              </button>
            )}

          </div>

        </div>
      </form>

      {/* ================= LIST ================= */}
      <div className="card p-3">

        <h5>Device List</h5>

        {loading ? (
          <p>Loading...</p>
        ) : devices.length === 0 ? (
          <p className="text-muted">
            No devices found
          </p>
        ) : (
          <div className="table-responsive">

            <table className="table table-sm table-bordered align-middle">

              <thead>
                <tr>
                  <th>Name</th>
                  <th>IP</th>
                  <th>Port</th>
                  <th>Slave</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {devices.map((d) => (
                  <tr key={d.id}>

                    <td>{d.name}</td>
                    <td>{d.ip}</td>
                    <td>{d.port}</td>
                    <td>{d.slave_id}</td>

                    <td className="d-flex gap-2">

                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => handleEdit(d)}
                        disabled={submitting}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(d.id)}
                        disabled={submitting}
                      >
                        Delete
                      </button>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
};

export default DevicesPage;