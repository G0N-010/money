import { useState } from "react";
import { Settings, Plus } from "lucide-react";
import Dashboard from "./components/Dashboard";
import TransactionList from "./components/TransactionList";
import TransactionModal from "./components/TransactionModal";
import SettingsModal from "./components/SettingsModal";
import { Toast } from "./components/Toast";

function App() {
  const [isTxnModalOpen, setIsTxnModalOpen] = useState(false);
  const [editingTxnId, setEditingTxnId] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Global toast state
  const [toastConfig, setToastConfig] = useState(null);

  const handleOpenTxnModal = (id = null) => {
    setEditingTxnId(id);
    setIsTxnModalOpen(true);
  };

  const handleCloseTxnModal = () => {
    setIsTxnModalOpen(false);
    setEditingTxnId(null);
  };

  const showToast = (message, onUndo) => {
    setToastConfig({ message, onUndo });
  };

  const hideToast = () => setToastConfig(null);

  return (
    <div className="min-h-screen pb-24 text-[var(--color-text-primary)] relative">
      <header className="py-4 px-4 sticky top-0 bg-[var(--color-bg-base)]/80 backdrop-blur-md z-40 border-b border-[var(--color-border-subtle)]">
        <div className="max-w-[800px] mx-auto flex items-center justify-between">
          <h1 className="text-xl font-semibold">MoneyTracker</h1>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 text-[var(--color-text-secondary)] hover:text-white hover:bg-[var(--color-bg-elevated)] rounded-md transition-colors"
            aria-label="Settings"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-[800px] mx-auto px-4 mt-6 space-y-8">
        <Dashboard />
        <TransactionList onEdit={handleOpenTxnModal} onShowToast={showToast} />
      </main>

      <button
        onClick={() => handleOpenTxnModal(null)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform z-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ring-offset-2 ring-offset-[var(--color-bg-base)]"
        aria-label="Add Transaction"
      >
        <Plus size={24} />
      </button>

      {/* Modals */}
      <TransactionModal
        isOpen={isTxnModalOpen}
        onClose={handleCloseTxnModal}
        editingId={editingTxnId}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Global Toast */}
      <Toast config={toastConfig} onClose={hideToast} />
    </div>
  );
}

export default App;
