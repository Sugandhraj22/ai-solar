import { average, clamp, formatNumber } from "./solar-data";

export function buildSystemIntelligence(history, latest, mpptMetrics) {
  if (!latest || !history.length || !Number.isFinite(latest.power)) {
    return {
      cloudDetected: false,
      panelAlignmentEfficiency: null,
      energyGain: null,
      instabilityScore: null,
      alerts: [],
      connected: false,
    };
  }

  const avgLdr = average(latest.ldr);
  const finiteLdrValues = latest.ldr.filter((value) => Number.isFinite(value));
  const ldrSpread = finiteLdrValues.length
    ? Math.max(...finiteLdrValues) - Math.min(...finiteLdrValues)
    : 0;
  const cloudDetected = avgLdr < 260;
  const horizontalServo = Number.isFinite(latest.servo_horizontal)
    ? latest.servo_horizontal
    : 90;
  const alignmentBase = 100 - ldrSpread / 8 - Math.abs(horizontalServo - 90) * 0.12;
  const panelAlignmentEfficiency = clamp(alignmentBase, 68, 99.2);
  const passiveBaseline = latest.power * (1 - clamp((panelAlignmentEfficiency - 72) / 150, 0.05, 0.24));
  const energyGain = clamp(((latest.power - passiveBaseline) / passiveBaseline) * 100, 4, 28);

  const recentPowers = history
    .slice(-6)
    .map((reading) => reading.power)
    .filter((power) => Number.isFinite(power));
  const powerMean = average(recentPowers);
  const volatility =
    recentPowers.reduce((sum, power) => sum + Math.abs(power - powerMean), 0) /
    Math.max(recentPowers.length, 1);
  const instabilityScore = clamp((volatility / Math.max(powerMean, 1)) * 100, 0, 100);

  const alerts = [];

  if (latest.power < 8) {
    alerts.push({
      type: "warning",
      title: "Low Power Warning",
      message: "Generated power is below the expected production window.",
    });
  }

  if (cloudDetected) {
    alerts.push({
      type: "danger",
      title: "Cloud Detection Active",
      message: "Low irradiance is reducing panel input across the LDR array.",
    });
  }

  if (instabilityScore > 18 || mpptMetrics.status === "Searching") {
    alerts.push({
      type: "warning",
      title: "System Instability",
      message: "The tracker is still settling toward the maximum power point.",
    });
  }

  return {
    cloudDetected,
    panelAlignmentEfficiency: Number(formatNumber(panelAlignmentEfficiency, 1)),
    energyGain: Number(formatNumber(energyGain, 1)),
    instabilityScore: Number(formatNumber(instabilityScore, 1)),
    alerts,
    connected: true,
  };
}
