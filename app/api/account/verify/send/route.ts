export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { sendNotificationEmail } from '@/lib/notifications';
import { verificationCodeEmail } from '@/lib/emails';

// Envoie un code de vérification d'email (crée un compte "en attente" si besoin). Étape optionnelle.
export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    const addr = String(email ?? '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) return NextResponse.json({ error: 'Email invalide' }, { status: 400 });

    const existing = await prisma.user.findUnique({ where: { email: addr }, select: { id: true, password: true, emailVerified: true } });
    // Compte complet déjà existant → inviter à se connecter plutôt que vérifier.
    if (existing && existing.password) {
      return NextResponse.json({ hasAccount: true });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const verifyCodeExpiry = new Date(Date.now() + 15 * 60 * 1000);

    if (existing) {
      await prisma.user.update({ where: { id: existing.id }, data: { verifyCode: code, verifyCodeExpiry } });
    } else {
      await prisma.user.create({ data: { email: addr, password: '', verifyCode: code, verifyCodeExpiry } });
    }

    await sendNotificationEmail({
      subject: 'Votre code de vérification Holisya',
      recipientEmail: addr,
      replyTo: 'contact@holisya.fr',
      body: verificationCodeEmail({ code }),
    });

    return NextResponse.json({ sent: true });
  } catch (error: any) {
    console.error('verify/send error:', error);
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}
