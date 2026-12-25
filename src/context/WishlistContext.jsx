import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    try {
      const data = await apiFetch('/api/wishlist');
      setItems(data.products || []);
    } catch {
      setItems([]);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isSaved = useCallback((productId) => items.some((p) => p.id === productId), [items]);

  const toggle = useCallback(
    async (product) => {
      if (!user) {
        showToast('Sign in to save pieces to your wishlist.', 'info');
        openAuthModal('login');
        return;
      }
      try {
        const res = await apiFetch('/api/wishlist/toggle', {
          method: 'POST',
          body: { product_id: product.id },
        });
        await refresh();
        showToast(res.saved ? `${product.name} saved to wishlist.` : `Removed from wishlist.`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [user, openAuthModal, refresh, showToast]
  );

  return (
    <WishlistContext.Provider value={{ items, isSaved, toggle, refresh }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
