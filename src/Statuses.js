import configData from "./config.json";

export const FAVOURITE = "favourite";

const favourite = {
  id: FAVOURITE,
  label: "Favourite",
  iconName: "Star",
  iconUrl: null,
  colour: null,
  requiredTag: null,
};

/**
 * All statuses in picker order: the built-in Favourite, then any extra
 * statuses from config.
 */
export const STATUSES = [
  favourite,
  ...(configData.STATUSES ?? []).map((status) => ({
    id: status.ID,
    label: status.LABEL,
    iconName: status.ICON_NAME ?? null,
    iconUrl: status.ICON_NAME ? null : status.ICON_URL ?? null,
    colour: status.COLOUR ?? null,
    requiredTag: status.REQUIRED_TAG ?? null,
  })),
];

const statusesById = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

/** Without extra statuses the status button is a plain favourite toggle. */
export const hasExtraStatuses = STATUSES.length > 1;

/**
 * Resolve a stored status ID to its definition.
 *
 * IDs not in config (e.g. a status removed in a later deployment, but still
 * stored on the sync server) resolve to Favourite: the user cared about the
 * item, so it shouldn't vanish from their schedule.
 *
 * @param {string|null} statusId
 * @returns {object|null} The status definition, or null for no status.
 */
export function resolveStatus(statusId) {
  if (!statusId) {
    return null;
  }
  return statusesById[statusId] ?? favourite;
}

/** Filter value standing for items with no status. */
// Config IDs must start with a letter or digit, so this can't collide.
export const NO_STATUS = "__no_status__";

/**
 * The status ID an item counts as when filtering, after resolving unknown IDs.
 *
 * @param {object} statusStore The store's statusStore.
 * @param {string} itemId
 * @returns {string} A status ID, or NO_STATUS.
 */
export function effectiveStatusId(statusStore, itemId) {
  return resolveStatus(statusStore[itemId]?.status ?? null)?.id ?? NO_STATUS;
}

/**
 * Whether a status can be chosen for an item.
 *
 * @param {object} status Status definition.
 * @param {object} item Programme item.
 * @returns {boolean}
 */
export function isStatusAvailable(status, item) {
  if (!status.requiredTag) {
    return true;
  }
  return item.tags.some((tag) => tag.value === status.requiredTag);
}

/**
 * Inline style properties that colour a status icon, for both themes.
 *
 * @param {object} status Status definition.
 * @returns {object} CSS custom properties, empty to use the accent colour.
 */
export function statusColourStyle(status) {
  const colour = status?.colour;
  if (!colour) {
    return {};
  }
  if (typeof colour === "string") {
    return { "--status-colour-light": colour, "--status-colour-dark": colour };
  }
  return {
    "--status-colour-light": colour.LIGHT,
    "--status-colour-dark": colour.DARK,
  };
}
