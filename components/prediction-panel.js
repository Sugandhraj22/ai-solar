"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function PredictionPanel({ prediction, theme }) {
  const axisColor = theme === "dark" ? "#cbd5e1" : "#334155";
  const gridColor = theme === "dark" ? "rgba(148,163,184,0.12)" : "rgba(51,65,85,0.08)";

  const hasPrediction = prediction.powerTrend.length > 0;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--text-main)]">
          7-Day Predictive Power Analysis
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Weighted moving average forecasting using the last 20 telemetry samples with
          smoothing applied.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass-panel rounded-[24px] p-5 shadow-glow animate-rise">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Best Energy Day</p>
          <div className="mt-3 flex items-end gap-3">
            <span className="font-display text-3xl font-semibold text-[var(--text-main)]">
              {prediction.bestDay?.day ?? "--"}
            </span>
            <span className="pb-1 text-sm text-emerald-300">
              {prediction.bestDay ? `${prediction.bestDay.value} Wh` : ""}
            </span>
          </div>
        </div>
        <div className="glass-panel rounded-[24px] p-5 shadow-glow animate-rise">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
            Lowest Energy Day
          </p>
          <div className="mt-3 flex items-end gap-3">
            <span className="font-display text-3xl font-semibold text-[var(--text-main)]">
              {prediction.lowestDay?.day ?? "--"}
            </span>
            <span className="pb-1 text-sm text-amber-300">
              {prediction.lowestDay ? `${prediction.lowestDay.value} Wh` : ""}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="glass-panel rounded-[28px] p-6 shadow-glow animate-rise">
          <div className="mb-5">
            <h3 className="font-display text-xl font-semibold text-[var(--text-main)]">
              Predicted Power Output
            </h3>
            <p className="text-sm text-slate-400">
              Smoothed seven-day projection from recent power trend.
            </p>
          </div>
          <div className="h-72 w-full">
            {hasPrediction ? (
              <ResponsiveContainer>
                <LineChart data={prediction.powerTrend}>
                  <CartesianGrid stroke={gridColor} vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} />
                  <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#0f172a" : "#ffffff",
                      border: "1px solid rgba(148,163,184,0.2)",
                      borderRadius: "16px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    name="Predicted Power (W)"
                    stroke="#38bdf8"
                    strokeWidth={3}
                    dot={{ fill: "#22c55e", r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-[20px] border border-dashed border-white/10 text-sm text-[var(--text-muted)]">
                Predictions will appear after the ESP32 has streamed new telemetry.
              </div>
            )}
          </div>
        </div>

        <div className="glass-panel rounded-[28px] p-6 shadow-glow animate-rise">
          <div className="mb-5">
            <h3 className="font-display text-xl font-semibold text-[var(--text-main)]">
              Forecast Daily Energy
            </h3>
            <p className="text-sm text-slate-400">
              Estimated energy generation window per day in watt-hours.
            </p>
          </div>
          <div className="h-72 w-full">
            {hasPrediction ? (
              <ResponsiveContainer>
                <BarChart data={prediction.energyTrend}>
                  <CartesianGrid stroke={gridColor} vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} />
                  <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#0f172a" : "#ffffff",
                      border: "1px solid rgba(148,163,184,0.2)",
                      borderRadius: "16px",
                    }}
                  />
                  <Bar dataKey="value" name="Daily Energy (Wh)" fill="#22c55e" radius={[12, 12, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-[20px] border border-dashed border-white/10 text-sm text-[var(--text-muted)]">
                Daily energy forecasts are unavailable while the device is disconnected.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
