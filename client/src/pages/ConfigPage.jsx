import React, { useState } from "react";
import ConfigTree from "../components/config/ConfigTree";
import ConfigDetails from "../components/config/ConfigDetails";
import "./ConfigPage.css";

const ConfigPage = () => {
  const [selected, setSelected] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // 🔥 Central tree state (now actually used)
  const [tree, setTree] = useState([]);

  // ================= REFRESH =================
  const refreshTree = () => {
    setRefreshKey((prev) => prev + 1);
    setSelected(null);
    // setSelected(null); // reset right panel (optional but clean UX)
  };

  // ================= SUCCESS HANDLER =================
  const handleSuccess = (payload) => {
    // 👉 fallback (current behavior)
    if (!payload) {
      refreshTree();
      return;
    }

    // 🚀 OPTIONAL: instant UI update (only for assign)
    if (payload.type === "assign_deviceType") {
      setTree((prev) =>
        prev.map((plant) => {
          if (plant.id !== payload.plantId) return plant;

          // avoid duplicate insertion
          const alreadyExists = plant.deviceTypes?.some(
            (dt) => dt.id === payload.deviceTypeId
          );

          if (alreadyExists) return plant;

          return {
            ...plant,
            deviceTypes: [
              ...(plant.deviceTypes || []),
              {
                id: payload.deviceTypeId,
                name: payload.deviceTypeName || "New Type",
                makes: [],
              },
            ],
          };
        })
      );

      return;
    }

    // default → re-fetch
    refreshTree();
  };

  return (
    <div className="config-page">

      {/* ================= LEFT ================= */}
      <div className="config-sidebar">
        <div className="config-sidebar-header">
          <h6 className="mb-0">Configuration</h6>
        </div>

        <div className="config-tree-container">
          <ConfigTree
            key={refreshKey}           // 🔁 forces re-fetch
            tree={tree}                // 🔥 shared state
            setTree={setTree}          // 🔥 allow child to update
            onSelect={setSelected}
          />
        </div>
      </div>

      {/* ================= RIGHT ================= */}
      <div className="config-content">
        {!selected ? (
          <div className="config-placeholder">
            <h5>Select an item</h5>
            <p className="text-muted">
              Browse plant → device → parameters
            </p>
          </div>
        ) : (
          <ConfigDetails
            selected={selected}
            onSuccess={handleSuccess}
            onSelect={setSelected}
          />
        )}
      </div>

    </div>
  );
};

export default ConfigPage;