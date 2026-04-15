"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function TrendChartCard({
  title,
  subtitle,
  data,
  dataKey,
  color,
  label,
  theme,
}) {
  const axisColor = theme === "dark" ? "#cbd5e1" : "#334155";
  const gridColor = theme === "dark" ? "rgba(148,163,184,0.12)" : "rgba(51,65,85,0.08)";

  const hasData = data.length > 0;

  return (
    <div className="glass-panel rounded-[28px] p-6 shadow-glow animate-rise">
      <div className="mb-5">
        <h2 className="font-display text-xl font-semibold text-[var(--text-main)]">
          {title}
        </h2>
        <p className="text-sm text-slate-400">{subtitle}</p>
      </div>

      <div className="h-72 w-full">
        {hasData ? (
          <ResponsiveContainer>
            <AreaChart data={data}>
              <defs>
                <linearGradient id={`fill-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.5} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={gridColor} vertical={false} />
              <XAxis dataKey="time" tick={{ fill: axisColor, fontSize: 12 }} minTickGap={24} />
              <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === "dark" ? "#0f172a" : "#ffffff",
                  border: "1px solid rgba(148,163,184,0.2)",
                  borderRadius: "16px",
                }}
                labelStyle={{ color: axisColor }}
              />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                fill={`url(#fill-${title})`}
                strokeWidth={3}
                name={label}
                isAnimationActive
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-[24px] border border-dashed border-white/10 bg-white/5 text-sm text-[var(--text-muted)] transition-all duration-300">
            No live data available while the ESP32 is disconnected.
          </div>
        )}
      </div>
    </div>
  );
}
