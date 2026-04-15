import { average } from "../lib/solar-data";

export default function StatusPanel({ latest, connection, alerts, lastUpdated, mpptStatus }) {
  const avgLdr = latest ? average(latest.ldr) : 0;
  const systemActive = latest ? latest.power > 4 && avgLdr > 180 : false;
  const statuses = [
    {
      label: "System Status",
      value: systemActive ? "Active" : "Idle",
      ok: systemActive,
    },
    {
      label: "Telemetry Source",
      value: connection.connected ? "Live API" : "Disconnected",
      ok: connection.connected,
    },
    {
      label: "Tracker Alignment",
      value: latest
        ? `${Math.round(latest.servo_horizontal)}° / ${Math.round(latest.servo_vertical)}°`
        : "--",
      ok: true,
    },
    {
      label: "MPPT Mode",
      value: mpptStatus,
      ok: mpptStatus === "Active",
    },
  ];

  return (
    <div className="glass-panel rounded-[28px] p-6 shadow-glow animate-rise">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--text-main)]">
            System Overview
          </h2>
          <p className="text-sm text-slate-400">
            Operational health, state, and active alerts.
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-[var(--text-muted)]">
          Updated {lastUpdated ? lastUpdated.toLocaleTimeString() : "--"}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statuses.map((status) => (
          <div key={status.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{status.label}</p>
            <div className="mt-3 flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${status.ok ? "bg-emerald-400" : "bg-amber-400"}`} />
              <span className="text-lg font-medium text-[var(--text-main)]">
                {status.value}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {!connection.connected ? (
          <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 transition-all duration-300">
            ESP32 telemetry has stopped. Live values and charts are cleared until fresh data arrives.
          </div>
        ) : alerts.length ? (
          alerts.map((alert) => (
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
          ))
        ) : (
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            All systems are stable. No warnings triggered in the current telemetry window.
          </div>
        )}
      </div>
    </div>
  );
}
