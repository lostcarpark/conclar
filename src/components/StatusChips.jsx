import PropTypes from "prop-types";
import configData from "../config.json";
import StatusIcon from "./StatusIcon";
import { statusColourStyle } from "../Statuses";

/**
 * Single-select chips for narrowing My Schedule to one status. A null value
 * means "All".
 */
const StatusChips = ({ statuses, value, onChange }) => {
  const allLabel = configData.PROGRAM.STATUS_FILTER?.ALL_LABEL ?? "All";
  return (
    <div className="status-chips" role="group" aria-label="Filter by status">
      <button
        type="button"
        className="status-chip"
        aria-pressed={value === null}
        onClick={() => onChange(null)}
      >
        {allLabel}
      </button>
      {statuses.map((status) => (
        <button
          key={status.id}
          type="button"
          className="status-chip"
          style={statusColourStyle(status)}
          aria-pressed={value === status.id}
          onClick={() => onChange(status.id)}
        >
          <StatusIcon status={status} className="status-chip-icon" />
          {status.label}
        </button>
      ))}
    </div>
  );
};

StatusChips.propTypes = {
  statuses: PropTypes.array.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

export default StatusChips;
