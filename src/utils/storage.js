const STORAGE_KEY = "expenseTracker:data";
const CURRENT_VERSION = 1;

export const DEFAULT_DATA = {
  version: CURRENT_VERSION,
  settings: {
    currency: "₹",
    monthlyBudget: 0,
    startOfWeek: "Mon",
  },
  transactions: [],
};

export const StorageModule = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this._initData();

      let parsed = JSON.parse(raw);

      if (!parsed || typeof parsed !== "object") return this._initData();

      parsed = this._migrate(parsed);
      return parsed;
    } catch (err) {
      console.error("Failed to load storage, data possibly corrupted.", err);
      return { ...DEFAULT_DATA };
    }
  },

  save(data) {
    try {
      data.version = CURRENT_VERSION;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error("Failed to save to localStorage.", err);
      return false;
    }
  },

  _initData() {
    const data = JSON.parse(JSON.stringify(DEFAULT_DATA));
    this.save(data);
    return data;
  },

  _migrate(data) {
    let currentV = data.version || 1;
    // Migrations...
    return data;
  },

  validateImport(data) {
    if (!data || typeof data !== "object") throw new Error("Invalid object");
    if (!Array.isArray(data.transactions))
      throw new Error("Missing 'transactions' array");
    if (!data.settings || typeof data.settings.currency !== "string")
      throw new Error("Missing or invalid 'settings'");

    if (data.transactions.length > 0) {
      const txn = data.transactions[0];
      if (!txn.id || typeof txn.amount !== "number" || !txn.type) {
        throw new Error("Mismatched transaction format");
      }
    }
    return true;
  },
};
