const FIREBASE_DATABASE_URL =
  process.env.FIREBASE_DATABASE_URL ||
  "https://ai-solar-a820e-default-rtdb.firebaseio.com";

function toNullableNumber(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function buildFirebaseUrl(path) {
  const sanitizedBaseUrl = FIREBASE_DATABASE_URL.replace(/\/$/, "");
  return `${sanitizedBaseUrl}/${path}.json`;
}

async function readJson(path) {
  const response = await fetch(buildFirebaseUrl(path), {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Cache-Control": "no-store",
    },
  });

  if (!response.ok) {
    throw new Error(`Firebase read failed for ${path}: ${response.status}`);
  }

  return response.json();
}

function normalizeLdrValues(ldrNode, fallbackValue = null) {
  if (Array.isArray(ldrNode)) {
    return ldrNode.slice(0, 4).map((value) => toNullableNumber(value));
  }

  if (ldrNode && typeof ldrNode === "object") {
    return [
      toNullableNumber(ldrNode.ldr1),
      toNullableNumber(ldrNode.ldr2),
      toNullableNumber(ldrNode.ldr3),
      toNullableNumber(ldrNode.ldr4),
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

function hasLiveTelemetry(live) {
  return Boolean(
    live &&
      [live.temperature, live.voltage, live.current, live.power].some(
        (value) => value !== undefined && value !== null && value !== ""
      )
  );
}

function normalizeConnection(connection, live, system = {}) {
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

function normalizeLivePayload(live = {}, tracker = {}, system = {}) {
  const trackerNode = tracker?.latest && typeof tracker.latest === "object" ? tracker.latest : tracker;
  const trackerLdrValues = normalizeLdrValues(trackerNode?.ldr, null);
  const hasTrackerSignal = trackerLdrValues.some(
    (value) => Number.isFinite(value) && value > 0
  );
  const ldr = hasTrackerSignal
    ? trackerLdrValues
    : normalizeLdrValues(null, live?.ldr);

  const voltage = toNullableNumber(live.voltage);
  const current = toNullableNumber(live.current);
  const power =
    toNullableNumber(live.power) ??
    (Number.isFinite(voltage) && Number.isFinite(current) ? voltage * current : null);

  const payload = {
    voltage,
    current,
    power,
    temperature: toNullableNumber(live.temperature),
    ldr,
    servo_horizontal: toNullableNumber(trackerNode?.servo_horizontal),
    servo_vertical: toNullableNumber(trackerNode?.servo_vertical),
    timestamp: normalizeTimestamp(live.updatedAt || live.timestamp),
  };

  const hasExplicitSystemHeartbeat = Number(system?.lastSeen ?? 0) > 0;

  if (!hasExplicitSystemHeartbeat) {
    payload.voltage = null;
    payload.current = null;
    payload.power = null;
    payload.servo_horizontal = null;
    payload.servo_vertical = null;
  }

  return payload;
}

export async function readDashboardSnapshot() {
  const [live, system, trackerLatest, trackerRoot] = await Promise.all([
    readJson("live").catch(() => null),
    readJson("system").catch(() => null),
    readJson("tracker/latest").catch(() => null),
    readJson("tracker").catch(() => null),
  ]);

  const tracker = trackerLatest || trackerRoot || {};
  const status = normalizeConnection(system?.connection, live || {}, system || {});
  const normalizedLive = normalizeLivePayload(live || {}, tracker, system || {});

  return {
    status,
    lastSeen: system?.lastSeen ?? null,
    temperature: normalizedLive.temperature,
    live: normalizedLive,
  };
}
