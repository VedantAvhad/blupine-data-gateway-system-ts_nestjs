// src/components/config/forms/AssignDeviceTypeForm.jsx

import React, {
  useEffect,
  useState,
} from "react";

const API = import.meta.env.VITE_API_URL;

const AssignDeviceTypeForm = ({
  selected,
  onSuccess,
  onSelect,
}) => {

  const token = localStorage.getItem("token");

  const [deviceTypes, setDeviceTypes] = useState([]);
  const [deviceTypeId, setDeviceTypeId] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {

    const fetchDeviceTypes = async () => {
      try {
        const res = await fetch(
          `${API}/api/config/device-types`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await res.json();

        setDeviceTypes(data.data || data);

      } catch (err) {
        alert("Failed to load device types");
      }
    };

    fetchDeviceTypes();

  }, []);

  const handleAssign = async () => {

    if (!deviceTypeId) {
      return alert("Select device type");
    }

    try {
      setLoading(true);

      const res = await fetch(
        `${API}/api/config/assign-device-type`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            plantId: selected.plantId,
            deviceTypeId: Number(deviceTypeId),
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed");
      }

      const selectedDT = deviceTypes.find(
        (dt) => dt.id === Number(deviceTypeId)
      );

      onSuccess?.({
        type: "assign_deviceType",
        plantId: selected.plantId,
        deviceTypeId: Number(deviceTypeId),
        deviceTypeName: selectedDT?.name,
      });

      alert("Assigned successfully");

    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h5>Assign Device Type</h5>

      <select
        className="form-control mb-3"
        value={deviceTypeId}
        onChange={(e) =>
          setDeviceTypeId(e.target.value)
        }
      >
        <option value="">-- Select --</option>

        {deviceTypes.map((dt) => (
          <option key={dt.id} value={dt.id}>
            {dt.name}
          </option>
        ))}
      </select>

      <div className="d-flex gap-2">

        <button
          className="btn btn-success"
          onClick={handleAssign}
          disabled={loading}
        >
          {loading ? "Assigning..." : "Assign"}
        </button>

        <button
          className="btn btn-outline-primary"
          onClick={() =>
            onSelect({ type: "deviceType" })
          }
        >
          + New Device Type
        </button>

      </div>
    </div>
  );
};

export default AssignDeviceTypeForm;