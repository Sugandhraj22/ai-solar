import { POWER_GAUGE_MAX, clamp, formatNumber } from "../lib/solar-data";

export default function GaugeCard({ value }) {
  const hasValue = Number.isFinite(value);
  const normalized = hasValue ? clamp((value / POWER_GAUGE_MAX) * 100, 0, 100) : 0;
  const radius = 78;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (circumference * normalized) / 100;

  return (
    <div className="glass-panel rounded-[28px] p-6 shadow-glow animate-rise">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--text-main)]">
            Current Power Gauge
          </h2>
          <p className="text-sm text-slate-400">
            Instantaneous output relative to design capacity.
          </p>
        </div>
        <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
          Live Output
        </span>
      </div>

      <div className="flex items-center justify-center">
        <div className="relative h-56 w-72">
          <svg viewBox="0 0 220 140" className="h-full w-full">
            <defs>
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <path
              d="M 30 110 A 80 80 0 0 1 190 110"
              fill="none"
              strokeWidth="18"
              stroke="rgba(148, 163, 184, 0.18)"
            />
            <path
              d="M 30 110 A 80 80 0 0 1 190 110"
              fill="none"
              stroke="url(#gaugeGradient)"
              strokeWidth="18"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 600ms ease" }}
            />
          </svg>

          <div className="absolute inset-x-0 top-[34%] text-center">
            <div className="font-display text-4xl font-semibold text-[var(--text-main)]">
              {hasValue ? formatNumber(value, 1) : "--"}
            </div>
            <div className="mt-2 text-sm uppercase tracking-[0.2em] text-slate-400">
              Watts
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
