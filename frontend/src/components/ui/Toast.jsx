import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 3200) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const styles = {
    success: {
      bg: 'bg-[#E3F3EC] text-[#242B35]',
      icon: <CheckCircle2 className="h-5 w-5 text-[#3D8B68] shrink-0" />,
    },
    error: {
      bg: 'bg-[#FBE9E9] text-[#242B35]',
      icon: <AlertCircle className="h-5 w-5 text-[#C95353] shrink-0" />,
    },
    info: {
      bg: 'bg-[#FFFFFF] text-[#242B35]',
      icon: <Info className="h-5 w-5 text-[#4F5D8A] shrink-0" />,
    },
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[60] flex max-w-sm flex-col gap-2.5">
        <AnimatePresence>
          {toasts.map((toast) => {
            const style = styles[toast.type] || styles.info;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-center gap-3 rounded-xl border-2 border-[#242B35] px-4 py-3 shadow-[3px_3px_0px_#242B35] ${style.bg}`}
              >
                {style.icon}
                <p className="text-sm font-semibold leading-snug">{toast.message}</p>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Tutup notifikasi"
                  className="ml-auto rounded-md p-0.5 text-[#5A6577] hover:bg-black/5 hover:text-[#242B35]"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {} };
  }
  return ctx;
}
