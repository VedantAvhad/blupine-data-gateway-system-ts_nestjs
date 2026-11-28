import React from "react";

const DeviceTypeView = ({ selected }) => {
  return (
    <div className="card p-3">
      <h5 className="mb-3">Device Type Details</h5>

      <p>
        <strong>Name:</strong>{" "}
        {selected.data.name}
      </p>
    </div>
  );
};

export default DeviceTypeView;