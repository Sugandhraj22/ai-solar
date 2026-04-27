"use client";

import { useEffect, useRef, useState } from "react";
import { createReading, HISTORY_LIMIT, REFRESH_MS } from "../lib/solar-data";

async function fetchSolarData() {
  try {
    const response = await fetch(`/api/data?nocache=${Date.now()}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();

    if (payload.status === "disconnected") {
      return {
        reading: null,
        connected: false,
        source: "api",
      };
    }

    return {
      reading: createReading(payload),
      connected: payload.status === "connected",
      source: "api",
    };
  } catch {
    return {
      reading: null,
      connected: false,
      source: "api",
    };
  }
}

export function useSolarDashboard() {
  const [history, setHistory] = useState([]);
  const [connection, setConnection] = useState({ connected: false, source: "api" });
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const latestRef = useRef(null);

  useEffect(() => {
    let active = true;

    const updateData = async () => {
      const result = await fetchSolarData();

      if (!active) return;

      setConnection({ connected: result.connected, source: result.source });
      setIsLoading(false);

      if (!result.connected || !result.reading) {
        latestRef.current = null;
        setLastUpdated(null);
        setHistory([]);
        return;
      }

      latestRef.current = result.reading;
      setLastUpdated(new Date());
      setHistory((current) => [...current, result.reading].slice(-HISTORY_LIMIT));
    };

    updateData();
    const intervalId = window.setInterval(updateData, REFRESH_MS);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return {
    history,
    latest: history.at(-1) ?? null,
    connection,
    lastUpdated,
    isLoading,
  };
}
