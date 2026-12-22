'use client';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { Gift, Sparkles, Heart, Tag, Loader2, Check, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

const presets = [50, 100, 200];

export default function GiftCardsClient() {
  const { data: session } = useSession() || {};
  const [amount, setAmount] = useState(100);
  const [customAmount, setCustomAmount] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [buyerEmail, setBuyerEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [message, setMessage] = useState('');
  const [careType, setCareType] = useState('');
  const [services, setServices] = useState<{ name: string; price: number }[]>([]);
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  // Vérification d'email (optionnelle, non bloquante)
  const [verifyStep, setVerifyStep] = useState<'idle' | 'sent' | 'verified'>('idle');
  const [codeInput, setCodeInput] = useState('');
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setInterval(() => setResendIn((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendIn]);

  const sendCode = async () => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(buyerEmail.trim())) { toast.error('Indiquez d\'abord votre email'); return; }
    setVerifyBusy(true);
    try {
      const res = await fetch('/api/account/verify/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: buyerEmail.trim() }) });
      const d = await res.json();
      if (d?.hasAccount) { toast.info('Vous avez déjà un compte avec cet email — connectez-vous pour retrouver vos cartes.'); }
      else if (res.ok && d?.sent) { setVerifyStep('sent'); setCodeInput(''); setResendIn(30); toast.success('Code envoyé par email'); }
      else toast.error(d?.error ?? 'Erreur');
    } catch { toast.error('Erreur'); }
    setVerifyBusy(false);
  };

  const confirmCode = async () => {
    if (!codeInput.trim()) { toast.error('Saisissez le code reçu'); return; }
    setVerifyBusy(true);
    try {
      const res = await fetch('/api/account/verify/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: buyerEmail.trim(), code: codeInput.trim() }) });
      const d = await res.json();
      if (res.ok && d?.verified) { setVerifyStep('verified'); toast.success('Email vérifié !'); }
      else toast.error(d?.error ?? 'Code incorrect');
    } catch { toast.error('Erreur'); }
    setVerifyBusy(false);
  };

  const resetVerify = () => { setVerifyStep('idle'); setCodeInput(''); setResendIn(0); };

  // Pré-remplit l'email si l'acheteuse est déjà connectée.
  useEffect(() => {
    const e = (session?.user as any)?.email;
    if (e && !buyerEmail) setBuyerEmail(e);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // Charge les soins (nom + prix) pour proposer un tarif selon le type de soin choisi.
  useEffect(() => {
    fetch('/api/services').then((r) => r.json())
      .then((d) => setServices((d?.services ?? []).map((s: any) => ({ name: s?.name ?? '', price: Number(s?.price ?? 0) })).filter((s: any) => s.name)))
      .catch(() => {});
  }, []);

  // Choix d'un soin → propose son tarif (montant éditable, tarif libre conservé).
  const onSelectCare = (name: string) => {
    setCareType(name);
    const svc = services.find((s) => s.name === name);
    if (svc && svc.price > 0) { setIsCustom(true); setCustomAmount(String(svc.price)); }
  };

  const finalAmount = isCustom ? (parseFloat(customAmount) || 0) : amount;
  const discount = promoApplied ? (promoApplied.type === 'percentage' ? finalAmount * (promoApplied.value ?? 0) / 100 : (promoApplied.value ?? 0)) : 0;
  const total = Math.max(0, finalAmount - discount);

  const applyPromo = async () => {
    if (!promoCode) return;
    try {
      const res = await fetch(`/api/discount-codes/validate?code=${promoCode}&amount=${finalAmount}`);
      const data = await res.json();
      if (res.ok && data?.valid) { setPromoApplied(data); toast.success('Code promo appliqué !'); }
      else { toast.error(data?.error ?? 'Code invalide'); setPromoApplied(null); }
    } catch { toast.error('Erreur'); }
  };

  const handlePurchase = async () => {
    if (finalAmount < 10) { toast.error('Montant minimum : 10€'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(buyerEmail.trim())) { toast.error('Indiquez votre email pour recevoir la carte'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/gift-cards/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: finalAmount, buyerEmail: buyerEmail.trim(), recipientName, recipientEmail, personalMessage: message, careType, promoCode: promoApplied ? promoCode : '' }),
      });
      const data = await res.json();
      if (data?.url) { window.location.href = data.url; }
      else { toast.error(data?.error ?? 'Erreur lors du paiement'); }
    } catch { toast.error('Erreur'); }
    setLoading(false);
  };

  return (
    <>
      <section className="py-16 bg-[#F8F4EF]">
        <div className="max-w-[1200px] mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Gift size={32} className="text-[#C98F79] mx-auto mb-3" />
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-[#3B312D] mt-3">Cartes Cadeaux</h1>
            <p className="text-[#3B312D]/60 mt-4 max-w-xl mx-auto">Offrez un moment de bien-être exceptionnel à vos proches. Personnalisez votre carte cadeau.</p>
          </motion.div>
        </div>
      </section>
      <section className="py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F8F4EF] mb-6">
                <Image src="https://cdn.abacus.ai/images/1c8e6e93-8cf8-45fe-b73c-221a1c53bf94.png" alt="Carte cadeau Holisya" fill className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3B312D]/60 to-transparent" />
                <div className="absolute bottom-6 left-6 text-white">
                  <p className="text-sm font-medium opacity-80">Carte Cadeau Holisya</p>
                  <p className="font-playfair text-3xl font-bold">{finalAmount}€</p>
                </div>
              </div>
              <div className="bg-[#F8F4EF] rounded-xl p-6">
                <h3 className="font-playfair text-lg font-semibold text-[#3B312D] mb-3"><Sparkles size={16} className="inline text-[#C98F79] mr-2" />Inclus avec votre carte</h3>
                <ul className="space-y-2 text-sm text-[#3B312D]/70">
                  <li className="flex items-center gap-2"><Check size={14} className="text-[#AAB7A0]" />Code unique personnalisé</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-[#AAB7A0]" />Validité 12 mois</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-[#AAB7A0]" />Message personnalisé</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-[#AAB7A0]" />Envoi par email au destinataire</li>
                </ul>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="space-y-6">
              <div>
                <label className="text-sm font-medium text-[#3B312D]">Montant de la carte</label>
                <div className="flex gap-3 mt-2 flex-wrap">
                  {presets.map((p: number) => (
                    <button key={p} onClick={() => { setAmount(p); setIsCustom(false); setCareType(''); }}
                      className={`px-5 py-3 rounded-lg font-medium text-sm transition-all ${!isCustom && !careType && amount === p ? 'bg-[#C98F79] text-white shadow-sm' : 'bg-[#F8F4EF] text-[#3B312D] hover:bg-[#C98F79]/10'}`}>
                      {p}€
                    </button>
                  ))}
                  <button onClick={() => { setIsCustom(true); setCareType(''); }}
                    className={`px-5 py-3 rounded-lg font-medium text-sm transition-all ${isCustom && !careType ? 'bg-[#C98F79] text-white shadow-sm' : 'bg-[#F8F4EF] text-[#3B312D] hover:bg-[#C98F79]/10'}`}>
                    Montant libre
                  </button>
                </div>
                {isCustom && (
                  <input type="number" min={10} value={customAmount} onChange={(e: any) => setCustomAmount(e.target?.value ?? '')}
                    placeholder="Montant en € (min. 10€)" className="w-full mt-3 px-4 py-3 text-sm border border-[#F8F4EF] rounded-lg bg-[#F8F4EF]/50 focus:outline-none focus:ring-2 focus:ring-[#C98F79]/30 text-[#3B312D]" />
                )}
                {services.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs text-[#3B312D]/50 mb-1.5">ou sélectionnez un soin à offrir</p>
                    <select value={careType} onChange={(e: any) => onSelectCare(e.target?.value ?? '')}
                      className="w-full px-4 py-3 text-sm border border-[#F8F4EF] rounded-lg bg-[#F8F4EF]/50 focus:outline-none focus:ring-2 focus:ring-[#C98F79]/30 text-[#3B312D]">
                      <option value="">Choisir un soin…</option>
                      {services.map((s) => <option key={s.name} value={s.name}>{s.name}{s.price > 0 ? ` — ${s.price}€` : ''}</option>)}
                    </select>
                    <p className="text-[11px] text-[#3B312D]/40 mt-1">Le montant de la carte est ajusté au tarif du soin — modifiable librement.</p>
                  </div>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-[#3B312D]">Votre email</label>
                <input type="email" value={buyerEmail} onChange={(e: any) => { setBuyerEmail(e.target?.value ?? ''); if (verifyStep !== 'idle') resetVerify(); }} placeholder="pour recevoir la carte et votre reçu"
                  className="w-full mt-2 px-4 py-3 text-sm border border-[#F8F4EF] rounded-lg bg-[#F8F4EF]/50 focus:outline-none focus:ring-2 focus:ring-[#C98F79]/30 text-[#3B312D]" />
                <p className="text-[11px] text-[#3B312D]/40 mt-1">Aucun compte nécessaire pour acheter — vous pourrez en créer un après, d'un clic, depuis l'email reçu.</p>

                {/* Vérification d'email — optionnelle, non bloquante */}
                {verifyStep === 'verified' ? (
                  <div className="mt-2 flex items-center gap-2 text-sm text-[#AAB7A0] bg-[#AAB7A0]/10 rounded-lg px-3 py-2">
                    <Check size={15} /> Email vérifié — votre carte est sécurisée.
                  </div>
                ) : (
                  <div className="mt-2 bg-[#F8F4EF] rounded-lg p-3">
                    {verifyStep === 'idle' ? (
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <p className="text-xs text-[#3B312D]/60 flex items-center gap-1.5"><ShieldCheck size={14} className="text-[#AAB7A0] flex-none" />Vérifiez votre email pour ne pas perdre votre carte <span className="text-[#3B312D]/40">(facultatif)</span></p>
                        <button type="button" onClick={sendCode} disabled={verifyBusy}
                          className="px-3 py-1.5 bg-[#AAB7A0] text-white text-xs font-medium rounded-lg hover:bg-[#96a58c] transition-all disabled:opacity-50 flex items-center gap-1.5">
                          {verifyBusy && <Loader2 size={12} className="animate-spin" />}Envoyer un code
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs text-[#3B312D]/60">Entrez le code reçu à <strong>{buyerEmail}</strong> :</p>
                        <div className="flex gap-2">
                          <input value={codeInput} onChange={(e: any) => setCodeInput((e.target?.value ?? '').replace(/\D/g, '').slice(0, 6))} inputMode="numeric" maxLength={6} placeholder="Code à 6 chiffres"
                            className="flex-1 px-3 py-2 text-sm border border-[#F8F4EF] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#C98F79]/30 text-[#3B312D] tracking-widest" />
                          <button type="button" onClick={confirmCode} disabled={verifyBusy || codeInput.length < 6}
                            className="px-4 py-2 bg-[#C98F79] text-white text-sm font-medium rounded-lg hover:bg-[#b87d68] transition-all disabled:opacity-50 flex items-center gap-1.5">
                            {verifyBusy && <Loader2 size={12} className="animate-spin" />}Valider
                          </button>
                        </div>
                        <div className="flex items-center gap-4 text-[11px]">
                          <button type="button" onClick={resetVerify} className="text-[#C98F79] underline hover:text-[#b87d68]">Changer l'email</button>
                          <button type="button" onClick={sendCode} disabled={resendIn > 0 || verifyBusy}
                            className="text-[#C98F79] underline hover:text-[#b87d68] disabled:no-underline disabled:text-[#3B312D]/30">
                            {resendIn > 0 ? `Renvoyer le code (${resendIn}s)` : 'Renvoyer le code'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-[#3B312D]">Nom du destinataire <span className="text-xs font-normal text-[#3B312D]/40">(facultatif)</span></label>
                  <input type="text" value={recipientName} onChange={(e: any) => setRecipientName(e.target?.value ?? '')} className="w-full mt-2 px-4 py-3 text-sm border border-[#F8F4EF] rounded-lg bg-[#F8F4EF]/50 focus:outline-none focus:ring-2 focus:ring-[#C98F79]/30 text-[#3B312D]" /></div>
                <div><label className="text-sm font-medium text-[#3B312D]">Email du destinataire <span className="text-xs font-normal text-[#3B312D]/40">(facultatif)</span></label>
                  <input type="email" value={recipientEmail} onChange={(e: any) => setRecipientEmail(e.target?.value ?? '')} placeholder="laissez vide pour l'offrir vous-même" className="w-full mt-2 px-4 py-3 text-sm border border-[#F8F4EF] rounded-lg bg-[#F8F4EF]/50 focus:outline-none focus:ring-2 focus:ring-[#C98F79]/30 text-[#3B312D]" /></div>
              </div>
              <div><label className="text-sm font-medium text-[#3B312D]">Message personnalisé</label>
                <textarea value={message} onChange={(e: any) => setMessage(e.target?.value ?? '')} rows={3}
                  className="w-full mt-2 px-4 py-3 text-sm border border-[#F8F4EF] rounded-lg bg-[#F8F4EF]/50 focus:outline-none focus:ring-2 focus:ring-[#C98F79]/30 resize-none text-[#3B312D]" placeholder="Votre message pour le destinataire..." /></div>
              <div>
                <label className="text-sm font-medium text-[#3B312D]"><Tag size={14} className="inline text-[#AAB7A0] mr-1" />Code promo</label>
                <div className="flex gap-2 mt-2">
                  <input type="text" value={promoCode} onChange={(e: any) => setPromoCode((e.target?.value ?? '').toUpperCase())}
                    className="flex-1 px-4 py-3 text-sm border border-[#F8F4EF] rounded-lg bg-[#F8F4EF]/50 focus:outline-none focus:ring-2 focus:ring-[#C98F79]/30 text-[#3B312D]" placeholder="CODE" />
                  <button onClick={applyPromo} className="px-4 py-3 bg-[#AAB7A0] text-white text-sm font-medium rounded-lg hover:bg-[#96a58c] transition-all">Appliquer</button>
                </div>
                {promoApplied && <p className="text-sm text-[#AAB7A0] mt-1">-{promoApplied.type === 'percentage' ? `${promoApplied.value}%` : `${promoApplied.value}€`} appliqué !</p>}
              </div>
              <div className="bg-[#F8F4EF] rounded-xl p-5">
                <div className="flex justify-between text-sm text-[#3B312D]/60"><span>Carte cadeau</span><span>{finalAmount}€</span></div>
                {discount > 0 && <div className="flex justify-between text-sm text-[#AAB7A0] mt-1"><span>Réduction</span><span>-{discount.toFixed(2)}€</span></div>}
                <div className="flex justify-between font-semibold text-[#3B312D] mt-2 pt-2 border-t border-[#3B312D]/10"><span>Total</span><span>{total.toFixed(2)}€</span></div>
              </div>
              <button onClick={handlePurchase} disabled={loading || finalAmount < 10}
                className="w-full py-4 bg-[#C98F79] text-white font-medium rounded-lg hover:bg-[#b87d68] transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Gift size={16} />}{loading ? 'Redirection...' : `Acheter - ${total.toFixed(2)}€`}
              </button>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
