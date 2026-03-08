import React, { useState, useEffect, useRef } from "react";
import { useStorage } from "../context/StorageContext";
import { StorageModule } from "../utils/storage";
import { motion, AnimatePresence } from "framer-motion";
import { X, Download, Database, AlertCircle } from "lucide-react";

export default function SettingsModal({ isOpen, onClose }) {
  const { appData, updateSettings, resetData, importData } = useStorage();
  const fileInputRef = useRef(null);

  const [currency, setCurrency] = useState("₹");
  const [budget, setBudget] = useState("");

  useEffect(() => {
    if (isOpen) {
      setCurrency(appData.settings.currency || "₹");
      setBudget(appData.settings.monthlyBudget || "");
    }
  }, [isOpen, appData.settings]);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      currency: currency.trim() || "₹",
      monthlyBudget: parseFloat(budget) || 0,
    });
    onClose();
  };

  const exportCSV = () => {
    if (!appData.transactions.length) return alert("No data to export.");
    let csvContent = "data:text/csv;charset=utf-8,ID,Type,Amount,Category,Date,Note,Payment Method\n";
    appData.transactions.forEach((t) => {
      const note = t.note ? `"${t.note.replace(/"/g, '""')}"` : '""';
      const method = t.paymentMethod ? `"${t.paymentMethod.replace(/"/g, '""')}"` : '""';
      csvContent += `${t.id},${t.type},${t.amount},${t.category},${t.date},${note},${method}\n`;
    });
    triggerDownload(csvContent, "transactions.csv");
  };

  const exportJSON = () => {
    const json = JSON.stringify(appData, null, 2);
    triggerDownload("data:application/json;charset=utf-8," + encodeURIComponent(json), "expense_backup.json");
  };

  const triggerDownload = (uri, filename) => {
    const link = document.createElement("a");
    link.href = uri;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        StorageModule.validateImport(data);
        if (confirm("Are you sure you want to overwrite your current data with this backup?")) {
          importData(data);
          alert("Data successfully imported!");
          onClose();
        }
      } catch (err) {
        alert("Invalid backup file: " + err.message);
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm("WARNING: This will permanently delete all transactions and settings. Are you completely sure?")) {
      resetData();
      onClose();
    }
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
            <h2 className="text-xl font-semibold">Settings {"&"} Data</h2>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-bg-elevated)] transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-4 overflow-y-auto max-h-[70vh]">
            <form id="settingsForm" onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm text-[var(--color-text-secondary)] mb-1">
                  Currency Symbol
                </label>
                <input
                  type="text"
                  maxLength={5}
                  required
                  className="w-full"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm text-[var(--color-text-secondary)] mb-1">
                  Monthly Budget
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className="w-full"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="Set a monthly goal to track"
                />
              </div>
              
              <div className="flex justify-end pt-2">
                <button type="submit" className="btn btn-primary w-full">
                  Save Display Settings
                </button>
              </div>
            </form>

            <div className="my-6 border-t border-[var(--color-border-subtle)]"></div>

            <div>
              <h3 className="text-sm font-medium text-[var(--color-text-secondary)] mb-4 flex items-center gap-2">
                <Database size={16} /> Data Management
              </h3>
              
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={exportCSV}
                  className="btn btn-secondary w-full flex justify-between items-center"
                >
                  Export CSV (Spreadsheet) <Download size={16} className="text-[var(--color-text-muted)]" />
                </button>
                <button
                  type="button"
                  onClick={exportJSON}
                  className="btn btn-secondary w-full flex justify-between items-center"
                >
                  Backup Data (JSON) <Download size={16} className="text-[var(--color-text-muted)]" />
                </button>
                
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={handleImportClick}
                  className="btn btn-secondary w-full"
                >
                  Restore Data Backup
                </button>

                <div className="pt-4 border-t border-[var(--color-border-subtle)]">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn btn-destructive w-full flex justify-center items-center gap-2 mt-2"
                  >
                    <AlertCircle size={16} /> Factory Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
