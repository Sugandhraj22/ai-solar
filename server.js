const fs = require("fs");
const path = require("path");
const express = require("express");
const next = require("next");
const {
  CONNECTED_WINDOW_MS,
  getConnectionStatus,
  hasTelemetryPayload,
  normalizeTelemetry,
  readDashboardSnapshot,
  writeHeartbeatToFirebase,
  writeTelemetryToFirebase,
} = require("./lib/firebase-backend");

const PORT = 3000;
const buildIdPath = path.join(process.cwd(), ".next", "BUILD_ID");
const dev = process.env.NODE_ENV === "production" ? false : !fs.existsSync(buildIdPath);

const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

let lastSeen = 0;
let latestTemp = null;
let latestTelemetry = null;

function setNoCacheHeaders(response) {
  response.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  response.set("Pragma", "no-cache");
  response.set("Expires", "0");
}

async function storeTelemetry(payload, source) {
  const telemetry = normalizeTelemetry(payload);

  latestTelemetry = telemetry;
  latestTemp = telemetry.temperature;
  lastSeen = Date.now();

  console.log(`ESP32 telemetry received from ${source}`);
  console.log("Telemetry:", telemetry);

  await writeTelemetryToFirebase({
    telemetry,
    lastSeen,
    status: getConnectionStatus(lastSeen, CONNECTED_WINDOW_MS),
  });

  return telemetry;
}

async function registerHeartbeat(payload = {}, source = "ping") {
  lastSeen = Date.now();

  if (payload.temperature !== undefined) {
    const parsedTemperature = Number(payload.temperature);

    if (!Number.isNaN(parsedTemperature)) {
      latestTemp = parsedTemperature;

      if (latestTelemetry) {
        latestTelemetry = {
          ...latestTelemetry,
          temperature: parsedTemperature,
          timestamp: new Date().toISOString(),
        };
      }
    }
  }

  console.log(`ESP32 heartbeat received from ${source}`);
  console.log("Latest temperature:", latestTemp);

  await writeHeartbeatToFirebase({
    lastSeen,
    status: getConnectionStatus(lastSeen, CONNECTED_WINDOW_MS),
    latestTemp,
  });
}

nextApp
  .prepare()
  .then(() => {
    const app = express();
    app.use(express.json());

    app.get("/api/ping", async (req, res) => {
      try {
        if (hasTelemetryPayload(req.query)) {
          await storeTelemetry(req.query, "GET /api/ping");
        } else {
          await registerHeartbeat(req.query, "GET /api/ping");
        }

        res.send("OK");
      } catch (error) {
        console.error("Failed to process ESP32 ping:", error);
        res.status(500).json({ status: "error", message: "Unable to process ping" });
      }
    });

    app.get("/api/data", async (req, res) => {
      try {
        if (hasTelemetryPayload(req.query)) {
          await storeTelemetry(req.query, "GET /api/data");
          return res.send("OK");
        }

        const snapshot = await readDashboardSnapshot().catch(() => null);
        setNoCacheHeaders(res);

        if (snapshot?.live && snapshot.status === "CONNECTED") {
          return res.json({
            status: "connected",
            ...snapshot.live,
          });
        }

        if (latestTelemetry && getConnectionStatus(lastSeen, CONNECTED_WINDOW_MS) === "CONNECTED") {
          return res.json({
            status: "connected",
            ...latestTelemetry,
          });
        }

        return res.json({ status: "disconnected" });
      } catch (error) {
        console.error("Failed to process /api/data:", error);
        return res.status(500).json({ status: "error", message: "Unable to process data" });
      }
    });

    app.post("/api/data", async (req, res) => {
      try {
        if (!hasTelemetryPayload(req.body ?? {})) {
          return res.status(400).json({ status: "error", message: "Telemetry payload is required" });
        }

        await storeTelemetry(req.body, "POST /api/data");
        return res.json({ status: "ok" });
      } catch (error) {
        console.error("Failed to process ESP32 POST payload:", error);
        return res.status(500).json({ status: "error", message: "Unable to store telemetry" });
      }
    });

    app.get("/api/status", async (req, res) => {
      setNoCacheHeaders(res);

      try {
        const snapshot = await readDashboardSnapshot().catch(() => null);

        if (snapshot) {
          return res.json({
            status: snapshot.status,
            temperature: snapshot.temperature,
            lastSeen: snapshot.lastSeen,
          });
        }
      } catch (error) {
        console.error("Failed to read Firebase status:", error);
      }

      res.json({
        status: getConnectionStatus(lastSeen, CONNECTED_WINDOW_MS),
        temperature: latestTemp,
        lastSeen,
      });
    });

    app.get("/api/temperature", async (req, res) => {
      setNoCacheHeaders(res);

      try {
        const snapshot = await readDashboardSnapshot().catch(() => null);

        if (snapshot) {
          return res.json({
            temperature: snapshot.temperature,
          });
        }
      } catch (error) {
        console.error("Failed to read Firebase temperature:", error);
      }

      res.json({
        temperature: latestTemp,
      });
    });

    app.get("/api/firebase/schema", (_req, res) => {
      setNoCacheHeaders(res);
      res.sendFile(`${process.cwd()}/firebase/database-structure.json`);
    });

    app.use((req, res) => handle(req, res));

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });
