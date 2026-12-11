import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";
import { registerToastBridge, toast as toastApi } from "./toast";

const ToastContext = createContext(null);

let toastSeq = 0;

const TONE_META = {
  success: {
    Icon: CheckCircle2,
    shell: "border-emerald-200/80 from-emerald-50 to-white",
    iconWrap: "bg-emerald-100 text-emerald-700 ring-emerald-200/70",
    bar: "bg-emerald-500",
    action:
      "border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50",
  },
  error: {
    Icon: XCircle,
    shell: "border-red-200/80 from-red-50 to-white",
    iconWrap: "bg-red-100 text-red-700 ring-red-200/70",
    bar: "bg-red-500",
    action: "border-red-200 bg-white text-red-800 hover:bg-red-50",
  },
  warning: {
    Icon: AlertTriangle,
    shell: "border-amber-200/80 from-amber-50 to-white",
    iconWrap: "bg-amber-100 text-amber-800 ring-amber-200/70",
    bar: "bg-amber-500",
    action: "border-amber-200 bg-white text-amber-900 hover:bg-amber-50",
  },
  info: {
    Icon: Info,
    shell: "border-sky-200/80 from-sky-50 to-white",
    iconWrap: "bg-sky-100 text-sky-700 ring-sky-200/70",
    bar: "bg-sky-500",
    action: "border-sky-200 bg-white text-sky-800 hover:bg-sky-50",
  },
};

function ToastCard({ item, onClose }) {
  const meta = TONE_META[item.tone] || TONE_META.info;
  const Icon = meta.Icon;

  return (
    <div
      role="status"
      className={`pointer-events-auto relative overflow-hidden rounded-2xl border bg-gradient-to-br shadow-[0_12px_40px_-12px_rgba(15,23,42,0.35)] ${meta.shell}`}
      style={{
        animation: "upstart-toast-in 220ms cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      <div className="flex items-start gap-3 py-3.5 pl-4 pr-3">
        <span
          className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 ${meta.iconWrap}`}
          aria-hidden="true"
        >
          <Icon size={18} strokeWidth={2} />
        </span>

        <div className="min-w-0 flex-1">
          {item.title ? (
            <p className="text-sm font-semibold leading-snug text-slate-900">
              {item.title}
            </p>
          ) : null}
          {item.description ? (
            <p
              className={`text-sm leading-snug text-slate-600 ${
                item.title ? "mt-0.5" : ""
              }`}
            >
              {item.description}
            </p>
          ) : null}
          {item.actionProps ? (
            <button
              type="button"
              className={`mt-2.5 inline-flex h-8 items-center rounded-lg border px-2.5 text-xs font-semibold transition ${meta.action}`}
              onClick={(e) => {
                item.actionProps.onClick?.(e);
              }}
            >
              {item.actionProps.children ?? "Action"}
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onClose(item.id)}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700"
          aria-label="Dismiss"
        >
          <X size={14} strokeWidth={2.25} />
        </button>
      </div>

      {item.duration > 0 ? (
        <span
          className={`absolute bottom-0 left-0 h-0.5 ${meta.bar} opacity-70`}
          style={{
            animation: `upstart-toast-progress ${item.duration}ms linear forwards`,
          }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}

/**
 * App toast system — title, description, optional action (like Base UI toast).
 *
 * Imperative:  toast.add({ title, description, actionProps })
 * Hook:        const { showToast, toast } = useToast()
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const close = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const add = useCallback(
    (options = {}) => {
      const title = String(options.title ?? options.message ?? "").trim();
      const description = String(options.description ?? "").trim();
      if (!title && !description) return null;

      const id = options.id ?? ++toastSeq;
      const tone = options.tone || options.type || "success";
      const duration =
        options.duration ??
        (tone === "error" ? 5200 : options.actionProps ? 6000 : 3800);

      setToasts((prev) => [
        ...prev.slice(-4),
        {
          id,
          title: title || null,
          description: description || null,
          tone,
          duration,
          actionProps: options.actionProps || null,
        },
      ]);

      if (duration > 0) {
        const existing = timersRef.current.get(id);
        if (existing) window.clearTimeout(existing);
        timersRef.current.set(
          id,
          window.setTimeout(() => close(id), duration)
        );
      }

      return id;
    },
    [close]
  );

  useEffect(() => registerToastBridge({ add, close }), [add, close]);

  useEffect(
    () => () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current.clear();
    },
    []
  );

  /** Backward-compatible helper used across the dashboard. */
  const showToast = useCallback(
    (message, options = {}) => {
      if (message && typeof message === "object" && !Array.isArray(message)) {
        return add(message);
      }
      const text = String(message ?? "").trim();
      if (!text && !options.title && !options.description) return null;
      return add({
        title: options.title || text,
        description: options.description || (options.title ? text : ""),
        tone: options.tone || options.type || "success",
        duration: options.duration,
        actionProps: options.actionProps,
      });
    },
    [add]
  );

  const value = useMemo(
    () => ({
      showToast,
      dismissToast: close,
      toast: { add, close },
    }),
    [showToast, close, add]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <style>{`
        @keyframes upstart-toast-in {
          from { opacity: 0; transform: translateY(10px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes upstart-toast-progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[min(100%-1.5rem,23rem)] flex-col gap-2.5"
        aria-live="polite"
        aria-relevant="additions"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onClose={close} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: (message, options) =>
        toastApi.add(
          typeof message === "object" && message
            ? message
            : { title: String(message || ""), ...options }
        ),
      dismissToast: (id) => toastApi.close(id),
      toast: toastApi,
    };
  }
  return ctx;
}

export { toastApi as toast };
