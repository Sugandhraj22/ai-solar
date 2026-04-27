export const HISTORY_LIMIT = 20;
export const REFRESH_MS = 2000;
export const POWER_GAUGE_MAX = 50;

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function formatNumber(value, digits = 1) {
  return Number.isFinite(value) ? value.toFixed(digits) : "--";
}

export function createReading(payload) {
  const hasVoltage = payload.voltage !== undefined && payload.voltage !== null;
  const hasCurrent = payload.current !== undefined && payload.current !== null;
  const hasPower = payload.power !== undefined && payload.power !== null;
  const voltage = hasVoltage ? Number(payload.voltage) : null;
  const current = hasCurrent ? Number(payload.current) : null;
  const power = hasPower ? Number(payload.power) : null;
  const ldr = Array.isArray(payload.ldr) ? payload.ldr : [null, null, null, null];
  const hasTemperature = payload.temperature !== undefined && payload.temperature !== null;

  return {
    voltage,
    current,
    power,
    temperature: hasTemperature ? Number(payload.temperature) : null,
    ldr: ldr.map((value) =>
      value === undefined || value === null ? null : Number(value)
    ),
    servo_horizontal:
      payload.servo_horizontal !== undefined && payload.servo_horizontal !== null
        ? Number(payload.servo_horizontal)
        : null,
    servo_vertical:
      payload.servo_vertical !== undefined && payload.servo_vertical !== null
        ? Number(payload.servo_vertical)
        : null,
    timestamp: payload.timestamp ?? new Date().toISOString(),
  };
}

export function getAlerts(reading) {
  if (!reading) return [];

  const alerts = [];
  const avgLdr = average(reading.ldr);

  if (Number.isFinite(reading.power) && reading.power < 8) {
    alerts.push({
      type: "warning",
      title: "Low Power Warning",
      message: "Output is below the optimal generation threshold.",
    });
  }

  if (Number.isFinite(avgLdr) && avgLdr < 260) {
    alerts.push({
      type: "danger",
      title: "Cloudy Condition Detected",
      message: "Low light intensity detected across the LDR array.",
    });
  }

  return alerts;
}
