"use client";

export default function ConnectionIndicator({ connectionStatus }) {
  const { connected } = connectionStatus;

  return (
    <div
      id="statusBox"
      className={`fixed right-5 top-5 z-[100] rounded-full px-4 py-2 text-sm font-bold tracking-[0.04em] text-white shadow-lg transition-all duration-300 ${
        connected ? "bg-emerald-600" : "bg-rose-600"
      }`}
    >
      {connected ? "🟢 CONNECTED" : "🔴 DISCONNECTED"}
    </div>
  );
}
