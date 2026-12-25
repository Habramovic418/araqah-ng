import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import ProductCard from '../components/ProductCard.jsx';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeCategory = searchParams.get('category') || 'all';
  const activeQuery = searchParams.get('q') || '';
  const activeSort = searchParams.get('sort') || 'featured';
  const [searchInput, setSearchInput] = useState(activeQuery);
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    setSearchInput(activeQuery);
  }, [activeQuery]);

  useEffect(() => {
    apiFetch('/api/categories').then((res) => setCategories(res.categories || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory && activeCategory !== 'all') params.set('category', activeCategory);
    if (activeQuery) params.set('q', activeQuery);
    if (activeSort) params.set('sort', activeSort);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (inStockOnly) params.set('inStock', '1');

    apiFetch(`/api/products?${params.toString()}`)
      .then((res) => setProducts(res.products || []))
      .finally(() => setLoading(false));
  }, [activeCategory, activeQuery, activeSort, maxPrice, inStockOnly]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'all') next.delete(key);
    else next.set(key, val);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('q', searchInput.trim());
  };

  const clearFilters = () => {
    setSearchParams({});
    setSearchInput('');
    setMaxPrice('');
    setInStockOnly(false);
  };

  const currentCat = categories.find((c) => c.slug === activeCategory);

  return (
    <div className="bg-[#FAF8F4] min-h-screen">
      {/* Header banner */}
      <div className="border-b border-[#E3DBCE] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 text-center">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#A07D4F] mb-2">
            araqah.ng Collection
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl text-[#171513] font-normal">
            {activeQuery
              ? `Results for "${activeQuery}"`
              : currentCat
              ? currentCat.name
              : 'All Pieces'}
          </h1>
          <p className="text-sm text-[#6F665B] max-w-xl mx-auto mt-3 leading-relaxed">
            {currentCat
              ? currentCat.description
              : 'Timeless silhouettes, small-batch oud extraits, and artisanal lifestyle objects tailored for effortless Nigerian elegance.'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Top toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#EAE2D5]">
          {/* Category pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            <button
              onClick={() => updateParam('category', 'all')}
              className={`px-4 py-2 text-[11px] tracking-[0.14em] uppercase whitespace-nowrap border transition-colors ${
                activeCategory === 'all'
                  ? 'bg-[#171513] text-[#FAF8F4] border-[#171513]'
                  : 'bg-transparent text-[#3A342E] border-[#DDD4C6] hover:border-[#171513]'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => updateParam('category', cat.slug)}
                className={`px-4 py-2 text-[11px] tracking-[0.14em] uppercase whitespace-nowrap border transition-colors ${
                  activeCategory === cat.slug
                    ? 'bg-[#171513] text-[#FAF8F4] border-[#171513]'
                    : 'bg-transparent text-[#3A342E] border-[#DDD4C6] hover:border-[#171513]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search + Sort + Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:flex-none">
              <Search className="w-3.5 h-3.5 text-[#8A7E70] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Filter by keyword..."
                className="w-full sm:w-48 pl-9 pr-3 py-2 bg-white border border-[#DDD4C6] text-xs outline-none focus:border-[#171513]"
              />
            </form>

            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="px-3.5 py-2 border border-[#DDD4C6] bg-white text-[11px] tracking-[0.12em] uppercase inline-flex items-center gap-1.5 hover:border-[#171513]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Refine
            </button>

            <select
              value={activeSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-3.5 py-2 border border-[#DDD4C6] bg-white text-xs outline-none focus:border-[#171513]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Expandable filter panel */}
        {filtersOpen && (
          <div className="bg-[#F2EDE4]/70 border-b border-[#E3DBCE] px-5 py-5 flex flex-wrap items-center gap-6 animate-fade-in">
            <div className="flex items-center gap-3">
              <span className="text-[11px] tracking-[0.14em] uppercase text-[#6F665B]">Max Price (₦)</span>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="px-3 py-1.5 bg-white border border-[#DDD4C6] text-xs outline-none"
              >
                <option value="">Any price</option>
                <option value="75000">Under ₦75,000</option>
                <option value="120000">Under ₦120,000</option>
                <option value="160000">Under ₦160,000</option>
              </select>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#3A342E] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#171513]"
              />
              In-stock only
            </label>
            <button
              onClick={clearFilters}
              className="ml-auto text-[11px] tracking-[0.12em] uppercase text-[#6F665B] hover:text-[#171513] inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Reset all
            </button>
          </div>
        )}

        {/* Count line */}
        <div className="flex items-center justify-between py-5 text-xs text-[#7D7367]">
          <span>
            Showing <strong className="text-[#171513]">{products.length}</strong>{' '}
            {products.length === 1 ? 'piece' : 'pieces'}
          </span>
          {(activeCategory !== 'all' || activeQuery || maxPrice || inStockOnly) && (
            <button onClick={clearFilters} className="underline underline-offset-4 hover:text-[#171513]">
              Clear active filters
            </button>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12 pb-20">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="space-y-3 animate-pulse">
                <div className="aspect-[3/4] bg-[#ECE5D9]" />
                <div className="h-3 w-20 bg-[#ECE5D9]" />
                <div className="h-5 w-44 bg-[#ECE5D9]" />
                <div className="h-4 w-24 bg-[#ECE5D9]" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-serif text-3xl text-[#171513] mb-2">No pieces matched your search</p>
            <p className="text-sm text-[#7D7367] mb-6">Try removing a filter or browsing all collections.</p>
            <button
              onClick={clearFilters}
              className="px-7 py-3 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors"
            >
              View All Pieces
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12 pb-24">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
