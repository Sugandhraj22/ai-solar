"use client";

import { useEffect, useState } from "react";

export function useConnectionStatus() {
  const [status, setStatus] = useState("DISCONNECTED");

  useEffect(() => {
    let active = true;

    const loadStatus = async () => {
      try {
        const response = await fetch(`/api/status?nocache=${Date.now()}`, {
          cache: "no-store",
        });
        const data = await response.json();

        if (!active) return;
        setStatus(data.status === "CONNECTED" ? "CONNECTED" : "DISCONNECTED");
      } catch {
        if (!active) return;
        setStatus("DISCONNECTED");
      }
    };

    loadStatus();
    const intervalId = window.setInterval(loadStatus, 2000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return {
    status,
    connected: status === "CONNECTED",
  };
}
