import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

import ConfigTree from "../components/config/ConfigTree";
import EventsTable from "../components/events/EventsTable";
import EventStream from "../components/events/EventStream";

import "./LivePage.css"; // reuse layout

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL, {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000
    });

    socket.on("event", (incoming) => {
      console.log("EVENT:", incoming);

      setEvents((prev) => [incoming, ...prev].slice(0, 100));
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div className="live-page">

      {/* LEFT PANEL */}
      <div className="live-sidebar">
        <ConfigTree mode="events" onSelect={setSelected} />
      </div>

      {/* RIGHT PANEL */}
      <div className="live-content">

        <EventsTable
          events={events}
          selected={selected}
        />

        <EventStream events={events} />

      </div>
    </div>
  );
};

export default EventsPage;