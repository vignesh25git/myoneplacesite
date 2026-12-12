import { getDateEyebrow } from "../utils";

// The left panel: title, search box, category list, and the settings/backup footer.
// It does not keep any data itself: App.jsx owns the data and passes it in as props.
export default function Sidebar({
  query,            // text in the search box
  onQueryChange,    // called with the new text when the user types in the search box
  searchRef,        // lets App.jsx focus the search box (the "/" shortcut)
  tabs,             // the list of categories
  items,            // all trackers (used for the counts next to each category)
  active,           // the selected category id, or "all"
  onSelect,         // called with a category id (or "all") when the user clicks one
  isDragging,       // true while a card is being dragged
  overTabId,        // the category a dragged card is currently over
  onDragOverTab,    // called with a category id while a card is dragged over it
  onDragLeaveTab,   // called with a category id when a dragged card leaves it
  onDropOnTab,      // called with (id, name) when a card is dropped on a category
  onEditTab,        // called with a category id to edit it
  onNewTab,         // called to create a new category
  openInNewTab,     // the "Open trackers in new tab" setting
  onOpenInNewTabChange, // called with true/false when the checkbox changes
  onExport,         // called when "Export backup" is clicked
  importInputRef,   // lets this component open the hidden file picker
  onImportFile,     // called when a backup file is chosen
}) {
  return (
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
          onChange={(e) => onQueryChange(e.target.value)}
        />
      </div>

      <div className="nav-label">Categories</div>
      <nav className="nav" role="tablist">
        <div
          role="tab"
          tabIndex={0}
          className={`tab ${active === "all" ? "active" : ""}`}
          onClick={() => onSelect("all")}
          onKeyDown={(e) => {
            if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onSelect("all");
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
              onClick={() => onSelect(String(t.id))}
              onKeyDown={(e) => {
                if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onSelect(String(t.id));
                }
              }}
              onDragOver={(e) => {
                if (isDragging) {
                  e.preventDefault();
                  onDragOverTab(t.id);
                }
              }}
              onDragLeave={() => onDragLeaveTab(t.id)}
              onDrop={(e) => {
                e.preventDefault();
                onDropOnTab(t.id, t.name);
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
                  onEditTab(t.id);
                }}
              >
                ✎
              </button>
            </div>
          );
        })}

        <button type="button" className="tab tab-new" onClick={onNewTab}>
          + New category
        </button>
      </nav>

      <details className="side-foot">
        <summary>⚙︎ Settings &amp; backup</summary>
        <div className="foot-body">
          <label>
            <input
              type="checkbox"
              checked={openInNewTab}
              onChange={(e) => onOpenInNewTabChange(e.target.checked)}
            />
            Open trackers in new tab
          </label>
          <button type="button" className="link" onClick={onExport}>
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
            onChange={onImportFile}
          />
          <div className="tip">
            <kbd>/</kbd> search · <kbd>N</kbd> add · drag a card onto a category to move it
          </div>
        </div>
      </details>
    </aside>
  );
}