// src/components/config/forms/DeviceTypeForm.jsx

import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL;

const DeviceTypeForm = ({
  selected,
  isEdit,
  isView,
  onSuccess,
}) => {

  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(false);

  const [name, setName] = useState(
    selected?.data?.name || ""
  );

  const handleSubmit = async () => {

    if (!name.trim()) {
      return alert("Device type name required");
    }

    try {
      setLoading(true);

      const url = isEdit
        ? `/api/config/device-types/${selected.data.id}`
        : `/api/config/device-types`;

      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(`${API}${url}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
        }),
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
        <h5>Device Type Details</h5>
        <p><strong>Name:</strong> {selected.data.name}</p>
      </div>
    );
  }

  return (
    <div>
      <h5>
        {isEdit ? "Edit Device Type" : "Create Device Type"}
      </h5>

      <input
        className="form-control mb-3"
        placeholder="Device Type Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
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

export default DeviceTypeForm;