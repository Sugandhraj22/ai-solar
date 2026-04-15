"use client";

import { useEffect, useState } from "react";

export function useTheme() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("solar-theme");
    const initialTheme = saved || "dark";
    setTheme(initialTheme);
    document.body.classList.toggle("light", initialTheme === "light");
  }, []);

  useEffect(() => {
    document.body.classList.toggle("light", theme === "light");
    window.localStorage.setItem("solar-theme", theme);
  }, [theme]);

  return [theme, setTheme];
}
