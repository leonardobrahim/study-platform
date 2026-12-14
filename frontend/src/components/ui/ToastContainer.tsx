import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";
import type { ToastItem, ToastType } from "../../contexts/toastContext";

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const typeStyles: Record<
  ToastType,
  { container: string; icon: typeof CheckCircle2 }
> = {
  success: {
    container: "bg-white border-green-200 text-gray-900",
    icon: CheckCircle2,
  },
  error: {
    container: "bg-white border-red-200 text-gray-900",
    icon: AlertCircle,
  },
  warning: {
    container: "bg-white border-yellow-200 text-gray-900",
    icon: AlertTriangle,
  },
  info: {
    container: "bg-white border-brand-200 text-gray-900",
    icon: Info,
  },
};

const iconColorClasses: Record<ToastType, string> = {
  success: "text-green-600",
  error: "text-red-600",
  warning: "text-yellow-600",
  info: "text-brand-600",
};

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = typeStyles[toast.type];
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border shadow-pop transition-all animate-rise ${style.container}`}
          >
            <Icon
              size={18}
              className={`shrink-0 mt-0.5 ${iconColorClasses[toast.type]}`}
            />
            <p className="text-sm font-medium flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-gray-400 hover:text-gray-600 p-0.5 rounded cursor-pointer shrink-0"
              aria-label="Fechar notificação"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
