function IndicatorCard({ label, value, suffix, status }) {
  const tone =
    status === "good"
      ? "bg-emerald-500/10 text-emerald-300"
      : status === "warn"
        ? "bg-amber-500/10 text-amber-200"
        : "bg-rose-500/10 text-rose-200";

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <div className="mt-3 flex items-end gap-2">
        <span className="font-display text-2xl font-semibold text-[var(--text-main)]">{value}</span>
        {suffix ? <span className="pb-1 text-sm text-slate-400">{suffix}</span> : null}
      </div>
      <div className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium ${tone}`}>
        {status === "good" ? "Optimal" : status === "warn" ? "Watch" : "Critical"}
      </div>
    </div>
  );
}

export default function IntelligencePanel({ intelligence }) {
  const hasAlerts = intelligence.alerts.length > 0;
  const connected = intelligence.connected;

  const formatValue = (value) => (Number.isFinite(value) ? value : "--");

  return (
    <div className="glass-panel rounded-[28px] p-6 shadow-glow animate-rise">
      <div className="mb-5">
        <h2 className="font-display text-xl font-semibold text-[var(--text-main)]">
          System Intelligence
        </h2>
        <p className="text-sm text-slate-400">
          AI-assisted diagnostics for cloud conditions, tracker alignment, and energy uplift.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <IndicatorCard
          label="Cloud Detection"
          value={connected ? (intelligence.cloudDetected ? "Detected" : "Clear") : "--"}
          status={!connected ? "bad" : intelligence.cloudDetected ? "warn" : "good"}
        />
        <IndicatorCard
          label="Alignment Efficiency"
          value={formatValue(intelligence.panelAlignmentEfficiency)}
          suffix={connected ? "%" : ""}
          status={!connected ? "bad" : intelligence.panelAlignmentEfficiency > 88 ? "good" : "warn"}
        />
        <IndicatorCard
          label="Energy Gain"
          value={formatValue(intelligence.energyGain)}
          suffix={connected ? "%" : ""}
          status={!connected ? "bad" : intelligence.energyGain > 10 ? "good" : "warn"}
        />
        <IndicatorCard
          label="Instability Score"
          value={formatValue(intelligence.instabilityScore)}
          suffix={connected ? "%" : ""}
          status={
            !connected
              ? "bad"
              : intelligence.instabilityScore < 15
                ? "good"
                : intelligence.instabilityScore < 25
                  ? "warn"
                  : "bad"
          }
        />
      </div>

      <div className="mt-5 space-y-3">
        {!connected ? (
          <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            Intelligence indicators are paused because the ESP32 is disconnected.
          </div>
        ) : hasAlerts ? intelligence.alerts.map((alert) => (
          <div
            key={alert.title}
            className={`rounded-2xl border px-4 py-3 text-sm ${
              alert.type === "danger"
                ? "border-rose-400/20 bg-rose-500/10 text-rose-200"
                : "border-amber-400/20 bg-amber-500/10 text-amber-100"
            }`}
          >
            <div className="font-medium">{alert.title}</div>
            <div className="mt-1 opacity-90">{alert.message}</div>
          </div>
        )) : (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-[var(--text-muted)]">
            Intelligence indicators will resume when live telemetry is available.
          </div>
        )}
      </div>
    </div>
  );
}
