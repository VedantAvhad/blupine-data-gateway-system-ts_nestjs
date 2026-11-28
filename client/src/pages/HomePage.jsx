// src/pages/HomePage.jsx

import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge
} from "react-bootstrap";

import { useNavigate } from "react-router-dom";

import "./HomePage.css";

const HomePage = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("User");

  // ================= USERNAME =================
  useEffect(() => {

    const token = localStorage.getItem("token");

    if (!token) return;

    try {

      const payload = JSON.parse(
        atob(token.split(".")[1])
      );

      setUsername(
        payload.username || "User"
      );

    } catch (err) {

      console.error(
        "Invalid token:",
        err.message
      );

    }

  }, []);

  // ================= MODULES =================
  const modules = [
    {
      title: "Device Configuration",
      description:
        "Create device types, makes, models, and registers",
      button: "Go to Config",
      variant: "primary",
      path: "/config",
      badge: "Core"
    },
    {
      title: "Live Data",
      description:
        "View real-time device telemetry and monitoring",
      button: "Go to Live",
      variant: "success",
      path: "/live",
      badge: "Realtime"
    },
    {
      title: "Events & Alerts",
      description:
        "Monitor faults, alarms, and event history",
      button: "Go to Events",
      variant: "danger",
      path: "/events",
      badge: "Monitoring"
    }
  ];

  return (
    <div className="home-container">

      <Container fluid="lg">

        {/* ================= HEADER ================= */}
        <Row className="align-items-center mb-4">

          <Col>

            <div className="d-flex align-items-center gap-2 flex-wrap">

              <h1 className="home-title mb-0">
                Hello {username} 👋
              </h1>

              <Badge bg="dark">
                Data Gateway System
              </Badge>

            </div>

            <p className="home-subtitle mt-2 mb-0">
              Centralized platform for device configuration,
              telemetry monitoring, live data, and events
            </p>

          </Col>

        </Row>

        {/* ================= QUICK STATS ================= */}
        <Row className="g-3 mb-4">

          <Col xs={12} md={4}>
            <Card className="stats-card shadow-sm border-0">

              <Card.Body>

                <h6 className="text-muted mb-1">
                  System Status
                </h6>

                <h4 className="mb-0 text-success">
                  Operational
                </h4>

              </Card.Body>

            </Card>
          </Col>

          <Col xs={12} md={4}>
            <Card className="stats-card shadow-sm border-0">

              <Card.Body>

                <h6 className="text-muted mb-1">
                  Realtime Monitoring
                </h6>

                <h4 className="mb-0">
                  Enabled
                </h4>

              </Card.Body>

            </Card>
          </Col>

          <Col xs={12} md={4}>
            <Card className="stats-card shadow-sm border-0">

              <Card.Body>

                <h6 className="text-muted mb-1">
                  Queue & Poller
                </h6>

                <h4 className="mb-0 text-primary">
                  Active
                </h4>

              </Card.Body>

            </Card>
          </Col>

        </Row>

        {/* ================= MODULES ================= */}
        <Row className="g-4">

          {modules.map((module) => (
            <Col
              xs={12}
              md={6}
              lg={4}
              key={module.title}
            >

              <Card className="home-card shadow-sm border-0 h-100">

                <Card.Body className="d-flex flex-column">

                  <div className="d-flex justify-content-between align-items-start mb-3">

                    <Card.Title className="mb-0">
                      {module.title}
                    </Card.Title>

                    <Badge bg={module.variant}>
                      {module.badge}
                    </Badge>

                  </div>

                  <Card.Text className="text-muted flex-grow-1">
                    {module.description}
                  </Card.Text>

                  <Button
                    variant={module.variant}
                    onClick={() =>
                      navigate(module.path)
                    }
                  >
                    {module.button}
                  </Button>

                </Card.Body>

              </Card>

            </Col>
          ))}

        </Row>

        {/* ================= FOOTER NOTE ================= */}
        <Row className="mt-5">

          <Col className="text-center text-muted">

            <small>
              Production-ready telemetry platform with
              realtime communication, persistent queueing,
              event monitoring, and scalable architecture
            </small>

          </Col>

        </Row>

      </Container>

    </div>
  );
};

export default HomePage;