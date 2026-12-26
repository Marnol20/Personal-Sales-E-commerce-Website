import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useDialog } from '../context/DialogContext';
import { formatPrice } from './ProductCard';

export default function CartDrawer({ onCheckout }) {
  const { confirm, showInfo } = useDialog();
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    subtotal,
    total,
    hasUnpricedItems,
  } = useCart();

  if (!isCartOpen) return null;

  const handleProceedToCheckout = () => {
    const summaryText = items
      .map(
        (item) =>
          `${item.name} (${item.variant}) x${item.quantity}${
            item.price !== null ? ` — ${formatPrice(item.price * item.quantity)}` : ''
          }`
      )
      .join(', ');

    closeCart();
    if (onCheckout) {
      onCheckout({
        id: 'cart-checkout',
        name: `Cart Order Inquiry (${totalItems} item${totalItems === 1 ? '' : 's'}): ${summaryText}`,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-navy-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={closeCart} />

      {/* Drawer Panel */}
      <aside className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#F7FAFC] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-navy-900" />
            <h2 className="text-base font-bold text-navy-900">
              Shopping Cart ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <ShoppingCart className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-navy-900">
                Your cart is empty
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Browse our catalog and add items to your cart.
              </p>
              <Link
                to="/products"
                onClick={closeCart}
                className="mt-5 rounded-lg bg-navy-800 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-700"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <Link
                    to={`/products/${item.productId}`}
                    onClick={closeCart}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${item.productId}`}
                        onClick={closeCart}
                        className="text-sm font-semibold text-navy-900 hover:text-navy-600 line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await confirm({
                            variant: 'delete',
                            title: 'Remove Item from Cart?',
                            message: `Are you sure you want to remove "${item.name}" from your shopping cart?`,
                            confirmLabel: 'Yes, Remove',
                          });
                          if (ok) {
                            removeItem(item.key);
                            showInfo(`Removed "${item.name}" from your cart.`);
                          }
                        }}
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Variant: <span className="font-medium text-slate-700">{item.variant}</span>
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      {/* Quantity Selector */}
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, -1)}
                          className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[2rem] text-center text-xs font-semibold text-navy-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, 1)}
                          className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-xs font-semibold text-navy-900">
                        {item.price !== null
                          ? formatPrice(item.price * item.quantity)
                          : 'Price upon inquiry'}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals & Actions */}
        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-[#F7FAFC] px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-navy-900">
                  {subtotal > 0 ? formatPrice(subtotal) : 'Upon inquiry'}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-base font-bold text-navy-900">
                <span>Total</span>
                <span>
                  {total > 0 ? formatPrice(total) : 'Upon inquiry'}
                </span>
              </div>
              {hasUnpricedItems && (
                <p className="text-[11px] text-slate-500">
                  Some items are marked &ldquo;Price upon inquiry&rdquo; and will be
                  quoted upon checkout inquiry.
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full rounded-lg bg-navy-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={closeCart}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                Continue Shopping
              </button>
              {typeof clearCart === 'function' && (
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await confirm({
                      variant: 'delete',
                      title: 'Clear Shopping Cart?',
                      message:
                        'This will remove all items from your shopping cart. Are you sure you want to continue?',
                      confirmLabel: 'Yes, Clear Cart',
                    });
                    if (ok) {
                      clearCart();
                      showInfo('Your shopping cart has been cleared.');
                    }
                  }}
                  className="w-full rounded-lg py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 cursor-pointer"
                >
                  Clear Cart
                </button>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
