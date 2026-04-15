"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "./header";
import MetricCard from "./metric-card";
import StatusPanel from "./status-panel";
import GaugeCard from "./gauge-card";
import TrendChartCard from "./trend-chart-card";
import LdrPanel from "./ldr-panel";
import PredictionPanel from "./prediction-panel";
import MpptPanel from "./mppt-panel";
import IntelligencePanel from "./intelligence-panel";
import ConnectionIndicator from "./connection-indicator";
import { formatNumber, getAlerts } from "../lib/solar-data";
import { buildPrediction } from "../lib/prediction";
import { buildMpptMetrics } from "../lib/mppt";
import { buildSystemIntelligence } from "../lib/intelligence";
import { useTheme } from "../hooks/use-theme";
import { useSolarDashboard } from "../hooks/use-solar-dashboard";
import { useConnectionStatus } from "../hooks/use-connection-status";

export default function DashboardShell() {
  const [theme, setTheme] = useTheme();
  const [now, setNow] = useState(() => new Date());
  const { history, latest, connection, lastUpdated, isLoading } = useSolarDashboard();
  const connectionStatus = useConnectionStatus();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const alerts = useMemo(() => getAlerts(latest), [latest]);
  const prediction = useMemo(() => buildPrediction(history), [history]);
  const mpptMetrics = useMemo(() => buildMpptMetrics(history, latest), [history, latest]);
  const intelligence = useMemo(
    () => buildSystemIntelligence(history, latest, mpptMetrics),
    [history, latest, mpptMetrics]
  );
  const trendSeries = useMemo(
    () => [
      {
        title: "Voltage vs Time",
        subtitle: "Panel voltage over the last 20 refresh cycles.",
        data: history.map((entry) => ({
          time: new Date(entry.timestamp).toLocaleTimeString(),
          value: entry.voltage,
        })),
        color: "#38bdf8",
        dataKey: "value",
        label: "Voltage (V)",
      },
      {
        title: "Current vs Time",
        subtitle: "Tracker current profile across recent telemetry.",
        data: history.map((entry) => ({
          time: new Date(entry.timestamp).toLocaleTimeString(),
          value: entry.current,
        })),
        color: "#22c55e",
        dataKey: "value",
        label: "Current (A)",
      },
      {
        title: "Power vs Time",
        subtitle: "Generated output trend captured every 2 seconds.",
        data: history.map((entry) => ({
          time: new Date(entry.timestamp).toLocaleTimeString(),
          value: entry.power,
        })),
        color: "#f59e0b",
        dataKey: "value",
        label: "Power (W)",
      },
    ],
    [history]
  );

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <ConnectionIndicator connectionStatus={connectionStatus} />
      <div className="space-y-6">
        <Header
          theme={theme}
          setTheme={setTheme}
          connectionStatus={connectionStatus}
          now={now}
        />

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Solar Voltage"
            value={formatNumber(latest?.voltage)}
            unit="V"
            subtitle="Panel side voltage"
            icon="⚡"
            accent="from-cyan-500/80 to-blue-600/80"
          />
          <MetricCard
            title="Solar Current"
            value={formatNumber(latest?.current)}
            unit="A"
            subtitle="Real-time current"
            icon="↯"
            accent="from-emerald-500/80 to-lime-500/80"
          />
          <MetricCard
            title="Generated Power"
            value={formatNumber(latest?.power)}
            unit="W"
            subtitle="Voltage × current"
            icon="☀"
            accent="from-amber-500/80 to-orange-600/80"
          />
          <MetricCard
            title="Temperature"
            value={formatNumber(latest?.temperature, 1)}
            unit="°C"
            subtitle="Module temperature"
            icon="▣"
            accent="from-fuchsia-500/80 to-pink-600/80"
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <StatusPanel
            latest={latest}
            connection={{ connected: connectionStatus.connected, source: "api" }}
            alerts={alerts}
            lastUpdated={isLoading ? null : lastUpdated}
            mpptStatus={connectionStatus.connected ? mpptMetrics.status : "Disconnected"}
          />
          <GaugeCard value={latest?.power} />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-6">
            {trendSeries.map((chart) => (
              <TrendChartCard key={chart.title} {...chart} theme={theme} />
            ))}
          </div>
          <LdrPanel
            ldrValues={latest?.ldr}
            servoHorizontal={latest?.servo_horizontal}
            servoVertical={latest?.servo_vertical}
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <MpptPanel mpptMetrics={mpptMetrics} theme={theme} />
          <IntelligencePanel intelligence={intelligence} />
        </section>

        <PredictionPanel prediction={prediction} theme={theme} />
      </div>
    </main>
  );
}
