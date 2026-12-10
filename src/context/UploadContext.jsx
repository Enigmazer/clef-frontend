/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

const UploadContext = createContext(null);

export const useUploads = () => {
  const context = useContext(UploadContext);
  if (!context) {
    throw new Error('useUploads must be used within an UploadProvider');
  }
  return context;
};

export const UploadProvider = ({ children }) => {
  const [uploads, setUploads] = useState({});
  const cleanupTimersRef = useRef(new Map());

  useEffect(() => {
    const timers = cleanupTimersRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const scheduleRemoval = useCallback((id, delayMs) => {
    const existing = cleanupTimersRef.current.get(id);
    if (existing) clearTimeout(existing);
    const timerId = setTimeout(() => {
      cleanupTimersRef.current.delete(id);
      setUploads((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, delayMs);
    cleanupTimersRef.current.set(id, timerId);
  }, []);

  const startUpload = useCallback((id, fileName) => {
    const existing = cleanupTimersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      cleanupTimersRef.current.delete(id);
    }
    setUploads((prev) => ({
      ...prev,
      [id]: { id, fileName, progress: 0, status: 'uploading', error: null },
    }));
  }, []);

  const updateProgress = useCallback((id, progress) => {
    setUploads((prev) => {
      if (!prev[id]) return prev;
      return {
        ...prev,
        [id]: { ...prev[id], progress },
      };
    });
  }, []);

  const completeUpload = useCallback((id) => {
    setUploads((prev) => {
      if (!prev[id]) return prev;
      return {
        ...prev,
        [id]: { ...prev[id], progress: 100, status: 'success' },
      };
    });
    scheduleRemoval(id, 4000);
  }, [scheduleRemoval]);

  const failUpload = useCallback((id, error) => {
    setUploads((prev) => {
      if (!prev[id]) return prev;
      return {
        ...prev,
        [id]: { ...prev[id], status: 'error', error },
      };
    });
    scheduleRemoval(id, 8000);
  }, [scheduleRemoval]);

  return (
    <UploadContext.Provider value={{ uploads, startUpload, updateProgress, completeUpload, failUpload }}>
      {children}
    </UploadContext.Provider>
  );
};
