import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import RetroButton from './RetroButton';

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
  hideClose = false,
  headerAccent = 'bg-[#E6EEF5]',
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !hideClose && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, hideClose, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={!hideClose ? onClose : undefined}
            className="fixed inset-0 bg-[#242B35]/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className={`relative z-10 w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden rounded-[20px] border-[2.5px] border-[#242B35] bg-white shadow-[6px_6px_0px_#242B35]`}
          >
            {(title || !hideClose) && (
              <div
                className={`flex items-start justify-between gap-4 border-b-2 border-[#242B35] px-5 py-4 ${headerAccent}`}
              >
                <div>
                  {title && (
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#242B35]">
                      {title}
                    </h3>
                  )}
                  {subtitle && <p className="mt-0.5 text-sm text-[#5A6577]">{subtitle}</p>}
                </div>
                {!hideClose && onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup modal"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#242B35] bg-white text-[#242B35] shadow-[2px_2px_0px_#242B35] transition hover:bg-[#FBE9E9] active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            <div className="overflow-y-auto p-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = 'Konfirmasi',
  message,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  variant = 'danger',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      headerAccent={variant === 'danger' ? 'bg-[#FBE9E9]' : 'bg-[#E6EEF5]'}
    >
      <p className="text-sm sm:text-base text-[#242B35] leading-relaxed">{message}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <RetroButton variant="white" size="sm" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </RetroButton>
        <RetroButton variant={variant} size="sm" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </RetroButton>
      </div>
    </Modal>
  );
}
