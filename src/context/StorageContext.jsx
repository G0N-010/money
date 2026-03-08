import React, { createContext, useContext, useState, useEffect } from "react";
import { StorageModule, DEFAULT_DATA } from "../utils/storage";
import { generateId } from "../utils/helpers";

const StorageContext = createContext();

export const useStorage = () => useContext(StorageContext);

export const StorageProvider = ({ children }) => {
  const [appData, setAppData] = useState(DEFAULT_DATA);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load initial data
  useEffect(() => {
    const data = StorageModule.load();
    setAppData(data);
    setIsLoaded(true);
  }, []);

  // Save changes
  useEffect(() => {
    if (isLoaded) {
      StorageModule.save(appData);
    }
  }, [appData, isLoaded]);

  const addTransaction = (txnData) => {
    const now = new Date().toISOString();
    const newTxn = {
      ...txnData,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    setAppData((prev) => ({
      ...prev,
      transactions: [...prev.transactions, newTxn],
    }));
    return newTxn;
  };

  const editTransaction = (id, updatedData) => {
    setAppData((prev) => ({
      ...prev,
      transactions: prev.transactions.map((txn) =>
        txn.id === id
          ? { ...txn, ...updatedData, updatedAt: new Date().toISOString() }
          : txn
      ),
    }));
  };

  const deleteTransaction = (id) => {
    const txnToDelete = appData.transactions.find((t) => t.id === id);
    if (!txnToDelete) return null;

    setAppData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    return txnToDelete;
  };

  const undoDeleteTransaction = (txn) => {
    if (!txn) return;
    setAppData((prev) => ({
      ...prev,
      transactions: [...prev.transactions, txn],
    }));
  };

  const updateSettings = (newSettings) => {
    setAppData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings },
    }));
  };

  const resetData = () => {
    setAppData(DEFAULT_DATA);
    StorageModule.save(DEFAULT_DATA);
  };

  const importData = (data) => {
    setAppData(data);
    StorageModule.save(data);
  };

  if (!isLoaded) return null; // Or a loading spinner

  return (
    <StorageContext.Provider
      value={{
        appData,
        addTransaction,
        editTransaction,
        deleteTransaction,
        undoDeleteTransaction,
        updateSettings,
        resetData,
        importData,
      }}
    >
      {children}
    </StorageContext.Provider>
  );
};
