// src/components/config/forms/MakeForm.jsx

import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL;

const MakeForm = ({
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
      return alert("Make name required");
    }

    try {
      setLoading(true);

      const url = isEdit
        ? `/api/config/makes/${selected.data.id}`
        : `/api/config/makes`;

      const method = isEdit ? "PUT" : "POST";

      const body = isEdit
        ? { name: name.trim() }
        : {
            name: name.trim(),
            deviceTypeId: selected.deviceTypeId,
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
        <h5>Make Details</h5>
        <p><strong>Name:</strong> {selected.data.name}</p>
      </div>
    );
  }

  return (
    <div>
      <h5>{isEdit ? "Edit Make" : "Create Make"}</h5>

      <input
        className="form-control mb-3"
        placeholder="Make Name"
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

export default MakeForm;