export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Valide le code de vérification d'email. Marque l'email comme vérifié (compte en attente de mot de passe).
export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();
    const addr = String(email ?? '').trim().toLowerCase();
    const clean = String(code ?? '').trim();
    if (!addr || !clean) return NextResponse.json({ error: 'Email et code requis' }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email: addr }, select: { id: true, verifyCode: true, verifyCodeExpiry: true } });
    if (!user || !user.verifyCode) return NextResponse.json({ error: 'Aucun code en attente. Renvoyez un code.' }, { status: 400 });
    if (user.verifyCodeExpiry && new Date(user.verifyCodeExpiry) < new Date()) return NextResponse.json({ error: 'Code expiré. Renvoyez un code.' }, { status: 400 });
    if (user.verifyCode !== clean) return NextResponse.json({ error: 'Code incorrect' }, { status: 400 });

    await prisma.user.update({ where: { id: user.id }, data: { emailVerified: true, verifyCode: null, verifyCodeExpiry: null } });
    return NextResponse.json({ verified: true });
  } catch (error: any) {
    console.error('verify/confirm error:', error);
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}
