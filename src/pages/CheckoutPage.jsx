import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Truck, Store, Zap, Tag, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { apiFetch } from '../lib/api.js';
import { formatNGN } from '../lib/format.js';
import { NIGERIAN_STATES, estimateShipping, FREE_DELIVERY_THRESHOLD } from '../lib/states.js';
import PaystackModal from '../components/PaystackModal.jsx';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [state, setState] = useState(user?.default_state || 'Lagos');
  const [city, setCity] = useState(user?.default_city || '');
  const [address, setAddress] = useState(user?.default_address || '');
  const [landmark, setLandmark] = useState('');
  const [notes, setNotes] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('standard');

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoBusy, setPromoBusy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);

  useEffect(() => {
    if (user) {
      if (!name) setName(user.name || '');
      if (!email) setEmail(user.email || '');
      if (!phone) setPhone(user.phone || '');
      if (user.default_state) setState(user.default_state);
      if (!city && user.default_city) setCity(user.default_city);
      if (!address && user.default_address) setAddress(user.default_address);
    }
  }, [user]);

  const discount = appliedPromo?.discount_ngn || 0;
  const shippingFee = estimateShipping(state, deliveryMethod, Math.max(0, subtotal - discount));
  const total = Math.max(0, subtotal - discount + shippingFee);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoBusy(true);
    try {
      const res = await apiFetch('/api/promos/validate', {
        method: 'POST',
        body: { code: promoInput.trim(), subtotal_ngn: subtotal },
      });
      setAppliedPromo(res);
      showToast(`Code ${res.code} applied — saved ${formatNGN(res.discount_ngn)}!`);
    } catch (err) {
      setAppliedPromo(null);
      showToast(err.message, 'error');
    } finally {
      setPromoBusy(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        body: {
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          shipping_state: state,
          shipping_city: city,
          shipping_address: address,
          shipping_landmark: landmark,
          delivery_method: deliveryMethod,
          promo_code: appliedPromo?.code || '',
          notes,
          items: items.map((i) => ({
            product_id: i.product_id,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        },
      });
      setPendingOrder(res.order);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentConfirm = async (channel) => {
    if (!pendingOrder) return;
    try {
      await apiFetch(`/api/orders/${pendingOrder.order_number}/pay`, {
        method: 'POST',
        body: { payment_method: channel, status: 'paid' },
      });
      const orderNum = pendingOrder.order_number;
      setPendingOrder(null);
      clearCart();
      showToast(`Payment confirmed! Order ${orderNum} is now processing.`);
      navigate(`/order/${orderNum}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (items.length === 0 && !pendingOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-28 text-center">
        <p className="text-[11px] tracking-[0.2em] uppercase text-[#A07D4F] mb-2">Checkout</p>
        <h1 className="font-serif text-4xl text-[#171513] mb-3">Your bag is currently empty</h1>
        <p className="text-sm text-[#7D7367] mb-7">
          Add pieces from our modest wear, kaftan, or oud collections to begin checkout.
        </p>
        <Link
          to="/shop"
          className="px-8 py-3.5 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#6F665B] hover:text-[#171513] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
        </Link>

        <div className="mb-10">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#A07D4F] mb-1">Secure Checkout</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#171513] font-normal">Complete Your Order</h1>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left form */}
          <div className="lg:col-span-7 space-y-8">
            {/* Contact */}
            <div className="bg-white border border-[#E3DBCE] p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#171513]">1. Contact Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Zainab Bello"
                    className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 803 000 0000"
                    className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                  />
                </div>
              </div>
            </div>

            {/* Shipping address */}
            <div className="bg-white border border-[#E3DBCE] p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#171513]">2. Nigerian Delivery Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">
                    State *
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                  >
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">
                    City / LGA *
                  </label>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Lekki Phase 1, Maitama"
                    className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">
                    Street Address *
                  </label>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat number and street name"
                    className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B] mb-1.5">
                    Nearest Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Opposite Ebeano Supermarket / Gate 2"
                    className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                  />
                </div>
              </div>
            </div>

            {/* Delivery method */}
            <div className="bg-white border border-[#E3DBCE] p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-2xl text-[#171513]">3. Delivery Method</h2>
              <div className="space-y-3">
                {[
                  {
                    id: 'standard',
                    title: 'Standard Nationwide Courier',
                    desc: state === 'Lagos' ? 'Next-day dispatch across Lagos' : '2–4 business days via insured courier',
                    icon: Truck,
                    fee: estimateShipping(state, 'standard', Math.max(0, subtotal - discount)),
                  },
                  {
                    id: 'express',
                    title: 'Priority Express Dispatch',
                    desc: state === 'Lagos' ? 'Same-day delivery (orders before 2pm)' : '1–2 business days air-waybill express',
                    icon: Zap,
                    fee: estimateShipping(state, 'express', Math.max(0, subtotal - discount)),
                  },
                  {
                    id: 'pickup',
                    title: 'Victoria Island Atelier Pickup',
                    desc: '14 Adeola Odeku St, Lagos · Ready within 4 hours',
                    icon: Store,
                    fee: 0,
                  },
                ].map(({ id, title, desc, icon: Icon, fee }) => (
                  <label
                    key={id}
                    className={`flex items-start gap-4 p-4 border cursor-pointer transition-colors ${
                      deliveryMethod === id
                        ? 'border-[#171513] bg-[#FAF8F4]'
                        : 'border-[#E3DBCE] hover:border-[#B9AC99]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value={id}
                      checked={deliveryMethod === id}
                      onChange={() => setDeliveryMethod(id)}
                      className="mt-1 accent-[#171513]"
                    />
                    <Icon className="w-4 h-4 text-[#A07D4F] mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#171513]">{title}</p>
                      <p className="text-xs text-[#7D7367] mt-0.5">{desc}</p>
                    </div>
                    <span className="text-sm font-medium text-[#171513] shrink-0">
                      {fee === 0 ? 'Complimentary' : formatNGN(fee)}
                    </span>
                  </label>
                ))}
              </div>
              {subtotal < FREE_DELIVERY_THRESHOLD && deliveryMethod === 'standard' && (
                <p className="text-[11px] text-[#7D7367]">
                  Orders over {formatNGN(FREE_DELIVERY_THRESHOLD)} automatically receive complimentary standard delivery.
                </p>
              )}
            </div>

            {/* Note */}
            <div className="bg-white border border-[#E3DBCE] p-6 sm:p-8 space-y-3">
              <label className="block text-[11px] tracking-[0.12em] uppercase text-[#6F665B]">
                Gift Message or Tailoring Note (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Include a handwritten card note or delivery timing preference..."
                className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513] resize-none"
              />
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#E3DBCE] p-6 sm:p-8 sticky top-28 space-y-6">
              <h2 className="font-serif text-2xl text-[#171513]">Order Summary</h2>

              <div className="space-y-4 max-h-80 overflow-y-auto pr-1 scrollbar-thin">
                {items.map((item) => (
                  <div key={item.key} className="flex gap-3.5 items-center">
                    <div className="relative w-16 h-20 bg-[#F2EDE4] shrink-0 overflow-hidden">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover object-top" />
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#171513] text-[#FAF8F4] text-[10px] rounded-full flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-lg leading-tight text-[#171513] truncate">{item.name}</p>
                      <p className="text-[11px] text-[#7D7367]">
                        {[item.color, item.size].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-[#171513] shrink-0">
                      {formatNGN(item.price_ngn * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Promo */}
              <div className="pt-4 border-t border-[#EAE2D5]">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#8A7E70] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="Promo code (e.g. ARAQAH10)"
                      className="w-full pl-9 pr-3 py-2.5 border border-[#DDD4C6] text-xs uppercase tracking-wider outline-none focus:border-[#171513]"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={promoBusy}
                    onClick={handleApplyPromo}
                    className="px-4 py-2.5 border border-[#171513] text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#171513] hover:text-[#FAF8F4] transition-colors"
                  >
                    {promoBusy ? '...' : 'Apply'}
                  </button>
                </div>
                {appliedPromo && (
                  <p className="flex items-center gap-1.5 text-xs text-emerald-800 mt-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      <strong>{appliedPromo.code}</strong> applied (−{formatNGN(appliedPromo.discount_ngn)})
                    </span>
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-2.5 pt-4 border-t border-[#EAE2D5] text-sm">
                <div className="flex justify-between text-[#5E564C]">
                  <span>Subtotal</span>
                  <span>{formatNGN(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>Discount ({appliedPromo?.code})</span>
                    <span>−{formatNGN(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5E564C]">
                  <span>Delivery ({state})</span>
                  <span>{shippingFee === 0 ? 'Complimentary' : formatNGN(shippingFee)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-[#E3DBCE]">
                  <span className="text-xs tracking-[0.14em] uppercase font-semibold text-[#171513]">Total</span>
                  <span className="font-serif text-3xl font-medium text-[#171513]">{formatNGN(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#171513] text-[#FAF8F4] text-xs font-medium tracking-[0.18em] uppercase hover:bg-[#A07D4F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Preparing Checkout...
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    Pay {formatNGN(total)} with Paystack
                  </>
                )}
              </button>

              <p className="text-[11px] text-[#8A7E70] text-center leading-relaxed">
                Supports Verve, Mastercard, Visa, instant Bank Transfer &amp; USSD. Demo payment simulation — no real card is charged.
              </p>
            </div>
          </div>
        </form>
      </div>

      {/* Simulated Paystack Checkout Modal */}
      {pendingOrder && (
        <PaystackModal
          order={pendingOrder}
          onConfirm={handlePaymentConfirm}
          onCancel={() => {
            setPendingOrder(null);
            showToast('Checkout cancelled. Your order was not charged.', 'info');
          }}
        />
      )}
    </div>
  );
}
