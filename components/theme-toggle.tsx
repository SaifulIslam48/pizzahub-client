"use client";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("ph-theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <button className="iconbtn" onClick={toggle} title="Toggle dark mode" aria-label="Toggle dark mode">
      {dark ? "☀" : "☾"}
    </button>
  );
}
