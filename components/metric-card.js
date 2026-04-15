export default function MetricCard({ title, value, unit, icon, accent, subtitle }) {
  return (
    <div className="metric-card glass-panel rounded-[24px] p-5 shadow-glow animate-rise">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <div className="mt-3 flex items-end gap-2">
            <span className="font-display text-3xl font-semibold text-[var(--text-main)]">
              {value}
            </span>
            <span className="pb-1 text-sm text-slate-400">{unit}</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-xl shadow-lg`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
