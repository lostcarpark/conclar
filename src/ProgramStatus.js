import configData from "./config.json";

const STORE_VERSION = 3;

function getStorageKey(userId) {
  const storageKey = "selections_" + configData.APP_ID;
  return userId ? `${storageKey}_${userId}` : storageKey;
}

/**
 * Local persistence of each item's status.
 *
 * The store maps item IDs to { status, dirty }, where status is a status ID or
 * null for no status, and dirty marks changes not yet pushed to the sync
 * server.
 */
export class ProgramStatus {
  static getStatusStore(userId) {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    if (parsed?.version === STORE_VERSION) {
      return parsed.statuses;
    }
    return {};
  }

  static setStatusStore(statuses, userId) {
    localStorage.setItem(
      getStorageKey(userId),
      JSON.stringify({ version: STORE_VERSION, statuses })
    );
  }

  static clearStatusStore(userId) {
    localStorage.removeItem(getStorageKey(userId));
  }
}
