import { BUSINESS, SITE_URL, addressLine } from './business';

/**
 * Constructeurs d'emails Holisya (HTML) — mise en page de marque cohérente.
 * Import relatif de ./business pour rester utilisable aussi bien dans les routes Next
 * (@/lib/emails) que dans les scripts cron (../lib/emails via tsx).
 */

const C = {
  terra: '#C98F79', terraDeep: '#b87d68', sage: '#AAB7A0',
  ink: '#3B312D', cream: '#F8F4EF', paper: '#ffffff', muted: '#8b807a',
};

export function emailButton(label: string, url: string, color: string = C.terra): string {
  return `<a href="${url}" style="display:inline-block;background:${color};color:#ffffff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:14px;margin:5px 4px;">${label}</a>`;
}

/** Bloc coordonnées de Lamyae / Holisya. */
export function contactBlock(): string {
  const tel = BUSINESS.phoneDisplay || BUSINESS.phone;
  return `<table role="presentation" width="100%" style="margin-top:16px;background:${C.paper};border-radius:16px;border:1px solid rgba(59,49,45,.07);"><tr><td style="padding:20px 24px;">
    <p style="margin:0 0 8px;color:${C.ink};font-weight:bold;font-family:Georgia,serif;">${BUSINESS.practitioner} — ${BUSINESS.name}</p>
    <p style="margin:3px 0;color:${C.muted};font-size:13px;">📍 ${addressLine()}</p>
    ${tel ? `<p style="margin:3px 0;color:${C.muted};font-size:13px;">📞 <a href="tel:${BUSINESS.phone}" style="color:${C.terraDeep};text-decoration:none;">${tel}</a></p>` : ''}
    <p style="margin:3px 0;color:${C.muted};font-size:13px;">✉️ <a href="mailto:${BUSINESS.email}" style="color:${C.terraDeep};text-decoration:none;">${BUSINESS.email}</a></p>
    <p style="margin:3px 0;color:${C.muted};font-size:13px;">🕑 Lun–Ven 17h–20h · Samedi 10h–20h</p>
  </td></tr></table>`;
}

/** Enveloppe de marque. showContact=true ajoute le bloc coordonnées Lamyae. */
export function emailShell(title: string, innerHtml: string, opts?: { showContact?: boolean }): string {
  return `<div style="font-family:'Helvetica Neue',Arial,sans-serif;background:${C.cream};padding:32px 16px;">
    <div style="max-width:600px;margin:0 auto;">
      <div style="text-align:center;padding:6px 0 20px;">
        <span style="font-family:Georgia,serif;font-size:26px;letter-spacing:4px;color:${C.ink};">HOLISYA</span>
        <div style="font-size:11px;letter-spacing:4px;color:${C.sage};margin-top:3px;">ANTIBES <span style="font-size:8px;letter-spacing:1px;color:#b3a9a2;">by Paris</span></div>
      </div>
      <table role="presentation" width="100%" style="background:${C.paper};border-radius:16px;box-shadow:0 2px 10px rgba(59,49,45,.06);"><tr><td style="padding:34px 30px;">
        ${title ? `<h1 style="margin:0 0 18px;color:${C.ink};font-family:Georgia,serif;font-size:22px;text-align:center;font-weight:normal;">${title}</h1>` : ''}
        ${innerHtml}
      </td></tr></table>
      ${opts?.showContact ? contactBlock() : ''}
      <p style="text-align:center;color:#b3a9a2;font-size:11px;margin-top:18px;">Holisya — approche holistique du bien-être féminin</p>
    </div>
  </div>`;
}

/** Trois actions client sur un rendez-vous : modifier / annuler / message. */
export function appointmentActions(): string {
  const manage = `${SITE_URL}/espace-membre/rendez-vous`;
  const contact = `${SITE_URL}/contact`;
  return `<div style="text-align:center;margin:22px 0 4px;">
    ${emailButton('Modifier', manage)}
    ${emailButton('Annuler', manage, '#b8817a')}
    ${emailButton('Envoyer un message', contact, C.sage)}
  </div>
  <p style="text-align:center;color:${C.muted};font-size:12px;margin:6px 0 0;">Besoin d'aide ? Répondez simplement à cet email.</p>`;
}

/** Email de confirmation / demande de RDV. */
export function appointmentEmail(opts: { confirmed: boolean; serviceType: string; whenLabel: string; hasImprint?: boolean }): string {
  const inner = `
    <p style="color:${C.ink};margin:0 0 4px;">Votre soin</p>
    <p style="color:${C.ink};font-size:18px;font-weight:bold;margin:0 0 10px;">${opts.serviceType}</p>
    <p style="color:${C.terraDeep};font-weight:bold;font-size:17px;margin:0 0 14px;">${opts.whenLabel}</p>
    <p style="color:${C.muted};font-size:13px;margin:0;">${opts.confirmed ? 'Nous avons hâte de vous accueillir.' : 'Nous confirmerons votre créneau très rapidement.'}</p>
    ${opts.hasImprint ? `<div style="background:${C.cream};border-radius:10px;padding:12px 16px;margin:16px 0 0;"><p style="margin:0;color:${C.muted};font-size:12px;line-height:1.5;">Votre carte a été enregistrée en empreinte — <strong>aucun montant n'est prélevé</strong>, vous réglez sur place. En cas d'<strong>annulation moins de 24 h à l'avance sans prévenir Holisya</strong>, ou d'absence, la prestation pourra être débitée.</p></div>` : ''}
    ${appointmentActions()}`;
  return emailShell(opts.confirmed ? 'Rendez-vous confirmé 🌸' : 'Demande enregistrée 🌸', inner, { showContact: true });
}

/** Reçu de paiement envoyé à la cliente (paiement en ligne ou encaissement en caisse). */
export function paymentReceiptEmail(opts: { firstName?: string; serviceType: string; whenLabel?: string; amount: number; methodLabel: string }): string {
  const amountStr = Number.isInteger(opts.amount) ? `${opts.amount}` : opts.amount.toFixed(2);
  const inner = `
    <p style="color:${C.ink};">Bonjour ${opts.firstName || ''},</p>
    <p style="color:${C.ink};">Nous confirmons la bonne réception de votre paiement. Un grand merci ! 🌸</p>
    <table role="presentation" width="100%" style="margin:16px 0;background:${C.cream};border-radius:12px;"><tr><td style="padding:16px 20px;">
      <p style="margin:4px 0;color:${C.ink};"><strong>Soin :</strong> ${opts.serviceType}</p>
      ${opts.whenLabel ? `<p style="margin:4px 0;color:${C.ink};"><strong>Rendez-vous :</strong> ${opts.whenLabel}</p>` : ''}
      <p style="margin:4px 0;color:${C.ink};"><strong>Moyen de paiement :</strong> ${opts.methodLabel}</p>
      <p style="margin:10px 0 2px;color:${C.terraDeep};font-size:18px;font-weight:bold;">Montant réglé : ${amountStr} €</p>
    </td></tr></table>
    <p style="color:${C.muted};font-size:13px;margin:0;">Ce message tient lieu de reçu. Pour toute question, répondez simplement à cet email.</p>`;
  return emailShell('Paiement reçu 🌸', inner, { showContact: true });
}

/** Lien de paiement Stripe envoyé par l'institut pour un montant libre. */
export function paymentLinkEmail(opts: { firstName?: string; label: string; amount: number; url: string }): string {
  const amountStr = Number.isInteger(opts.amount) ? `${opts.amount}` : opts.amount.toFixed(2);
  const inner = `
    <p style="color:${C.ink};">Bonjour ${opts.firstName || ''},</p>
    <p style="color:${C.ink};">Voici votre lien de paiement sécurisé pour :</p>
    <table role="presentation" width="100%" style="margin:14px 0;background:${C.cream};border-radius:12px;"><tr><td style="padding:16px 20px;">
      <p style="margin:4px 0;color:${C.ink};"><strong>${opts.label}</strong></p>
      <p style="margin:8px 0 0;color:${C.terraDeep};font-size:20px;font-weight:bold;">${amountStr} €</p>
    </td></tr></table>
    <div style="text-align:center;margin:22px 0;">
      ${emailButton('💳 Régler en ligne', opts.url)}
    </div>
    <p style="color:${C.muted};font-size:12px;">Paiement sécurisé par Stripe. Si le bouton ne fonctionne pas, copiez ce lien : <br/><span style="word-break:break-all;color:${C.terra};">${opts.url}</span></p>`;
  return emailShell('Votre lien de paiement 🌸', inner, { showContact: true });
}

/** Email de remerciement post-soin + invitation à laisser un avis Google. */
export function thankYouReviewEmail(opts: { firstName: string; serviceType?: string }): string {
  const inner = `
    <p style="color:${C.ink};">Bonjour ${opts.firstName || ''},</p>
    <p style="color:${C.ink};">Un grand merci d'avoir choisi Holisya pour votre soin${opts.serviceType ? ` « ${opts.serviceType} »` : ''}. Ce fut un plaisir de prendre soin de vous. 🌸</p>
    <p style="color:${C.ink};">J'espère vous revoir très vite pour prolonger ce moment de bien-être.</p>
    <p style="color:${C.ink};">Si vous avez apprécié votre expérience, votre avis sur Google m'aiderait énormément et aiderait d'autres femmes à découvrir Holisya. Cela ne prend qu'une minute :</p>
    <div style="text-align:center;margin:22px 0;">
      ${emailButton('⭐ Laisser un avis sur Google', BUSINESS.googleReviewUrl)}
    </div>
    <div style="text-align:center;margin:6px 0 0;">
      ${emailButton('Reprendre rendez-vous', `${SITE_URL}/rendez-vous`, C.sage)}
    </div>
    <p style="color:${C.muted};font-size:13px;margin-top:18px;">Avec toute ma gratitude,<br/>${BUSINESS.practitioner}</p>`;
  return emailShell('Merci pour votre visite 🌸', inner, { showContact: true });
}

/** Code de vérification d'email (6 chiffres). */
export function verificationCodeEmail(opts: { code: string }): string {
  const inner = `
    <p style="color:${C.ink};">Voici votre code de vérification :</p>
    <div style="text-align:center;margin:20px 0;">
      <span style="display:inline-block;background:${C.cream};color:${C.ink};font-size:30px;font-weight:bold;letter-spacing:8px;padding:16px 26px;border-radius:12px;">${opts.code}</span>
    </div>
    <p style="color:${C.muted};font-size:13px;">Saisissez ce code sur la page pour vérifier votre email. Il est valable 15 minutes. Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>`;
  return emailShell('Vérification de votre email', inner, { showContact: true });
}

/** Confirmation d'achat envoyée à l'acheteuse d'une carte cadeau (avec lien de création de compte si achat invité). */
export function giftCardBuyerEmail(opts: { code: string; amount: number; expiresAt: Date; recipientName?: string; hasAccount: boolean; accountUrl: string }): string {
  const validUntil = new Date(opts.expiresAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const inner = `
    <p style="color:${C.ink};">Merci pour votre achat ! 🌸</p>
    <p style="color:${C.ink};">Votre carte cadeau Holisya${opts.recipientName ? ` pour <strong>${opts.recipientName}</strong>` : ''} a bien été créée.</p>
    <table role="presentation" width="100%" style="margin:16px 0;background:${C.cream};border-radius:12px;"><tr><td style="padding:16px 20px;text-align:center;">
      <p style="margin:0 0 4px;color:${C.muted};font-size:12px;letter-spacing:2px;">CODE DE LA CARTE</p>
      <p style="margin:0;color:${C.ink};font-size:20px;font-weight:bold;letter-spacing:1px;">${opts.code}</p>
      <p style="margin:10px 0 0;color:${C.terraDeep};font-size:18px;font-weight:bold;">${opts.amount} €</p>
      <p style="margin:4px 0 0;color:${C.muted};font-size:12px;">Valable jusqu'au ${validUntil}</p>
    </td></tr></table>
    ${opts.recipientName ? `<p style="color:${C.muted};font-size:13px;">Le destinataire reçoit sa carte par email s'il a été renseigné.</p>` : ''}
    ${opts.hasAccount ? '' : `
    <div style="background:${C.cream};border-radius:10px;padding:16px 18px;margin:16px 0;">
      <p style="margin:0 0 10px;color:${C.ink};font-size:14px;"><strong>Créez votre compte</strong> pour retrouver vos cartes cadeaux, suivre leur solde et gérer vos rendez-vous.</p>
      <div style="text-align:center;">${emailButton('Créer mon compte', opts.accountUrl)}</div>
    </div>`}
    <p style="color:${C.muted};font-size:13px;margin-top:14px;">Gardez ce code précieusement : il sera demandé lors de l'utilisation de la carte.</p>`;
  return emailShell('Votre carte cadeau Holisya 🎁', inner, { showContact: true });
}

/** Jolie carte cadeau animée envoyée au destinataire (affiche le solde restant si `remaining` est fourni). */
export function giftCardEmail(opts: { recipientName?: string; amount: number; code: string; expiresAt: Date; personalMessage?: string; fromName?: string; remaining?: number }): string {
  const validUntil = new Date(opts.expiresAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const partial = typeof opts.remaining === 'number' && opts.remaining < opts.amount;
  const big = partial ? (opts.remaining as number) : opts.amount;
  const style = `<style>
    @keyframes hgcIn{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:none}}
    @keyframes hgcShine{0%{transform:translateX(-130%)}55%,100%{transform:translateX(230%)}}
    @keyframes hgcFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
    .hgc-card{animation:hgcIn .8s ease-out both}
    .hgc-amount{animation:hgcIn 1s .25s ease-out both}
    .hgc-shine{animation:hgcShine 3.6s ease-in-out 1.2s infinite}
    .hgc-spark{animation:hgcFloat 3s ease-in-out infinite}
    .hgc-spark2{animation:hgcFloat 3.6s ease-in-out .6s infinite}
  </style>`;
  const inner = `
    <p style="color:${C.ink};">${opts.recipientName ? `Bonjour ${opts.recipientName},` : 'Bonjour,'}</p>
    <p style="color:${C.ink};">Une jolie attention vous attend${opts.fromName ? ` de la part de ${opts.fromName}` : ''} : une carte cadeau Holisya pour un moment de bien-être rien qu'à vous. 🌸</p>
    <div class="hgc-card" style="position:relative;overflow:hidden;background:#0D1A13;border-radius:18px;padding:12px;margin:22px 0;">
      <div class="hgc-shine" style="position:absolute;top:0;bottom:0;left:0;width:45%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.14),rgba(255,255,255,0));transform:translateX(-130%);"></div>
      <div style="position:relative;border:1px solid rgba(255,255,255,.55);border-radius:12px;padding:30px 24px 28px;text-align:center;">
        <span class="hgc-spark" style="position:absolute;top:12px;left:18px;font-size:16px;">✨</span>
        <span class="hgc-spark2" style="position:absolute;top:14px;right:20px;font-size:14px;">✨</span>
        <img src="${SITE_URL}/images/logo-holisya.png" alt="Holisya Paris" width="180" style="display:block;margin:0 auto;width:180px;max-width:62%;height:auto;" />
        <div style="color:#ffffff;opacity:.7;font-size:11px;letter-spacing:3px;margin-top:16px;">CARTE CADEAU</div>
        <div class="hgc-amount" style="font-family:Georgia,'Times New Roman',serif;color:#ffffff;font-size:46px;font-weight:bold;margin:12px 0 ${partial ? '2px' : '10px'};">${big} €</div>
        ${partial ? `<div style="color:#ffffff;opacity:.6;font-size:12px;margin:0 0 10px;">solde restant · carte de ${opts.amount} €</div>` : ''}
        <div style="display:inline-block;background:#F8F4EF;color:#0D1A13;font-weight:bold;letter-spacing:2px;padding:8px 16px;border-radius:8px;font-size:15px;">${opts.code}</div>
        <div style="color:#ffffff;opacity:.8;font-size:12px;margin-top:16px;">Valable jusqu'au ${validUntil}</div>
      </div>
    </div>
    ${opts.personalMessage ? `<div style="background:${C.cream};border-left:3px solid ${C.terra};border-radius:8px;padding:14px 16px;margin:0 0 12px;"><p style="margin:0;color:${C.ink};font-style:italic;">« ${opts.personalMessage} »</p></div>` : ''}
    <p style="color:${C.muted};font-size:13px;">Pour en profiter, présentez ce code lors de votre rendez-vous ou saisissez-le lors de votre réservation en ligne.</p>
    <div style="text-align:center;margin:18px 0 0;">${emailButton('Prendre rendez-vous', `${SITE_URL}/rendez-vous`)}</div>`;
  return style + emailShell('Vous avez reçu une carte cadeau 🎁', inner, { showContact: true });
}

/** Email confirmant l'encaissement (utilisation) d'une carte cadeau. */
export function giftCardRedeemedEmail(opts: { amount: number; code: string; remaining: number }): string {
  const inner = `
    <p style="color:${C.ink};">Bonjour,</p>
    <p style="color:${C.ink};">Nous vous confirmons l'utilisation de votre carte cadeau Holisya.</p>
    <table role="presentation" width="100%" style="margin:16px 0;background:${C.cream};border-radius:12px;"><tr><td style="padding:18px 20px;">
      <p style="margin:4px 0;color:${C.ink};"><strong>Carte :</strong> ${opts.code}</p>
      <p style="margin:4px 0;color:${C.ink};"><strong>Montant utilisé :</strong> ${opts.amount} €</p>
      <p style="margin:4px 0;color:${C.ink};"><strong>Solde restant :</strong> ${opts.remaining} €</p>
    </td></tr></table>
    <p style="color:${C.muted};font-size:13px;">${opts.remaining > 0 ? 'Votre solde restant est utilisable lors d\'un prochain soin.' : 'Votre carte est désormais totalement utilisée. Merci de votre confiance. 🌸'}</p>`;
  return emailShell('Carte cadeau utilisée', inner, { showContact: true });
}
