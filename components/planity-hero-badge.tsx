'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const PETALS = [0, 45, 90, 135, 180, 225, 270, 315];

/** Bouton "Réserver sur Planity" niché au cœur d'une fleur, affiché sur l'accueil quand la bascule Planity est active. */
export default function PlanityHeroBadge({ url }: { url: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.a
      href={url} target="_blank" rel="noopener noreferrer" aria-label="Réserver sur Planity"
      initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.6, type: 'spring', stiffness: 150, damping: 15 }}
      className="group relative mt-10 inline-flex items-center justify-center w-[300px] h-[300px] sm:w-[360px] sm:h-[360px]"
    >
      {/* Fleur */}
      <motion.svg
        aria-hidden viewBox="0 0 200 200"
        className="absolute inset-0 w-full h-full drop-shadow-[0_18px_40px_rgba(201,143,121,0.35)]"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={reduce ? undefined : { duration: 60, repeat: Infinity, ease: 'linear' }}
      >
        <defs>
          <radialGradient id="planityPetal" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#E7C3B4" />
            <stop offset="55%" stopColor="#C98F79" />
            <stop offset="100%" stopColor="#b87d68" />
          </radialGradient>
        </defs>
        {/* Pétales arrière (vert sauge) légèrement décalés */}
        {PETALS.map((a) => (
          <ellipse key={`b${a}`} cx="100" cy="46" rx="22" ry="48" transform={`rotate(${a + 22.5} 100 100)`} fill="#AAB7A0" opacity="0.35" />
        ))}
        {/* Pétales avant (terracotta) */}
        {PETALS.map((a) => (
          <ellipse key={`f${a}`} cx="100" cy="42" rx="26" ry="54" transform={`rotate(${a} 100 100)`} fill="url(#planityPetal)" opacity="0.92" />
        ))}
        {/* Cœur */}
        <circle cx="100" cy="100" r="40" fill="#F8F4EF" />
      </motion.svg>

      {/* Bouton au cœur de la fleur */}
      <motion.span
        animate={reduce ? undefined : { scale: [1, 1.04, 1] }}
        transition={reduce ? undefined : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex flex-col items-center justify-center text-center w-[150px] h-[150px] sm:w-[178px] sm:h-[178px] rounded-full bg-white shadow-xl group-hover:shadow-[0_14px_40px_rgba(201,143,121,0.5)] transition-shadow"
      >
        <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-[#3B312D]/45 font-medium">Réservez sur</span>
        <span className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>planity</span>
        <span className="mt-2 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#C98F79] text-white text-xs sm:text-sm font-medium group-hover:bg-[#b87d68] transition-colors">
          Prendre RDV<ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </motion.span>
    </motion.a>
  );
}
