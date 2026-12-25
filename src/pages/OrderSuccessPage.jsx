import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Package, Truck, Home, Sparkles, ArrowRight } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { formatNGN, formatDate, PAYMENT_METHOD_LABELS, ORDER_STATUS_META } from '../lib/format.js';

const STEPS = [
  { id: 'processing', label: 'Confirmed', icon: Sparkles },
  { id: 'packed', label: 'Packed', icon: Package },
  { id: 'shipped', label: 'In Transit', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: Home },
];

export default function OrderSuccessPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/api/orders/${orderNumber}`)
      .then((res) => setOrder(res.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center text-sm text-[#7D7367]">
        Loading order receipt...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-28 text-center">
        <h1 className="font-serif text-4xl text-[#171513] mb-3">Order Not Found</h1>
        <Link to="/shop" className="text-xs tracking-[0.16em] uppercase underline underline-offset-4">
          Back to araqah.ng
        </Link>
      </div>
    );
  }

  const currentIdx = Math.max(0, STEPS.findIndex((s) => s.id === order.order_status));
  const statusMeta = ORDER_STATUS_META[order.order_status] || ORDER_STATUS_META.processing;

  return (
    <div className="bg-[#FAF8F4] min-h-screen py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Hero Confirmation */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-700" strokeWidth={1.6} />
          </div>
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#A07D4F]">Order Confirmed</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#171513] font-normal">
            Thank you, {order.customer_name.split(' ')[0]}.
          </h1>
          <p className="text-sm text-[#6F665B] max-w-md mx-auto">
            Your order <strong className="text-[#171513]">{order.order_number}</strong> has been received and our Victoria Island atelier is preparing it with care.
          </p>
        </div>

        {/* Receipt Card */}
        <div className="bg-white border border-[#E3DBCE] p-6 sm:p-10 space-y-8">
          {/* Status tracker */}
          {order.order_status !== 'cancelled' && (
            <div className="grid grid-cols-4 gap-2 pt-2">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                const active = i <= currentIdx;
                return (
                  <div key={step.id} className="text-center relative">
                    <div
                      className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center border mb-2 transition-colors ${
                        active
                          ? 'bg-[#171513] border-[#171513] text-[#FAF8F4]'
                          : 'bg-[#FAF8F4] border-[#DDD4C6] text-[#A2978A]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <p
                      className={`text-[10px] sm:text-[11px] tracking-[0.1em] uppercase ${
                        active ? 'text-[#171513] font-semibold' : 'text-[#9C9082]'
                      }`}
                    >
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Meta grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-[#EAE2D5] text-sm">
            <div className="space-y-1">
              <p className="text-[10px] tracking-[0.16em] uppercase text-[#8A7E70]">Delivery Destination</p>
              <p className="font-medium text-[#171513]">{order.customer_name}</p>
              <p className="text-[#5E564C]">{order.shipping_address}</p>
              <p className="text-[#5E564C]">
                {order.shipping_city}, {order.shipping_state}
              </p>
              <p className="text-[#7D7367] text-xs">{order.customer_phone}</p>
            </div>
            <div className="space-y-2 sm:text-right">
              <div>
                <p className="text-[10px] tracking-[0.16em] uppercase text-[#8A7E70]">Status</p>
                <span className={`inline-block mt-1 px-2.5 py-0.5 text-[11px] font-medium border ${statusMeta.className}`}>
                  {statusMeta.label}
                </span>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.16em] uppercase text-[#8A7E70]">Payment Reference</p>
                <p className="font-mono text-xs text-[#171513]">{order.payment_reference}</p>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.16em] uppercase text-[#8A7E70]">Method · Date</p>
                <p className="text-xs text-[#5E564C]">
                  {PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method} · {formatDate(order.created_at)}
                </p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="space-y-4">
            <h3 className="text-[11px] tracking-[0.16em] uppercase font-semibold text-[#171513]">Items Ordered</h3>
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center gap-4">
                <img
                  src={item.product_image || '/images/prod-abaya-sand.jpg'}
                  alt={item.product_name}
                  className="w-16 h-20 object-cover object-top bg-[#F2EDE4]"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-lg text-[#171513] truncate">{item.product_name}</p>
                  <p className="text-xs text-[#7D7367]">
                    {[item.color, item.size].filter(Boolean).join(' · ')} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-medium text-[#171513]">{formatNGN(item.line_total_ngn)}</p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="space-y-2 pt-5 border-t border-[#EAE2D5] text-sm">
            <div className="flex justify-between text-[#5E564C]">
              <span>Subtotal</span>
              <span>{formatNGN(order.subtotal_ngn)}</span>
            </div>
            {order.discount_ngn > 0 && (
              <div className="flex justify-between text-emerald-800">
                <span>Promo ({order.promo_code})</span>
                <span>−{formatNGN(order.discount_ngn)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#5E564C]">
              <span>Delivery</span>
              <span>{order.shipping_ngn === 0 ? 'Complimentary' : formatNGN(order.shipping_ngn)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-[#E3DBCE]">
              <span className="text-xs font-semibold tracking-[0.14em] uppercase text-[#171513]">Total Paid</span>
              <span className="font-serif text-3xl text-[#171513]">{formatNGN(order.total_ngn)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/shop"
            className="px-8 py-3.5 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors inline-flex items-center gap-2"
          >
            Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/account"
            className="px-8 py-3.5 border border-[#171513] text-[#171513] text-xs tracking-[0.16em] uppercase hover:bg-[#171513] hover:text-[#FAF8F4] transition-colors"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
