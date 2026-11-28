import React, { useEffect, useState, useCallback } from "react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const AnalyticsChart = ({ deviceId, tag }) => {

  const API = import.meta.env.VITE_API_URL;
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // ================= FETCH =================
  const fetchData = useCallback(async () => {

    if (!deviceId || !tag) {
      setData([]);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${API}/api/analytics/avg?deviceId=${deviceId}&tag=${encodeURIComponent(tag)}`
      );
      if (!res.ok) {
        throw new Error("Failed to fetch analytics");
      }
      const json = await res.json();
      const formatted = Array.isArray(json?.data)
        ? json.data.map((d) => ({
            time: new Date(d.time).toLocaleTimeString(),
            value: Number(d.avg_value) || 0,
            unit: d.unit || "",
          }))
        : [];
      setData(formatted);
    } catch (err) {
      console.error("Chart error:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [API, deviceId, tag]);

  // ================= INITIAL FETCH =================
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ================= AUTO REFRESH =================
  useEffect(() => {
    if (!deviceId || !tag) return;
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData, deviceId, tag]);

  // ================= EMPTY =================
  if (!tag) {
    return (
      <p className="text-muted mb-0">
        Select a parameter to view chart
      </p>
    );
  }

  // ================= LOADING =================
  if (loading && data.length === 0) {
    return (
      <p className="text-muted mb-0">
        Loading chart...
      </p>
    );
  }

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12 }}
          />
          <YAxis
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            formatter={(value) => [value, tag]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#007bff"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnalyticsChart;