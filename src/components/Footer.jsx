import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Mail, Phone } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useSiteSettings } from '../context/SiteSettingsContext.jsx';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const { settings } = useSiteSettings();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/newsletter', {
        method: 'POST',
        body: { email },
      });
      showToast(res.message || 'Subscribed to araqah.ng private list.');
      setEmail('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#171513] text-[#FAF8F4] border-t border-[#2A2622]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-baseline gap-1">
              <span className="font-serif text-3xl font-semibold tracking-[0.22em]">ARAQAH</span>
              <span className="text-xs tracking-[0.14em] text-[#C6A474] uppercase">.ng</span>
            </div>
            <p className="text-sm text-[#B8AFA3] leading-relaxed max-w-sm">
              {settings.footer_tagline}
            </p>
            <div className="space-y-2 text-xs text-[#9C9286] pt-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C6A474]" />
                <span>{settings.store_address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C6A474]" />
                <span>{settings.store_phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C6A474]" />
                <span>{settings.store_email}</span>
              </div>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#C6A474]">Collections</h4>
            <ul className="space-y-2.5 text-sm text-[#CFC7BC]">
              <li><Link to="/shop" className="hover:text-white transition-colors">Shop All</Link></li>
              <li><Link to="/shop?category=modest-wear" className="hover:text-white transition-colors">Modest Wear</Link></li>
              <li><Link to="/shop?category=kaftans-rtw" className="hover:text-white transition-colors">Kaftans & RTW</Link></li>
              <li><Link to="/shop?category=fragrances" className="hover:text-white transition-colors">Oud & Fragrances</Link></li>
              <li><Link to="/shop?category=lifestyle" className="hover:text-white transition-colors">Home & Lifestyle</Link></li>
            </ul>
          </div>

          {/* Client Care */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#C6A474]">Client Care</h4>
            <ul className="space-y-2.5 text-sm text-[#CFC7BC]">
              <li><Link to="/about" className="hover:text-white transition-colors">Our Atelier</Link></li>
              <li><Link to="/account" className="hover:text-white transition-colors">Track an Order</Link></li>
              <li><Link to="/checkout" className="hover:text-white transition-colors">Delivery Rates</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Studio</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#C6A474]">The Private List</h4>
            <p className="text-sm text-[#B8AFA3] leading-relaxed">
              Receive early access to seasonal Eid capsules, small-batch oud releases, and private Lagos trunk shows.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-center border-b border-[#595047] pb-2 focus-within:border-[#C6A474] transition-colors">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 bg-transparent text-sm text-[#FAF8F4] placeholder:text-[#7E7469] outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="p-1.5 text-[#C6A474] hover:text-white transition-colors disabled:opacity-50"
                aria-label="Subscribe"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <div className="flex flex-wrap items-center gap-2 pt-3 text-[10px] tracking-[0.12em] uppercase text-[#9C9286]">
              <span className="border border-[#38322C] px-2.5 py-1">Paystack</span>
              <span className="border border-[#38322C] px-2.5 py-1">Visa / Verve</span>
              <span className="border border-[#38322C] px-2.5 py-1">Bank Transfer</span>
              <span className="border border-[#38322C] px-2.5 py-1">USSD</span>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#2A2622] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8D8478]">
          <p>© {new Date().getFullYear()} araqah.ng. All rights reserved.</p>
          <p className="tracking-wider uppercase text-[11px]">Prices displayed in Nigerian Naira (₦)</p>
        </div>
      </div>
    </footer>
  );
}
