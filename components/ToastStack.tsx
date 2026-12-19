'use client';

import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';

export default function ToastStack() {
  const { toasts, dismissToast } = useEcosystem();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.tone === 'warn'
              ? AlertTriangle
              : toast.tone === 'info'
              ? Info
              : CheckCircle2;
          const toneClasses =
            toast.tone === 'warn'
              ? 'border-amber-200 bg-white text-ink'
              : toast.tone === 'info'
              ? 'border-line bg-white text-ink'
              : 'border-brand-border bg-white text-ink';
          const iconColor =
            toast.tone === 'warn'
              ? 'text-warn'
              : toast.tone === 'info'
              ? 'text-ink-muted'
              : 'text-brand';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto flex items-center gap-3 rounded-lg border px-4 py-3 shadow-sm ${toneClasses}`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
              <p className="text-sm font-medium flex-1 leading-snug">{toast.text}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 text-ink-muted hover:text-ink transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
