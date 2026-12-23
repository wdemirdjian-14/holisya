export const dynamic = 'force-dynamic';
import { NextResponse, NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { findOrCreateUserByEmail } from '@/lib/user-invite';
import { deductGiftCardBalance } from '@/lib/gift-card';
import { sendNotificationEmail } from '@/lib/notifications';
import { giftCardEmail } from '@/lib/emails';

function generateGiftCardCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'HOLISYA-';
  for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  code += `-${new Date().getFullYear()}`;
  return code;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    const data = await req.json();
    const amount = parseFloat(data?.amount ?? '0');
    if (!amount || amount <= 0) return NextResponse.json({ error: 'Montant requis' }, { status: 400 });
    // OFFERT = carte offerte par l'institut (ne pas encaisser)
    if (!['CASH', 'CARD', 'GIFT_CARD', 'OFFERT'].includes(data?.paymentMethod)) return NextResponse.json({ error: 'Mode d\'encaissement invalide' }, { status: 400 });

    // Carte vendue en boutique : l'email acheteur est facultatif (carte physique anonyme).
    const purchaserEmail = (data?.purchaserEmail ?? '').trim();
    let purchaserUserId: string | null = null;
    if (purchaserEmail) {
      const { user } = await findOrCreateUserByEmail({
        email: purchaserEmail,
        firstName: data?.purchaserFirstName ?? '',
        lastName: data?.purchaserLastName ?? '',
      });
      purchaserUserId = user.id;
    }

    // Validité 12 mois
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 12);

    // Si le destinataire a déjà un compte, on lui associe la carte automatiquement.
    let receivedById: string | undefined;
    const recipientEmail = (data?.recipientEmail ?? '').trim();
    if (recipientEmail) {
      const existing = await prisma.user.findUnique({ where: { email: recipientEmail.toLowerCase() }, select: { id: true } }).catch(() => null);
      if (existing) receivedById = existing.id;
    }

    const giftCard = await prisma.giftCard.create({
      data: {
        code: generateGiftCardCode(),
        amount,
        remainingAmount: amount,
        purchasedById: purchaserUserId,
        purchaserEmail,
        receivedById,
        recipientName: data?.recipientName ?? '',
        recipientEmail,
        personalMessage: data?.personalMessage ?? '',
        careType: data?.careType ?? '',
        paymentMethod: data.paymentMethod,
        expiresAt,
      },
    });

    // Envoi de la jolie carte : au destinataire, ou à défaut à l'acheteur.
    const emailTo = recipientEmail || data.purchaserEmail;
    if (emailTo) {
      await sendNotificationEmail({
        subject: 'Vous avez reçu une carte cadeau Holisya 🎁',
        recipientEmail: emailTo,
        replyTo: 'contact@holisya.fr',
        body: giftCardEmail({
          recipientName: giftCard.recipientName,
          amount, code: giftCard.code, expiresAt,
          personalMessage: giftCard.personalMessage,
        }),
      }).catch((e) => console.error('gift card email error', e));
    }

    return NextResponse.json({ giftCard, emailedTo: emailTo || null });
  } catch (error: any) {
    console.error('Create gift card error:', error);
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}

// Envoie la carte (destinataire, ou à défaut acheteur). Retourne l'email utilisé ou null.
async function sendCardEmail(card: any): Promise<string | null> {
  const to = card?.recipientEmail || card?.purchasedBy?.email || card?.purchaserEmail || '';
  if (!to) return null;
  await sendNotificationEmail({
    subject: 'Votre carte cadeau Holisya 🎁',
    recipientEmail: to,
    replyTo: 'contact@holisya.fr',
    body: giftCardEmail({
      recipientName: card.recipientName,
      amount: card.amount, code: card.code, expiresAt: card.expiresAt,
      personalMessage: card.personalMessage,
      remaining: card.remainingAmount,
    }),
  }).catch((e) => console.error('gift card email error', e));
  return to;
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    const data = await req.json();
    if (!data?.id) return NextResponse.json({ error: 'ID requis' }, { status: 400 });

    // Renvoi manuel de la carte (sans modification)
    if (data?.action === 'resend') {
      const card = await prisma.giftCard.findUnique({ where: { id: data.id }, include: { purchasedBy: { select: { email: true } } } });
      if (!card) return NextResponse.json({ error: 'Carte introuvable' }, { status: 404 });
      const to = await sendCardEmail(card);
      return NextResponse.json({ sent: !!to, to });
    }

    // Encaissement : garde son propre email d'"encaissement" (voir lib/gift-card)
    if (data?.deductAmount !== undefined) {
      const giftCard = await deductGiftCardBalance({ id: data.id, amount: parseFloat(data.deductAmount) });
      return NextResponse.json({ giftCard });
    }

    // Modification (montant et/ou statut) -> on met à jour puis on renvoie la carte à jour.
    const update: any = {};
    if (data?.status !== undefined) {
      update.status = data.status;
      if (data.status === 'USED') update.remainingAmount = 0;
    }
    if (data?.amount !== undefined) {
      const a = parseFloat(data.amount);
      if (!a || a <= 0) return NextResponse.json({ error: 'Montant invalide' }, { status: 400 });
      update.amount = a;
      update.remainingAmount = a;
      update.status = 'ACTIVE';
    }
    // Changement de propriétaire (destinataire) : on met à jour et on délie l'ancien compte.
    if (data?.recipientEmail !== undefined) {
      update.recipientEmail = String(data.recipientEmail || '').trim();
      update.receivedById = null;
    }
    if (data?.recipientName !== undefined) update.recipientName = String(data.recipientName || '').trim();

    const giftCard = await prisma.giftCard.update({ where: { id: data.id }, data: update, include: { purchasedBy: { select: { email: true } } } });
    const to = await sendCardEmail(giftCard);
    return NextResponse.json({ giftCard, emailedTo: to });
  } catch (error: any) {
    console.error('Update gift card error:', error);
    return NextResponse.json({ error: error?.message ?? 'Erreur' }, { status: 400 });
  }
}
