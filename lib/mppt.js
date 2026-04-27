import { average, clamp, formatNumber, HISTORY_LIMIT } from "./solar-data";

export function buildMpptMetrics(history, latest) {
  if (!latest || !history.length || !Number.isFinite(latest.power)) {
    return {
      status: "Disconnected",
      algorithm: "Perturb & Observe",
      currentPower: null,
      maxPower: null,
      efficiency: null,
      dutyCycle: null,
      adjustment: null,
      series: [],
    };
  }

  const recent = history
    .slice(-HISTORY_LIMIT)
    .filter(
      (reading) =>
        Number.isFinite(reading.power) &&
        Number.isFinite(reading.current) &&
        Number.isFinite(reading.voltage)
    );

  if (!recent.length) {
    return {
      status: "Disconnected",
      algorithm: "Perturb & Observe",
      currentPower: null,
      maxPower: null,
      efficiency: null,
      dutyCycle: null,
      adjustment: null,
      series: [],
    };
  }

  const maxObserved = Math.max(...recent.map((reading) => reading.power), latest.power);
  const targetMax = maxObserved * 1.08;
  const currentPower = latest.power;
  const efficiency = clamp((currentPower / targetMax) * 100, 65, 99.4);
  const status = targetMax - currentPower > 1.25 ? "Searching" : "Active";
  const lightBias = clamp(average(latest.ldr) / 900, 0.2, 1);
  const dutyCycle = clamp(
    42 + latest.current * 8 + latest.voltage * 0.9 + lightBias * 12,
    18,
    96
  );
  const previousPower = recent.at(-2)?.power ?? currentPower;
  const adjustment = Number((currentPower - previousPower).toFixed(2));

  const series = recent.map((reading, index) => {
    const phase = index / Math.max(recent.length - 1, 1);
    const ideal = targetMax - (1 - phase) * (targetMax * 0.18) + Math.sin(index * 0.7) * 0.35;
    const actualPower = Number.isFinite(reading.power) ? reading.power : 0;

    return {
      sample: `T${index + 1}`,
      actual: Number(actualPower.toFixed(2)),
      target: Number(clamp(ideal, 4, targetMax).toFixed(2)),
    };
  });

  return {
    status,
    algorithm: "Perturb & Observe",
    currentPower: Number(currentPower.toFixed(2)),
    maxPower: Number(targetMax.toFixed(2)),
    efficiency: Number(formatNumber(efficiency, 1)),
    dutyCycle: Number(formatNumber(dutyCycle, 1)),
    adjustment,
    series,
  };
}
