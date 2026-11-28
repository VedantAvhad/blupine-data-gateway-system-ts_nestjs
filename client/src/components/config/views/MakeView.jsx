import React from "react";

const MakeView = ({ selected }) => {
  return (
    <div className="card p-3">
      <h5 className="mb-3">Make Details</h5>

      <p>
        <strong>Name:</strong>{" "}
        {selected.data.name}
      </p>
    </div>
  );
};

export default MakeView;