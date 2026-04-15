export default function Header({ theme, setTheme, connectionStatus, now }) {
  const connected = connectionStatus.connected;

  return (
    <header className="glass-panel grid-overlay relative overflow-hidden rounded-[28px] p-6 shadow-glow animate-rise">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-cyan-400/5 to-transparent" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-3xl">
          <p className="mb-3 inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.28em] text-emerald-300">
            ESP32 Solar Intelligence Hub
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--text-main)] md:text-5xl">
            AI-Enabled Solar Tracking & MPPT Dashboard
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--text-muted)] md:text-base">
            Real-time telemetry, actuator awareness, and predictive energy analytics for
            industrial solar tracking systems.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-slate-950/40 p-4 text-sm text-[var(--text-main)]">
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Live Time</span>
            <span className="font-medium">{now.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Connection</span>
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-medium ${
                connected
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-rose-500/15 text-rose-300"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  connected
                    ? "bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.85)]"
                    : "bg-rose-400 animate-pulse shadow-[0_0_14px_rgba(248,113,113,0.85)]"
                }`}
              />
              <span id="mainStatus">
                {connected ? "ESP32 Connected" : "ESP32 Disconnected"}
              </span>
            </span>
          </div>
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="mt-2 inline-flex items-center justify-center rounded-2xl border border-white/10 bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-800"
          >
            {theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          </button>
        </div>
      </div>
    </header>
  );
}
