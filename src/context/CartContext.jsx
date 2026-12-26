import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'cebu_hiq_cart_v1';

const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isProductUnavailable(product) {
  if (!product) return true;
  const status = String(product.availability || '').toLowerCase();
  return (
    status.includes('out of stock') ||
    status.includes('unavailable') ||
    status.includes('not available')
  );
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(''), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = (product, variant = 'Standard', quantity = 1) => {
    if (!product || isProductUnavailable(product)) {
      return false;
    }

    const safeQty = Math.max(1, Number(quantity) || 1);
    const normalizedVariant = variant || 'Standard';
    const key = `${product.id}__${normalizedVariant}`;

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + safeQty }
            : item
        );
      }

      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          image: product.image,
          variant: normalizedVariant,
          price:
            product.price !== null &&
            product.price !== undefined &&
            !Number.isNaN(Number(product.price))
              ? Number(product.price)
              : null,
          quantity: safeQty,
        },
      ];
    });

    setToastMessage('Product successfully added to your cart!');
    return true;
  };

  const updateQuantity = (key, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const hasUnpricedItems = items.some((item) => item.price === null);
    const subtotal = items.reduce(
      (sum, item) => sum + (item.price ? item.price * item.quantity : 0),
      0
    );
    return {
      totalItems,
      subtotal,
      total: subtotal,
      hasUnpricedItems,
    };
  }, [items]);

  const value = {
    items,
    isCartOpen,
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    toastMessage,
    dismissToast: () => setToastMessage(''),
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    ...summary,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
