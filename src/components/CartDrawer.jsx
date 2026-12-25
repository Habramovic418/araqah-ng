import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatNGN } from '../lib/format.js';
import { FREE_DELIVERY_THRESHOLD } from '../lib/states.js';

export default function CartDrawer() {
  const { items, subtotal, count, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-[#171513]/45 backdrop-blur-[2px] transition-opacity"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-[#FAF8F4] h-full flex flex-col shadow-2xl border-l border-[#E3DBCE] animate-slide-in-right">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#EAE2D5] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#171513]">Shopping Bag</h2>
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#7D7367] mt-0.5">
              {count} {count === 1 ? 'piece' : 'pieces'}
            </p>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-2 text-[#6F665B] hover:text-[#171513] transition-colors"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free delivery meter */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-[#F2EDE4] border-b border-[#E3DBCE]">
            <div className="flex items-center gap-2 text-xs text-[#3A342E] mb-2">
              <Truck className="w-3.5 h-3.5 text-[#A07D4F] shrink-0" />
              {remaining > 0 ? (
                <span>
                  Add <strong>{formatNGN(remaining)}</strong> more for complimentary nationwide delivery
                </span>
              ) : (
                <span className="font-medium text-[#171513]">
                  You&apos;ve unlocked complimentary standard delivery across Nigeria.
                </span>
              )}
            </div>
            <div className="h-1 w-full bg-[#DDD4C6] overflow-hidden">
              <div
                className="h-full bg-[#A07D4F] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 scrollbar-thin">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F2EDE4] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#A07D4F]" strokeWidth={1.5} />
              </div>
              <p className="font-serif text-2xl text-[#171513] mb-2">Your bag is empty</p>
              <p className="text-sm text-[#7D7367] max-w-xs mb-6">
                Explore modest wear silhouettes, artisan oud extraits, and home rituals crafted in Lagos.
              </p>
              <Link
                to="/shop"
                onClick={() => setDrawerOpen(false)}
                className="px-7 py-3 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="flex gap-4 pb-5 border-b border-[#EAE2D5] last:border-b-0">
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className="w-20 h-26 bg-[#F2EDE4] shrink-0 overflow-hidden"
                >
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover object-top" />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="font-serif text-lg leading-tight text-[#171513] hover:text-[#A07D4F] truncate"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeItem(item.key)}
                        className="text-[#9C9082] hover:text-rose-700 transition-colors p-0.5"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#7D7367] mt-1 tracking-wide">
                      {[item.color, item.size].filter(Boolean).join(' · ')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#DDD4C6] bg-white">
                      <button
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#F2EDE4] text-[#171513]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#F2EDE4] text-[#171513]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-medium text-[#171513]">
                      {formatNGN(item.price_ngn * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E3DBCE] bg-[#FAF8F4] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.14em] uppercase text-[#6F665B]">Subtotal</span>
              <span className="font-serif text-2xl font-medium text-[#171513]">{formatNGN(subtotal)}</span>
            </div>
            <p className="text-[11px] text-[#8A7E70]">
              Delivery fee and promo codes calculated at checkout. Securely processed in NGN (₦).
            </p>
            <button
              onClick={() => {
                setDrawerOpen(false);
                navigate('/checkout');
              }}
              className="w-full py-3.5 bg-[#171513] text-[#FAF8F4] text-xs font-medium tracking-[0.18em] uppercase hover:bg-[#A07D4F] transition-colors"
            >
              Proceed to Checkout
            </button>
            <button
              onClick={() => setDrawerOpen(false)}
              className="w-full py-2 text-[11px] tracking-[0.14em] uppercase text-[#6F665B] hover:text-[#171513] transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
