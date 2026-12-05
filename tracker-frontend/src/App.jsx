import { useEffect, useRef, useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:8081/api";
const PREFS_KEY = "trackerHub.prefs.v1";

const EMOJIS = [
  "🩺", "👤", "🧾", "🛒", "🗓️", "💰", "🏋️", "📚", "🏠", "✈️",
  "🚗", "💊", "📈", "🎯", "✅", "📝", "🍎", "💡", "🔧", "⭐",
];

const TAB_EMOJIS = [
  "👪", "👤", "💰", "🏠", "💼", "🩺", "✈️", "📚",
  "🎯", "🛒", "🚗", "🎓", "❤️", "📁", "⭐", "💡",
];

const COLORS = [
  "#1f4e46", "#2f5d9e", "#8a5a2b", "#b4513c",
  "#7a4e9c", "#c28a1e", "#3b7f8c", "#5c6b73",
];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function toURL(p) {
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

function loadPrefs() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PREFS_KEY));
    return { newTab: !!parsed?.newTab };
  } catch {
    return { newTab: false };
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

function getDateEyebrow() {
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

export default function App() {
  const [tabs, setTabs] = useState([]);
  const [items, setItems] = useState([]);
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");
  const [prefs, setPrefs] = useState(loadPrefs);
  const [error, setError] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  // Tracker modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [fName, setFName] = useState("");
  const [fTab, setFTab] = useState("");
  const [fPath, setFPath] = useState("");
  const [pickIcon, setPickIcon] = useState(EMOJIS[0]);
  const [pickColor, setPickColor] = useState(COLORS[0]);

  // Category modal state
  const [tabModalOpen, setTabModalOpen] = useState(false);
  const [editingTab, setEditingTab] = useState(null);
  const [tName, setTName] = useState("");
  const [pickTabIcon, setPickTabIcon] = useState(TAB_EMOJIS[0]);

  // Drag state
  const [dragId, setDragId] = useState(null);
  const [overTabId, setOverTabId] = useState(null);
  const [overCardId, setOverCardId] = useState(null);

  const searchRef = useRef(null);
  const importInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  function showToast(msg) {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 1800);
  }

  function fetchAll() {
    setError("");
    Promise.all([
      fetch(`${API_BASE}/categories`).then((r) => {
        if (!r.ok) throw new Error(`Categories HTTP ${r.status}`);
        return r.json();
      }),
      fetch(`${API_BASE}/tracker-items`).then((r) => {
        if (!r.ok) throw new Error(`Tracker items HTTP ${r.status}`);
        return r.json();
      }),
    ])
      .then(([cats, trItems]) => {
        setTabs(Array.isArray(cats) ? cats : []);
        setItems(Array.isArray(trItems) ? trItems : []);
      })
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  function openModal(id = null) {
    if (tabs.length === 0) {
      showToast("Create a category first");
      return;
    }
    const existing = id ? items.find((x) => String(x.id) === String(id)) : null;
    setEditingId(existing ? existing.id : null);
    setFName(existing ? existing.name : "");
    setFPath(existing ? existing.path || "" : "");
    setFTab(
      existing
        ? String(existing.tabId)
        : active !== "all"
          ? String(active)
          : String(tabs[0].id)
    );
    setPickIcon(existing ? existing.icon || EMOJIS[0] : EMOJIS[Math.floor(Math.random() * EMOJIS.length)]);
    setPickColor(existing ? existing.color || COLORS[0] : COLORS[items.length % COLORS.length]);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
  }

  function openTabModal(id = null) {
    const existing = id ? tabs.find((x) => String(x.id) === String(id)) : null;
    setEditingTab(existing ? existing.id : null);
    setTName(existing ? existing.name : "");
    setPickTabIcon(existing ? existing.icon || TAB_EMOJIS[0] : TAB_EMOJIS[tabs.length % TAB_EMOJIS.length]);
    setTabModalOpen(true);
  }

  function closeTabModal() {
    setTabModalOpen(false);
  }

  useEffect(() => {
    function onKeyDown(e) {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
      if (e.key === "Escape") {
        setModalOpen(false);
        setTabModalOpen(false);
        searchRef.current?.blur();
      }
      if (typing || modalOpen || tabModalOpen) return;
      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        openModal();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  function handleSaveTracker(e) {
    e.preventDefault();
    const name = fName.trim();
    const path = fPath.trim();
    if (!name) return;
    if (path.startsWith("~")) {
      showToast("Please use the full path instead of ~");
      return;
    }

    const existing = editingId ? items.find((x) => String(x.id) === String(editingId)) : null;
    const payload = {
      id: existing ? existing.id : `tr_${uid()}`,
      name,
      path,
      tabId: fTab,
      icon: pickIcon,
      color: pickColor,
    };

    setError("");
    fetch(`${API_BASE}/tracker-items/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Save tracker HTTP ${res.status}`);
        return res.json();
      })
      .then((saved) => {
        setItems((prev) =>
          existing
            ? prev.map((x) => (String(x.id) === String(existing.id) ? saved : x))
            : [...prev, saved]
        );
        closeModal();
        showToast("Saved");
      })
      .catch((err) => setError(err.message));
  }

  function handleDeleteTracker() {
    if (!editingId) return;
    const target = items.find((x) => String(x.id) === String(editingId));
    if (!target) return;
    if (!window.confirm(`Remove "${target.name}" from this page?`)) return;

    setError("");
    fetch(`${API_BASE}/tracker-items/delete/${encodeURIComponent(target.id)}`, {
      method: "POST",
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Delete tracker HTTP ${res.status}`);
        setItems((prev) => prev.filter((x) => String(x.id) !== String(target.id)));
        closeModal();
        showToast("Deleted");
      })
      .catch((err) => setError(err.message));
  }

  function handleSaveCategory(e) {
    e.preventDefault();
    const name = tName.trim();
    if (!name) return;

    const existing = editingTab ? tabs.find((x) => String(x.id) === String(editingTab)) : null;
    const payload = {
      id: existing ? existing.id : `t_${uid()}`,
      name,
      icon: pickTabIcon,
    };

    setError("");
    fetch(`${API_BASE}/categories/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Save category HTTP ${res.status}`);
        return res.json();
      })
      .then((saved) => {
        setTabs((prev) =>
          existing
            ? prev.map((x) => (String(x.id) === String(existing.id) ? saved : x))
            : [...prev, saved]
        );
        if (!existing) {
          setActive(String(saved.id));
        }
        closeTabModal();
        showToast("Saved");
      })
      .catch((err) => setError(err.message));
  }

  function handleDeleteCategory() {
    if (!editingTab) return;
    const target = tabs.find((x) => String(x.id) === String(editingTab));
    if (!target) return;
    if (!window.confirm(`Delete the category "${target.name}"?`)) return;

    setError("");
    fetch(`${API_BASE}/categories/${encodeURIComponent(target.id)}/delete`)
      .then((res) => {
        if (!res.ok) throw new Error(`Delete category HTTP ${res.status}`);
        setTabs((prev) => prev.filter((x) => String(x.id) !== String(target.id)));
        if (String(active) === String(target.id)) {
          setActive("all");
        }
        closeTabModal();
        showToast("Category deleted");
      })
      .catch((err) => setError(err.message));
  }

  function handleDropOnCategory(targetTabId, targetTabName) {
    setOverTabId(null);
    if (!dragId) return;
    const dragged = items.find((x) => String(x.id) === String(dragId));
    setDragId(null);
    if (!dragged || String(dragged.tabId) === String(targetTabId)) return;

    const updated = { ...dragged, tabId: targetTabId };
    fetch(`${API_BASE}/tracker-items/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Move tracker HTTP ${res.status}`);
        return res.json();
      })
      .then((saved) => {
        setItems((prev) =>
          prev.map((x) => (String(x.id) === String(saved.id) ? saved : x))
        );
        showToast(`Moved to "${targetTabName}"`);
      })
      .catch((err) => setError(err.message));
  }

  function handleDropOnCard(targetItem) {
    setOverCardId(null);
    if (!dragId || String(dragId) === String(targetItem.id)) return;
    const dragged = items.find((x) => String(x.id) === String(dragId));
    setDragId(null);
    if (!dragged) return;

    const fromIdx = items.findIndex((x) => String(x.id) === String(dragged.id));
    const toIdx = items.findIndex((x) => String(x.id) === String(targetItem.id));
    if (fromIdx === -1 || toIdx === -1) return;

    const next = [...items];
    const [moved] = next.splice(fromIdx, 1);
    const sameCategory = String(moved.tabId) === String(targetItem.tabId);
    const nextItem = sameCategory ? moved : { ...moved, tabId: targetItem.tabId };
    next.splice(toIdx, 0, nextItem);
    setItems(next);

    if (!sameCategory) {
      fetch(`${API_BASE}/tracker-items/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextItem),
      }).catch((err) => setError(err.message));
    }
  }

  function handleExport() {
    const payload = { tabs, items, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tracker-hub-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup exported");
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incomingTabs = Array.isArray(parsed?.tabs) ? parsed.tabs : [];
        const incomingItems = Array.isArray(parsed?.items) ? parsed.items : [];

        for (const t of incomingTabs) {
          await fetch(`${API_BASE}/categories/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: t.id || `t_${uid()}`,
              name: t.name || "Untitled",
              icon: t.icon || "📁",
            }),
          });
        }
        for (const it of incomingItems) {
          await fetch(`${API_BASE}/tracker-items/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: it.id || `tr_${uid()}`,
              name: it.name || "Untitled",
              path: it.path || "",
              tabId: it.tabId || incomingTabs[0]?.id || tabs[0]?.id || "",
              icon: it.icon || "⭐",
              color: it.color || COLORS[0],
            }),
          });
        }
        fetchAll();
        showToast("Backup imported");
      } catch {
        showToast("That file isn't a valid backup");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const trimmedQuery = query.trim();
  const qLower = trimmedQuery.toLowerCase();
  const showAll = Boolean(qLower) || active === "all";

  const visibleItems = items.filter(
    (it) =>
      (it.name || "").toLowerCase().includes(qLower) &&
      (showAll || String(it.tabId) === String(active))
  );

  const activeCategory = tabs.find((t) => String(t.id) === String(active));

  function tabNameFor(tabId) {
    return tabs.find((t) => String(t.id) === String(tabId))?.name || "";
  }

  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          <div className="eyebrow">{getDateEyebrow()}</div>
          <h1>
            My <em>Trackers</em>
          </h1>
        </div>

        <div className="search">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={searchRef}
            type="search"
            placeholder="Search all…  ( / )"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="nav-label">Categories</div>
        <nav className="nav" role="tablist">
          <div
            role="tab"
            tabIndex={0}
            className={`tab ${active === "all" ? "active" : ""}`}
            onClick={() => setActive("all")}
            onKeyDown={(e) => {
              if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                setActive("all");
              }
            }}
          >
            <span className="ti">✨</span>
            <span className="tn">All trackers</span>
            <span className="count">{items.length}</span>
          </div>

          {tabs.map((t) => {
            const count = items.filter((i) => String(i.tabId) === String(t.id)).length;
            const isActive = String(active) === String(t.id);
            const isOver = String(overTabId) === String(t.id);

            return (
              <div
                key={t.id}
                role="tab"
                tabIndex={0}
                className={`tab ${isActive ? "active" : ""} ${isOver ? "over" : ""}`}
                onClick={() => setActive(String(t.id))}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    setActive(String(t.id));
                  }
                }}
                onDragOver={(e) => {
                  if (dragId) {
                    e.preventDefault();
                    setOverTabId(t.id);
                  }
                }}
                onDragLeave={() => {
                  if (String(overTabId) === String(t.id)) setOverTabId(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDropOnCategory(t.id, t.name);
                }}
              >
                <span className="ti">{t.icon || "📁"}</span>
                <span className="tn">{t.name}</span>
                <span className="count">{count}</span>
                <button
                  type="button"
                  className="ted"
                  title="Edit category"
                  onClick={(e) => {
                    e.stopPropagation();
                    openTabModal(t.id);
                  }}
                >
                  ✎
                </button>
              </div>
            );
          })}

          <button
            type="button"
            className="tab tab-new"
            onClick={() => openTabModal()}
          >
            + New category
          </button>
        </nav>

        <details className="side-foot">
          <summary>⚙︎ Settings &amp; backup</summary>
          <div className="foot-body">
            <label>
              <input
                type="checkbox"
                checked={prefs.newTab}
                onChange={(e) => setPrefs((p) => ({ ...p, newTab: e.target.checked }))}
              />
              Open trackers in new tab
            </label>
            <button type="button" className="link" onClick={handleExport}>
              Export backup
            </button>
            <button
              type="button"
              className="link"
              onClick={() => importInputRef.current?.click()}
            >
              Import backup
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              hidden
              onChange={handleImportFile}
            />
            <div className="tip">
              <kbd>/</kbd> search · <kbd>N</kbd> add · drag a card onto a category to move it
            </div>
          </div>
        </details>
      </aside>

      <main className="main">
        <div className="top">
          <div>
            <h2>
              {qLower
                ? "Search results"
                : activeCategory
                  ? `${activeCategory.icon || "📁"}  ${activeCategory.name}`
                  : "All trackers"}
            </h2>
            <div className="sub">
              {visibleItems.length}{" "}
              {visibleItems.length === 1 ? "tracker" : "trackers"}
              {qLower ? ` matching “${trimmedQuery}”` : ""}
            </div>
          </div>
          <button
            type="button"
            className="btn primary"
            onClick={() => openModal()}
          >
            + Add tracker
          </button>
        </div>

        {error && (
          <div className="error-bar">
            <span>{error}</span>
            <button type="button" className="link" onClick={fetchAll}>
              Retry
            </button>
          </div>
        )}

        <div className="scroll">
          <div className="grid">
            {visibleItems.map((it, idx) => {
              const url = toURL(it.path);
              const cardProps = {
                className: `card ${String(dragId) === String(it.id) ? "dragging" : ""} ${
                  String(overCardId) === String(it.id) ? "over" : ""
                }`,
                style: {
                  "--c": it.color || COLORS[idx % COLORS.length],
                  animationDelay: `${idx * 40}ms`,
                  ...(url ? {} : { cursor: "pointer" }),
                },
                draggable: !qLower,
                onDragStart: (e) => {
                  setDragId(it.id);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", String(it.id));
                },
                onDragEnd: () => {
                  setDragId(null);
                  setOverCardId(null);
                  setOverTabId(null);
                },
                onDragOver: (e) => {
                  if (dragId && String(dragId) !== String(it.id)) {
                    e.preventDefault();
                    setOverCardId(it.id);
                  }
                },
                onDragLeave: () => {
                  if (String(overCardId) === String(it.id)) setOverCardId(null);
                },
                onDrop: (e) => {
                  e.preventDefault();
                  handleDropOnCard(it);
                },
                ...(url
                  ? {
                      href: url,
                      ...(prefs.newTab
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {}),
                    }
                  : { onClick: () => openModal(it.id) }),
              };

              const CardTag = url ? "a" : "div";

              return (
                <CardTag key={it.id} {...cardProps}>
                  <div className="menu">
                    <button
                      type="button"
                      className="mini"
                      title="Edit"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openModal(it.id);
                      }}
                    >
                      ✎
                    </button>
                  </div>
                  <div className="icon">{it.icon || "⭐"}</div>
                  <div className="name">{it.name}</div>
                  <div className="meta">
                    {url ? (
                      <span className="open">Open →</span>
                    ) : (
                      <span className="badge">Link needed — click to set</span>
                    )}
                    {showAll && (
                      <span className="cat">{tabNameFor(it.tabId)}</span>
                    )}
                  </div>
                </CardTag>
              );
            })}

            {!qLower && (
              <div
                role="button"
                tabIndex={0}
                className="card add-card"
                onClick={() => openModal()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openModal();
                  }
                }}
              >
                <div className="plus">+</div>
                <div>Add a tracker</div>
              </div>
            )}

            {qLower && visibleItems.length === 0 && (
              <div className="empty">No trackers match “{trimmedQuery}”.</div>
            )}
          </div>
        </div>
      </main>

      {/* tracker modal */}
      <div
        className={`backdrop ${modalOpen ? "open" : ""}`}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) closeModal();
        }}
      >
        <form className="modal" autoComplete="off" onSubmit={handleSaveTracker}>
          <h2>{editingId ? "Edit tracker" : "Add tracker"}</h2>

          <label htmlFor="fName">Name</label>
          <input
            id="fName"
            className="field"
            required
            placeholder="e.g. Fitness Tracker"
            value={fName}
            onChange={(e) => setFName(e.target.value)}
          />

          <label htmlFor="fTab">Category</label>
          <select
            id="fTab"
            className="field"
            value={fTab}
            onChange={(e) => setFTab(e.target.value)}
          >
            {tabs.map((t) => (
              <option key={t.id} value={t.id}>
                {t.icon} {t.name}
              </option>
            ))}
          </select>

          <label htmlFor="fPath">File location or link</label>
          <input
            id="fPath"
            className="field"
            placeholder="/Users/you/Documents/tax-tracker.html"
            value={fPath}
            onChange={(e) => setFPath(e.target.value)}
          />
          <div className="hint">
            Easiest way: open that tracker in your browser, copy the address from
            the address bar, and paste it here. A plain file path works too (Mac:{" "}
            <code>/Users/…</code>, Windows: <code>C:\…</code>).
          </div>

          <label>Icon</label>
          <div className="emojis">
            {EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                className={`em ${pickIcon === em ? "sel" : ""}`}
                onClick={() => setPickIcon(em)}
              >
                {em}
              </button>
            ))}
          </div>

          <label>Colour</label>
          <div className="swatches">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`sw ${pickColor === c ? "sel" : ""}`}
                style={{ "--c": c }}
                aria-label={c}
                onClick={() => setPickColor(c)}
              />
            ))}
          </div>

          <div className="actions">
            {editingId && (
              <button
                type="button"
                className="btn danger"
                style={{ marginRight: "auto" }}
                onClick={handleDeleteTracker}
              >
                Delete
              </button>
            )}
            <button type="button" className="btn" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              Save
            </button>
          </div>
        </form>
      </div>

      {/* category modal */}
      <div
        className={`backdrop ${tabModalOpen ? "open" : ""}`}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) closeTabModal();
        }}
      >
        <form
          className="modal"
          style={{ maxWidth: "420px" }}
          autoComplete="off"
          onSubmit={handleSaveCategory}
        >
          <h2>{editingTab ? "Edit category" : "New category"}</h2>

          <label htmlFor="tName">Name</label>
          <input
            id="tName"
            className="field"
            required
            placeholder="e.g. Health, Finance, Travel"
            value={tName}
            onChange={(e) => setTName(e.target.value)}
          />

          <label>Icon</label>
          <div className="emojis">
            {TAB_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                className={`em ${pickTabIcon === em ? "sel" : ""}`}
                onClick={() => setPickTabIcon(em)}
              >
                {em}
              </button>
            ))}
          </div>

          <div className="actions">
            {editingTab && (
              <button
                type="button"
                className="btn danger"
                style={{ marginRight: "auto" }}
                onClick={handleDeleteCategory}
              >
                Delete
              </button>
            )}
            <button type="button" className="btn" onClick={closeTabModal}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              Save
            </button>
          </div>
        </form>
      </div>

      <div className={`toast ${toastMsg ? "show" : ""}`}>{toastMsg}</div>
    </div>
  );
}
