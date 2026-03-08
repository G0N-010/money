import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Toast({ config, onClose }) {
  useEffect(() => {
    if (config) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [config, onClose]);

  return (
    <AnimatePresence>
      {config && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[var(--color-text-primary)] text-[var(--color-bg-base)] px-4 py-3 rounded-xl shadow-xl z-[100] flex items-center gap-4 text-sm font-medium whitespace-nowrap"
          role="status"
          aria-live="polite"
        >
          <span>{config.message}</span>
          {config.onUndo && (
            <button
              onClick={() => {
                config.onUndo();
                onClose();
              }}
              className="text-[#3b82f6] hover:text-[#2563eb] uppercase tracking-wider font-bold transition-colors"
            >
              Undo
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
