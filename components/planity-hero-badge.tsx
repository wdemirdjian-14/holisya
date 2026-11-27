'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

/** Bouton rond "Réserver sur Planity", aux couleurs du site, affiché sur l'accueil quand la bascule Planity est active. */
export default function PlanityHeroBadge({ url }: { url: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.a
      href={url} target="_blank" rel="noopener noreferrer" aria-label="Réserver sur Planity"
      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.5, type: 'spring', stiffness: 160, damping: 16 }}
      whileHover={reduce ? undefined : { scale: 1.04 }} whileTap={{ scale: 0.97 }}
      className="group relative mt-10 inline-flex items-center justify-center w-44 h-44 sm:w-48 sm:h-48 rounded-full text-center
                 bg-gradient-to-br from-[#C98F79] to-[#b87d68] text-white
                 shadow-[0_14px_40px_rgba(201,143,121,0.45)] ring-1 ring-white/30"
    >
      {/* Halo doux pulsé */}
      {!reduce && (
        <motion.span aria-hidden className="absolute inset-0 rounded-full bg-[#C98F79]"
          animate={{ scale: [1, 1.18, 1], opacity: [0.4, 0, 0.4] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }} />
      )}
      <span className="relative flex flex-col items-center justify-center">
        <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-white/75 font-medium">Réservez sur</span>
        <span className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>planity</span>
        <span className="mt-2 inline-flex items-center gap-1 text-[13px] sm:text-sm font-medium text-white/90 border-t border-white/30 pt-1.5">
          Prendre RDV<ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </span>
    </motion.a>
  );
}
