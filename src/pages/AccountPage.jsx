import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Heart, User as UserIcon, LogOut, ShieldCheck, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { apiFetch } from '../lib/api.js';
import { formatNGN, formatDate, ORDER_STATUS_META } from '../lib/format.js';
import { NIGERIAN_STATES } from '../lib/states.js';
import ProductCard from '../components/ProductCard.jsx';

export default function AccountPage() {
  const { user, isAdmin, loading, logout, updateProfile, openAuthModal } = useAuth();
  const { items: wishlist } = useWishlist();
  const { showToast } = useToast();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    default_state: 'Lagos',
    default_city: '',
    default_address: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        default_state: user.default_state || 'Lagos',
        default_city: user.default_city || '',
        default_address: user.default_address || '',
      });
      setLoadingOrders(true);
      apiFetch('/api/orders/my')
        .then((res) => setOrders(res.orders || []))
        .finally(() => setLoadingOrders(false));
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      showToast('Profile details updated.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-28 text-center text-sm text-[#7D7367]">Loading account...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-28 text-center space-y-5">
        <p className="text-[11px] tracking-[0.22em] uppercase text-[#A07D4F]">Client Account</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#171513] font-normal">Your araqah.ng Profile</h1>
        <p className="text-sm text-[#6F665B]">
          Sign in to track nationwide deliveries, access your saved wishlist, and check out effortlessly.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            onClick={() => openAuthModal('login')}
            className="px-8 py-3.5 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => openAuthModal('register')}
            className="px-8 py-3.5 border border-[#171513] text-[#171513] text-xs tracking-[0.16em] uppercase hover:bg-[#171513] hover:text-[#FAF8F4] transition-colors"
          >
            Create Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] min-h-screen py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E3DBCE]">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#A07D4F] mb-1">Welcome Back</p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#171513] font-normal">{user.name}</h1>
            <p className="text-xs text-[#7D7367] mt-1">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                to="/admin"
                className="px-4 py-2.5 bg-[#171513] text-[#FAF8F4] text-[11px] tracking-[0.14em] uppercase inline-flex items-center gap-1.5 hover:bg-[#A07D4F] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Studio
              </Link>
            )}
            <button
              onClick={logout}
              className="px-4 py-2.5 border border-[#DDD4C6] text-[11px] tracking-[0.14em] uppercase text-[#5E564C] hover:border-[#171513] hover:text-[#171513] inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-6 border-b border-[#EAE2D5] mb-8 overflow-x-auto">
          {[
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
            { id: 'profile', label: 'Saved Details', icon: UserIcon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`py-4 text-xs tracking-[0.14em] uppercase inline-flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
                tab === id
                  ? 'border-[#171513] text-[#171513] font-semibold'
                  : 'border-transparent text-[#8A7E70] hover:text-[#171513]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {/* Orders */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {loadingOrders ? (
              <p className="text-sm text-[#7D7367]">Loading orders...</p>
            ) : orders.length === 0 ? (
              <div className="bg-white border border-[#E3DBCE] p-12 text-center space-y-3">
                <p className="font-serif text-2xl text-[#171513]">No orders placed yet</p>
                <p className="text-sm text-[#7D7367]">Your future araqah.ng purchases will appear here.</p>
                <Link
                  to="/shop"
                  className="inline-block mt-2 px-7 py-3 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F]"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const meta = ORDER_STATUS_META[order.order_status] || ORDER_STATUS_META.processing;
                return (
                  <div key={order.id} className="bg-white border border-[#E3DBCE] p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFE8DC]">
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#171513]">{order.order_number}</p>
                        <p className="text-xs text-[#7D7367]">{formatDate(order.created_at)} · {order.shipping_city}, {order.shipping_state}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-1 text-[10px] tracking-[0.12em] uppercase border ${meta.className}`}>
                          {meta.label}
                        </span>
                        <span className="font-serif text-2xl text-[#171513]">{formatNGN(order.total_ngn)}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-4 items-center justify-between">
                      <div className="flex -space-x-2">
                        {order.items?.slice(0, 4).map((item) => (
                          <img
                            key={item.id}
                            src={item.product_image || '/images/prod-abaya-sand.jpg'}
                            alt={item.product_name}
                            className="w-12 h-16 object-cover object-top border-2 border-white bg-[#F2EDE4]"
                          />
                        ))}
                      </div>
                      <Link
                        to={`/order/${order.order_number}`}
                        className="text-xs tracking-[0.14em] uppercase underline underline-offset-4 hover:text-[#A07D4F]"
                      >
                        View Receipt &amp; Tracking
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Wishlist */}
        {tab === 'wishlist' && (
          wishlist.length === 0 ? (
            <div className="bg-white border border-[#E3DBCE] p-12 text-center space-y-3">
              <p className="font-serif text-2xl text-[#171513]">Your wishlist is empty</p>
              <p className="text-sm text-[#7D7367]">Tap the heart icon on any piece to save it for later.</p>
              <Link
                to="/shop"
                className="inline-block mt-2 px-7 py-3 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {wishlist.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )
        )}

        {/* Profile */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="max-w-2xl bg-white border border-[#E3DBCE] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#171513]">Saved Shipping Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Default State</label>
                <select
                  value={form.default_state}
                  onChange={(e) => setForm({ ...form, default_state: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                >
                  {NIGERIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">City / LGA</label>
                <input
                  value={form.default_city}
                  onChange={(e) => setForm({ ...form, default_city: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">Street Address</label>
                <input
                  value={form.default_address}
                  onChange={(e) => setForm({ ...form, default_address: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors inline-flex items-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
