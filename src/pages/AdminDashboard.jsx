import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Layers,
  Globe,
  Tag,
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowLeft,
  TrendingUp,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { apiFetch } from '../lib/api.js';
import { formatNGN, formatDate, ORDER_STATUS_META } from '../lib/format.js';
import { ImageUploadField, SiteContentTab, CategoriesTab, PromosTab } from '../components/AdminCmsTabs.jsx';

const IMAGE_PRESETS = [
  { label: 'Sand Silk Abaya', url: '/images/prod-abaya-sand.jpg' },
  { label: 'Ivory Gold Kaftan', url: '/images/prod-kaftan-ivory.jpg' },
  { label: 'Espresso Mens Kaftan', url: '/images/prod-agbada-espresso.jpg' },
  { label: 'Eko Nocturne Oud', url: '/images/prod-oud-lagos.jpg' },
  { label: 'Taif Rose EDP', url: '/images/prod-perfume-rose.jpg' },
  { label: 'Travertine Mabkhara', url: '/images/prod-burner.jpg' },
  { label: 'Editorial Campaign', url: '/images/hero-editorial.jpg' },
];

const EMPTY_PRODUCT = {
  name: '',
  subtitle: '',
  category_id: '',
  description: '',
  price_ngn: '',
  compare_at_ngn: '',
  stock: '15',
  sku: '',
  badge: '',
  sizes: 'S, M, L, XL',
  featured: false,
  image_url: '/images/prod-oud-lagos.jpg',
};

export default function AdminDashboard() {
  const { user, isAdmin, loading, login } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState('all');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [productSearch, setProductSearch] = useState('');

  // Product modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);

  // Admin login gate state
  const [adminEmail, setAdminEmail] = useState('admin@araqah.ng');
  const [adminPassword, setAdminPassword] = useState('Admin1234!');
  const [loginBusy, setLoginBusy] = useState(false);

  const loadData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [sRes, oRes, pRes, cRes, custRes] = await Promise.all([
        apiFetch('/api/admin/stats'),
        apiFetch(`/api/admin/orders${orderFilter !== 'all' ? `?status=${orderFilter}` : ''}`),
        apiFetch('/api/admin/products'),
        apiFetch('/api/categories'),
        apiFetch('/api/admin/customers'),
      ]);
      setStats(sRes);
      setOrders(oRes.orders || []);
      setProducts(pRes.products || []);
      setCategories(cRes.categories || []);
      setCustomers(custRes.customers || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [isAdmin, orderFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    try {
      const u = await login(adminEmail, adminPassword);
      if (u.role !== 'admin') {
        showToast('That account does not have admin privileges.', 'error');
      } else {
        showToast('Signed in to araqah.ng Admin Studio.');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { order_status: nextStatus },
      });
      showToast('Order status updated.');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PRODUCT, category_id: String(categories[0]?.id || 1) });
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      subtitle: p.subtitle || '',
      category_id: String(p.category_id),
      description: p.description || '',
      price_ngn: String(p.price_ngn),
      compare_at_ngn: p.compare_at_ngn ? String(p.compare_at_ngn) : '',
      stock: String(p.stock),
      sku: p.sku,
      badge: p.badge || '',
      sizes: (p.sizes || []).join(', '),
      featured: Boolean(p.featured),
      image_url: p.images?.[0] || '/images/prod-oud-lagos.jpg',
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      subtitle: form.subtitle,
      category_id: Number(form.category_id),
      description: form.description || 'Crafted by araqah.ng.',
      price_ngn: Number(form.price_ngn),
      compare_at_ngn: form.compare_at_ngn ? Number(form.compare_at_ngn) : null,
      stock: Number(form.stock || 0),
      sku: form.sku,
      badge: form.badge,
      sizes: form.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      featured: form.featured,
      images: [form.image_url],
    };

    try {
      if (editingId) {
        await apiFetch(`/api/admin/products/${editingId}`, { method: 'PUT', body: payload });
        showToast('Product updated.');
      } else {
        await apiFetch('/api/admin/products', { method: 'POST', body: payload });
        showToast('New product added to catalog.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (p) => {
    if (!window.confirm(`Delete "${p.name}" from the catalog?`)) return;
    try {
      await apiFetch(`/api/admin/products/${p.id}`, { method: 'DELETE' });
      showToast(`${p.name} deleted.`);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F4F1EA] text-sm">Loading Studio...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#171513] text-[#FAF8F4] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#221F1C] border border-[#38322C] p-8 space-y-6">
          <div className="text-center space-y-2">
            <ShieldCheck className="w-8 h-8 text-[#C6A474] mx-auto" />
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#C6A474]">araqah.ng</p>
            <h1 className="font-serif text-3xl">Admin Studio Sign In</h1>
            <p className="text-xs text-[#A99F92]">Manage orders, inventory, pricing, and client insights.</p>
          </div>

          <form onSubmit={handleAdminSignIn} className="space-y-4">
            <div>
              <label className="block text-[10px] tracking-[0.16em] uppercase text-[#A99F92] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#171513] border border-[#443C34] text-sm text-white outline-none focus:border-[#C6A474]"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.16em] uppercase text-[#A99F92] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#171513] border border-[#443C34] text-sm text-white outline-none focus:border-[#C6A474]"
              />
            </div>
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-3.5 bg-[#C6A474] text-[#171513] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC59B] transition-colors flex items-center justify-center gap-2"
            >
              {loginBusy && <Loader2 className="w-4 h-4 animate-spin" />}
              Enter Admin Studio
            </button>
          </form>

          <p className="text-[11px] text-center text-[#8F8578]">
            Demo admin credentials are pre-filled.{' '}
            <Link to="/" className="text-[#DFC59B] underline underline-offset-4">Return to storefront</Link>
          </p>
        </div>
      </div>
    );
  }

  const maxStateRev = Math.max(1, ...(stats?.revenueByState || []).map((s) => s.revenue));
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F5F2EC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#171513] text-[#FAF8F4] flex flex-col shrink-0">
        <div className="px-6 py-6 border-b border-[#2C2722]">
          <Link to="/" className="flex items-baseline gap-0.5">
            <span className="font-serif text-2xl tracking-[0.2em] font-semibold">ARAQAH</span>
            <span className="text-[10px] tracking-[0.14em] text-[#C6A474]">.ng</span>
          </Link>
          <p className="text-[10px] tracking-[0.18em] uppercase text-[#9C9286] mt-1">Admin Studio</p>
        </div>

        <nav className="flex lg:flex-col p-3 gap-1 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'orders', label: 'Orders', icon: ShoppingBag },
            { id: 'products', label: 'Products', icon: Package },
            { id: 'categories', label: 'Categories', icon: Layers },
            { id: 'content', label: 'Site Content', icon: Globe },
            { id: 'promos', label: 'Promo Codes', icon: Tag },
            { id: 'customers', label: 'Customers', icon: Users },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-3 px-4 py-3 text-xs tracking-[0.12em] uppercase transition-colors whitespace-nowrap ${
                tab === id
                  ? 'bg-[#C6A474] text-[#171513] font-semibold'
                  : 'text-[#CFC7BC] hover:bg-[#26221E] hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-5 border-t border-[#2C2722] hidden lg:block space-y-3">
          <div className="text-xs">
            <p className="font-medium text-[#FAF8F4]">{user.name}</p>
            <p className="text-[#8F8578]">{user.email}</p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#DFC59B] hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> View Storefront
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 overflow-x-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#171513] capitalize">{tab}</h1>
            <p className="text-xs text-[#7D7367] mt-0.5">Live store operations · Nigerian Naira (₦)</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="lg:hidden px-3.5 py-2 border border-[#D8CBB8] text-[11px] uppercase tracking-wider bg-white"
            >
              Storefront
            </Link>
            {tab === 'products' && (
              <button
                onClick={openCreateModal}
                className="px-5 py-2.5 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.14em] uppercase inline-flex items-center gap-1.5 hover:bg-[#A07D4F] transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            )}
          </div>
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && stats && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {[
                { label: 'Total Paid Revenue', value: formatNGN(stats.kpis.revenue_ngn), sub: `${stats.kpis.total_orders} orders total`, icon: TrendingUp },
                { label: 'Awaiting Fulfillment', value: stats.kpis.pending_fulfillment, sub: 'Paid & ready to dispatch', icon: ShoppingBag },
                { label: 'Active Catalog', value: stats.kpis.total_products, sub: `${stats.kpis.low_stock} low stock items`, icon: Package },
                { label: 'Clients & Subscribers', value: stats.kpis.total_customers, sub: `${stats.kpis.subscribers} private list signups`, icon: Users },
              ].map(({ label, value, sub, icon: Icon }) => (
                <div key={label} className="bg-white border border-[#E3DBCE] p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] tracking-[0.14em] uppercase text-[#7D7367]">{label}</span>
                    <Icon className="w-4 h-4 text-[#A07D4F]" />
                  </div>
                  <p className="font-serif text-3xl text-[#171513]">{value}</p>
                  <p className="text-xs text-[#8A7E70]">{sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Revenue by State */}
              <div className="xl:col-span-7 bg-white border border-[#E3DBCE] p-6 space-y-5">
                <h2 className="font-serif text-2xl text-[#171513]">Revenue by Nigerian State</h2>
                <div className="space-y-4">
                  {stats.revenueByState.map((s) => (
                    <div key={s.state} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#171513]">
                          {s.state} <span className="text-[#8A7E70] font-normal">({s.orders} orders)</span>
                        </span>
                        <span className="font-medium text-[#171513]">{formatNGN(s.revenue)}</span>
                      </div>
                      <div className="h-2.5 bg-[#F2EDE4] w-full overflow-hidden">
                        <div
                          className="h-full bg-[#A07D4F]"
                          style={{ width: `${Math.max(8, (s.revenue / maxStateRev) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Low Stock */}
              <div className="xl:col-span-5 bg-white border border-[#E3DBCE] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-[#171513]">Inventory Watch</h2>
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                </div>
                <div className="divide-y divide-[#EFE8DC]">
                  {stats.lowStockProducts.map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.images?.[0] || '/images/prod-abaya-sand.jpg'}
                          alt=""
                          className="w-10 h-12 object-cover object-top bg-[#F2EDE4]"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#171513] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#8A7E70]">{p.sku}</p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 border shrink-0 ${
                          p.stock <= 7
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {p.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white border border-[#E3DBCE] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#171513]">Recent Orders</h2>
                <button
                  onClick={() => setTab('orders')}
                  className="text-xs uppercase tracking-[0.14em] underline underline-offset-4 hover:text-[#A07D4F]"
                >
                  Manage All
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-[11px] uppercase tracking-[0.12em] text-[#8A7E70] border-b border-[#E3DBCE]">
                    <tr>
                      <th className="py-3 pr-4">Order</th>
                      <th className="py-3 pr-4">Client</th>
                      <th className="py-3 pr-4">State</th>
                      <th className="py-3 pr-4">Total</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE8DC]">
                    {stats.recentOrders.map((o) => {
                      const meta = ORDER_STATUS_META[o.order_status] || ORDER_STATUS_META.processing;
                      return (
                        <tr key={o.id}>
                          <td className="py-3 pr-4 font-mono text-xs">{o.order_number}</td>
                          <td className="py-3 pr-4">{o.customer_name}</td>
                          <td className="py-3 pr-4 text-[#6F665B]">{o.shipping_state}</td>
                          <td className="py-3 pr-4 font-medium">{formatNGN(o.total_ngn)}</td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border ${meta.className}`}>
                              {meta.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {['all', 'processing', 'packed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                <button
                  key={s}
                  onClick={() => setOrderFilter(s)}
                  className={`px-4 py-2 text-[11px] tracking-[0.14em] uppercase border transition-colors ${
                    orderFilter === s
                      ? 'bg-[#171513] text-[#FAF8F4] border-[#171513]'
                      : 'bg-white border-[#DDD4C6] text-[#5E564C] hover:border-[#171513]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="bg-white border border-[#E3DBCE] overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAF8F4] text-[11px] uppercase tracking-[0.12em] text-[#7D7367] border-b border-[#E3DBCE]">
                  <tr>
                    <th className="px-5 py-3.5">Order / Date</th>
                    <th className="px-5 py-3.5">Customer &amp; Address</th>
                    <th className="px-5 py-3.5">Items</th>
                    <th className="px-5 py-3.5">Total</th>
                    <th className="px-5 py-3.5">Fulfillment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE8DC]">
                  {orders.map((o) => (
                    <tr key={o.id} className="align-top">
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs font-semibold text-[#171513]">{o.order_number}</p>
                        <p className="text-[11px] text-[#8A7E70] mt-0.5">{formatDate(o.created_at)}</p>
                        <span className="inline-block mt-1.5 text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {o.payment_status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#171513]">{o.customer_name}</p>
                        <p className="text-xs text-[#6F665B]">{o.customer_phone}</p>
                        <p className="text-xs text-[#8A7E70] mt-1">{o.shipping_city}, {o.shipping_state}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#5E564C] space-y-1">
                        {o.items?.map((i) => (
                          <div key={i.id}>
                            {i.quantity}× {i.product_name} {i.size ? `(${i.size})` : ''}
                          </div>
                        ))}
                      </td>
                      <td className="px-5 py-4 font-medium text-[#171513] whitespace-nowrap">
                        {formatNGN(o.total_ngn)}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={o.order_status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                          className="px-3 py-1.5 bg-white border border-[#DDD4C6] text-xs outline-none focus:border-[#171513]"
                        >
                          <option value="pending_payment">Awaiting Payment</option>
                          <option value="processing">Processing</option>
                          <option value="packed">Packed</option>
                          <option value="shipped">In Transit</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-5">
            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-[#8A7E70] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search by product name or SKU..."
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#DDD4C6] text-xs outline-none focus:border-[#171513]"
              />
            </div>

            <div className="bg-white border border-[#E3DBCE] overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAF8F4] text-[11px] uppercase tracking-[0.12em] text-[#7D7367] border-b border-[#E3DBCE]">
                  <tr>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Stock</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE8DC]">
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images?.[0] || '/images/prod-abaya-sand.jpg'}
                            alt={p.name}
                            className="w-10 h-14 object-cover object-top bg-[#F2EDE4]"
                          />
                          <div>
                            <p className="font-medium text-[#171513]">{p.name}</p>
                            <p className="text-[11px] text-[#8A7E70] font-mono">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#6F665B]">{p.category_name}</td>
                      <td className="px-5 py-3.5 font-medium">{formatNGN(p.price_ngn)}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs px-2 py-0.5 border ${
                            p.stock <= 5
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : p.stock <= 12
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-2 text-[#5E564C] hover:text-[#171513]"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p)}
                          className="p-2 text-[#8A7E70] hover:text-rose-700"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {tab === 'categories' && (
          <CategoriesTab categories={categories} onReload={loadData} presets={IMAGE_PRESETS} />
        )}

        {/* SITE CONTENT CMS */}
        {tab === 'content' && <SiteContentTab presets={IMAGE_PRESETS} />}

        {/* PROMO CODES */}
        {tab === 'promos' && <PromosTab />}

        {/* CUSTOMERS */}
        {tab === 'customers' && (
          <div className="bg-white border border-[#E3DBCE] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF8F4] text-[11px] uppercase tracking-[0.12em] text-[#7D7367] border-b border-[#E3DBCE]">
                <tr>
                  <th className="px-5 py-3.5">Client</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Orders</th>
                  <th className="px-5 py-3.5">Lifetime Spend</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8DC]">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#171513]">{c.name}</p>
                      <p className="text-xs text-[#7D7367]">{c.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#5E564C]">{c.default_state || 'Nigeria'}</td>
                    <td className="px-5 py-4">{c.order_count}</td>
                    <td className="px-5 py-4 font-medium">{formatNGN(c.total_spent_ngn)}</td>
                    <td className="px-5 py-4 text-xs text-[#8A7E70]">{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Product Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#171513]/55" onClick={() => setModalOpen(false)} />
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF8F4] border border-[#E3DBCE] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E3DBCE] mb-5">
              <h2 className="font-serif text-3xl text-[#171513]">
                {editingId ? 'Edit Product' : 'New Product'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-[#6F665B] hover:text-[#171513]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Product Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Subtitle</label>
                <input
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Category *</label>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Price (₦) *</label>
                <input
                  required
                  type="number"
                  value={form.price_ngn}
                  onChange={(e) => setForm({ ...form, price_ngn: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Compare-at Price (₦)</label>
                <input
                  type="number"
                  value={form.compare_at_ngn}
                  onChange={(e) => setForm({ ...form, compare_at_ngn: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">SKU *</label>
                <input
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="ARQ-NEW-016"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm uppercase outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Stock Quantity</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Sizes (comma separated)</label>
                <input
                  value={form.sizes}
                  onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Badge (optional)</label>
                <input
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="New Arrival, Limited..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Product Image"
                  value={form.image_url}
                  onChange={(url) => setForm({ ...form, image_url: url })}
                  presets={IMAGE_PRESETS}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs text-[#3A342E]">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="accent-[#171513]"
                />
                Feature this product on the homepage
              </label>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-[#E3DBCE]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-2.5 border border-[#DDD4C6] text-xs uppercase tracking-[0.14em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-2.5 bg-[#171513] text-[#FAF8F4] text-xs uppercase tracking-[0.14em] hover:bg-[#A07D4F] inline-flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
