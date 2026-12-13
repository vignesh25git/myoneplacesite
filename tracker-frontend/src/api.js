import { API_BASE } from "./constants";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      if (err?.message) message = err.message;
    } catch {
      // the error response was not JSON; keep the generic message
    }
    throw new Error(message);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}  
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const getCategories = () => request("/categories");
export const getTrackerItems = () => request("/tracker-items");
export const saveTrackerItem = (item) => request("/tracker-items/save", json("POST", item));
export const deleteTrackerItem = (id) =>
  request(`/tracker-items/${encodeURIComponent(id)}`, { method: "DELETE" });
export const saveCategory = (cat) => request("/categories/save", json("POST", cat));
export const deleteCategory = (id) =>
  request(`/categories/${encodeURIComponent(id)}`, { method: "DELETE" });