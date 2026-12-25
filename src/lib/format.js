export function formatNGN(amount) {
  const num = Number(amount || 0);
  return `₦${Math.round(num).toLocaleString('en-NG')}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const normalized = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T') + 'Z';
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const ORDER_STATUS_META = {
  pending_payment: { label: 'Awaiting Payment', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  processing: { label: 'Processing', className: 'bg-stone-100 text-stone-800 border-stone-200' },
  packed: { label: 'Packed', className: 'bg-sky-50 text-sky-800 border-sky-200' },
  shipped: { label: 'In Transit', className: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  delivered: { label: 'Delivered', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  cancelled: { label: 'Cancelled', className: 'bg-rose-50 text-rose-800 border-rose-200' },
};

export const PAYMENT_METHOD_LABELS = {
  paystack_card: 'Card (Paystack)',
  paystack_transfer: 'Bank Transfer',
  paystack_ussd: 'USSD Transfer',
};
