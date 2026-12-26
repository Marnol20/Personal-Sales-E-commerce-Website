import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  LogOut,
  Save,
  Send,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';

const DialogContext = createContext(null);

const CONFIRM_PRESETS = {
  delete: {
    title: 'Are you sure you want to delete?',
    message: 'This action cannot be undone. Are you sure you want to continue?',
    cancelLabel: 'Cancel',
    confirmLabel: 'Yes, Delete',
    icon: Trash2,
    iconBg: 'bg-rose-50 text-rose-600 ring-rose-200',
    confirmBtn: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500/30',
    destructive: true,
  },
  save: {
    title: 'Save Changes?',
    message: 'Are you sure you want to save these changes?',
    cancelLabel: 'Cancel',
    confirmLabel: 'Yes, Save',
    icon: Save,
    iconBg: 'bg-sky-50 text-sky-700 ring-sky-200',
    confirmBtn: 'bg-navy-900 text-white hover:bg-navy-800 focus:ring-navy-500/30',
    destructive: false,
  },
  logout: {
    title: 'Confirm Logout',
    message: 'Are you sure you want to log out of your admin account?',
    cancelLabel: 'Cancel',
    confirmLabel: 'Logout',
    icon: LogOut,
    iconBg: 'bg-amber-50 text-amber-700 ring-amber-200',
    confirmBtn: 'bg-navy-900 text-white hover:bg-navy-800 focus:ring-navy-500/30',
    destructive: true,
  },
  submit: {
    title: 'Submit Your Inquiry?',
    message: 'Please confirm that you want to submit this information.',
    cancelLabel: 'Go Back',
    confirmLabel: 'Confirm Submit',
    icon: Send,
    iconBg: 'bg-sky-50 text-sky-700 ring-sky-200',
    confirmBtn: 'bg-navy-900 text-white hover:bg-navy-800 focus:ring-navy-500/30',
    destructive: false,
  },
  discard: {
    title: 'Discard Changes?',
    message:
      'You have unsaved changes. Are you sure you want to leave without saving?',
    cancelLabel: 'Keep Editing',
    confirmLabel: 'Discard Changes',
    icon: AlertTriangle,
    iconBg: 'bg-amber-50 text-amber-700 ring-amber-200',
    confirmBtn: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500/30',
    destructive: true,
  },
};

const TOAST_STYLES = {
  success: {
    defaultTitle: 'Success!',
    icon: CheckCircle2,
    wrap: 'border-emerald-200 bg-white text-navy-900',
    iconClass: 'text-emerald-600',
    accent: 'bg-emerald-500',
  },
  error: {
    defaultTitle: 'Something Went Wrong',
    icon: XCircle,
    wrap: 'border-rose-200 bg-white text-navy-900',
    iconClass: 'text-rose-600',
    accent: 'bg-rose-500',
  },
  warning: {
    defaultTitle: 'Please Check',
    icon: AlertTriangle,
    wrap: 'border-amber-200 bg-white text-navy-900',
    iconClass: 'text-amber-600',
    accent: 'bg-amber-500',
  },
  info: {
    defaultTitle: 'Information',
    icon: Info,
    wrap: 'border-sky-200 bg-white text-navy-900',
    iconClass: 'text-sky-600',
    accent: 'bg-sky-500',
  },
};

export function DialogProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [dialogError, setDialogError] = useState('');
  const [toasts, setToasts] = useState([]);

  const cancelBtnRef = useRef(null);
  const confirmBtnRef = useRef(null);
  const dialogBoxRef = useRef(null);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showAlert = useCallback(
    ({ type = 'info', title, message, duration = 4500 }) => {
      const style = TOAST_STYLES[type] || TOAST_STYLES.info;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [
        ...prev.slice(-3),
        {
          id,
          type,
          title: title || style.defaultTitle,
          message: message || '',
        },
      ]);
      if (duration > 0) {
        setTimeout(() => dismissToast(id), duration);
      }
      return id;
    },
    [dismissToast]
  );

  const showSuccess = useCallback(
    (message = 'Your changes have been saved successfully.', title = 'Success!') =>
      showAlert({ type: 'success', title, message }),
    [showAlert]
  );

  const showError = useCallback(
    (
      message = "We couldn't complete your request. Please try again.",
      title = 'Something Went Wrong'
    ) => showAlert({ type: 'error', title, message, duration: 6000 }),
    [showAlert]
  );

  const showWarning = useCallback(
    (
      message = 'Please review the information before continuing.',
      title = 'Please Check'
    ) => showAlert({ type: 'warning', title, message }),
    [showAlert]
  );

  const showInfo = useCallback(
    (message, title = 'Information') =>
      showAlert({ type: 'info', title, message }),
    [showAlert]
  );

  /**
   * Opens a confirmation dialog.
   * - If `onConfirm` is provided, runs it with a loading spinner; keeps the dialog
   *   open with an inline error if it throws or returns `{ error }`.
   * - Returns a Promise<boolean> resolving to true if confirmed & succeeded, false if cancelled.
   */
  const confirm = useCallback((options = {}) => {
    return new Promise((resolve) => {
      const preset = CONFIRM_PRESETS[options.variant] || CONFIRM_PRESETS.save;
      setDialogError('');
      setProcessing(false);
      setDialog({
        ...preset,
        ...options,
        resolve,
      });
    });
  }, []);

  const handleCancel = useCallback(() => {
    if (processing) return;
    setDialog((current) => {
      if (current?.resolve) current.resolve(false);
      return null;
    });
    setDialogError('');
  }, [processing]);

  const handleConfirm = useCallback(async () => {
    if (!dialog || processing) return;

    if (typeof dialog.onConfirm === 'function') {
      setProcessing(true);
      setDialogError('');
      try {
        const result = await dialog.onConfirm();
        if (result && typeof result === 'object' && result.error) {
          setDialogError(String(result.error));
          setProcessing(false);
          return;
        }
        setProcessing(false);
        const resFn = dialog.resolve;
        setDialog(null);
        if (resFn) resFn(true);
      } catch (err) {
        setDialogError(
          err?.message || "We couldn't complete your request. Please try again."
        );
        setProcessing(false);
      }
      return;
    }

    const resFn = dialog.resolve;
    setDialog(null);
    if (resFn) resFn(true);
  }, [dialog, processing]);

  // Focus management & Escape / Tab focus trap
  useEffect(() => {
    if (!dialog) return undefined;

    // Never auto-focus destructive button; focus Cancel for safety
    const targetBtn = dialog.destructive
      ? cancelBtnRef.current
      : confirmBtnRef.current;
    targetBtn?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !processing) {
        e.preventDefault();
        handleCancel();
      } else if (e.key === 'Tab' && dialogBoxRef.current) {
        const focusables = dialogBoxRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [dialog, processing, handleCancel]);

  const value = useMemo(
    () => ({
      confirm,
      showAlert,
      showSuccess,
      showError,
      showWarning,
      showInfo,
    }),
    [confirm, showAlert, showSuccess, showError, showWarning, showInfo]
  );

  const Icon = dialog?.icon || Info;

  return (
    <DialogContext.Provider value={value}>
      {children}

      {/* Global Confirmation Dialog */}
      {dialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs transition-opacity"
          role="dialog"
          aria-modal="true"
          aria-labelledby="global-confirm-title"
          aria-describedby="global-confirm-desc"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !processing) {
              handleCancel();
            }
          }}
        >
          <div
            ref={dialogBoxRef}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${dialog.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2
                  id="global-confirm-title"
                  className="text-base font-bold text-navy-900"
                >
                  {dialog.title}
                </h2>
                <p
                  id="global-confirm-desc"
                  className="mt-1.5 text-sm leading-relaxed text-slate-600 break-words"
                >
                  {dialog.message}
                </p>
              </div>
            </div>

            {dialogError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {dialogError}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                ref={cancelBtnRef}
                type="button"
                disabled={processing}
                onClick={handleCancel}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-500/20 disabled:opacity-50 sm:w-auto cursor-pointer"
              >
                {dialog.cancelLabel}
              </button>
              <button
                ref={confirmBtnRef}
                type="button"
                disabled={processing}
                onClick={handleConfirm}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-xs transition-colors focus:outline-none focus:ring-2 disabled:opacity-60 sm:w-auto cursor-pointer ${dialog.confirmBtn}`}
              >
                {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                {processing ? 'Processing...' : dialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Alert / Toast Stack */}
      {toasts.length > 0 && (
        <div
          className="pointer-events-none fixed right-3 top-3 z-[110] flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-2.5 sm:right-5 sm:top-5"
          aria-live="polite"
        >
          {toasts.map((toast) => {
            const st = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
            const ToastIcon = st.icon;
            return (
              <div
                key={toast.id}
                className={`pointer-events-auto relative overflow-hidden rounded-xl border p-3.5 shadow-lg ${st.wrap}`}
              >
                <div
                  className={`absolute inset-y-0 left-0 w-1 ${st.accent}`}
                />
                <div className="flex items-start gap-3 pl-1.5">
                  <ToastIcon
                    className={`mt-0.5 h-5 w-5 shrink-0 ${st.iconClass}`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-navy-900">
                      {toast.title}
                    </p>
                    {toast.message && (
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600 break-words">
                        {toast.message}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissToast(toast.id)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                    aria-label="Close alert"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error('useDialog must be used within DialogProvider');
  }
  return ctx;
}
