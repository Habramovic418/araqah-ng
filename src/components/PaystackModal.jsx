import React, { useState } from 'react';
import { CreditCard, Building2, Smartphone, ShieldCheck, Copy, Check, Loader2, X, Lock } from 'lucide-react';
import { formatNGN } from '../lib/format.js';

const USSD_BANKS = [
  { name: 'GTBank', code: '*737*50*AMOUNT*8821#' },
  { name: 'Access Bank', code: '*901*000*8821#' },
  { name: 'Zenith Bank', code: '*966*000*8821#' },
  { name: 'FirstBank', code: '*894*000*8821#' },
  { name: 'UBA', code: '*919*000*8821#' },
];

export default function PaystackModal({ order, onConfirm, onCancel }) {
  const [channel, setChannel] = useState('paystack_card');
  const [cardNumber, setCardNumber] = useState('5061 0500 0000 0001');
  const [expiry, setExpiry] = useState('08/29');
  const [cvv, setCvv] = useState('408');
  const [selectedBank, setSelectedBank] = useState(USSD_BANKS[0]);
  const [copied, setCopied] = useState(false);
  const [processing, setProcessing] = useState(false);

  if (!order) return null;

  const accountNumber = '9904821735';

  const copyAccount = () => {
    navigator.clipboard?.writeText(accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handlePay = async () => {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1500));
    await onConfirm(channel);
    setProcessing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0A1628]/70 backdrop-blur-[3px]" />

      <div className="relative w-full max-w-md bg-white shadow-2xl overflow-hidden rounded-sm animate-scale-in text-[#1A202C]">
        {/* Top bar */}
        <div className="bg-[#09A5DB]/5 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#011B33] text-white font-serif font-bold text-lg flex items-center justify-center">
              A
            </div>
            <div>
              <p className="text-xs font-semibold text-[#011B33] tracking-wide">araqah.ng</p>
              <p className="text-[11px] text-slate-500">{order.customer_email}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Pay</p>
            <p className="text-base font-bold text-[#0BA4DB]">{formatNGN(order.total_ngn)}</p>
          </div>
        </div>

        {/* Simulated badge */}
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-1.5 flex items-center justify-between text-[11px] text-amber-800">
          <span>Test-Mode Checkout Simulation — No real money charged</span>
          <button onClick={onCancel} className="text-amber-900 hover:underline">Cancel</button>
        </div>

        {/* Channel tabs */}
        <div className="grid grid-cols-3 border-b border-slate-200 text-xs font-medium">
          {[
            { id: 'paystack_card', label: 'Card', icon: CreditCard },
            { id: 'paystack_transfer', label: 'Transfer', icon: Building2 },
            { id: 'paystack_ussd', label: 'USSD', icon: Smartphone },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setChannel(id)}
              className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                channel === id
                  ? 'border-[#0BA4DB] text-[#011B33] bg-sky-50/40'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {channel === 'paystack_card' && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-1">
                  Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-sm text-sm font-mono focus:border-[#0BA4DB] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-1">
                    Expiry
                  </label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-sm text-sm font-mono focus:border-[#0BA4DB] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-1">
                    CVV
                  </label>
                  <input
                    type="text"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-sm text-sm font-mono focus:border-[#0BA4DB] outline-none"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Pre-filled with a test Verve card for instant demo approval.
              </p>
            </div>
          )}

          {channel === 'paystack_transfer' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600 text-center">
                Transfer <strong className="text-[#011B33]">{formatNGN(order.total_ngn)}</strong> to the temporary account below:
              </p>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500 text-xs">Bank Name</span>
                  <span className="font-semibold text-[#011B33]">Wema Bank (Paystack-Titan)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-xs">Account Number</span>
                  <button
                    type="button"
                    onClick={copyAccount}
                    className="inline-flex items-center gap-1.5 font-mono font-bold text-[#011B33] hover:text-[#0BA4DB]"
                  >
                    {accountNumber}
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 text-xs">Account Name</span>
                  <span className="font-semibold text-[#011B33]">ARAQAH NG LIMITED</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 text-xs">Reference</span>
                  <span className="font-mono text-xs text-slate-600">{order.payment_reference}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 text-center">Expires in 30 minutes. Click below once sent.</p>
            </div>
          )}

          {channel === 'paystack_ussd' && (
            <div className="space-y-3">
              <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Select Your Bank
              </label>
              <select
                value={selectedBank.name}
                onChange={(e) => setSelectedBank(USSD_BANKS.find((b) => b.name === e.target.value) || USSD_BANKS[0])}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-sm text-sm outline-none focus:border-[#0BA4DB]"
              >
                {USSD_BANKS.map((b) => (
                  <option key={b.name} value={b.name}>{b.name}</option>
                ))}
              </select>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm text-center">
                <p className="text-xs text-slate-500 mb-1.5">Dial this code on your registered phone:</p>
                <p className="font-mono text-base font-bold text-[#011B33]">
                  {selectedBank.code.replace('AMOUNT', String(order.total_ngn))}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={processing}
            onClick={handlePay}
            className="w-full py-3.5 bg-[#3BB75E] hover:bg-[#329d50] text-white font-semibold text-sm rounded-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying payment...
              </>
            ) : channel === 'paystack_transfer' ? (
              `I've sent the money · ${formatNGN(order.total_ngn)}`
            ) : (
              `Pay ${formatNGN(order.total_ngn)}`
            )}
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={onCancel}
            className="w-full py-1.5 text-xs text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1"
          >
            <X className="w-3.5 h-3.5" /> Close checkout
          </button>
        </div>

        {/* Security footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <Lock className="w-3 h-3 text-emerald-600" />
          <span>Secured by</span>
          <span className="font-bold text-[#011B33] flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0BA4DB]" /> paystack
          </span>
          <span className="text-slate-400">(simulated)</span>
        </div>
      </div>
    </div>
  );
}
