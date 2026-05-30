'use client';

import { useState, useEffect } from 'react';

interface SoftwareProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  priceUnit: string;
  features: string;
  useCases: string;
  requirements: string;
  badges: string;
  icon: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export default function SoftwareProductsPage() {
  const [products, setProducts] = useState<SoftwareProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '', slug: '', description: '', price: 0, priceUnit: 'onetime',
    features: '', useCases: '', requirements: '', badges: '',
    icon: '📱', isActive: true, sortOrder: 0,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchProducts = () => {
    setLoading(true);
    fetch('/api/admin/store/software')
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setProducts(json.data);
        else setProducts([]);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleEdit = (p: SoftwareProduct) => {
    setForm({
      name: p.name, slug: p.slug, description: p.description,
      price: p.price, priceUnit: p.priceUnit,
      features: JSON.parse(p.features || '[]').join('\n'),
      useCases: JSON.parse(p.useCases || '[]').join('\n'),
      requirements: JSON.parse(p.requirements || '[]').join('\n'),
      badges: JSON.parse(p.badges || '[]').join('\n'),
      icon: p.icon, isActive: p.isActive, sortOrder: p.sortOrder,
    });
    setEditingId(p.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    const res = await fetch(`/api/admin/store/software?id=${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.ok) fetchProducts();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const url = '/api/admin/store/software';
      const method = editingId ? 'PATCH' : 'POST';
      const body = editingId
        ? { id: editingId, ...form, features: form.features.split('\n').filter(Boolean), useCases: form.useCases.split('\n').filter(Boolean), requirements: form.requirements.split('\n').filter(Boolean), badges: form.badges.split('\n').filter(Boolean) }
        : form;
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || 'Failed to save');
      setShowForm(false);
      setEditingId(null);
      setForm({ name: '', slug: '', description: '', price: 0, priceUnit: 'onetime', features: '', useCases: '', requirements: '', badges: '', icon: '📱', isActive: true, sortOrder: 0 });
      fetchProducts();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif text-white mb-1">Software Products</h1>
          <p className="text-sm text-foreground-secondary">Manage downloadable software products</p>
        </div>
        <button onClick={() => { setEditingId(null); setForm({ name: '', slug: '', description: '', price: 0, priceUnit: 'onetime', features: '', useCases: '', requirements: '', badges: '', icon: '📱', isActive: true, sortOrder: 0 }); setShowForm(true); }} className="px-5 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-accent-gold to-accent-gold-light text-black hover:shadow-lg transition-all">
          + Add Product
        </button>
      </div>

      {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-400">{error}</div>}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-lg rounded-2xl border border-white/10 p-6 w-full max-w-2xl mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-serif text-white">{editingId ? 'Edit Product' : 'New Product'}</h3>
              <button onClick={() => setShowForm(false)} className="text-foreground-secondary hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-foreground-secondary mb-1">Name *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" required />
                </div>
                <div>
                  <label className="block text-xs text-foreground-secondary mb-1">Slug *</label>
                  <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="numgen-pro" className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" required />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-foreground-secondary mb-1">Description</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-foreground-secondary mb-1">Price *</label>
                  <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" required />
                </div>
                <div>
                  <label className="block text-xs text-foreground-secondary mb-1">Price Unit</label>
                  <select value={form.priceUnit} onChange={(e) => setForm({ ...form, priceUnit: e.target.value })} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none">
                    <option value="onetime">One-time</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-foreground-secondary mb-1">Icon (emoji)</label>
                  <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-foreground-secondary mb-1">Sort Order</label>
                  <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-foreground-secondary mb-1">Features (one per line)</label>
                <textarea value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} rows={4} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs text-foreground-secondary mb-1">Use Cases (one per line)</label>
                <textarea value={form.useCases} onChange={(e) => setForm({ ...form, useCases: e.target.value })} rows={3} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs text-foreground-secondary mb-1">Requirements (one per line)</label>
                <textarea value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} rows={2} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs text-foreground-secondary mb-1">Badges (one per line, emoji + text)</label>
                <textarea value={form.badges} onChange={(e) => setForm({ ...form, badges: e.target.value })} rows={2} className="w-full py-2 px-3 text-sm rounded-lg border border-white/10 bg-white/5 text-white focus:border-accent-gold focus:outline-none" />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-accent-gold" />
                <span className="text-sm text-foreground-secondary">Active (visible in store)</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2.5 text-sm rounded-xl border border-white/10 text-foreground-secondary hover:text-white">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-accent-gold to-accent-gold-light text-black disabled:opacity-50">
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="glass-lg rounded-xl p-8 text-center"><p className="text-foreground-secondary">Loading...</p></div>
      ) : products.length === 0 ? (
        <div className="glass-lg rounded-xl p-12 text-center">
          <span className="text-4xl block mb-3">💿</span>
          <p className="text-lg text-white mb-1">No software products yet</p>
          <p className="text-sm text-foreground-secondary">Click "Add Product" to create your first one</p>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p.id} className="glass-lg rounded-xl p-5 border border-white/5 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{p.icon || '📱'}</span>
                  <div>
                    <p className="text-white font-medium">{p.name}</p>
                    <p className="text-xs text-foreground-secondary">{p.slug} · ${p.price}/{p.priceUnit} · {p.description?.slice(0, 80)}...</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                    {p.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(p)} className="px-3 py-1.5 text-xs rounded-lg border border-white/10 text-foreground-secondary hover:text-white">Edit</button>
                <button onClick={() => handleDelete(p.id)} className="px-3 py-1.5 text-xs rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}