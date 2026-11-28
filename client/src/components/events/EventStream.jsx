import React, { useMemo } from "react";

const EventStream = ({ events = [] }) => {
  // ================= LIMIT STREAM =================
  const latestEvents = useMemo(() => {
    return events.slice(0, 100);
  }, [events]);

  return (
    <div className="card shadow-sm border-0 p-3">
      {/* ================= HEADER ================= */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6 className="mb-0 fw-semibold">
          Event Stream
        </h6>
        <span className="badge bg-secondary">
          {latestEvents.length}
        </span>
      </div>
      {/* ================= STREAM ================= */}
      <div
        style={{
          maxHeight: "260px",
          overflowY: "auto",
        }}
      >
        {latestEvents.length === 0 ? (
          <div className="text-muted text-center py-3">
            No live events
          </div>
        ) : (
          latestEvents.map((e, i) => (
            <div
              key={
                e.id ||
                `${e.deviceName}-${e.created_at}-${i}`
              }
              className="d-flex justify-content-between align-items-start py-2 border-bottom"
            >
              {/* LEFT CONTENT */}
              <div
                style={{
                  fontSize: "13px",
                  wordBreak: "break-word",
                }}
              >
                <span className="me-1">⚠️</span>
                <strong>
                  {e.deviceName || "-"}
                </strong>
                {" → "}
                <span>
                  {e.tag || "-"}
                </span>
                {" = "}
                <strong>
                  {e.value ?? "-"}
                </strong>
                {" "}
                <span className="text-muted">
                  ({e.type || "UNKNOWN"})
                </span>
              </div>
              {/* TIME */}
              <small className="text-muted ms-2">
                {e.created_at
                  ? new Date(
                      e.created_at
                    ).toLocaleTimeString()
                  : "-"}
              </small>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EventStream;