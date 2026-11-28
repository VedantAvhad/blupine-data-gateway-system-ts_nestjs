import React, { useState, useMemo, useEffect } from "react";
import "./OverviewTable.css";

// 🔥 Status color logic
const getStatusColor = (status) => {
  if (!status) return "gray";
  if (typeof status !== "string") return "black";

  const normalized = status.toLowerCase();
  if (normalized.includes("fault") || normalized.includes("error")) return "red";
  if (normalized.includes("warn") || normalized.includes("alarm")) return "orange";
  return "green";
};

// 🔥 Extract dynamic keys
const getAllKeys = (liveData) => {
  const keys = new Set();

  Object.values(liveData).forEach((deviceData) => {
    Object.keys(deviceData || {}).forEach((k) => {
      if (!["_lastUpdate", "health"].includes(k)) keys.add(k);
    });
  });
  return Array.from(keys);
};

// 🔥 Dynamic grouping
const groupKeys = (keys) => {
  const electricalKeywords = ["volt", "current", "power", "frequency", "energy"];

  return {
    electrical: keys.filter((k) =>
      electricalKeywords.some((word) =>
        k.toLowerCase().includes(word)
      )
    ),
    others: keys.filter((k) =>
      !electricalKeywords.some((word) =>
        k.toLowerCase().includes(word)
      )
    ),
  };
};

const OverviewTable = ({
  liveData,
  onSelect,
  selected,
  getDeviceStatus,
}) => {

  // 🔥 all keys
  const allKeys = useMemo(() => getAllKeys(liveData), [liveData]);

  // 🔥 visible keys
  const [visibleKeys, setVisibleKeys] = useState(allKeys);

  // 🔥 dropdown toggle
  const [showFilter, setShowFilter] = useState(false);

  // 🔥 sync keys
  useEffect(() => {
    setVisibleKeys(allKeys);
  }, [allKeys]);

  // 🔥 grouping
  const grouped = useMemo(() => groupKeys(visibleKeys), [visibleKeys]);

  // 🔥 SCADA logic
  const filteredData = useMemo(() => {
    if (!selected) return liveData;
    if (selected.type === "device_live") {
      return {
        [selected.data.name]: liveData[selected.data.name],
      };
    }
    return liveData;
  }, [liveData, selected]);

  const allVisibleColumns = [
    ...grouped.electrical,
    ...grouped.others,
  ];

  return (
    <div className="overview-container">
      {/* ================= HEADER ================= */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Device Overview</h5>
        {/* ================= FILTER ================= */}
        <div className="column-filter-dropdown">
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => setShowFilter((prev) => !prev)}
          >
            Columns ⚙️
          </button>

          {showFilter && (
            <div className="dropdown-panel">
              {/* ACTIONS */}
              <div className="filter-actions">
                <button onClick={() => setVisibleKeys(allKeys)}>
                  Select All
                </button>
                <button onClick={() => setVisibleKeys([])}>
                  Clear
                </button>
              </div>

              {/* CHECKBOXES */}
              {allKeys.map((key) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    checked={visibleKeys.includes(key)}
                    onChange={() => {
                      setVisibleKeys((prev) =>
                        prev.includes(key)
                          ? prev.filter((k) => k !== key)
                          : [...prev, key]
                      );
                    }}
                  />
                  {key}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div className="table-wrapper">
        <table className="table table-bordered table-sm overview-table">
          {/* HEADER */}
          <thead>
            <tr>
              <th className="sticky-col" rowSpan={2}>
                Device
              </th>
              <th rowSpan={2}>
                Health
              </th>
              {grouped.electrical.length > 0 && (
                <th
                  colSpan={grouped.electrical.length}
                  className="group-header"
                >
                  Electrical
                </th>
              )}
              {grouped.others.length > 0 && (
                <th
                  colSpan={grouped.others.length}
                  className="group-header"
                >
                  Others
                </th>
              )}
            </tr>

            <tr>
              {grouped.electrical.map((k) => (
                <th key={k}>{k}</th>
              ))}
              {grouped.others.map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          {/* BODY */}
          <tbody>
            {/* EMPTY STATE */}
            {Object.keys(filteredData).length === 0 && (
              <tr>
                <td
                  colSpan={allVisibleColumns.length + 2}
                  className="text-center text-muted py-4"
                >
                  No live devices available
                </td>
              </tr>
            )}

            {/* ROWS */}
            {Object.entries(filteredData).map(([device, values]) => {

              const deviceStatus =
                getDeviceStatus
                  ? getDeviceStatus(device)
                  : values?.health || "OFFLINE";

              const isSelected = selected?.data?.name === device;

              return (
                <tr
                  key={device}
                  className={isSelected ? "active-row" : ""}
                  onClick={() =>
                    onSelect({
                      type: "device_live",
                      data: { name: device },
                    })
                  }
                >

                  {/* DEVICE */}
                  <td className="sticky-col">
                    {device}
                  </td>

                  {/* HEALTH */}
                  <td>
                    <span
                      className={`status-${deviceStatus.toLowerCase()}`}
                      style={{ fontWeight: "bold" }}
                    >
                      {deviceStatus}
                    </span>
                  </td>

                  {/* DATA */}
                  {allVisibleColumns.map((k) => (
                    <td key={k}>
                      {k.toLowerCase().includes("status") ? (
                        <span
                          style={{
                            color: getStatusColor(values?.[k]),
                            fontWeight: "bold",
                          }}
                        >
                          {values?.[k] ?? "OK"}
                        </span>
                      ) : (
                        values?.[k] ?? "-"
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default OverviewTable;