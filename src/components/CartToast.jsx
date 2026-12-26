import { CheckCircle2, ShoppingCart, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartToast() {
  const { toastMessage, dismissToast, openCart } = useCart();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg shadow-navy-900/10"
    >
      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-navy-900">{toastMessage}</p>
        <button
          type="button"
          onClick={() => {
            dismissToast();
            openCart();
          }}
          className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-navy-900 cursor-pointer"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          View Cart
        </button>
      </div>
      <button
        type="button"
        onClick={dismissToast}
        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
