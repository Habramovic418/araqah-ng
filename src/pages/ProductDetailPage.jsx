import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Minus, Plus, Star, Truck, ShieldCheck, Check, ChevronRight, Loader2 } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { formatNGN, formatDate } from '../lib/format.js';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);

  // Review form
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const { user } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    setLoading(true);
    setError('');
    setActiveImage(0);
    setQty(1);
    apiFetch(`/api/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setReviews(res.reviews || []);
        setRelated(res.related || []);
        setSelectedSize(res.product.sizes?.[0] || 'One Size');
        setSelectedColor(res.product.colors?.[0]?.name || '');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (user?.name) setAuthorName(user.name);
  }, [user]);

  const handleAddToBag = () => {
    if (!product || product.stock <= 0) return;
    addItem(product, { size: selectedSize, color: selectedColor, quantity: qty });
    showToast(`${product.name} added to your bag.`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await apiFetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: { author_name: authorName, rating, title: reviewTitle, comment },
      });
      setReviews(res.reviews || []);
      setProduct((prev) => ({
        ...prev,
        rating_avg: res.rating_avg,
        rating_count: res.rating_count,
      }));
      setReviewTitle('');
      setComment('');
      showToast('Thank you for sharing your review.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
        <div className="lg:col-span-6 aspect-[3/4] bg-[#ECE5D9]" />
        <div className="lg:col-span-6 space-y-5 pt-6">
          <div className="h-4 w-32 bg-[#ECE5D9]" />
          <div className="h-12 w-3/4 bg-[#ECE5D9]" />
          <div className="h-6 w-40 bg-[#ECE5D9]" />
          <div className="h-24 w-full bg-[#ECE5D9]" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-28 text-center">
        <h1 className="font-serif text-4xl text-[#171513] mb-3">Piece Not Found</h1>
        <p className="text-sm text-[#7D7367] mb-7">{error || 'This piece may have moved or sold out.'}</p>
        <Link
          to="/shop"
          className="px-7 py-3 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const saved = isSaved(product.id);
  const images = product.images?.length ? product.images : ['/images/prod-abaya-sand.jpg'];
  const noteEntries = Object.entries(product.notes || {});
  const outOfStock = product.stock <= 0;

  return (
    <div className="bg-[#FAF8F4]">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <nav className="flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-[#8A7E70]">
          <Link to="/" className="hover:text-[#171513]">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to={`/shop?category=${product.category_slug}`} className="hover:text-[#171513]">
            {product.category_name}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[#171513] truncate">{product.name}</span>
        </nav>
      </div>

      {/* Product Main */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[3/4] bg-[#F2EDE4] overflow-hidden">
              <img
                src={images[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover object-top"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 bg-[#FAF8F4]/92 text-[#171513] border border-[#E3DBCE] px-3 py-1 text-[10px] font-medium tracking-[0.16em] uppercase">
                  {product.badge}
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, i) => (
                  <button
                    key={img + i}
                    onClick={() => setActiveImage(i)}
                    className={`w-20 aspect-[3/4] overflow-hidden border transition-colors ${
                      i === activeImage ? 'border-[#171513]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover object-top" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info column */}
          <div className="lg:col-span-6 lg:py-2 space-y-6">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#A07D4F] mb-2">
                {product.category_name} · SKU {product.sku}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#171513] leading-tight font-normal">
                {product.name}
              </h1>
              {product.subtitle && (
                <p className="text-sm text-[#7D7367] mt-1.5">{product.subtitle}</p>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-4">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-medium text-[#171513]">{formatNGN(product.price_ngn)}</span>
                  {product.compare_at_ngn && product.compare_at_ngn > product.price_ngn && (
                    <span className="text-sm text-[#9C9082] line-through">
                      {formatNGN(product.compare_at_ngn)}
                    </span>
                  )}
                </div>
                {product.rating_count > 0 && (
                  <a href="#reviews" className="inline-flex items-center gap-1.5 text-xs text-[#6F665B] hover:text-[#171513]">
                    <Star className="w-3.5 h-3.5 fill-[#A07D4F] text-[#A07D4F]" />
                    <span className="font-medium text-[#171513]">{Number(product.rating_avg).toFixed(1)}</span>
                    <span>({product.rating_count} reviews)</span>
                  </a>
                )}
              </div>
            </div>

            <p className="text-sm sm:text-[15px] text-[#4C453D] leading-relaxed border-t border-[#EAE2D5] pt-6">
              {product.description}
            </p>

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div>
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#6F665B] mb-2.5">
                  Shade / Edition: <strong className="text-[#171513]">{selectedColor}</strong>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 border text-xs transition-colors ${
                        selectedColor === c.name
                          ? 'border-[#171513] bg-white text-[#171513]'
                          : 'border-[#DDD4C6] text-[#6F665B] hover:border-[#171513]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div>
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#6F665B] mb-2.5">
                  Size / Volume
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`min-w-[52px] px-4 py-2.5 border text-xs font-medium tracking-wider transition-colors ${
                        selectedSize === s
                          ? 'bg-[#171513] text-[#FAF8F4] border-[#171513]'
                          : 'bg-white text-[#3A342E] border-[#DDD4C6] hover:border-[#171513]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stock notice */}
            <p className={`text-xs ${outOfStock ? 'text-rose-700' : product.stock <= 8 ? 'text-amber-700' : 'text-emerald-800'}`}>
              {outOfStock
                ? 'Currently sold out — join the private list for restocks.'
                : product.stock <= 8
                ? `Only ${product.stock} pieces remaining in our Lagos atelier.`
                : `In stock — ready for dispatch (${product.stock} available).`}
            </p>

            {/* Qty + Add + Wishlist */}
            <div className="flex flex-wrap items-stretch gap-3 pt-1">
              <div className="inline-flex items-center border border-[#DDD4C6] bg-white">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-11 h-12 flex items-center justify-center hover:bg-[#F2EDE4]"
                  aria-label="Decrease"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(Math.max(1, product.stock), qty + 1))}
                  className="w-11 h-12 flex items-center justify-center hover:bg-[#F2EDE4]"
                  aria-label="Increase"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={handleAddToBag}
                disabled={outOfStock}
                className="flex-1 min-w-[200px] h-12 bg-[#171513] text-[#FAF8F4] text-xs font-medium tracking-[0.18em] uppercase hover:bg-[#A07D4F] transition-colors disabled:opacity-50"
              >
                {outOfStock ? 'Sold Out' : `Add to Bag · ${formatNGN(product.price_ngn * qty)}`}
              </button>

              <button
                onClick={() => toggle(product)}
                aria-label="Toggle wishlist"
                className={`w-12 h-12 border flex items-center justify-center transition-colors ${
                  saved
                    ? 'bg-[#171513] border-[#171513] text-[#FAF8F4]'
                    : 'bg-white border-[#DDD4C6] text-[#171513] hover:border-[#171513]'
                }`}
              >
                <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Shipping assurances */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#5E564C]">
              <div className="flex items-center gap-2.5 bg-[#F2EDE4]/70 px-4 py-3 border border-[#E6DED1]">
                <Truck className="w-4 h-4 text-[#A07D4F] shrink-0" />
                <span>Free delivery on orders ₦250,000+</span>
              </div>
              <div className="flex items-center gap-2.5 bg-[#F2EDE4]/70 px-4 py-3 border border-[#E6DED1]">
                <ShieldCheck className="w-4 h-4 text-[#A07D4F] shrink-0" />
                <span>Paystack Card, Transfer &amp; USSD</span>
              </div>
            </div>

            {/* Details & Notes */}
            {product.details?.length > 0 && (
              <div className="border-t border-[#EAE2D5] pt-6 space-y-3">
                <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#171513]">
                  Craft &amp; Details
                </h3>
                <ul className="space-y-2">
                  {product.details.map((d) => (
                    <li key={d} className="flex items-start gap-2.5 text-sm text-[#4C453D]">
                      <Check className="w-4 h-4 text-[#A07D4F] shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {noteEntries.length > 0 && (
              <div className="border-t border-[#EAE2D5] pt-6 space-y-3">
                <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#171513]">
                  Notes &amp; Specifications
                </h3>
                <dl className="divide-y divide-[#EAE2D5] text-sm">
                  {noteEntries.map(([k, v]) => (
                    <div key={k} className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-[11px] uppercase tracking-[0.14em] text-[#8A7E70]">{k}</dt>
                      <dd className="text-[#171513] sm:text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="border-t border-[#E3DBCE] bg-[#F2EDE4]/50 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#A07D4F] mb-2">Client Reviews</p>
              <h2 className="font-serif text-4xl text-[#171513]">Share Your Impression</h2>
            </div>

            <form onSubmit={handleReviewSubmit} className="bg-white border border-[#E3DBCE] p-6 space-y-4">
              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-2">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? 'fill-[#A07D4F] text-[#A07D4F]' : 'text-[#DDD4C6]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Halima O."
                  className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Headline</label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Stunning quality & packaging"
                  className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Review</label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell other clients about the fabric, fit, or longevity..."
                  className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submittingReview && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Review
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {reviews.length === 0 ? (
              <div className="bg-white/70 border border-[#E6DED1] p-10 text-center text-sm text-[#7D7367]">
                No reviews yet. Be the first to share your thoughts on {product.name}.
              </div>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="bg-white border border-[#E6DED1] p-6 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < r.rating ? 'fill-[#A07D4F] text-[#A07D4F]' : 'text-[#DDD4C6]'
                            }`}
                          />
                        ))}
                      </div>
                      {r.verified ? (
                        <span className="text-[10px] tracking-[0.12em] uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                          Verified
                        </span>
                      ) : null}
                    </div>
                    <span className="text-xs text-[#9C9082]">{formatDate(r.created_at)}</span>
                  </div>
                  {r.title && <h4 className="font-serif text-xl text-[#171513]">{r.title}</h4>}
                  <p className="text-sm text-[#4C453D] leading-relaxed">{r.comment}</p>
                  <p className="text-xs font-medium tracking-wider uppercase text-[#8A7E70] pt-1">— {r.author_name}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="mb-10">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#A07D4F] mb-2">Complete the Edit</p>
            <h2 className="font-serif text-4xl text-[#171513]">You May Also Love</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
