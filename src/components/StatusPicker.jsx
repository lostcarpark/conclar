import { useEffect, useLayoutEffect } from "react";
import PropTypes from "prop-types";
import { FaTimes } from "react-icons/fa";
import StatusIcon from "./StatusIcon";
import {
  STATUSES,
  isStatusAvailable,
  statusColourStyle,
} from "../Statuses";

function isInside(target, ...refs) {
  return refs.some((r) => r.current?.contains(target));
}

const StatusPicker = ({
  ref,
  id,
  item,
  currentStatus,
  placement,
  buttonRef,
  onChoose,
  onClose,
}) => {
  // Wait until placed: the picker is visibility:hidden until then, and hidden
  // elements can't take focus.
  const isPlaced = !!placement;
  useLayoutEffect(() => {
    if (!isPlaced) {
      return;
    }
    const current = ref.current.querySelector(".status-option-current");
    const first = ref.current.querySelector(".status-option");
    // preventScroll: scrolling closes the picker.
    (current ?? first)?.focus({ preventScroll: true });
  }, [isPlaced, ref]);

  useEffect(() => {
    function onPointerDown(event) {
      if (!isInside(event.target, ref, buttonRef)) {
        onClose(false);
      }
    }
    function onKeyDown(event) {
      if (event.key === "Escape") {
        onClose(true);
      }
    }
    function onScroll() {
      onClose(false);
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [ref, buttonRef, onClose]);

  function handleBlur(event) {
    // A null relatedTarget is a tap on something unfocusable (or iOS, which
    // doesn't focus tapped buttons); the pointerdown listener handles those.
    if (
      event.relatedTarget &&
      !isInside(event.relatedTarget, ref, buttonRef)
    ) {
      onClose(false);
    }
  }

  function handleKeyDown(event) {
    const options = [...ref.current.querySelectorAll(".status-option")];
    const index = options.indexOf(document.activeElement);
    if (index < 0) {
      return;
    }
    const columns = getComputedStyle(ref.current)
      .gridTemplateColumns.split(" ")
      .filter(Boolean).length;
    const moves = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index + columns,
      ArrowUp: index - columns,
      Home: 0,
      End: options.length - 1,
    };
    if (!(event.key in moves)) {
      return;
    }
    event.preventDefault();
    const next = Math.min(Math.max(moves[event.key], 0), options.length - 1);
    options[next].focus({ preventScroll: true });
  }

  const style = placement
    ? {
        top: placement.top,
        left: placement.left,
        gridTemplateColumns: placement.gridTemplateColumns,
      }
    : { visibility: "hidden" };

  return (
    <div
      ref={ref}
      id={id}
      role="dialog"
      aria-label={"Choose a status for " + item.title}
      className={
        "status-picker" +
        (placement && !placement.below ? " status-picker-above" : "")
      }
      style={style}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      {STATUSES.map((status) => {
        const isCurrent = status === currentStatus;
        const isAvailable = isStatusAvailable(status, item);
        // The current status stays clearable even if the item has since lost
        // the tag it requires.
        const isEnabled = isAvailable || isCurrent;
        let label = status.label;
        if (isCurrent) {
          label = "Remove " + status.label;
        } else if (!isAvailable) {
          label = status.label + " (not available for this item)";
        }
        return (
          <button
            key={status.id}
            type="button"
            className={
              "status-option" +
              (isCurrent ? " status-option-current" : "") +
              (isEnabled ? "" : " status-option-unavailable")
            }
            style={statusColourStyle(status)}
            aria-pressed={isCurrent}
            aria-disabled={isEnabled ? undefined : true}
            aria-label={label}
            onClick={() => {
              if (isEnabled) {
                onChoose(isCurrent ? null : status.id);
              }
            }}
          >
            <StatusIcon status={status} className="status-option-icon" />
            <span className="status-option-label">{status.label}</span>
            {isCurrent && (
              <span className="status-clear-badge" aria-hidden="true">
                <FaTimes />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

StatusPicker.propTypes = {
  ref: PropTypes.object.isRequired,
  id: PropTypes.string.isRequired,
  item: PropTypes.object.isRequired,
  currentStatus: PropTypes.object,
  placement: PropTypes.object,
  buttonRef: PropTypes.object.isRequired,
  onChoose: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default StatusPicker;
