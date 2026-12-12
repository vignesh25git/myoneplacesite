import { COLORS } from "../constants";
import { toURL } from "../utils";

// One card in the grid. It shows a tracker and reports what the user does
// (drag, drop, edit) through the on... props. App.jsx owns all the data.
export default function TrackerCard({
  item,           // the tracker to show: { id, name, path, icon, color, tabId }
  index,          // position in the grid (used for the default colour and animation delay)
  isDragging,     // true while this card is being dragged
  isOver,         // true while another card is being dragged over this one
  acceptsDrop,    // true if a dragged card may be dropped here
  draggable,      // false while searching, because reordering a search result makes no sense
  openInNewTab,   // the "Open trackers in new tab" setting
  showCategory,   // true on the "All trackers" page, so the category name is shown
  categoryName,   // the name of this tracker's category
  onDragStart,    // called when the user starts dragging this card
  onDragEnd,      // called when dragging stops
  onDragOverCard, // called while a card is dragged over this one
  onDragLeave,    // called when a dragged card leaves this one
  onDrop,         // called when a card is dropped on this one
  onEdit,         // called to open the edit form
}) {
  const url = toURL(item.path);

  const cardProps = {
    className: `card ${isDragging ? "dragging" : ""} ${isOver ? "over" : ""}`,
    style: {
      "--c": item.color || COLORS[index % COLORS.length],
      animationDelay: `${index * 40}ms`,
      ...(url ? {} : { cursor: "pointer" }),
    },
    draggable,
    onDragStart: (e) => {
      onDragStart();
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(item.id));
    },
    onDragEnd,
    onDragOver: (e) => {
      if (acceptsDrop) {
        e.preventDefault();
        onDragOverCard();
      }
    },
    onDragLeave,
    onDrop: (e) => {
      e.preventDefault();
      onDrop();
    },
    ...(url
      ? {
          href: url,
          ...(openInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {}),
        }
      : { onClick: onEdit }),
  };

  const CardTag = url ? "a" : "div";

  return (
    <CardTag {...cardProps}>
      <div className="menu">
        <button
          type="button"
          className="mini"
          title="Edit"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onEdit();
          }}
        >
          ✎
        </button>
      </div>
      <div className="icon">{item.icon || "⭐"}</div>
      <div className="name">{item.name}</div>
      <div className="meta">
        {url ? (
          <span className="open">Open →</span>
        ) : (
          <span className="badge">Link needed — click to set</span>
        )}
        {showCategory && <span className="cat">{categoryName}</span>}
      </div>
    </CardTag>
  );
}