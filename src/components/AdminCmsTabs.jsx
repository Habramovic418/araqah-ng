import React, { useState, useEffect } from 'react';
import { Upload, Save, Plus, Trash2, Pencil, X, Loader2, Tag, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { formatNGN } from '../lib/format.js';
import { useSiteSettings } from '../context/SiteSettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export async function uploadImageFile(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
  const res = await apiFetch('/api/admin/upload', {
    method: 'POST',
    body: { dataUrl },
  });
  return res.url;
}

export function ImageUploadField({ label, value, onChange, presets = [] }) {
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      onChange(url);
      showToast('Image uploaded successfully.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-20 h-24 bg-[#F2EDE4] border border-[#DDD4C6] shrink-0 overflow-hidden">
          {value ? (
            <img src={value} alt="" className="w-full h-full object-cover object-top" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[10px] text-[#9C9082]">None</div>
          )}
        </div>
        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap gap-2">
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#171513] text-[#FAF8F4] text-[11px] uppercase tracking-[0.12em] hover:bg-[#A07D4F] transition-colors">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {uploading ? 'Uploading...' : 'Upload Photo'}
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleFile} />
            </label>
            {presets.length > 0 && (
              <select
                value={presets.some((p) => p.url === value) ? value : ''}
                onChange={(e) => e.target.value && onChange(e.target.value)}
                className="px-3 py-2 bg-white border border-[#DDD4C6] text-xs outline-none focus:border-[#171513]"
              >
                <option value="">Choose preset...</option>
                {presets.map((p) => (
                  <option key={p.url} value={p.url}>{p.label}</option>
                ))}
              </select>
            )}
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or https://..."
            className="w-full px-3 py-2 bg-white border border-[#DDD4C6] text-xs outline-none focus:border-[#171513]"
          />
        </div>
      </div>
    </div>
  );
}

export function SiteContentTab({ presets }) {
  const { settings, setSettings } = useSiteSettings();
  const { showToast } = useToast();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/settings', {
        method: 'PUT',
        body: { settings: form },
      });
      setSettings(res.settings);
      showToast('Website content saved! Changes are live on the storefront.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      {/* Announcement Bar */}
      <section className="bg-white border border-[#E3DBCE] p-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#171513]">Top Announcement Bar</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-3">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Banner Message</label>
            <input
              value={form.announcement_text || ''}
              onChange={set('announcement_text')}
              className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Highlighted Promo Code</label>
            <input
              value={form.announcement_code || ''}
              onChange={set('announcement_code')}
              className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm uppercase outline-none focus:border-[#171513]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Code Description</label>
            <input
              value={form.announcement_code_label || ''}
              onChange={set('announcement_code_label')}
              placeholder="for 10% off"
              className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
            />
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="bg-white border border-[#E3DBCE] p-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#171513]">Homepage Hero Campaign</h2>
        <ImageUploadField
          label="Hero Banner Image"
          value={form.hero_image || ''}
          onChange={(url) => setForm((prev) => ({ ...prev, hero_image: url }))}
          presets={presets}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Eyebrow Label</label>
            <input
              value={form.hero_eyebrow || ''}
              onChange={set('hero_eyebrow')}
              className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Headline Line 1</label>
            <input
              value={form.hero_title || ''}
              onChange={set('hero_title')}
              className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Headline Line 2 (Italic)</label>
            <input
              value={form.hero_title_italic || ''}
              onChange={set('hero_title_italic')}
              className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Subtitle Copy</label>
            <textarea
              rows={2}
              value={form.hero_subtitle || ''}
              onChange={set('hero_subtitle')}
              className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Primary Button Label</label>
            <input
              value={form.hero_cta_label || ''}
              onChange={set('hero_cta_label')}
              className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Secondary Button Label</label>
            <input
              value={form.hero_secondary_label || ''}
              onChange={set('hero_secondary_label')}
              className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
            />
          </div>
        </div>
      </section>

      {/* Editorial Sections */}
      <section className="bg-white border border-[#E3DBCE] p-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#171513]">Fragrance &amp; Atelier Stories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Fragrance Title</label>
            <input value={form.fragrance_title || ''} onChange={set('fragrance_title')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Fragrance Title (Italic)</label>
            <input value={form.fragrance_title_italic || ''} onChange={set('fragrance_title_italic')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Fragrance Description</label>
            <textarea rows={2} value={form.fragrance_body || ''} onChange={set('fragrance_body')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
          <div className="sm:col-span-2 pt-2 border-t border-[#EFE8DC]">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Atelier Banner Headline</label>
            <input value={form.atelier_title || ''} onChange={set('atelier_title')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Atelier Story</label>
            <textarea rows={3} value={form.atelier_body || ''} onChange={set('atelier_body')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
        </div>
      </section>

      {/* Contact & Footer */}
      <section className="bg-white border border-[#E3DBCE] p-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#171513]">Showroom, Contact &amp; Footer</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Store Address</label>
            <input value={form.store_address || ''} onChange={set('store_address')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Phone / WhatsApp</label>
            <input value={form.store_phone || ''} onChange={set('store_phone')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Concierge Email</label>
            <input value={form.store_email || ''} onChange={set('store_email')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Opening Hours</label>
            <input value={form.store_hours || ''} onChange={set('store_hours')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Footer Brand Tagline</label>
            <textarea rows={2} value={form.footer_tagline || ''} onChange={set('footer_tagline')} className="w-full px-3.5 py-2.5 border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]" />
          </div>
        </div>
      </section>

      <div className="sticky bottom-5 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3.5 bg-[#171513] text-[#FAF8F4] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#A07D4F] shadow-xl transition-colors inline-flex items-center gap-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save All Website Changes
        </button>
      </div>
    </form>
  );
}

export function CategoriesTab({ categories, onReload, presets }) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', image_url: '/images/prod-abaya-sand.jpg', sort_order: 1 });
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing('new');
    setForm({ name: '', description: '', image_url: '/images/prod-abaya-sand.jpg', sort_order: categories.length + 1 });
  };

  const openEdit = (cat) => {
    setEditing(cat.id);
    setForm({ name: cat.name, description: cat.description || '', image_url: cat.image_url || '', sort_order: cat.sort_order || 1 });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing === 'new') {
        await apiFetch('/api/admin/categories', { method: 'POST', body: form });
        showToast('Category added.');
      } else {
        await apiFetch(`/api/admin/categories/${editing}`, { method: 'PUT', body: form });
        showToast('Category updated.');
      }
      setEditing(null);
      onReload();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await apiFetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
      showToast('Category deleted.');
      onReload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          onClick={openNew}
          className="px-5 py-2.5 bg-[#171513] text-[#FAF8F4] text-xs tracking-[0.14em] uppercase inline-flex items-center gap-1.5 hover:bg-[#A07D4F]"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white border border-[#E3DBCE] p-5 flex gap-4">
            <img src={cat.image_url} alt={cat.name} className="w-24 h-32 object-cover object-top bg-[#F2EDE4] shrink-0" />
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#A07D4F]">{cat.product_count} products</p>
                <h3 className="font-serif text-2xl text-[#171513]">{cat.name}</h3>
                <p className="text-xs text-[#6F665B] mt-1 line-clamp-2">{cat.description}</p>
              </div>
              <div className="flex items-center gap-3 pt-3">
                <button
                  onClick={() => openEdit(cat)}
                  className="text-xs uppercase tracking-wider text-[#171513] hover:text-[#A07D4F] inline-flex items-center gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(cat)}
                  className="text-xs uppercase tracking-wider text-[#8A7E70] hover:text-rose-700 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#171513]/55" onClick={() => setEditing(null)} />
          <div className="relative w-full max-w-lg bg-[#FAF8F4] border border-[#E3DBCE] p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E3DBCE] pb-3">
              <h3 className="font-serif text-2xl">{editing === 'new' ? 'New Category' : 'Edit Category'}</h3>
              <button onClick={() => setEditing(null)}><X className="w-5 h-5 text-[#6F665B]" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD4C6] text-sm outline-none focus:border-[#171513]"
                />
              </div>
              <ImageUploadField
                label="Cover Image"
                value={form.image_url}
                onChange={(url) => setForm({ ...form, image_url: url })}
                presets={presets}
              />
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="px-5 py-2.5 border border-[#DDD4C6] text-xs uppercase tracking-wider">Cancel</button>
                <button type="submit" disabled={saving} className="px-6 py-2.5 bg-[#171513] text-[#FAF8F4] text-xs uppercase tracking-wider hover:bg-[#A07D4F]">
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function PromosTab() {
  const { showToast } = useToast();
  const [promos, setPromos] = useState([]);
  const [form, setForm] = useState({ code: '', discount_type: 'percent', discount_value: '10', min_order_ngn: '50000' });
  const [adding, setAdding] = useState(false);

  const load = () => apiFetch('/api/admin/promos').then((r) => setPromos(r.promos || []));
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      await apiFetch('/api/admin/promos', {
        method: 'POST',
        body: {
          code: form.code.toUpperCase(),
          discount_type: form.discount_type,
          discount_value: Number(form.discount_value),
          min_order_ngn: Number(form.min_order_ngn || 0),
        },
      });
      setForm({ code: '', discount_type: 'percent', discount_value: '10', min_order_ngn: '50000' });
      showToast('Promo code created.');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAdding(false);
    }
  };

  const toggleActive = async (p) => {
    await apiFetch(`/api/admin/promos/${p.id}`, { method: 'PATCH', body: { active: !p.active } });
    load();
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete promo code ${p.code}?`)) return;
    await apiFetch(`/api/admin/promos/${p.id}`, { method: 'DELETE' });
    showToast(`${p.code} removed.`);
    load();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <form onSubmit={handleCreate} className="bg-white border border-[#E3DBCE] p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Code</label>
          <input
            required
            placeholder="EID20"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            className="w-full px-3 py-2.5 border border-[#DDD4C6] text-xs uppercase outline-none focus:border-[#171513]"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Type</label>
          <select
            value={form.discount_type}
            onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
            className="w-full px-3 py-2.5 bg-white border border-[#DDD4C6] text-xs outline-none"
          >
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed (₦)</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Value</label>
          <input
            required
            type="number"
            value={form.discount_value}
            onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
            className="w-full px-3 py-2.5 border border-[#DDD4C6] text-xs outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6F665B] mb-1">Min Order (₦)</label>
          <input
            type="number"
            value={form.min_order_ngn}
            onChange={(e) => setForm({ ...form, min_order_ngn: e.target.value })}
            className="w-full px-3 py-2.5 border border-[#DDD4C6] text-xs outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={adding}
          className="px-4 py-2.5 bg-[#171513] text-[#FAF8F4] text-xs uppercase tracking-[0.14em] hover:bg-[#A07D4F]"
        >
          {adding ? '...' : 'Add Code'}
        </button>
      </form>

      <div className="bg-white border border-[#E3DBCE] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF8F4] text-[11px] uppercase tracking-[0.12em] text-[#7D7367] border-b border-[#E3DBCE]">
            <tr>
              <th className="px-5 py-3.5">Code</th>
              <th className="px-5 py-3.5">Discount</th>
              <th className="px-5 py-3.5">Min Order</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE8DC]">
            {promos.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-4 font-mono font-semibold text-[#171513]">
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#A07D4F]" /> {p.code}
                  </span>
                </td>
                <td className="px-5 py-4">
                  {p.discount_type === 'percent' ? `${p.discount_value}% off` : `${formatNGN(p.discount_value)} off`}
                </td>
                <td className="px-5 py-4 text-[#6F665B]">{formatNGN(p.min_order_ngn)}</td>
                <td className="px-5 py-4">
                  <button
                    onClick={() => toggleActive(p)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-wider border ${
                      p.active
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-stone-100 text-stone-600 border-stone-200'
                    }`}
                  >
                    {p.active ? <><CheckCircle2 className="w-3 h-3" /> Active</> : 'Paused'}
                  </button>
                </td>
                <td className="px-5 py-4 text-right">
                  <button onClick={() => remove(p)} className="text-[#8A7E70] hover:text-rose-700 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
