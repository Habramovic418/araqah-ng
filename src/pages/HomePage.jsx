import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, Sparkles, RefreshCw, Star } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { useSiteSettings } from '../context/SiteSettingsContext.jsx';

const TESTIMONIALS = [
  {
    quote:
      'Wearing the Amina Silk Abaya feels like wearing cool morning air. The tailoring rivals houses I have visited in Dubai, yet it is made proudly in Lagos.',
    author: 'Zainab Bello',
    city: 'Maitama, Abuja',
  },
  {
    quote:
      'Eko Nocturne stays on linen for two days straight. Warm cardamom, smoked amber, and oud without ever feeling overpowering in our climate.',
    author: 'Tunde Adeyinka',
    city: 'Ikoyi, Lagos',
  },
  {
    quote:
      'Ordered the Zaria Kaftan and Travertine Mabkhara for Eid. Delivered to Port Harcourt in 48 hours wrapped like an heirloom gift.',
    author: 'Chidinma Okafor',
    city: 'GRA, Port Harcourt',
  },
];

export default function HomePage() {
  const { settings } = useSiteSettings();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/categories'),
      apiFetch('/api/products?featured=1&limit=10'),
    ])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.categories || []);
        // Select products with distinct primary images for the homepage showcase
        const seen = new Set();
        const unique = [];
        for (const p of prodRes.products || []) {
          const img = p.images?.[0];
          if (img && !seen.has(img)) {
            seen.add(img);
            unique.push(p);
          }
          if (unique.length === 6) break;
        }
        setFeatured(unique);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#FAF8F4]">
      {/* HERO CAMPAIGN */}
      <section className="relative min-h-[78vh] lg:min-h-[84vh] flex items-center overflow-hidden bg-[#E9E0D2]">
        <img
          src={settings.hero_image || '/images/hero-editorial.jpg'}
          alt="araqah.ng — Modest Luxury Campaign"
          className="absolute inset-0 w-full h-full object-cover object-[72%_20%]"
        />
        {/* Soft left gradient for impeccable editorial contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#171513]/72 via-[#171513]/38 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-xl text-[#FAF8F4] animate-fade-in">
            <p className="text-[11px] sm:text-xs font-medium tracking-[0.24em] uppercase text-[#DFC59B] mb-5">
              {settings.hero_eyebrow}
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[72px] leading-[1.03] font-normal tracking-[-0.01em] mb-6">
              {settings.hero_title} <br />
              <span className="italic font-normal text-[#F0DFC1]">{settings.hero_title_italic}</span>
            </h1>
            <p className="text-sm sm:text-base text-[#EFE8DC]/90 leading-relaxed max-w-md mb-9 font-light">
              {settings.hero_subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="px-8 py-4 bg-[#FAF8F4] text-[#171513] text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#DFC59B] transition-colors inline-flex items-center gap-2.5"
              >
                {settings.hero_cta_label}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/shop?category=fragrances"
                className="px-8 py-4 border border-[#FAF8F4]/60 text-[#FAF8F4] text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#FAF8F4]/12 transition-colors"
              >
                {settings.hero_secondary_label}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-b border-[#E3DBCE] bg-[#F2EDE4]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Truck, title: 'Nationwide Delivery', desc: 'Same-day Lagos · 2–4 days all states' },
            { icon: ShieldCheck, title: 'Paystack Secured', desc: 'Card, bank transfer & USSD in ₦' },
            { icon: Sparkles, title: 'Small-Batch Craft', desc: 'Natural silks & 32% parfum oils' },
            { icon: RefreshCw, title: '7-Day Exchanges', desc: 'Effortless size swaps from Lagos' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5">
              <Icon className="w-5 h-5 text-[#A07D4F] shrink-0 mt-0.5" strokeWidth={1.4} />
              <div>
                <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#171513]">{title}</p>
                <p className="text-xs text-[#6F665B] mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#A07D4F] mb-2">Curated Departments</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#171513] font-normal">Shop by House</h2>
          </div>
          <Link
            to="/shop"
            className="text-xs tracking-[0.16em] uppercase text-[#171513] border-b border-[#171513] pb-1 hover:text-[#A07D4F] hover:border-[#A07D4F] transition-colors self-start sm:self-auto"
          >
            View All Pieces
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-[#F2EDE4] block"
            >
              <img
                src={cat.image_url}
                alt={cat.name}
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171513]/75 via-[#171513]/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-[#FAF8F4]">
                <p className="text-[10px] tracking-[0.18em] uppercase text-[#DFC59B] mb-1">
                  {cat.product_count} Pieces
                </p>
                <h3 className="font-serif text-2xl sm:text-[26px] leading-tight mb-2">{cat.name}</h3>
                <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase opacity-90 group-hover:translate-x-1 transition-transform">
                  Explore <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SIGNATURE EDIT / FEATURED PRODUCTS */}
      <section className="bg-[#F2EDE4]/55 border-y border-[#E3DBCE] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#A07D4F] mb-2">The Signature Edit</p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#171513] font-normal">Most Coveted Pieces</h2>
            </div>
            <Link
              to="/shop"
              className="text-xs tracking-[0.16em] uppercase text-[#171513] border-b border-[#171513] pb-1 hover:text-[#A07D4F] hover:border-[#A07D4F] transition-colors self-start sm:self-auto"
            >
              Browse Full Catalog
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-3 animate-pulse">
                  <div className="aspect-[3/4] bg-[#E8E0D2]" />
                  <div className="h-3 w-20 bg-[#E8E0D2]" />
                  <div className="h-5 w-48 bg-[#E8E0D2]" />
                  <div className="h-4 w-24 bg-[#E8E0D2]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FRAGRANCE SPOTLIGHT SPLIT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] overflow-hidden bg-[#F2EDE4] mt-8">
              <img
                src="/images/prod-oud-lagos.jpg"
                alt="Eko Nocturne Extrait de Parfum"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="aspect-[3/4] overflow-hidden bg-[#F2EDE4]">
              <img
                src="/images/prod-perfume-rose.jpg"
                alt="Taif Rose & Saffron EDP"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-8 space-y-6">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#A07D4F]">{settings.fragrance_eyebrow}</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#171513] leading-[1.08] font-normal">
              {settings.fragrance_title} <br />
              <span className="italic">{settings.fragrance_title_italic}</span>
            </h2>
            <p className="text-sm sm:text-base text-[#5E564C] leading-relaxed">
              {settings.fragrance_body}
            </p>
            <div className="grid grid-cols-3 gap-4 py-5 border-y border-[#E3DBCE]">
              <div>
                <p className="font-serif text-3xl text-[#171513]">32%</p>
                <p className="text-[11px] tracking-[0.1em] uppercase text-[#7D7367] mt-1">Extrait Oil</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#171513]">12h+</p>
                <p className="text-[11px] tracking-[0.1em] uppercase text-[#7D7367] mt-1">Longevity</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#171513]">0%</p>
                <p className="text-[11px] tracking-[0.1em] uppercase text-[#7D7367] mt-1">Harsh Fillers</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 pt-1">
              <Link
                to="/product/eko-nocturne-extrait-100ml"
                className="px-7 py-3.5 bg-[#171513] text-[#FAF8F4] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors"
              >
                Shop Eko Nocturne
              </Link>
              <Link
                to="/shop?category=fragrances"
                className="px-7 py-3.5 border border-[#171513] text-[#171513] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#171513] hover:text-[#FAF8F4] transition-colors"
              >
                All Fragrances
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL DARK ATELIER BANNER */}
      <section className="bg-[#1E1B18] text-[#FAF8F4] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#C6A474]">{settings.atelier_eyebrow}</p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.1] font-normal">
              {settings.atelier_title}
            </h2>
            <p className="text-sm sm:text-base text-[#C8BFB3] leading-relaxed">
              {settings.atelier_body}
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#DFC59B] border-b border-[#DFC59B] pb-1.5 hover:text-white hover:border-white transition-colors"
            >
              Read Our Story <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] overflow-hidden">
              <img
                src="/images/prod-agbada-espresso.jpg"
                alt="Menswear Linen Kaftan"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="aspect-[3/4] overflow-hidden mt-8">
              <img
                src="/images/prod-burner.jpg"
                alt="Travertine Mabkhara Home Ritual"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="text-center max-w-xl mx-auto mb-14">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#A07D4F] mb-2">Client Reflections</p>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#171513] font-normal">Across Nigeria</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {TESTIMONIALS.map((t) => (
            <div key={t.author} className="bg-white border border-[#E6DED1] p-8 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#A07D4F] text-[#A07D4F]" />
                  ))}
                </div>
                <p className="font-serif text-xl italic leading-relaxed text-[#171513] mb-6">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="pt-4 border-t border-[#EFE8DC]">
                <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[#171513]">{t.author}</p>
                <p className="text-xs text-[#8A7E70] mt-0.5">{t.city}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
