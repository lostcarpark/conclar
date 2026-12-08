import PropTypes from "prop-types";
import { iconsByName } from "../utils/Icons";

const StatusIcon = ({ status, className = "" }) => {
  const Icon = status.iconName ? iconsByName[status.iconName] : null;
  if (Icon) {
    return <Icon className={className} aria-hidden="true" />;
  }
  if (status.iconUrl) {
    return (
      <img
        src={status.iconUrl}
        alt=""
        aria-hidden="true"
        className={className + " status-icon-img"}
      />
    );
  }
  const Star = iconsByName.Star;
  return <Star className={className} aria-hidden="true" />;
};

StatusIcon.propTypes = {
  status: PropTypes.object.isRequired,
  className: PropTypes.string,
};

export default StatusIcon;
