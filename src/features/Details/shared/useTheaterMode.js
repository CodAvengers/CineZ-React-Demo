import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "cinez.theaterMode";

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/** Persisted theater-mode toggle; "t" toggles it like on YouTube. */
export function useTheaterMode() {
  const [theater, setTheater] = useState(readStored);

  const toggleTheater = useCallback(() => {
    setTheater((value) => !value);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theater ? "1" : "0");
    } catch {
      // ignore storage errors (private mode, etc.)
    }
  }, [theater]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "t" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) {
        return;
      }
      toggleTheater();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleTheater]);

  return [theater, toggleTheater];
}
