import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Phone, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext.jsx';

export default function AboutPage() {
  const { settings } = useSiteSettings();
  return (
    <div className="bg-[#FAF8F4]">
      <section className="relative h-[52vh] min-h-[380px] flex items-center justify-center overflow-hidden bg-[#1E1B18]">
        <img
          src="/images/hero-editorial.jpg"
          alt="araqah.ng Atelier"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div className="relative z-10 text-center text-[#FAF8F4] px-4 max-w-2xl">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#DFC59B] mb-3">The House of Araqah</p>
          <h1 className="font-serif text-5xl sm:text-6xl font-normal">Heritage, distilled.</h1>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-20 space-y-8 text-center">
        <h2 className="font-serif text-3xl sm:text-4xl text-[#171513] leading-snug font-normal">
          Born from the belief that modesty and luxury speak the same quiet language.
        </h2>
        <p className="text-base text-[#5E564C] leading-relaxed">
          <strong className="text-[#171513] font-medium">araqah.ng</strong> is a contemporary Nigerian house uniting fluid modest tailoring, hand-embroidered kaftans, aged oud extraits de parfum, and serene objects for the home. Every collection is developed in limited runs between Lagos and Abuja — selecting natural breathable silks, Belgian-style washed linen, solid travertine stone, and high-concentration perfume oils engineered to linger effortlessly in warm climates.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 text-left border-t border-[#E3DBCE]">
          {[
            {
              num: '01',
              title: 'Thoughtful Tailoring',
              text: 'Every abaya and kaftan is finished with French internal seams, concealed closures, and generous drape meant to move gracefully from dawn prayer to evening dinner.',
            },
            {
              num: '02',
              title: 'Olfactory Discipline',
              text: 'We partner with independent perfumers to macerate small batches of cardamom, Taif rose, aged agarwood, and amber without synthetic harshness.',
            },
            {
              num: '03',
              title: 'Nationwide Care',
              text: 'From Victoria Island to Maitama, Port Harcourt, and Kano, each parcel arrives protected in reusable linen garment covers and rigid keepsake boxes.',
            },
          ].map((p) => (
            <div key={p.num} className="space-y-2.5">
              <p className="font-serif text-3xl text-[#A07D4F]">{p.num}</p>
              <h3 className="font-serif text-2xl text-[#171513]">{p.title}</h3>
              <p className="text-sm text-[#6F665B] leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#F2EDE4] border-y border-[#E3DBCE] py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="aspect-[4/3] overflow-hidden">
            <img src="/images/prod-burner.jpg" alt="Victoria Island Atelier" className="w-full h-full object-cover" />
          </div>
          <div className="space-y-4">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#A07D4F]">Visit the Showroom</p>
            <h3 className="font-serif text-4xl text-[#171513] font-normal">Victoria Island, Lagos</h3>
            <div className="space-y-2.5 text-sm text-[#4C453D]">
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#A07D4F]" /> {settings.store_address}
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#A07D4F]" /> {settings.store_hours}
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#A07D4F]" /> {settings.store_phone} · {settings.store_email}
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 mt-2 px-7 py-3.5 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.16em] uppercase hover:bg-[#A07D4F] transition-colors"
            >
              Shop the Collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
