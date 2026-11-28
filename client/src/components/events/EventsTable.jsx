import React, { useMemo } from "react";

const getColor = (type) => {
  switch (type) {
    case "HIGH":
      return "red";
    case "SPIKE":
      return "orange";
    case "LOW":
      return "blue";
    case "FAULT":
      return "purple";
    default:
      return "gray";
  }
};
const formatTime = (timestamp) => {
  if (!timestamp) return "-";
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) {
    return "-";
  }
  return date.toLocaleTimeString();
};
const EventsTable = ({
  events = [],
  selected,
}) => {
  // ================= FILTER EVENTS =================
  const filtered = useMemo(() => {
    if (!selected?.data?.name) {
      return events;
    }
    return events.filter(
      (e) => e.deviceName === selected.data.name
    );
  }, [events, selected]);

  return (
    <div className="card shadow-sm border-0 p-3 mb-3">
      {/* ================= HEADER ================= */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6 className="mb-0 fw-semibold">
          Active Alarms
        </h6>
        <span className="badge bg-secondary">
          {filtered.length}
        </span>
      </div>
      {/* ================= TABLE ================= */}
      <div className="table-responsive">
        <table className="table table-sm table-hover table-bordered align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Time</th>
              <th>Device</th>
              <th>Tag</th>
              <th>Value</th>
              <th>Type</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="text-center text-muted py-4"
                >
                  No events found
                </td>
              </tr>
            ) : (
              filtered.map((e, i) => (
                <tr
                  key={
                    e.id ||
                    `${e.deviceName}-${e.created_at}-${i}`
                  }
                >
                  <td>
                    {formatTime(e.created_at)}
                  </td>
                  <td>
                    {e.deviceName || "-"}
                  </td>
                  <td>
                    {e.tag || "-"}
                  </td>
                  <td>
                    {e.value ?? "-"}
                  </td>
                  <td>
                    <span
                      style={{
                        color: getColor(e.type),
                        fontWeight: 600,
                      }}
                    >
                      {e.type || "-"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EventsTable;