import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../lib/api.js';

const DEFAULT_SETTINGS = {
  announcement_text: 'Complimentary nationwide delivery on orders over ₦250,000',
  announcement_code: 'ARAQAH10',
  announcement_code_label: 'for 10% off',
  hero_eyebrow: 'Autumn / Winter Atelier · Lagos & Abuja',
  hero_title: 'Quiet luxury,',
  hero_title_italic: 'rooted in grace.',
  hero_subtitle:
    'Silk-nida modest wear, hand-embroidered kaftans, high-concentration oud extraits, and sculptural home rituals — delivered across Nigeria.',
  hero_cta_label: 'Explore Collection',
  hero_secondary_label: 'Discover Oud',
  hero_image: '/images/hero-editorial.jpg',
  fragrance_eyebrow: 'Fine Perfumery',
  fragrance_title: 'Blended for warmth.',
  fragrance_title_italic: 'Remembered long after.',
  fragrance_body:
    'Every araqah.ng fragrance is macerated for eight weeks in small batches using aged agarwood, Taif rose absolute, crushed green cardamom, and golden amber — engineered for extraordinary longevity in West African warmth.',
  atelier_eyebrow: 'The Lagos Atelier',
  atelier_title: 'Garments & rituals designed to be kept for years.',
  atelier_body:
    'From breathable Korean nida and hand-loomed silk-linen kaftans to solid travertine mabkharas carved with natural veining, every piece leaves our Victoria Island studio inspected, steamed, and nestled in linen-textured keepsake packaging.',
  store_address: '14 Adeola Odeku Street, Victoria Island, Lagos',
  store_phone: '+234 809 000 1234',
  store_email: 'concierge@araqah.ng',
  store_hours: 'Mon – Sat · 10:00am – 7:00pm WAT',
  free_delivery_threshold: '250000',
  footer_tagline:
    'Contemporary Nigerian house of modest luxury, artisanal oud fragrances, and enduring lifestyle objects — crafted with quiet discipline between Victoria Island, Lagos and Abuja.',
};

const SiteSettingsContext = createContext(null);

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const refresh = useCallback(async () => {
    try {
      const res = await apiFetch('/api/settings');
      if (res.settings) {
        setSettings((prev) => ({ ...prev, ...res.settings }));
      }
    } catch {
      // keep defaults
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SiteSettingsContext.Provider value={{ settings, setSettings, refresh }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    return { settings: DEFAULT_SETTINGS, setSettings: () => {}, refresh: async () => {} };
  }
  return ctx;
}
