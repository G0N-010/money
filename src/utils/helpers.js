export const generateId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const escapeHTML = (str) => {
  if (typeof str !== "string") return str;
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

export const formatCurrency = (amount, currencySymbol = "₹") => {
  const amtStr = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  return `${amount < 0 ? "-" : ""}${currencySymbol}${amtStr}`;
};

export const formatDateOptions = (
  dateStr,
  options = { month: "short", day: "numeric", year: "numeric" }
) => {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    const offsetDate = new Date(
      d.getTime() + Math.abs(d.getTimezoneOffset() * 60000)
    );
    return new Intl.DateTimeFormat(undefined, options).format(offsetDate);
  } catch (e) {
    return dateStr;
  }
};

export const groupByDate = (transactions) => {
  return transactions.reduce((group, txn) => {
    if (!group[txn.date]) group[txn.date] = [];
    group[txn.date].push(txn);
    return group;
  }, {});
};
