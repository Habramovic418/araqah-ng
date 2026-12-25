import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Star } from 'lucide-react';
import { formatNGN } from '../lib/format.js';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const { showToast } = useToast();
  const saved = isSaved(product.id);
  const img = product.images?.[0] || '/images/prod-abaya-sand.jpg';
  const outOfStock = product.stock <= 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem(product, { quantity: 1 });
    showToast(`${product.name} added to bag.`);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product);
  };

  return (
    <Link to={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F2EDE4] mb-4">
        <img
          src={img}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {outOfStock ? (
            <span className="bg-[#171513]/85 text-[#FAF8F4] text-[10px] tracking-[0.14em] uppercase px-2.5 py-1">
              Sold Out
            </span>
          ) : product.badge ? (
            <span className="bg-[#FAF8F4]/92 backdrop-blur-sm text-[#171513] text-[10px] font-medium tracking-[0.14em] uppercase px-2.5 py-1 border border-[#E3DBCE]">
              {product.badge}
            </span>
          ) : null}
        </div>

        {/* Wishlist heart */}
        <button
          onClick={handleWishlist}
          aria-label="Save to wishlist"
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-all ${
            saved
              ? 'bg-[#171513] text-[#FAF8F4]'
              : 'bg-[#FAF8F4]/85 text-[#171513] hover:bg-[#171513] hover:text-[#FAF8F4]'
          }`}
        >
          <Heart className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} strokeWidth={1.7} />
        </button>

        {/* Quick add bar */}
        {!outOfStock && (
          <button
            onClick={handleQuickAdd}
            className="absolute inset-x-3 bottom-3 bg-[#FAF8F4]/95 hover:bg-[#171513] text-[#171513] hover:text-[#FAF8F4] backdrop-blur-sm border border-[#E3DBCE] hover:border-[#171513] py-2.5 text-[11px] font-medium tracking-[0.14em] uppercase flex items-center justify-center gap-1.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
          >
            <Plus className="w-3.5 h-3.5" />
            Quick Add
          </button>
        )}
      </div>

      {/* Meta */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.1em] uppercase text-[#8A7E70]">
          <span className="truncate">{product.category_name}</span>
          {product.rating_count > 0 && (
            <span className="inline-flex items-center gap-1 shrink-0 text-[#6F665B]">
              <Star className="w-3 h-3 fill-[#A07D4F] text-[#A07D4F]" />
              {Number(product.rating_avg).toFixed(1)}
            </span>
          )}
        </div>
        <h3 className="font-serif text-[20px] leading-tight text-[#171513] group-hover:text-[#A07D4F] transition-colors">
          {product.name}
        </h3>
        {product.subtitle && (
          <p className="text-xs text-[#7D7367] truncate">{product.subtitle}</p>
        )}
        <div className="flex items-center gap-2 pt-0.5">
          <span className="text-sm font-medium text-[#171513]">{formatNGN(product.price_ngn)}</span>
          {product.compare_at_ngn && product.compare_at_ngn > product.price_ngn && (
            <span className="text-xs text-[#9C9082] line-through">{formatNGN(product.compare_at_ngn)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
