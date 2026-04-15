import { clamp } from "../lib/solar-data";

export default function LdrPanel({ ldrValues, servoHorizontal, servoVertical }) {
  const values = ldrValues?.length ? ldrValues : [null, null, null, null];

  return (
    <div className="glass-panel rounded-[28px] p-6 shadow-glow animate-rise">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--text-main)]">
            Sensor Array & Tracking
          </h2>
          <p className="text-sm text-slate-400">
            LDR quadrant response and servo actuator positions.
          </p>
        </div>
        <div className="rounded-full bg-white/5 px-3 py-1 text-xs text-[var(--text-muted)]">
          4x LDR Inputs
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-3">
          {values.map((value, index) => (
            <div
              key={`ldr-${index + 1}`}
              className="rounded-2xl border border-white/10 bg-gradient-to-br from-emerald-400/10 to-cyan-400/10 p-4"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                LDR {index + 1}
              </p>
              <div className="mt-3 text-2xl font-semibold text-[var(--text-main)] transition-all duration-300">
                {Number.isFinite(value) ? value : "--"}
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                  style={{ width: `${Number.isFinite(value) ? clamp((value / 1000) * 100, 8, 100) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Horizontal Servo</span>
              <span className="text-lg font-medium text-[var(--text-main)]">
                {Number.isFinite(servoHorizontal) ? `${servoHorizontal}°` : "--"}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-400"
                style={{ width: `${Number.isFinite(servoHorizontal) ? clamp((servoHorizontal / 180) * 100, 5, 100) : 0}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Vertical Servo</span>
              <span className="text-lg font-medium text-[var(--text-main)]">
                {Number.isFinite(servoVertical) ? `${servoVertical}°` : "--"}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-400"
                style={{ width: `${Number.isFinite(servoVertical) ? clamp((servoVertical / 90) * 100, 5, 100) : 0}%` }}
              />
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/40 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Tracker Efficiency</span>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                Adaptive
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
              Servo positioning is reacting to live light differentials to optimize panel
              orientation throughout the day.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
