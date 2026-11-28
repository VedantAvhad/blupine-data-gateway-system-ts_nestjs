import React from "react";

const RegisterView = ({
  selected,
  onSelect,
}) => {

  const register = selected.data;

  return (
    <div className="card p-3">

      <h5 className="mb-3">
        Register Details
      </h5>

      <p>
        <strong>Name:</strong>{" "}
        {register.display_name}
      </p>

      <p>
        <strong>Address:</strong>{" "}
        {register.address}
      </p>

      <p>
        <strong>Function Code:</strong>{" "}
        {register.function_code}
      </p>

      <p>
        <strong>Type:</strong>{" "}
        {register.type}
      </p>

      <p>
        <strong>Multiplier:</strong>{" "}
        {register.multiplier}
      </p>

      <p>
        <strong>Unit:</strong>{" "}
        {register.unit || "-"}
      </p>

      <p>
        <strong>Category:</strong>{" "}
        {register.category || "-"}
      </p>

      <p>
        <strong>Description:</strong>{" "}
        {register.description || "-"}
      </p>

      <hr />

      <div className="d-flex gap-2">

        <button
          className="btn btn-warning"
          onClick={() =>
            onSelect({
              type: "edit_register",
              data: register,
            })
          }
        >
          ✏️ Edit
        </button>

      </div>

    </div>
  );
};

export default RegisterView;