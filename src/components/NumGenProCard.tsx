'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const SLUG = 'numgen-pro';

// Fallback data in case API fails
const FALLBACK = {
  productId: 'numgen-pro-v1',
  productName: 'NumGen Pro - USA Phone Number Generator & Carrier Validator',
  price: 49.99,
  features: [
    'Generate 1-10,000 numbers per batch',
    'Filter by state or custom area codes',
    'Verify via NumVerify API (carrier, line type, validity)',
    'Auto-save results organized by carrier (Verizon, ATT, T-Mobile, etc.)',
    'Export: All | Valid | Mobile | Landline | VoIP | Active',
    'Multi-API key rotation (beat rate limits)',
    'Live statistics panel',
    'Clean modern GUI',
  ],
  useCases: [
    'Lead generation & validation',
    'SMS/call campaign preparation',
    'Telecom market research',
    'Data cleaning & enrichment',
  ],
  badges: ['🪟 Windows 10/11', '🔑 NumVerify API (free tier available)', '📥 Instant Download'],
  icon: '📱',
};

interface SoftwareData {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  icon: string;
  features: string[];
  useCases: string[];
  requirements: string[];
  badges: string[];
  isActive: boolean;
}

interface PurchaseModalState {
  open: boolean;
  step: 'confirm' | 'success';
  processing: boolean;
  insufficientBalance: boolean;
}

export default function NumGenProCard() {
  const { user } = useAuth();
  const [data, setData] = useState<SoftwareData | null>(null);
  const [modal, setModal] = useState<PurchaseModalState>({
    open: false, step: 'confirm', processing: false, insufficientBalance: false,
  });

  useEffect(() => {
    fetch(`/api/store/software?slug=${SLUG}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.ok && json.data) setData(json.data);
      })
      .catch(() => {});
  }, []);

  const productName = data?.name || FALLBACK.productName;
  const price = data?.price ?? FALLBACK.price;
  const features = data?.features || FALLBACK.features;
  const useCases = data?.useCases || FALLBACK.useCases;
  const badges = data?.badges || FALLBACK.badges;
  const icon = data?.icon || FALLBACK.icon;

  const usdBalance = typeof window !== 'undefined' ? parseFloat(localStorage.getItem('wallet_usd_balance') || '0') : 0;

  const handleBuy = () => setModal({ open: true, step: 'confirm', processing: false, insufficientBalance: false });

  const handleConfirm = async () => {
    if (usdBalance < price) {
      setModal((prev) => ({ ...prev, insufficientBalance: true }));
      window.dispatchEvent(new CustomEvent('redirect-to-deposit', { detail: { required: price, balance: usdBalance } }));
      return;
    }
    setModal((prev) => ({ ...prev, processing: true }));
    try {
      const res = await fetch('/api/store/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id, productType: SLUG, productId: SLUG, productName, price, config: { deliveryMethod: 'download' } }),
      });
      if (!res.ok) throw new Error('Failed');
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || 'Order failed');
      const newBalance = usdBalance - price;
      localStorage.setItem('wallet_usd_balance', String(newBalance.toFixed(2)));
      window.dispatchEvent(new CustomEvent('wallet-balance-update', { detail: newBalance }));
      setModal((prev) => ({ ...prev, processing: false, step: 'success' }));
    } catch (err: any) {
      setModal((prev) => ({ ...prev, processing: false, insufficientBalance: false }));
      alert(err.message || 'Purchase failed.');
    }
  };

  const handleClose = () => setModal({ open: false, step: 'confirm', processing: false, insufficientBalance: false });

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div><h1 className="text-3xl font-serif text-white mb-1">{icon} {productName.split(' -')[0]}</h1><p className="text-foreground-secondary text-sm">{productName.includes('-') ? productName.split('- ')[1] : ''}</p></div>
        <div className="flex items-center gap-3"><span className="text-3xl font-serif font-bold text-accent-gold">${price.toFixed(2)}</span><span className="text-xs text-foreground-secondary">one-time</span></div>
      </div>

      <div className="glass-lg rounded-2xl border border-accent-gold/20 p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-gold/5 via-accent-neon-blue/5 to-purple-500/5 pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-start gap-6 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-gold/20 to-accent-neon-blue/20 flex items-center justify-center text-3xl shrink-0 border border-accent-gold/30">{icon}</div>
            <div><h2 className="text-2xl font-serif text-white mb-2">{productName}</h2><p className="text-foreground-secondary leading-relaxed">{data?.description || 'Professional desktop software for generating and validating US phone numbers with real-time carrier detection.'}</p></div>
          </div>
          <div className="flex items-center gap-3 mb-6 flex-wrap">{badges.map((b: string, i: number) => (<span key={i} className="inline-flex items-center gap-1.5 px-3 py-1 text-xs rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{b}</span>))}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-lg rounded-2xl border border-white/10 p-6">
          <h3 className="text-lg font-serif text-white mb-4 flex items-center gap-2"><span>✨</span> Features</h3>
          <ul className="space-y-3">{features.map((f: string, i: number) => (<li key={i} className="flex items-start gap-3 text-sm text-foreground-secondary"><span className="w-5 h-5 rounded-full bg-accent-gold/20 flex items-center justify-center text-[10px] text-accent-gold shrink-0 mt-0.5">✓</span>{f}</li>))}</ul>
        </div>
        <div className="glass-lg rounded-2xl border border-white/10 p-6">
          <h3 className="text-lg font-serif text-white mb-4 flex items-center gap-2"><span>🎯</span> Use Cases</h3>
          <div className="space-y-3 mb-6">{useCases.map((uc: string, i: number) => (<div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5"><span className="text-lg">{['📊', '💬', '🔬', '🧹'][i]}</span><span className="text-sm text-white">{uc}</span></div>))}</div>
          <button onClick={handleBuy} className="w-full py-3 text-base font-semibold rounded-xl bg-gradient-to-r from-accent-gold to-accent-gold-light text-black hover:shadow-xl hover:shadow-accent-gold/40 transition-all duration-300 active:scale-[0.98]">Buy Now — ${price.toFixed(2)}</button>
        </div>
      </div>

      {data?.requirements?.length ? (
        <div className="glass-lg rounded-xl border border-white/5 p-5">
          <h3 className="text-sm font-semibold text-foreground-secondary uppercase tracking-widest mb-3">📋 Requirements</h3>
          <div className="flex items-center gap-6 flex-wrap text-sm text-foreground-secondary">{data.requirements.map((r: string, i: number) => (<span key={i} className="flex items-center gap-2">{r}</span>))}</div>
        </div>
      ) : null}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[{ icon: '📥', label: 'Instant Download', desc: 'Get the software immediately' }, { icon: '🔒', label: 'Secure Payment', desc: 'Pay with crypto via wallet' }, { icon: '🔄', label: 'Lifetime Access', desc: 'One-time purchase' }, { icon: '🛡️', label: 'Verified Software', desc: 'Tested on Windows 10 and 11' }].map((f, i) => (<div key={i} className="glass-lg p-4 rounded-xl border border-white/5 text-center"><span className="text-2xl block mb-2">{f.icon}</span><p className="text-white text-sm font-medium">{f.label}</p><p className="text-foreground-secondary text-[10px] mt-0.5">{f.desc}</p></div>))}
      </div>

      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-lg rounded-2xl border border-white/10 p-6 w-full max-w-md mx-4 animate-fade-in-up shadow-2xl overflow-hidden">
            <button onClick={handleClose} className="float-right text-foreground-secondary hover:text-white text-lg transition-colors">✕</button>
            {modal.step === 'confirm' ? (<>
              <div className="mb-6"><div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-gold/20 to-accent-neon-blue/20 flex items-center justify-center text-xl mb-4">{icon}</div><h3 className="text-xl font-serif text-white mb-1">Confirm Purchase</h3><p className="text-sm text-foreground-secondary">You are purchasing <strong className="text-accent-gold">{productName}</strong></p></div>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between p-3 rounded-xl bg-white/5 border border-white/5"><span className="text-sm text-foreground-secondary">Product</span><span className="text-sm text-white font-medium">{productName.split(' -')[0]}</span></div>
                <div className="flex justify-between p-3 rounded-xl bg-white/5 border border-white/5"><span className="text-sm text-foreground-secondary">Type</span><span className="text-sm text-accent-gold">One-time</span></div>
                <div className="flex justify-between p-3 rounded-xl bg-white/5 border border-white/5"><span className="text-sm text-foreground-secondary">Total</span><span className="text-sm text-accent-gold font-bold">${price.toFixed(2)}</span></div>
              </div>
              {modal.insufficientBalance && <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-sm text-amber-400">⚠️ Insufficient balance. Need <strong>${price.toFixed(2)}</strong>, have <strong>${usdBalance.toFixed(2)}</strong>.</div>}
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 mb-6"><p className="text-xs text-foreground-secondary">Wallet: <span className={usdBalance >= price ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>${usdBalance.toFixed(2)}</span></p></div>
              <div className="flex gap-3"><button onClick={handleClose} className="flex-1 py-2.5 text-sm rounded-xl border border-white/10 text-foreground-secondary hover:text-white">Cancel</button><button onClick={handleConfirm} disabled={modal.processing} className="flex-1 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-accent-gold to-accent-gold-light text-black disabled:opacity-60">{modal.processing ? 'Processing...' : `Pay $${price.toFixed(2)}`}</button></div>
            </>) : (<>
              <div className="text-center py-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center text-3xl mb-4 animate-bounce-in">✅</div>
                <h3 className="text-xl font-serif text-white mb-2">Purchase Successful!</h3>
                <p className="text-sm text-foreground-secondary mb-6">Total: ${price.toFixed(2)}</p>
                <button onClick={handleClose} className="w-full py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-accent-gold to-accent-gold-light text-black">Done</button>
              </div>
            </>)}
          </div>
        </div>
      )}
    </div>
  );
}