import { average, clamp, HISTORY_LIMIT } from "./solar-data";

export function buildPrediction(history) {
  // Weight recent points more heavily so the forecast reacts to fresh telemetry.
  if (!history.length) {
    return {
      powerTrend: [],
      energyTrend: [],
      bestDay: null,
      lowestDay: null,
    };
  }

  const recent = history
    .slice(-HISTORY_LIMIT)
    .filter((reading) => Number.isFinite(reading.power) && Array.isArray(reading.ldr));

  if (!recent.length) {
    return {
      powerTrend: [],
      energyTrend: [],
      bestDay: null,
      lowestDay: null,
    };
  }

  const weights = recent.map((_, index) => index + 1);
  const totalWeight = weights.reduce((sum, value) => sum + value, 0);
  const weightedPower =
    recent.reduce((sum, reading, index) => sum + reading.power * weights[index], 0) /
    totalWeight;
  const trendSlope =
    recent.length > 1
      ? (recent[recent.length - 1].power - recent[0].power) / (recent.length - 1)
      : 0;
  const ldrFactor = clamp(average(recent.at(-1).ldr) / 700, 0.55, 1.25);
  const powerTrend = [];
  const energyTrend = [];
  let priorPower = recent.at(-1).power;

  for (let day = 1; day <= 7; day += 1) {
    const projectedBase = weightedPower + trendSlope * day * 1.8;
    const seasonalWave = Math.sin(day / 1.8) * 1.4;
    const smoothed = priorPower * 0.45 + projectedBase * 0.4 + seasonalWave * 0.15;
    const predictedPower = clamp(smoothed * ldrFactor, 4, 42);
    const energyWh = predictedPower * (5.2 + ldrFactor * 1.6);
    const label = new Date(Date.now() + day * 24 * 60 * 60 * 1000).toLocaleDateString(
      "en-US",
      { weekday: "short" }
    );

    powerTrend.push({ day: label, value: Number(predictedPower.toFixed(2)) });
    energyTrend.push({ day: label, value: Number(energyWh.toFixed(1)) });
    priorPower = predictedPower;
  }

  const bestDay = energyTrend.reduce((best, day) => (day.value > best.value ? day : best));
  const lowestDay = energyTrend.reduce((low, day) => (day.value < low.value ? day : low));

  return { powerTrend, energyTrend, bestDay, lowestDay };
}
