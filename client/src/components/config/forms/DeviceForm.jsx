// src/components/config/forms/DeviceForm.jsx

import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL;

const DeviceForm = ({
  selected,
  isEdit,
  isView,
  onSuccess,
}) => {

  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: selected?.data?.name || "",
    ip: selected?.data?.ip || "",
    port: selected?.data?.port || 502,
    slaveId: selected?.data?.slaveId || 1,
  });

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = async () => {

    if (!form.name.trim()) {
      return alert("Device name required");
    }

    if (!form.ip.trim()) {
      return alert("IP required");
    }

    try {
      setLoading(true);

      const url = isEdit
        ? `/api/devices/${selected.data.id}`
        : `/api/devices`;

      const method = isEdit ? "PUT" : "POST";

      const body = {
        name: form.name.trim(),
        ip: form.ip.trim(),
        port: Number(form.port),
        slaveId: Number(form.slaveId),
      };

      if (!isEdit) {
        body.modelId = selected.modelId;
      }

      const res = await fetch(`${API}${url}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed");
      }

      alert("Success");

      onSuccess?.();

    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (isView) {
    return (
      <div>
        <h5>Device Details</h5>

        <p><strong>Name:</strong> {selected.data.name}</p>
        <p><strong>IP:</strong> {selected.data.ip}</p>
        <p><strong>Port:</strong> {selected.data.port}</p>
        <p><strong>Slave ID:</strong> {selected.data.slaveId}</p>
      </div>
    );
  }

  return (
    <div>
      <h5>{isEdit ? "Edit Device" : "Create Device"}</h5>

      <input
        className="form-control mb-2"
        placeholder="Device Name"
        value={form.name}
        onChange={(e) =>
          handleChange("name", e.target.value)
        }
      />

      <input
        className="form-control mb-2"
        placeholder="IP Address"
        value={form.ip}
        onChange={(e) =>
          handleChange("ip", e.target.value)
        }
      />

      <input
        type="number"
        className="form-control mb-2"
        placeholder="Port"
        value={form.port}
        onChange={(e) =>
          handleChange("port", e.target.value)
        }
      />

      <input
        type="number"
        className="form-control mb-3"
        placeholder="Slave ID"
        value={form.slaveId}
        onChange={(e) =>
          handleChange("slaveId", e.target.value)
        }
      />

      <button
        className="btn btn-success"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? "Saving..." : isEdit ? "Update" : "Save"}
      </button>
    </div>
  );
};

export default DeviceForm;