// src/components/config/forms/PlantForm.jsx

import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL;

const PlantForm = ({
  selected,
  isEdit,
  isView,
  onSuccess,
}) => {

  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: selected?.data?.name || "",
    location: selected?.data?.location || "",
  });

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      return alert("Name required");
    }

    try {
      setLoading(true);

      const url = isEdit
        ? `/api/plants/${selected.data.id}`
        : `/api/plants`;

      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(`${API}${url}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          location: form.location.trim(),
        }),
      });

      let data = {};

      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid server response");
      }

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
      <div className="card p-3">
        <h5>Plant Details</h5>

        <p><strong>Name:</strong> {selected.data.name}</p>
        <p><strong>Location:</strong> {selected.data.location || "-"}</p>
      </div>
    );
  }

  return (
    <div>
      <h5>{isEdit ? "Edit Plant" : "Create Plant"}</h5>

      <input
        className="form-control mb-2"
        placeholder="Plant Name"
        value={form.name}
        onChange={(e) =>
          handleChange("name", e.target.value)
        }
      />

      <input
        className="form-control mb-3"
        placeholder="Location"
        value={form.location}
        onChange={(e) =>
          handleChange("location", e.target.value)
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

export default PlantForm;