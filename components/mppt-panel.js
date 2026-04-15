"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function MpptMetric({ label, value, suffix, accent }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <div className="mt-3 flex items-end gap-2">
        <span className={`font-display text-2xl font-semibold ${accent}`}>{value}</span>
        {suffix ? <span className="pb-1 text-sm text-slate-400">{suffix}</span> : null}
      </div>
    </div>
  );
}

export default function MpptPanel({ mpptMetrics, theme }) {
  const axisColor = theme === "dark" ? "#cbd5e1" : "#334155";
  const gridColor = theme === "dark" ? "rgba(148,163,184,0.12)" : "rgba(51,65,85,0.08)";

  const hasSeries = mpptMetrics.series.length > 0;

  return (
    <div className="glass-panel rounded-[28px] p-6 shadow-glow animate-rise">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--text-main)]">
            MPPT Optimization Module
          </h2>
          <p className="text-sm text-slate-400">
            Live perturb-and-observe tracking for the solar converter operating point.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
              mpptMetrics.status === "Active"
                ? "bg-emerald-500/15 text-emerald-300"
                : mpptMetrics.status === "Disconnected"
                  ? "bg-rose-500/15 text-rose-200"
                : "bg-amber-500/15 text-amber-200"
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                mpptMetrics.status === "Active"
                  ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.95)]"
                  : mpptMetrics.status === "Disconnected"
                    ? "bg-rose-400 animate-pulse shadow-[0_0_12px_rgba(248,113,113,0.95)]"
                  : "bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.95)] animate-pulse"
              }`}
            />
            MPPT {mpptMetrics.status}
          </span>
          <span className="inline-flex items-center rounded-full bg-cyan-500/10 px-3 py-1 text-sm font-medium text-cyan-300">
            {mpptMetrics.algorithm}
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MpptMetric label="Current Power" value={hasSeries ? mpptMetrics.currentPower : "--"} suffix={hasSeries ? "W" : ""} accent="text-amber-300" />
        <MpptMetric label="Maximum Power" value={hasSeries ? mpptMetrics.maxPower : "--"} suffix={hasSeries ? "W" : ""} accent="text-emerald-300" />
        <MpptMetric label="Tracking Efficiency" value={hasSeries ? mpptMetrics.efficiency : "--"} suffix={hasSeries ? "%" : ""} accent="text-cyan-300" />
        <MpptMetric label="Duty Cycle" value={hasSeries ? mpptMetrics.dutyCycle : "--"} suffix={hasSeries ? "%" : ""} accent="text-fuchsia-300" />
        <MpptMetric
          label="Converter Adjustment"
          value={hasSeries ? (mpptMetrics.adjustment > 0 ? `+${mpptMetrics.adjustment}` : mpptMetrics.adjustment) : "--"}
          suffix={hasSeries ? "W" : ""}
          accent="text-lime-300"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="h-80 rounded-[24px] border border-white/10 bg-white/5 p-4">
          <div className="mb-3">
            <h3 className="font-display text-lg font-semibold text-[var(--text-main)]">
              MPPT Power Tracking Graph
            </h3>
            <p className="text-sm text-slate-400">
              Real-time optimization curve approaching the maximum power point.
            </p>
          </div>

          {hasSeries ? (
            <ResponsiveContainer>
              <LineChart data={mpptMetrics.series}>
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="sample" tick={{ fill: axisColor, fontSize: 12 }} />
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
                  dataKey="actual"
                  name="Actual Power"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target MPP"
                  stroke="#22c55e"
                  strokeWidth={2}
                  strokeDasharray="6 6"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-[20px] border border-dashed border-white/10 text-sm text-[var(--text-muted)]">
              MPPT tracking is paused until the ESP32 sends fresh telemetry.
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-[24px] border border-white/10 bg-gradient-to-br from-emerald-400/10 to-cyan-400/10 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Tracking Indicator</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-16 w-16">
                <div className="absolute inset-0 rounded-full border border-emerald-400/20" />
                <div className="absolute inset-2 animate-pulse rounded-full bg-emerald-400/20" />
                <div className="absolute inset-[18px] rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.85)]" />
              </div>
              <div>
                <div className="text-lg font-semibold text-[var(--text-main)]">
                  {hasSeries
                    ? mpptMetrics.status === "Active"
                      ? "MPP Locked"
                      : "Searching for Peak"
                    : "No Telemetry"}
                </div>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Converter duty cycle is adapting in real time to maximize power extraction.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Control Notes</p>
            <ul className="mt-4 space-y-3 text-sm text-[var(--text-muted)]">
              <li>Voltage and current are intentionally perturbed to identify the highest operating point.</li>
              <li>Efficiency rises as the actual power curve converges toward the calculated maximum power point.</li>
              <li>Duty cycle shifts emulate the DC-DC converter adjustment expected in an MPPT charge controller.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
