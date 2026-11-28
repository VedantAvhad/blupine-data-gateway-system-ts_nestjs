import React from "react";

const PlantView = ({ selected }) => {
  return (
    <div className="card p-3">
      <h5 className="mb-3">Plant Details</h5>

      <p>
        <strong>Name:</strong>{" "}
        {selected.data.name}
      </p>

      <p>
        <strong>Location:</strong>{" "}
        {selected.data.location || "-"}
      </p>
    </div>
  );
};

export default PlantView;