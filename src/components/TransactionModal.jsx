import React, { useState, useEffect } from "react";
import { useStorage } from "../context/StorageContext";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export default function TransactionModal({ isOpen, onClose, editingId }) {
  const { appData, addTransaction, editTransaction } = useStorage();

  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (editingId) {
        const txn = appData.transactions.find((t) => t.id === editingId);
        if (txn) {
          setType(txn.type);
          setAmount(txn.amount);
          setCategory(txn.category);
          setDate(txn.date);
          setNote(txn.note || "");
          setPaymentMethod(txn.paymentMethod || "");
        }
      } else {
        // Defaults for new
        setType("expense");
        setAmount("");
        setCategory("");
        const tzoffset = new Date().getTimezoneOffset() * 60000;
        setDate(new Date(Date.now() - tzoffset).toISOString().slice(0, 10));
        setNote("");
        setPaymentMethod("");
      }
    }
  }, [isOpen, editingId, appData.transactions]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0 || !category.trim() || !date) {
      alert("Please fill required fields (Amount, Category, Date)");
      return;
    }

    const payload = {
      type,
      amount: numAmount,
      category: category.trim(),
      date,
      note: note.trim(),
      paymentMethod: paymentMethod.trim(),
    };

    if (editingId) {
      editTransaction(editingId, payload);
    } else {
      addTransaction(payload);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between p-4 border-b border-[var(--color-border-subtle)]">
            <h2 className="text-xl font-semibold">
              {editingId ? "Edit Transaction" : "Add Transaction"}
            </h2>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-bg-elevated)] transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            <div className="flex gap-4 p-1 bg-[var(--color-bg-elevated)] rounded-lg">
              <label
                className={`flex-1 text-center py-2 rounded-md cursor-pointer transition-colors ${
                  type === "expense"
                    ? "bg-[var(--color-bg-surface)] text-white shadow-sm"
                    : "text-[var(--color-text-secondary)] hover:text-white"
                }`}
              >
                <input
                  type="radio"
                  className="sr-only"
                  checked={type === "expense"}
                  onChange={() => setType("expense")}
                />
                Expense
              </label>
              <label
                className={`flex-1 text-center py-2 rounded-md cursor-pointer transition-colors ${
                  type === "income"
                    ? "bg-[var(--color-bg-surface)] text-white shadow-sm"
                    : "text-[var(--color-text-secondary)] hover:text-white"
                }`}
              >
                <input
                  type="radio"
                  className="sr-only"
                  checked={type === "income"}
                  onChange={() => setType("income")}
                />
                Income
              </label>
            </div>

            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">
                Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                className="w-full text-lg"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">
                Category
              </label>
              <input
                type="text"
                list="categoryOptions"
                required
                className="w-full"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Food, Transport..."
                autoComplete="off"
              />
              <datalist id="categoryOptions">
                <option value="Food & Dining" />
                <option value="Transport" />
                <option value="Shopping" />
                <option value="Bills & Utilities" />
                <option value="Entertainment" />
                <option value="Salary" />
              </datalist>
            </div>

            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">
                Date
              </label>
              <input
                type="date"
                required
                className="w-full"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">
                Note <span className="text-[var(--color-text-muted)]">(Optional)</span>
              </label>
              <input
                type="text"
                maxLength={100}
                className="w-full"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">
                Payment Method <span className="text-[var(--color-text-muted)]">(Optional)</span>
              </label>
              <input
                type="text"
                list="paymentOptions"
                className="w-full"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <datalist id="paymentOptions">
                <option value="Cash" />
                <option value="Card" />
                <option value="UPI" />
                <option value="Bank Transfer" />
              </datalist>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-border-subtle)]">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-ghost text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)]"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? "Save Changes" : "Add Transaction"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
