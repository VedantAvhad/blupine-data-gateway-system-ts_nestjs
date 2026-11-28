// src/components/config/forms/RegisterForm.jsx

import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL;

const RegisterForm = ({
  selected,
  isEdit,
  isView,
  onSuccess,
}) => {

  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    display_name: selected?.data?.display_name || "",
    address: selected?.data?.address || "",
    function_code: selected?.data?.function_code ?? 3,
    type: selected?.data?.type || "FLOAT32",
    multiplier: selected?.data?.multiplier ?? 1,
    unit: selected?.data?.unit || "",
    category: selected?.data?.category || "",
    description: selected?.data?.description || "",
  });

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = async () => {

    if (!form.display_name.trim()) {
      return alert("Register name required");
    }

    try {
      setLoading(true);

      const url = isEdit
        ? `/api/config/registers/${selected.data.id}`
        : `/api/config/registers`;

      const method = isEdit ? "PUT" : "POST";

      const body = {
        display_name: form.display_name.trim(),
        address: Number(form.address),
        function_code: Number(form.function_code),
        type: form.type,
        multiplier: Number(form.multiplier),
        unit: form.unit.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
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
        <h5>Register Details</h5>

        <p><strong>Name:</strong> {selected.data.display_name}</p>
        <p><strong>Address:</strong> {selected.data.address}</p>
        <p><strong>Function:</strong> {selected.data.function_code}</p>
        <p><strong>Type:</strong> {selected.data.type}</p>
        <p><strong>Multiplier:</strong> {selected.data.multiplier}</p>
        <p><strong>Unit:</strong> {selected.data.unit}</p>
      </div>
    );
  }

  return (
    <div>
      <h5>{isEdit ? "Edit Register" : "Create Register"}</h5>

      <input
        className="form-control mb-2"
        placeholder="Register Name"
        value={form.display_name}
        onChange={(e) =>
          handleChange("display_name", e.target.value)
        }
      />

      <input
        type="number"
        className="form-control mb-2"
        placeholder="Address"
        value={form.address}
        onChange={(e) =>
          handleChange("address", e.target.value)
        }
      />

      <input
        type="number"
        className="form-control mb-2"
        placeholder="Function Code"
        value={form.function_code}
        onChange={(e) =>
          handleChange("function_code", e.target.value)
        }
      />

      <input
        className="form-control mb-2"
        placeholder="Data Type"
        value={form.type}
        onChange={(e) =>
          handleChange("type", e.target.value)
        }
      />

      <input
        type="number"
        className="form-control mb-2"
        placeholder="Multiplier"
        value={form.multiplier}
        onChange={(e) =>
          handleChange("multiplier", e.target.value)
        }
      />

      <input
        className="form-control mb-3"
        placeholder="Unit"
        value={form.unit}
        onChange={(e) =>
          handleChange("unit", e.target.value)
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

export default RegisterForm;