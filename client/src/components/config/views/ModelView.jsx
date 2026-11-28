import React from "react";

const ModelView = ({ selected, onSelect, }) => {

  const model = selected.data;

  return (
    <div className="card p-3">

      <h5 className="mb-3">
        Model Details
      </h5>

      <p>
        <strong>Name:</strong>{" "}
        {model.name}
      </p>

      <hr />

      <h6>Model Registers</h6>

      {!model.registers?.length ? (
        <p className="text-muted">
          No registers available
        </p>
      ) : (
        <div className="table-responsive">

          <table className="table table-bordered table-sm">

            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Address</th>
                <th>Function</th>
                <th>Type</th>
                <th>Multiplier</th>
                <th>Unit</th>
                <th>Category</th>
              </tr>
            </thead>

            <tbody>
              {model.registers.map((r, i) => (
                <tr
                  key={r.id || i}
                  style={{
                    cursor: "pointer",
                    transition: "0.2s",
                  }}
                  className="register-row"
                  onClick={() =>
                    onSelect({
                      type: "register",
                      data: r,
                    })
                  }
                >
                  <td>{i + 1}</td>

                  <td>
                    {r.display_name || "-"}
                  </td>

                  <td>
                    {r.address}
                  </td>

                  <td>
                    {r.function_code}
                  </td>

                  <td>
                    {r.type}
                  </td>

                  <td>
                    {r.multiplier}
                  </td>

                  <td>
                    {r.unit || "-"}
                  </td>

                  <td>
                    {r.category || "-"}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>
      )}

    </div>
  );
};

export default ModelView;