import React, { useEffect, useState } from "react";
import "./ConfigTree.css";

const API = import.meta.env.VITE_API_URL;

const ConfigTree = ({ onSelect, mode = "config" }) => {
  const token = localStorage.getItem("token");

  const [tree, setTree] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(false);

  const isConfig = mode === "config";
  const isLive = mode === "live";
  const isEvents = mode === "events";

  const toggle = (key) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // ================= FETCH TREE =================
  const fetchTree = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/tree`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setTree(data.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load tree");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTree();
  }, [token]);

  // ================= DELETE =================
  const handleDelete = async (url, msg) => {
    if (!window.confirm(msg)) return;

    try {
      const res = await fetch(url, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error ||data.message || "Delete failed");
        return;
      }

      alert(data.message || "Deleted");
      fetchTree();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  // ================= LOADING =================
  if (loading) return <p className="p-2">Loading...</p>;

  // ================= EMPTY =================
  if (!loading && tree.length === 0) {
    return (
      <div className="p-3 text-center">
        <h6>No configuration found</h6>
        <p className="text-muted mb-3">
          Start by creating a Plant
        </p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={(e) => {
            e.stopPropagation();
            onSelect({ type: "plant" });
          }}
        >
          + Add Plant
        </button>
      </div>
    );
  }

  return (
    <div>

      {/* ROOT ACTION */}
      {isConfig && (
      <div className="mb-2">
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={(e) => {
            e.stopPropagation();
            onSelect({ type: "plant" });
          }}
        >
          + Plant
        </button>
      </div>
      )}

      {tree.map((plant) => (
        <div key={plant.id}>

          {/* ================= PLANT ================= */}
          <div className={`tree-node ${active === `plant-${plant.id}`? "active-node": ""}`}>
            <div
              className={`tree-label ${active === `plant-${plant.id}` ? "active" : ""}`}
              onClick={() => {
                toggle(`plant-${plant.id}`);
                setActive(`plant-${plant.id}`);
                if (isConfig) {
                  onSelect({ type: "plant_view", data: plant });
                }
              }}
            >
              🌱 {plant.name}
            </div>

            {isConfig && (
            <div className="d-flex gap-1">
              <button
                type="button"
                className="tree-add-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect({ type: "assign_deviceType", plantId: plant.id });
                }}
              >
                +
              </button>

              <button
                type="button"
                className="tree-edit-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect({ type: "edit_plant", data: plant });
                }}
              >
                ✏️
              </button>

              <button
                type="button"
                className="tree-delete-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(
                    `${API}/api/plants/${plant.id}`,
                    "Delete this plant?"
                  )
                }}
              >
                🗑
              </button>
            </div>
            )}
          </div>

          {/* ================= LIVE / EVENTS: DIRECT DEVICES ================= */}
          {(isLive || isEvents) && expanded[`plant-${plant.id}`] &&
            plant.devices?.map((d) => (
              <div key={d.id} className="tree-child">

                <div className={`tree-node ${active === `device-${d.id}`? "active-node": ""}`}>
                  <span
                    className={`tree-label ${active === `device-${d.id}` ? "active" : ""}`}
                    onClick={() => {
                      setActive(`device-${d.id}`);
                      onSelect({
                        type: isLive ? "device_live" : "device_event",
                        data: d,
                      });
                    }}
                  >
                    🔌 {d.name}
                  </span>
                </div>

              </div>
            ))
          }

          {/* ================= DEVICE TYPES ================= */}
          {isConfig && expanded[`plant-${plant.id}`] &&
            plant.deviceTypes?.map((dt) => (
              <div key={dt.id} className="tree-child">

                <div className={`tree-node ${active === `dt-${dt.id}`? "active-node": ""}`}>
                  <div
                    className={`tree-label ${active === `dt-${dt.id}` ? "active" : ""}`}
                    onClick={() => {
                      toggle(`dt-${dt.id}`);
                      setActive(`dt-${dt.id}`);
                      onSelect({ type: "deviceType_view", data: dt });
                    }}
                  >
                    📁 {dt.name}
                  </div>

                  <div className="d-flex gap-1">
                    <button
                      type="button"
                      className="tree-add-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect({ type: "make", parentId: dt.id });
                      }}
                    >
                      +
                    </button>

                    <button
                      type="button"
                      className="tree-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect({ type: "edit_deviceType", data: dt });
                      }}
                    >
                      ✏️
                    </button>

                    <button
                      type="button"
                      className="tree-delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(
                          `${API}/api/config/device-types/${dt.id}`,
                          "Delete this device type?"
                        );
                      }}
                    >
                      🗑
                    </button>
                  </div>
                </div>

                {/* ================= MAKES ================= */}
                {expanded[`dt-${dt.id}`] &&
                  dt.makes?.map((m) => (
                    <div key={m.id} className="tree-child">

                      <div className={`tree-node ${active === `make-${m.id}`? "active-node": ""}`}>
                        <div
                          className={`tree-label ${active === `make-${m.id}` ? "active" : ""}`}
                          onClick={() => {
                            toggle(`make-${m.id}`);
                            setActive(`make-${m.id}`);
                            onSelect({ type: "make_view", data: m });
                          }}
                        >
                          📁 {m.name}
                        </div>

                        <div className="d-flex gap-1">
                          <button
                            type="button"
                            className="tree-add-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelect({ type: "model", parentId: m.id });
                            }}
                          >
                            +
                          </button>

                          <button
                            type="button"
                            className="tree-edit-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelect({ type: "edit_make", data: m });
                            }}
                          >
                            ✏️
                          </button>

                          <button
                            type="button"
                            className="tree-delete-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(
                                `${API}/api/config/makes/${m.id}`,
                                "Delete this make?"
                              )
                            }}
                          >
                            🗑
                          </button>
                        </div>
                      </div>

                      {/* ================= MODELS ================= */}
                      {expanded[`make-${m.id}`] &&
                        m.models?.map((mo) => (
                          <div key={mo.id} className="tree-child">

                            <div className={`tree-node ${active === `model-${mo.id}`? "active-node": ""}`}>
                              <div
                                className={`tree-label ${active === `model-${mo.id}` ? "active" : ""}`}
                                onClick={() => {
                                  toggle(`model-${mo.id}`);
                                  setActive(`model-${mo.id}`);
                                  onSelect({ type: "model_view", data: mo });
                                }}
                              >
                                📦 {mo.name}
                              </div>

                              <div className="d-flex gap-1">
                                {/* ➕ ADD DEVICE */}
                                <button
                                  type="button"
                                  className="tree-add-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelect({
                                      type: "device",
                                      parentId: mo.id,
                                      plantId: plant.id,
                                    })
                                  }}
                                >
                                  +
                                </button>

                                {/* ➕ ADD REGISTER (🔥 ADD THIS) */}
                                <button
                                  type="button"
                                  className="tree-add-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelect({
                                      type: "register",
                                      parentId: mo.id, // modelId
                                    })
                                  }}
                                  title="Add Register"
                                >
                                  ⚡
                                </button>
                                <button
                                  type="button"
                                  className="tree-upload-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelect({
                                      type: "bulk_register",
                                      modelId: mo.id,
                                    })
                                  }}
                                  title="Bulk Upload Registers"
                                >
                                  ⬆️
                                </button>

                                {/* EDIT */}
                                <button
                                  type="button"
                                  className="tree-edit-btn"
                                  onClick={(e) =>{
                                    e.stopPropagation();
                                    onSelect({
                                      type: "edit_model",
                                      data: mo,
                                    })
                                  }}
                                >
                                  ✏️
                                </button>

                                {/* DELETE */}
                                <button
                                  type="button"
                                  className="tree-delete-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(
                                      `${API}/api/models/${mo.id}`,
                                      "Delete this model?"
                                    )
                                  }}
                                >
                                  🗑
                                </button>
                              </div>
                            </div>

                            {/* ================= DEVICES ================= */}
                            {expanded[`model-${mo.id}`] &&
                              mo.devices?.map((d) => (
                                <div key={d.id} className="tree-child">

                                  <div className={`tree-node ${active === `device-${d.id}`? "active-node": ""}`}>
                                    <span
                                      className={`tree-label ${active === `device-${d.id}` ? "active" : ""}`}
                                      onClick={() =>{
                                        setActive(`device-${d.id}`);
                                        toggle(`device-${d.id}`);
                                        onSelect({
                                          type: "device_view",
                                          data: d,
                                        })
                                      }
                                      }
                                    >
                                      🔌 {d.name}
                                    </span>

                                    {isConfig && (
                                    <div className="d-flex gap-1">
                                      <button
                                        type="button"
                                        className="tree-edit-btn"
                                        onClick={(e) =>{
                                          e.stopPropagation();
                                          onSelect({
                                            type: "edit_device",
                                            data: d,
                                          })
                                        }}
                                      >
                                        ✏️
                                      </button>

                                      <button
                                        type="button"
                                        className="tree-delete-btn"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDelete(
                                            `${API}/api/devices/${d.id}`,
                                            "Delete this device?"
                                          )
                                        }}
                                      >
                                        🗑
                                      </button>
                                    </div>
                                    )}
                                  </div>

                                  {/* ================= REGISTERS ================= */}
                                  {isConfig && expanded[`device-${d.id}`] &&
                                    d.registers?.map((r) => (
                                      <div
                                        key={r.id}
                                        className={`tree-child tree-node tree-leaf ${active === `register-${r.id}`? "active-node": ""}`}
                                      >
                                        <span
                                          className={`tree-label ${active === `register-${r.id}` ? "active" : ""}`}
                                          onClick={() => {
                                            setActive(`register-${r.id}`);

                                            onSelect({
                                              type: "register_view",
                                              data: r,
                                            });
                                          }}
                                        >
                                          ⚡ {r.display_name || r.address}
                                        </span>

                                        <div className="d-flex gap-1">
                                          <button
                                            type="button"
                                            className="tree-edit-btn"
                                            onClick={(e) => {
                                              e.stopPropagation();

                                              onSelect({
                                                type: "edit_register",
                                                data: r,
                                              });
                                            }}
                                          >
                                            ✏️
                                          </button>

                                          <button
                                            type="button"
                                            className="tree-delete-btn"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleDelete(
                                                `${API}/api/config/registers/${r.id}`,
                                                "Delete this register?"
                                              );
                                            }}
                                          >
                                            🗑
                                          </button>
                                        </div>
                                      </div>
                                    ))
                                }
                                </div>
                              ))}
                          </div>
                        ))}
                    </div>
                  ))}
              </div>
            ))}
        </div>
      ))}
    </div>
  );
};

export default ConfigTree;