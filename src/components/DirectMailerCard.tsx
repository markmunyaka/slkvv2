'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const SLUG = 'direct-mailer';

const FALLBACK = {
  productName: 'Direct Mailer V2 — Proxy-Based Email Bomber',
  price: 69.99,
  features: [
    'Full RFC 5321/5322 Email Validation + SMTP VRFY pre-check',
    'Smart Bounce Listener (auto cleans dead emails)',
    'Per-Domain Rate Limiting (stealth mode activated)',
    'Full SMTP Auth Support (for those who still wanna relay)',
    'Auto List-Unsubscribe Headers (better deliverability)',
    'SQLite Results Database + Full Reports & Stats',
    'IP Reputation Pre-Check (know before you blow)',
    'TLS Certificate Enforcement Option',
    'Beautiful Template Editor with Live Preview',
    'Full CLI Feature Parity',
  ],
  useCases: [
    'Proxy-based direct mail campaigns',
    'Stealth email delivery without SMTP relays',
    'Bulk outreach with inbox placement optimization',
    'Automated bounce cleaning & reputation management',
  ],
  badges: ['🪟 Windows', '🔥 Proxy-Based', '📥 Instant Download', 'V2.2'],
  icon: '💣',
};

interface SoftwareData {
  name: string; description: string; price: number; icon: string;
  features: string[]; useCases: string[]; requirements: string[]; badges: string[];
}

interface PurchaseModalState {
  open: boolean; step: 'confirm' | 'success'; processing: boolean; insufficientBalance: boolean;
}

export default function DirectMailerCard() {
  const { user } = useAuth();
  const [data, setData] = useState<SoftwareData | null>(null);
  const [modal, setModal] = useState<PurchaseModalState>({ open: false, step: 'confirm', processing: false, insufficientBalance: false });

  useEffect(() => {
    fetch(`/api/store/software?slug=${SLUG}`)
      .then((r) => r.json())
      .then((json) => { if (json.ok && json.data) setData(json.data); })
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
    if (usdBalance < price) { setModal((p) => ({ ...p, insufficientBalance: true })); window.dispatchEvent(new CustomEvent('redirect-to-deposit', { detail: { required: price, balance: usdBalance } })); return; }
    setModal((p) => ({ ...p, processing: true }));
    try {
      const res = await fetch('/api/store/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: user?.id, productType: SLUG, productId: SLUG, productName, price, config: { deliveryMethod: 'download' } }) });
      if (!res.ok) throw new Error('Failed');
      const json = await res.json(); if (!json.ok) throw new Error(json.error || 'Order failed');
      const nb = usdBalance - price; localStorage.setItem('wallet_usd_balance', String(nb.toFixed(2))); window.dispatchEvent(new CustomEvent('wallet-balance-update', { detail: nb }));
      setModal((p) => ({ ...p, processing: false, step: 'success' }));
    } catch (e: any) { setModal((p) => ({ ...p, processing: false, insufficientBalance: false })); alert(e.message || 'Purchase failed.'); }
  };
  const handleClose = () => setModal({ open: false, step: 'confirm', processing: false, insufficientBalance: false });

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div><h1 className="text-3xl font-serif text-white mb-1">{icon} Direct Mailer V2</h1><p className="text-foreground-secondary text-sm">Proxy-Based Email Bomber — No SMTP needed. Pure direct sending.</p></div>
        <div className="flex items-center gap-3"><span className="text-3xl font-serif font-bold text-accent-gold">${price.toFixed(2)}</span><span className="text-xs text-foreground-secondary">one-time</span></div>
      </div>
      <div className="glass-lg rounded-2xl border border-accent-gold/20 p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 via-accent-gold/5 to-purple-500/5 pointer-events-none" />
        <div className="relative z-10"><div className="flex items-start gap-6 mb-6"><div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500/20 to-accent-gold/20 flex items-center justify-center text-3xl shrink-0 border border-red-500/30">{icon}</div><div><h2 className="text-2xl font-serif text-white mb-2">{productName}</h2><p className="text-foreground-secondary leading-relaxed">{data?.description || 'No SMTP needed. Pure direct sending through proxies only.'}</p></div></div><div className="flex items-center gap-3 mb-6 flex-wrap">{badges.map((b: string, i: number) => (<span key={i} className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs rounded-full ${i===1?'bg-red-500/10 text-red-400 border-red-500/30':i===3?'bg-accent-gold/10 text-accent-gold border-accent-gold/20':'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>{b}</span>))}</div></div>
      </div>
      <div className="glass-lg rounded-2xl border border-accent-gold/20 p-6 overflow-hidden">
        <h3 className="text-lg font-serif text-white mb-4 flex items-center gap-2"><span>🖼️</span> Interface Preview</h3>
        <p className="text-foreground-secondary text-sm mb-5">See the Direct Mailer V2 in action — clean, powerful, and built for speed.</p>
        <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/60"><img src="/direct-mailer-screenshot.png" alt="Direct Mailer V2 Interface Preview" className="w-full h-auto" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} /><div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20"><span className="text-6xl">{icon}</span></div></div>
        <p className="text-[10px] text-foreground-secondary/50 mt-2 text-center">Screenshot — actual software interface shown</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-lg rounded-2xl border border-white/10 p-6"><h3 className="text-lg font-serif text-white mb-4 flex items-center gap-2"><span>✨</span> Killer Features in V2.2</h3><ul className="space-y-3">{features.map((f: string, i: number) => (<li key={i} className="flex items-start gap-3 text-sm text-foreground-secondary"><span className="w-5 h-5 rounded-full bg-accent-gold/20 flex items-center justify-center text-[10px] text-accent-gold shrink-0 mt-0.5">✓</span>{f}</li>))}</ul></div>
        <div className="glass-lg rounded-2xl border border-white/10 p-6"><h3 className="text-lg font-serif text-white mb-4 flex items-center gap-2"><span>🎯</span> Use Cases</h3><div className="space-y-3 mb-6">{useCases.map((uc: string, i: number) => (<div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5"><span className="text-lg">{['🔥','🛡️','📬','🧹'][i]}</span><span className="text-sm text-white">{uc}</span></div>))}</div><button onClick={handleBuy} className="w-full py-3 text-base font-semibold rounded-xl bg-gradient-to-r from-accent-gold to-accent-gold-light text-black hover:shadow-xl hover:shadow-accent-gold/40 transition-all duration-300 active:scale-[0.98]">Buy Now — ${price.toFixed(2)}</button></div>
      </div>
      {data?.requirements?.length ? <div className="glass-lg rounded-xl border border-white/5 p-5"><h3 className="text-sm font-semibold text-foreground-secondary uppercase tracking-widest mb-3">📋 Requirements</h3><div className="flex items-center gap-6 flex-wrap text-sm text-foreground-secondary">{data.requirements.map((r: string, i: number) => (<span key={i} className="flex items-center gap-2">{r}</span>))}</div></div> : null}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[{icon:'📥',label:'Instant Download',desc:'Get the software immediately'},{icon:'🔒',label:'Secure Payment',desc:'Pay with crypto via wallet'},{icon:'🔄',label:'Lifetime Access',desc:'One-time purchase'},{icon:'⚡',label:'Proxy-Powered',desc:'No SMTP relays needed'}].map((f,i)=>(<div key={i} className="glass-lg p-4 rounded-xl border border-white/5 text-center"><span className="text-2xl block mb-2">{f.icon}</span><p className="text-white text-sm font-medium">{f.label}</p><p className="text-foreground-secondary text-[10px] mt-0.5">{f.desc}</p></div>))}</div>
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"><div className="glass-lg rounded-2xl border border-white/10 p-6 w-full max-w-md mx-4 animate-fade-in-up shadow-2xl overflow-hidden"><button onClick={handleClose} className="float-right text-foreground-secondary hover:text-white text-lg">✕</button>
        {modal.step==='confirm'?(<><div className="mb-6"><div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500/20 to-accent-gold/20 flex items-center justify-center text-xl mb-4">{icon}</div><h3 className="text-xl font-serif text-white mb-1">Confirm Purchase</h3><p className="text-sm text-foreground-secondary">You are purchasing <strong className="text-accent-gold">{productName}</strong></p></div><div className="space-y-3 mb-6"><div className="flex justify-between p-3 rounded-xl bg-white/5 border border-white/5"><span className="text-sm text-foreground-secondary">Product</span><span className="text-sm text-white font-medium">Direct Mailer V2</span></div><div className="flex justify-between p-3 rounded-xl bg-white/5 border border-white/5"><span className="text-sm text-foreground-secondary">Type</span><span className="text-sm text-accent-gold">One-time</span></div><div className="flex justify-between p-3 rounded-xl bg-white/5 border border-white/5"><span className="text-sm text-foreground-secondary">Total</span><span className="text-sm text-accent-gold font-bold">${price.toFixed(2)}</span></div></div>{modal.insufficientBalance&&<div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-sm text-amber-400">⚠️ Insufficient balance.</div>}<div className="p-3 rounded-xl bg-white/5 border border-white/5 mb-6"><p className="text-xs text-foreground-secondary">Wallet: <span className={usdBalance>=price?'text-emerald-400 font-bold':'text-amber-400 font-bold'}>${usdBalance.toFixed(2)}</span></p></div><div className="flex gap-3"><button onClick={handleClose} className="flex-1 py-2.5 text-sm rounded-xl border border-white/10 text-foreground-secondary hover:text-white">Cancel</button><button onClick={handleConfirm} disabled={modal.processing} className="flex-1 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-accent-gold to-accent-gold-light text-black disabled:opacity-60">{modal.processing?'Processing...':`Pay $${price.toFixed(2)}`}</button></div></>):(<div className="text-center py-4"><div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center text-3xl mb-4 animate-bounce-in">✅</div><h3 className="text-xl font-serif text-white mb-2">Purchase Successful!</h3><p className="text-sm text-foreground-secondary mb-6">Total: ${price.toFixed(2)}</p><button onClick={handleClose} className="w-full py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-accent-gold to-accent-gold-light text-black">Done</button></div>)}</div></div>
      )}
    </div>
  );
}