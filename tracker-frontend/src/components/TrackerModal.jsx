import { EMOJIS, COLORS } from "../constants";

// The pop-up form for adding or editing a tracker.
// It does not keep any data itself: App.jsx owns the data and passes it in as props.
export default function TrackerModal({
  open,           // true -> show the pop-up
  isEditing,      // true -> "Edit tracker", false -> "Add tracker"
  tabs,           // the list of categories, for the Category drop-down
  name,           // text in the Name box
  onNameChange,   // called with the new text when the user types a name
  tabId,          // the selected category id
  onTabChange,    // called with the new category id
  path,           // text in the "File location or link" box
  onPathChange,   // called with the new text when the user types a path
  icon,           // the selected emoji
  onIconChange,   // called with the emoji the user clicks
  color,          // the selected colour
  onColorChange,  // called with the colour the user clicks
  onSubmit,       // called when Save is pressed (the form is submitted)
  onDelete,       // called when Delete is pressed
  onClose,        // called on Cancel or when clicking outside the pop-up
}) {
  return (
    <div
      className={`backdrop ${open ? "open" : ""}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="modal" autoComplete="off" onSubmit={onSubmit}>
        <h2>{isEditing ? "Edit tracker" : "Add tracker"}</h2>

        <label htmlFor="fName">Name</label>
        <input
          id="fName"
          className="field"
          required
          maxLength={60}
          placeholder="e.g. Fitness Tracker"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
        />

        <label htmlFor="fTab">Category</label>
        <select
          id="fTab"
          className="field"
          value={tabId}
          onChange={(e) => onTabChange(e.target.value)}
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
          value={path}
          onChange={(e) => onPathChange(e.target.value)}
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
              className={`em ${icon === em ? "sel" : ""}`}
              onClick={() => onIconChange(em)}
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
              className={`sw ${color === c ? "sel" : ""}`}
              style={{ "--c": c }}
              aria-label={c}
              onClick={() => onColorChange(c)}
            />
          ))}
        </div>

        <div className="actions">
          {isEditing && (
            <button
              type="button"
              className="btn danger"
              style={{ marginRight: "auto" }}
              onClick={onDelete}
            >
              Delete
            </button>
          )}
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}