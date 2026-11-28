// src/components/config/forms/BulkUploadForm.jsx

import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL;

const BulkUploadForm = ({
  selected,
  onSuccess,
}) => {

  const token = localStorage.getItem("token");

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {

    if (!file) {
      return alert("Select file");
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("file", file);
      formData.append("modelId", selected.modelId);

      const res = await fetch(
        `${API}/api/upload/registers`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Upload failed");
      }

      alert("Upload successful");

      onSuccess?.();

    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h5>Bulk Upload Registers</h5>

      <input
        type="file"
        className="form-control mb-3"
        accept=".xlsx,.xls"
        onChange={(e) =>
          setFile(e.target.files[0])
        }
      />

      <button
        className="btn btn-success"
        disabled={!file || loading}
        onClick={handleUpload}
      >
        {loading ? "Uploading..." : "Upload"}
      </button>
    </div>
  );
};

export default BulkUploadForm;