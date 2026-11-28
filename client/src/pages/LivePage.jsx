import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

import ConfigTree from "../components/config/ConfigTree";
import OverviewTable from "../components/live/OverviewTable";
import DetailPanel from "../components/live/DetailPanel";

import "./LivePage.css";

const LivePage = () => {
  const [liveData, setLiveData] = useState({});
  const [selected, setSelected] = useState(null);
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const socket = io(API, {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000
    });

    socket.on("connect", () => {
      console.log("⚡ Connected:", socket.id);
    });

    socket.on("live-data", (incoming) => {
      console.log("LIVE:", incoming);

      setLiveData((prev) => ({
        ...prev,
        // [incoming.device]: { ...incoming.data, _lastUpdate: Date.now() },
        [incoming.deviceName]: { ...incoming.data, health: incoming.health, _lastUpdate: Date.now() },
      }));
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected");
    });

    return () => {
      socket.disconnect();
    };
  }, [API]);

  // 🔥 CENTRALIZED STATUS ENGINE
  const getDeviceStatus = (deviceName) => {
    const data = liveData[deviceName];

    if (!data || !data._lastUpdate) return "OFFLINE";

    const diff = Date.now() - data._lastUpdate;

    if (diff > 15000) return "OFFLINE";
    if (diff > 5000) return "STALE";

    return "ONLINE";
  };

  const [, forceUpdate] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate((prev) => prev + 1);
    }, 2000); // every 2 sec

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="live-page">

      {/* ================= LEFT PANEL ================= */}
      <div className="live-sidebar">
        <ConfigTree mode="live" onSelect={setSelected} />
      </div>

      {/* ================= RIGHT PANEL ================= */}
      <div className="live-content">

        {/* OVERVIEW TABLE */}
        <OverviewTable
          liveData={liveData}
          selected={selected}
          onSelect={setSelected}
          getDeviceStatus={getDeviceStatus}
        />

        {/* DETAIL PANEL */}
        <DetailPanel
          selected={selected}
          liveData={liveData}
        />

      </div>
    </div>
  );
};

export default LivePage;