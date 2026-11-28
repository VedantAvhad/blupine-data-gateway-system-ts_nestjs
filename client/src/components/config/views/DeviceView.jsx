import React from "react";

const DeviceView = ({ selected }) => {

  const device = selected.data;

  return (
    <div className="card p-3">

      <h5 className="mb-3">
        Device Details
      </h5>

      <p>
        <strong>Name:</strong>{" "}
        {device.name}
      </p>

      <p>
        <strong>IP:</strong>{" "}
        {device.ip || "-"}
      </p>

      <p>
        <strong>Port:</strong>{" "}
        {device.port || "-"}
      </p>

      <p>
        <strong>Slave ID:</strong>{" "}
        {device.slave_id || "-"}
      </p>

      <hr />

      <h6>Registers</h6>

      {!device.registers?.length ? (
        <p className="text-muted">
          No registers available
        </p>
      ) : (
        <table className="table table-bordered table-sm">

          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Address</th>
              <th>Function</th>
              <th>Type</th>
              <th>Factor</th>
              <th>Unit</th>
            </tr>
          </thead>

          <tbody>
            {device.registers.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>{r.display_name || "-"}</td>
                <td>{r.address}</td>
                <td>{r.function_code}</td>
                <td>{r.type}</td>
                <td>{r.multiplier}</td>
                <td>{r.unit || "-"}</td>
              </tr>
            ))}
          </tbody>

        </table>
      )}

    </div>
  );
};

export default DeviceView;