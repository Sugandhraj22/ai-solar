const STALE_AFTER_MS = 5000;

let latestData = null;
let lastUpdateTime = null;

export async function POST(request) {
  const payload = await request.json();

  latestData = {
    voltage: Number(payload.voltage ?? 0),
    current: Number(payload.current ?? 0),
    power: Number(payload.power ?? Number(payload.voltage ?? 0) * Number(payload.current ?? 0)),
    temperature:
      payload.temperature !== undefined && payload.temperature !== null
        ? Number(payload.temperature)
        : null,
    ldr: Array.isArray(payload.ldr) ? payload.ldr.map((value) => Number(value ?? 0)) : [0, 0, 0, 0],
    servo_horizontal: Number(payload.servo_horizontal ?? 0),
    servo_vertical: Number(payload.servo_vertical ?? 0),
    timestamp: new Date().toISOString(),
  };
  lastUpdateTime = Date.now();

  return Response.json({ status: "ok" });
}

export async function GET() {
  const isStale =
    !latestData || !lastUpdateTime || Date.now() - lastUpdateTime > STALE_AFTER_MS;

  if (isStale) {
    return Response.json({ status: "disconnected" });
  }

  return Response.json({
    status: "connected",
    ...latestData,
  });
}
