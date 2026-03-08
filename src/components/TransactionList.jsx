import React, { useState, useMemo } from "react";
import { useStorage } from "../context/StorageContext";
import { formatCurrency, formatDateOptions, groupByDate } from "../utils/helpers";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, FileSearch } from "lucide-react";

export default function TransactionList({ onEdit, onShowToast }) {
  const { appData, deleteTransaction, undoDeleteTransaction } = useStorage();
  const { transactions, settings } = appData;

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");

  const { groupedData, uniqueCats } = useMemo(() => {
    let list = transactions;

    if (typeFilter !== "all") list = list.filter((t) => t.type === typeFilter);
    if (catFilter !== "all") list = list.filter((t) => t.category === catFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          (t.note || "").toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    list = [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

    // Get categories for select (ignoring current filters)
    const cats = Array.from(new Set(transactions.map((t) => t.category))).sort();

    return { groupedData: groupByDate(list), uniqueCats: cats };
  }, [transactions, search, typeFilter, catFilter]);

  const handleDelete = (e, id) => {
    e.stopPropagation();
    const deletedTxn = deleteTransaction(id);
    if (deletedTxn) {
      onShowToast("Transaction deleted.", () => undoDeleteTransaction(deletedTxn));
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row gap-3">
        <input
          type="text"
          placeholder="Search notes or category..."
          className="flex-1 w-full p-2 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-md"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="w-full md:w-40 p-2 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-md"
        >
          <option value="all">All Types</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="w-full md:w-48 p-2 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-md"
        >
          <option value="all">All Categories</option>
          {uniqueCats.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-6">
        {Object.keys(groupedData).length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-[var(--color-text-muted)]"
          >
            <FileSearch size={48} className="mb-4 opacity-50" />
            <p>No transactions found.</p>
          </motion.div>
        ) : (
          <AnimatePresence>
            {Object.entries(groupedData).map(([dateStr, txns]) => {
              const dayTotal = txns.reduce(
                (sum, t) => sum + (t.type === "income" ? t.amount : -t.amount),
                0
              );

              return (
                <motion.div
                  key={dateStr}
                  layout 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="space-y-3"
                >
                  <div className="flex justify-between text-sm text-[var(--color-text-secondary)] border-b border-[var(--color-border-subtle)] pb-1">
                    <span>{formatDateOptions(dateStr)}</span>
                    <span className="font-mono">{formatCurrency(dayTotal, settings.currency)}</span>
                  </div>

                  <AnimatePresence>
                    {txns.map((txn) => (
                      <motion.div
                        key={txn.id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        whileHover={{ scale: 1.01 }}
                        onClick={() => onEdit(txn.id)}
                        className="flex items-center justify-between p-4 bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] hover:border-[var(--color-border)] rounded-xl cursor-pointer shadow-sm group transition-colors"
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{txn.category}</span>
                          {txn.note && (
                            <span className="text-sm text-[var(--color-text-secondary)] mt-0.5">
                              {txn.note}
                            </span>
                          )}
                          {txn.paymentMethod && (
                            <span className="text-xs text-[var(--color-text-muted)] mt-1">
                              {txn.paymentMethod}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          <span
                            className={`font-mono font-semibold ${
                              txn.type === "income" ? "text-[var(--color-success)]" : ""
                            }`}
                          >
                            {txn.type === "income" ? "+" : "-"}
                            {formatCurrency(txn.amount, settings.currency)}
                          </span>
                          <button
                            onClick={(e) => handleDelete(e, txn.id)}
                            className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-error)] hover:bg-[var(--color-bg-elevated)] rounded-md opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
                            aria-label="Delete transaction"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
