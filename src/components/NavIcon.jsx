import { iconsByName } from "../utils/Icons";

const NavIcon = ({ icon, iconName, iconUrl }) => {
  // Core links pass a component directly; EXTRA links pass a config name we
  // resolve via the curated set. Either way we end up with a component.
  const Icon = icon || iconsByName[iconName];
  if (Icon) {
    return <Icon className="nav-icon" aria-hidden="true" />;
  }
  if (iconUrl) {
    return (
      <img
        src={iconUrl}
        alt=""
        aria-hidden="true"
        className="nav-icon nav-icon-img"
      />
    );
  }
  return <span className="nav-icon" aria-hidden="true" />;
};

export default NavIcon;
