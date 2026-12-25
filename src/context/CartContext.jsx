import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'araqah_cart_v1';

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const addItem = useCallback((product, options = {}) => {
    const size = options.size ?? product.sizes?.[0] ?? 'One Size';
    const color = options.color ?? product.colors?.[0]?.name ?? '';
    const quantity = Math.max(1, Number(options.quantity || 1));
    const key = `${product.id}__${size}__${color}`;

    setItems((prev) => {
      const idx = prev.findIndex((item) => item.key === key);
      if (idx >= 0) {
        const next = [...prev];
        const newQty = Math.min(product.stock || 99, next[idx].quantity + quantity);
        next[idx] = { ...next[idx], quantity: newQty };
        return next;
      }
      return [
        ...prev,
        {
          key,
          product_id: product.id,
          slug: product.slug,
          name: product.name,
          image: product.images?.[0] || '/images/prod-abaya-sand.jpg',
          price_ngn: product.price_ngn,
          max_stock: product.stock || 20,
          size,
          color,
          quantity: Math.min(product.stock || 20, quantity),
        },
      ];
    });

    if (options.openDrawer !== false) {
      setDrawerOpen(true);
    }
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(item.max_stock || 99, quantity) } : item
      )
    );
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price_ngn * i.quantity, 0);
    return { count, subtotal };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        count: totals.count,
        subtotal: totals.subtotal,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
