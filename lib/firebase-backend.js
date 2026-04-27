const CONNECTED_WINDOW_MS = 10_000;
const DEFAULT_FIREBASE_DATABASE_URL =
  "https://ai-solar-a820e-default-rtdb.firebaseio.com";
const ROOT_PATH = process.env.FIREBASE_ROOT_PATH || "";
const PANEL_CAPACITY_W = Number(process.env.SOLAR_PANEL_CAPACITY_W || 100);

function toNullableNumber(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function average(values) {
  const validValues = values.filter((value) => Number.isFinite(value));

  if (!validValues.length) {
    return null;
  }

  return validValues.reduce((sum, value) => sum + value, 0) / validValues.length;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeLdr(payload = {}) {
  if (Array.isArray(payload.ldr)) {
    return payload.ldr.slice(0, 4).map((value) => toNullableNumber(value) ?? 0);
  }

  return [
    toNullableNumber(payload.ldr1) ?? 0,
    toNullableNumber(payload.ldr2) ?? 0,
    toNullableNumber(payload.ldr3) ?? 0,
    toNullableNumber(payload.ldr4) ?? 0,
  ];
}

function normalizeLdrNode(ldrNode, fallbackValue = null) {
  if (Array.isArray(ldrNode)) {
    return ldrNode.slice(0, 4).map((value) => toNullableNumber(value) ?? 0);
  }

  if (ldrNode && typeof ldrNode === "object") {
    return [
      toNullableNumber(ldrNode.ldr1) ?? 0,
      toNullableNumber(ldrNode.ldr2) ?? 0,
      toNullableNumber(ldrNode.ldr3) ?? 0,
      toNullableNumber(ldrNode.ldr4) ?? 0,
    ];
  }

  const numericFallback = toNullableNumber(fallbackValue);

  if (Number.isFinite(numericFallback)) {
    return [numericFallback, null, null, null];
  }

  return [null, null, null, null];
}

function normalizeTimestamp(timestamp) {
  if (typeof timestamp === "string") {
    const parsed = Date.parse(timestamp);
    return Number.isNaN(parsed) ? new Date().toISOString() : new Date(parsed).toISOString();
  }

  if (typeof timestamp === "number" && Number.isFinite(timestamp) && timestamp > 1_000_000_000) {
    return new Date(timestamp).toISOString();
  }

  return new Date().toISOString();
}

function hasTelemetryPayload(payload = {}) {
  return [
    "voltage",
    "current",
    "power",
    "temperature",
    "servo_horizontal",
    "servo_vertical",
    "ldr",
    "ldr1",
    "ldr2",
    "ldr3",
    "ldr4",
  ].some((key) => payload[key] !== undefined);
}

function normalizeTelemetry(payload = {}) {
  const voltage = toNullableNumber(payload.voltage);
  const current = toNullableNumber(payload.current);
  const computedPower =
    Number.isFinite(voltage) && Number.isFinite(current) ? voltage * current : null;
  const power = toNullableNumber(payload.power) ?? computedPower;

  return {
    voltage,
    current,
    power,
    temperature: toNullableNumber(payload.temperature),
    ldr: normalizeLdr(payload),
    servo_horizontal: toNullableNumber(payload.servo_horizontal),
    servo_vertical: toNullableNumber(payload.servo_vertical),
    timestamp: payload.timestamp || new Date().toISOString(),
  };
}

function getConnectionStatus(lastSeen, windowMs = CONNECTED_WINDOW_MS) {
  if (!lastSeen) {
    return "DISCONNECTED";
  }

  return Date.now() - lastSeen < windowMs ? "CONNECTED" : "DISCONNECTED";
}

function buildAlerts(telemetry) {
  const alerts = {
    overheat: {
      active: Number.isFinite(telemetry.temperature) && telemetry.temperature > 50,
      message:
        Number.isFinite(telemetry.temperature) && telemetry.temperature > 50
          ? "Panel temperature exceeds 50C threshold."
          : "Temperature is within safe operating range.",
    },
    fault: {
      active:
        Number.isFinite(telemetry.voltage) &&
        Number.isFinite(telemetry.current) &&
        telemetry.voltage < 1 &&
        telemetry.current < 0.2,
      message:
        Number.isFinite(telemetry.voltage) &&
        Number.isFinite(telemetry.current) &&
        telemetry.voltage < 1 &&
        telemetry.current < 0.2
          ? "Very low voltage and current detected."
          : "No electrical fault detected.",
    },
  };

  return {
    ...alerts,
    activeCount: Object.values(alerts).filter((alert) => alert.active).length,
    generatedAt: telemetry.timestamp,
  };
}

function calculateAlignmentEfficiency(ldr) {
  const avgLdr = average(ldr);

  if (!Number.isFinite(avgLdr) || avgLdr === 0) {
    return null;
  }

  const imbalance =
    ldr.reduce((sum, value) => sum + Math.abs(value - avgLdr), 0) / ldr.length;

  return clamp(100 - imbalance / 5, 0, 100);
}

function calculateEfficiency(power) {
  if (!Number.isFinite(power) || PANEL_CAPACITY_W <= 0) {
    return null;
  }

  return clamp((power / PANEL_CAPACITY_W) * 100, 0, 100);
}

function buildSuggestions({ telemetry, alerts, efficiency, alignmentEfficiency }) {
  const suggestions = [];

  if (alerts.overheat.active) {
    suggestions.push("Reduce panel loading and inspect ventilation around the converter.");
  }

  if (Number.isFinite(alignmentEfficiency) && alignmentEfficiency < 75) {
    suggestions.push("Recalibrate tracker alignment because LDR imbalance is elevated.");
  }

  if (Number.isFinite(efficiency) && efficiency < 45) {
    suggestions.push("Inspect MPPT tuning and clean the panel surface to recover power output.");
  }

  if (
    Number.isFinite(telemetry.temperature) &&
    telemetry.temperature <= 50 &&
    Number.isFinite(efficiency) &&
    efficiency >= 45
  ) {
    suggestions.push("System is operating normally. Keep sampling and monitor trend history.");
  }

  return suggestions;
}

function buildAiInsights(telemetry) {
  const alerts = buildAlerts(telemetry);
  const efficiency = calculateEfficiency(telemetry.power);
  const alignmentEfficiency = calculateAlignmentEfficiency(telemetry.ldr);
  const suggestions = buildSuggestions({
    telemetry,
    alerts,
    efficiency,
    alignmentEfficiency,
  });

  return {
    efficiency,
    panelHealth:
      alerts.activeCount > 0 ? "attention" : Number.isFinite(efficiency) && efficiency > 70 ? "excellent" : "stable",
    alignmentEfficiency,
    suggestions,
    generatedAt: telemetry.timestamp,
  };
}

function buildFirebaseRecord({ telemetry, lastSeen, status }) {
  const alerts = buildAlerts(telemetry);
  const ai = buildAiInsights(telemetry);

  return {
    live: {
      sensors: {
        voltage: telemetry.voltage,
        current: telemetry.current,
        power: telemetry.power,
        temperature: telemetry.temperature,
        updatedAt: telemetry.timestamp,
      },
      tracker: {
        ldr: telemetry.ldr,
        servo_horizontal: telemetry.servo_horizontal,
        servo_vertical: telemetry.servo_vertical,
        alignmentEfficiency: ai.alignmentEfficiency,
      },
      alerts,
      ai,
      system: {
        connection: status,
        lastSeen,
      },
    },
    historyEntry: {
      timestamp: telemetry.timestamp,
      sensors: {
        voltage: telemetry.voltage,
        current: telemetry.current,
        power: telemetry.power,
        temperature: telemetry.temperature,
      },
      tracker: {
        ldr: telemetry.ldr,
        servo_horizontal: telemetry.servo_horizontal,
        servo_vertical: telemetry.servo_vertical,
      },
      alerts: {
        overheat: alerts.overheat.active,
        fault: alerts.fault.active,
      },
      ai: {
        efficiency: ai.efficiency,
        panelHealth: ai.panelHealth,
        alignmentEfficiency: ai.alignmentEfficiency,
        suggestions: ai.suggestions,
      },
    },
  };
}

function buildFirebaseUrl(path) {
  const baseUrl = process.env.FIREBASE_DATABASE_URL || DEFAULT_FIREBASE_DATABASE_URL;

  if (!baseUrl) {
    return null;
  }

  const sanitizedBaseUrl = baseUrl.replace(/\/$/, "");
  const auth = process.env.FIREBASE_DATABASE_SECRET
    ? `?auth=${encodeURIComponent(process.env.FIREBASE_DATABASE_SECRET)}`
    : "";

  return `${sanitizedBaseUrl}/${path}.json${auth}`;
}

function buildScopedPath(path) {
  const sanitizedPath = String(path || "").replace(/^\/+|\/+$/g, "");
  const sanitizedRoot = String(ROOT_PATH || "").replace(/^\/+|\/+$/g, "");

  if (!sanitizedRoot) {
    return sanitizedPath;
  }

  return sanitizedPath ? `${sanitizedRoot}/${sanitizedPath}` : sanitizedRoot;
}

async function writeJson(method, path, payload) {
  const url = buildFirebaseUrl(buildScopedPath(path));

  if (!url) {
    return { enabled: false };
  }

  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Firebase write failed for ${path}: ${response.status} ${errorText}`);
  }

  return { enabled: true };
}

async function readJson(path) {
  const url = buildFirebaseUrl(buildScopedPath(path));

  if (!url) {
    return null;
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      "Cache-Control": "no-store",
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Firebase read failed for ${path}: ${response.status} ${errorText}`);
  }

  return response.json();
}

function getHistoryKeys(timestamp) {
  const dayKey = timestamp.slice(0, 10);
  const entryKey = timestamp.replace(/[^0-9TZ]/g, "_");

  return { dayKey, entryKey };
}

async function writeHeartbeatToFirebase({ lastSeen, status, latestTemp }) {
  const heartbeatPayload = {
    connection: status,
    lastSeen,
    latestTemperature: latestTemp,
    updatedAt: new Date(lastSeen || Date.now()).toISOString(),
  };

  await Promise.all([
    writeJson("PATCH", "system", heartbeatPayload),
    writeJson("PATCH", "live/system", heartbeatPayload),
  ]);
}

async function writeTelemetryToFirebase({ telemetry, lastSeen, status }) {
  const record = buildFirebaseRecord({ telemetry, lastSeen, status });
  const { dayKey, entryKey } = getHistoryKeys(telemetry.timestamp);

  await Promise.all([
    writeJson("PATCH", "live", record.live),
    writeJson("PATCH", "system", {
      connection: status,
      lastSeen,
      updatedAt: telemetry.timestamp,
    }),
    writeJson("PATCH", "tracker/latest", record.live.tracker),
    writeJson("PATCH", "alerts/latest", record.live.alerts),
    writeJson("PATCH", "ai/live", record.live.ai),
    writeJson("PUT", `history/today/${dayKey}/${entryKey}`, record.historyEntry),
    writeJson("PUT", `history/last7Days/${dayKey}/${entryKey}`, record.historyEntry),
    writeJson("PUT", `history/last30Days/${dayKey}/${entryKey}`, record.historyEntry),
  ]);
}

function hasLiveTelemetry(live) {
  return Boolean(
    live &&
      [
        live.temperature,
        live.voltage,
        live.current,
        live.power,
      ].some((value) => value !== undefined && value !== null && value !== "")
  );
}

function normalizeFirebaseConnection(connection, live, system = {}) {
  if (connection === true || connection === "CONNECTED") {
    return "CONNECTED";
  }

  if (
    (connection === false || connection === "DISCONNECTED") &&
    system?.lastSeen &&
    Number(system.lastSeen) > 0
  ) {
    return "DISCONNECTED";
  }

  return hasLiveTelemetry(live) ? "CONNECTED" : "DISCONNECTED";
}

function normalizeFirebaseLive(live = {}, tracker = {}) {
  const trackerNode = tracker?.latest && typeof tracker.latest === "object" ? tracker.latest : tracker;
  const trackerLdrValues = normalizeLdrNode(trackerNode?.ldr, null);
  const hasTrackerLdrSignal = trackerLdrValues.some(
    (value) => Number.isFinite(value) && value > 0
  );
  const ldrValues = hasTrackerLdrSignal
    ? trackerLdrValues
    : normalizeLdrNode(null, live?.ldr);

  return {
    voltage: toNullableNumber(live.voltage),
    current: toNullableNumber(live.current),
    power:
      toNullableNumber(live.power) ??
      (Number.isFinite(toNullableNumber(live.voltage)) &&
      Number.isFinite(toNullableNumber(live.current))
        ? toNullableNumber(live.voltage) * toNullableNumber(live.current)
        : null),
    temperature: toNullableNumber(live.temperature),
    ldr: ldrValues,
    servo_horizontal: toNullableNumber(trackerNode?.servo_horizontal),
    servo_vertical: toNullableNumber(trackerNode?.servo_vertical),
    timestamp: normalizeTimestamp(live.updatedAt || live.timestamp),
  };
}

async function readDashboardSnapshot() {
  const [live, system, trackerLatest, trackerRoot] = await Promise.all([
    readJson("live").catch(() => null),
    readJson("system").catch(() => null),
    readJson("tracker/latest").catch(() => null),
    readJson("tracker").catch(() => null),
  ]);
  const tracker = trackerLatest || trackerRoot;

  const normalizedLive = normalizeFirebaseLive(live || {}, tracker || {});
  const status = normalizeFirebaseConnection(system?.connection, live || {}, system || {});
  const hasExplicitSystemHeartbeat = Number(system?.lastSeen ?? 0) > 0;

  if (!hasExplicitSystemHeartbeat) {
    normalizedLive.voltage = null;
    normalizedLive.current = null;
    normalizedLive.power = null;
    normalizedLive.servo_horizontal = null;
    normalizedLive.servo_vertical = null;
  }

  return {
    status,
    lastSeen: system?.lastSeen ?? null,
    temperature: normalizedLive.temperature,
    live: normalizedLive,
  };
}

module.exports = {
  CONNECTED_WINDOW_MS,
  buildAiInsights,
  buildFirebaseRecord,
  getConnectionStatus,
  hasTelemetryPayload,
  readDashboardSnapshot,
  normalizeTelemetry,
  writeHeartbeatToFirebase,
  writeTelemetryToFirebase,
};
