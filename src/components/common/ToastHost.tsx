import { create } from 'zustand';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { createId } from '../../utils/ids';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastState {
  toasts: ToastItem[];
  push: (type: ToastType, message: string, durationMs?: number) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (type, message, durationMs = 4000) => {
    const id = createId('toast');
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, type, message }] }));
    if (durationMs > 0) {
      window.setTimeout(() => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      }, durationMs);
    }
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = {
  success: (msg: string, ms?: number) => useToastStore.getState().push('success', msg, ms),
  error: (msg: string, ms = 5500) => useToastStore.getState().push('error', msg, ms),
  info: (msg: string, ms?: number) => useToastStore.getState().push('info', msg, ms),
};

export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed bottom-4 right-4 z-[100] flex max-w-sm flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const cls =
          t.type === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-900'
            : t.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-sky-200 bg-sky-50 text-sky-900';
        const Icon =
          t.type === 'error'
            ? AlertTriangle
            : t.type === 'success'
              ? CheckCircle2
              : Info;
        const iconCls =
          t.type === 'error'
            ? 'text-rose-600'
            : t.type === 'success'
              ? 'text-emerald-600'
              : 'text-sky-600';

        return (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-lg backdrop-blur ${cls}`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconCls}`} />
            <span className="flex-1 leading-snug">{t.message}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
