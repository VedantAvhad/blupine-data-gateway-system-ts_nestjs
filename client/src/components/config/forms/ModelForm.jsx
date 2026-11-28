// src/components/config/forms/ModelForm.jsx

import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL;

const ModelForm = ({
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
      return alert("Model name required");
    }

    try {
      setLoading(true);

      const url = isEdit
        ? `/api/models/${selected.data.id}`
        : `/api/models`;

      const method = isEdit ? "PUT" : "POST";

      const body = isEdit
        ? { name: name.trim() }
        : {
            name: name.trim(),
            makeId: selected.makeId,
          };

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
        <h5>Model Details</h5>
        <p><strong>Name:</strong> {selected.data.name}</p>
      </div>
    );
  }

  return (
    <div>
      <h5>{isEdit ? "Edit Model" : "Create Model"}</h5>

      <input
        className="form-control mb-3"
        placeholder="Model Name"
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

export default ModelForm;