import { useCallback, useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useStoreState, useStoreActions } from "easy-peasy";
import { usePress } from "react-aria/usePress";
import { useLongPress } from "react-aria/useLongPress";
import { mergeProps } from "react-aria/mergeProps";
import { FaStar, FaRegStar } from "react-icons/fa";
import StatusIcon from "./StatusIcon";
import StatusPicker from "./StatusPicker";
import {
  FAVOURITE,
  hasExtraStatuses,
  resolveStatus,
  statusColourStyle,
} from "../Statuses";

const LONG_PRESS_MS = 450;

/**
 * Without extra statuses there's nothing to pick, so the button stays a plain
 * favourite checkbox.
 */
const FavouriteToggle = ({ item, statusId, setStatus }) => {
  const id = "select_item_" + item.id;
  const isFavourite = statusId !== null;
  return (
    <div className="selection">
      <input
        id={id}
        type="checkbox"
        className="selection-control"
        checked={isFavourite}
        onChange={(event) =>
          setStatus({
            id: item.id,
            status: event.target.checked ? FAVOURITE : null,
          })
        }
      />
      <label htmlFor={id}>
        <span className="selection-star" aria-hidden="true">
          {isFavourite ? <FaStar /> : <FaRegStar />}
        </span>
        <span className="sr-only">
          {(isFavourite ? "Remove favourite " : "Favourite ") + item.title}
        </span>
      </label>
    </div>
  );
};

const StatusChooser = ({ item, statusId, setStatus }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState(null);
  // Bumped when the user sets a status; remounting the icon under a new key
  // replays the pop even if the previous one hasn't finished.
  const [popCount, setPopCount] = useState(0);
  const buttonRef = useRef(null);
  const pickerRef = useRef(null);
  const status = resolveStatus(statusId);

  const close = useCallback((restoreFocus) => {
    setIsOpen(false);
    setPlacement(null);
    if (restoreFocus) {
      buttonRef.current?.focus({ preventScroll: true });
    }
  }, []);

  function choose(newStatus) {
    setStatus({ id: item.id, status: newStatus });
    if (newStatus !== null) {
      setPopCount((count) => count + 1);
    }
  }

  // The picker floats over the following items rather than pushing them down,
  // anchored under the button. It's only as wide as its options need, wrapping
  // into balanced rows when they don't fit before the item's right edge, and
  // flips above the button when there's no room below.
  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }
    const chooserBox = buttonRef.current.parentElement.getBoundingClientRect();
    const button = buttonRef.current.getBoundingClientRect();
    const itemBox = buttonRef.current.closest(".item").getBoundingClientRect();
    const picker = pickerRef.current;
    const pickerStyle = getComputedStyle(picker);
    const padding = parseFloat(pickerStyle.paddingLeft) * 2;
    const gap = parseFloat(pickerStyle.columnGap);
    const optionWidth = picker.querySelector(".status-option").offsetWidth;
    const available = itemBox.right - button.left;
    const optionCount = picker.children.length;
    const maxColumns = Math.max(
      1,
      Math.floor((available - padding + gap) / (optionWidth + gap))
    );
    const rows = Math.ceil(optionCount / maxColumns);
    const columns = Math.ceil(optionCount / rows);
    const gridTemplateColumns = `repeat(${columns}, auto)`;
    // The height depends on the column count; apply it before measuring.
    picker.style.gridTemplateColumns = gridTemplateColumns;
    const height = picker.getBoundingClientRect().height;
    const below =
      button.bottom + height <= window.innerHeight || button.top - height < 0;
    // The open tab's padding differs when flipped, which moves its top edge;
    // apply the flipped style before measuring where the picker joins it.
    if (!below) {
      buttonRef.current.classList.add("status-button-open-above");
    }
    const tabTop = buttonRef.current.getBoundingClientRect().top;
    setPlacement({
      below,
      gridTemplateColumns,
      left: button.left - chooserBox.left,
      top: below
        ? button.bottom - chooserBox.top
        : tabTop - chooserBox.top - height,
    });
  }, [isOpen]);

  const { pressProps } = usePress({
    onPress: () => {
      if (isOpen) {
        close(false);
      } else if (status === null) {
        choose(FAVOURITE);
      } else {
        setIsOpen(true);
      }
    },
  });
  const { longPressProps } = useLongPress({
    threshold: LONG_PRESS_MS,
    accessibilityDescription: "Long press to choose a status",
    onLongPress: () => setIsOpen(true),
  });
  function handleKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ContextMenu") {
      event.preventDefault();
      setIsOpen(true);
    }
  }

  const pickerId = "status-picker-" + item.id;
  let buttonClass = "status-button";
  if (status) {
    buttonClass += " status-button-set";
  }
  if (isOpen) {
    buttonClass += " status-button-open";
    if (placement && !placement.below) {
      buttonClass += " status-button-open-above";
    }
  }

  return (
    <div className={"status-chooser" + (isOpen ? " status-chooser-open" : "")}>
      <button
        ref={buttonRef}
        type="button"
        className={buttonClass}
        style={statusColourStyle(status)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? pickerId : undefined}
        {...mergeProps(pressProps, longPressProps, { onKeyDown: handleKeyDown })}
      >
        <span
          key={popCount}
          className={"status-button-icon" + (popCount > 0 ? " status-pop" : "")}
          aria-hidden="true"
        >
          {status ? <StatusIcon status={status} /> : <FaRegStar />}
        </span>
        <span className="sr-only">
          {status
            ? `Status: ${status.label}. Change status for ${item.title}`
            : `Favourite ${item.title}`}
        </span>
      </button>
      {isOpen && (
        <StatusPicker
          ref={pickerRef}
          id={pickerId}
          item={item}
          currentStatus={status}
          placement={placement}
          buttonRef={buttonRef}
          onChoose={(newStatus) => {
            choose(newStatus);
            close(true);
          }}
          onClose={close}
        />
      )}
    </div>
  );
};

const StatusButton = ({ item }) => {
  const statusId = useStoreState((state) => state.getStatus(item.id));
  const setStatus = useStoreActions((actions) => actions.setStatusAndSync);
  const Control = hasExtraStatuses ? StatusChooser : FavouriteToggle;
  return <Control item={item} statusId={statusId} setStatus={setStatus} />;
};

const propTypes = {
  item: PropTypes.object.isRequired,
  statusId: PropTypes.string,
  setStatus: PropTypes.func.isRequired,
};
FavouriteToggle.propTypes = propTypes;
StatusChooser.propTypes = propTypes;
StatusButton.propTypes = { item: PropTypes.object.isRequired };

export default StatusButton;
