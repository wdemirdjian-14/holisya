// Lien Planity (réservation Antibes).
export const PLANITY_URL = process.env.NEXT_PUBLIC_PLANITY_URL || 'https://www.planity.com/holisya-institut-partners-coiffure-beaute-06600-antibes';

// Bascule globale : réservation du site redirigée vers Planity (Antibes).
// Mettre à false pour revenir à la réservation native (/rendez-vous) + réactiver le pilotage via l'admin.
export const PLANITY_FORCED = true;
