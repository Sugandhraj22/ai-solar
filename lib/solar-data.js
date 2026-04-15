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
  const voltage = Number(payload.voltage ?? 0);
  const current = Number(payload.current ?? 0);
  const power = Number(payload.power ?? voltage * current);
  const ldr = Array.isArray(payload.ldr) ? payload.ldr : [0, 0, 0, 0];
  const hasTemperature = payload.temperature !== undefined && payload.temperature !== null;

  return {
    voltage,
    current,
    power,
    temperature: hasTemperature ? Number(payload.temperature) : null,
    ldr: ldr.map((value) => Number(value ?? 0)),
    servo_horizontal: Number(payload.servo_horizontal ?? 0),
    servo_vertical: Number(payload.servo_vertical ?? 0),
    timestamp: payload.timestamp ?? new Date().toISOString(),
  };
}

export function getAlerts(reading) {
  if (!reading) return [];

  const alerts = [];
  const avgLdr = average(reading.ldr);

  if (reading.power < 8) {
    alerts.push({
      type: "warning",
      title: "Low Power Warning",
      message: "Output is below the optimal generation threshold.",
    });
  }

  if (avgLdr < 260) {
    alerts.push({
      type: "danger",
      title: "Cloudy Condition Detected",
      message: "Low light intensity detected across the LDR array.",
    });
  }

  if (reading.battery < 3.5) {
    alerts.push({
      type: "warning",
      title: "Battery Attention",
      message: "Battery voltage is approaching the lower safe range.",
    });
  }

  return alerts;
}
