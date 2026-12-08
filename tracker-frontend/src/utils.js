import { PREFS_KEY } from "./constants";

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function toURL(p) {
  const trimmed = (p || "").trim();
  if (!trimmed) return "";
  if (/^(https?|file):\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z]:[\\/]/.test(trimmed)) {
    return "file:///" + encodeURI(trimmed.replace(/\\/g, "/"));
  }
  if (trimmed.startsWith("~")) return "";
  if (trimmed.startsWith("/")) return "file://" + encodeURI(trimmed);
  return "https://" + trimmed;
}

export function loadPrefs() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PREFS_KEY));
    return { newTab: !!parsed?.newTab };
  } catch {
    return { newTab: false };
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export function getDateEyebrow() {
  const now = new Date();
  const h = now.getHours();
  const hello = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const dayStr = now.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  return `${hello} · ${dayStr}`;
}