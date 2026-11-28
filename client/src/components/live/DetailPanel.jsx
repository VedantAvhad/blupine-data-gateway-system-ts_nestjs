import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import AnalyticsChart from "../analytics/AnalyticsChart";

// ================= STATUS COLOR =================
const getStatusColor = (status) => {

  if (!status) return "secondary";

  const normalized = String(status)
    .toLowerCase();

  if (
    normalized.includes("fault") ||
    normalized.includes("error")
  ) {
    return "danger";
  }

  if (
    normalized.includes("warn") ||
    normalized.includes("alarm")
  ) {
    return "warning";
  }

  return "success";
};

const DetailPanel = ({
  selected,
  liveData,
}) => {
  const [selectedTag, setSelectedTag] = useState(null);
  const deviceName = selected?.data?.name;
  const deviceData = liveData?.[deviceName];
  // ================= RESET TAG =================
  useEffect(() => {
    setSelectedTag(null);
  }, [deviceName]);
  // ================= EMPTY =================
  if (!selected) {
    return (
      <div className="card shadow-sm border-0 p-4 text-muted">
        <p className="mb-0">
          Select a device from tree or table
        </p>
      </div>
    );
  }
  // ================= NO DATA =================
  if (!deviceData) {
    return (
      <div className="card shadow-sm border-0 p-4 text-muted">
        <p className="mb-0">
          No live data available for{" "}
          <strong>{deviceName}</strong>
        </p>
      </div>
    );
  }

  // ================= FILTER DISPLAY FIELDS =================
  const displayEntries = useMemo(() => {
    return Object.entries(deviceData)
      .filter(([key]) => {
        return ![
          "_lastUpdate",
          "health",
        ].includes(key);
      });
  }, [deviceData]);

  return (
    <div className="card shadow-sm border-0 p-3">
      {/* ================= HEADER ================= */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">
          {deviceName} — Details
        </h5>
        <span
          className={`badge bg-${
            getStatusColor(
              deviceData.health
            )
          }`}
        >
          {deviceData.health || "ONLINE"}
        </span>
      </div>
      {/* ================= TABLE ================= */}
      <div className="table-responsive">
        <table className="table table-hover table-bordered align-middle">
          <thead className="table-light">
            <tr>
              <th style={{ width: "40%" }}>
                Parameter
              </th>
              <th style={{ width: "30%" }}>
                Value
              </th>
              <th style={{ width: "30%" }}>
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {displayEntries.map(
              ([key, value]) => {
                const isStatus =
                  key
                    .toLowerCase()
                    .includes("status");
                const isSelected =
                  selectedTag === key;
                return (
                  <tr
                    key={key}
                    onClick={() =>
                      setSelectedTag(key)
                    }
                    style={{
                      cursor: "pointer",
                      backgroundColor:
                        isSelected
                          ? "#eef5ff"
                          : "transparent",
                    }}
                  >
                    {/* PARAMETER */}
                    <td>
                      <strong>
                        {key}
                      </strong>
                    </td>
                    {/* VALUE */}
                    <td>
                      {value ?? "-"}
                    </td>
                    {/* STATUS */}
                    <td>
                      {isStatus ? (
                        <span
                          className={`fw-semibold text-${
                            getStatusColor(
                              value
                            )
                          }`}
                        >
                          {value || "OK"}
                        </span>
                      ) : (
                        <span className="text-success fw-semibold">
                          OK
                        </span>
                      )}
                    </td>
                  </tr>
                );
              }
            )}
          </tbody>
        </table>
      </div>
      {/* ================= ANALYTICS ================= */}
      <div className="mt-4">
        <h6 className="mb-3">
          Trend Analysis
        </h6>
        {selectedTag ? (
          <AnalyticsChart
            deviceId={
              selected?.data?.id
            }
            tag={selectedTag}
          />
        ) : (
          <div className="text-muted small">
            Select a parameter to view trend
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailPanel;