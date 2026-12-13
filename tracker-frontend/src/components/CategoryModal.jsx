import { TAB_EMOJIS } from "../constants";

// The pop-up form for adding or editing a category.
// It does not keep any data itself: App.jsx owns the data and passes it in as props.
export default function CategoryModal({
  open,         // true -> show the pop-up
  isEditing,    // true -> "Edit category", false -> "New category"
  name,         // text in the Name box
  onNameChange, // called with the new text when the user types
  icon,         // the selected emoji
  onIconChange, // called with the emoji the user clicks
  onSubmit,     // called when Save is pressed (the form is submitted)
  onDelete,     // called when Delete is pressed
  onClose,      // called on Cancel or when clicking outside the pop-up
}) {
  return (
    <div
      className={`backdrop ${open ? "open" : ""}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        className="modal"
        style={{ maxWidth: "420px" }}
        autoComplete="off"
        onSubmit={onSubmit}
      >
        <h2>{isEditing ? "Edit category" : "New category"}</h2>

        <label htmlFor="tName">Name</label>
        <input
          id="tName"
          className="field"
          required
          maxLength={30}
          placeholder="e.g. Health, Finance, Travel"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
        />

        <label>Icon</label>
        <div className="emojis">
          {TAB_EMOJIS.map((em) => (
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