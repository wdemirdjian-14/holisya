import LocalLanding from '@/components/local-landing';
import { withSeoOverride } from '@/lib/seo/meta';

export async function generateMetadata() {
  return withSeoOverride('/massage-japonais-antibes', {
    title: 'Massage japonais du visage à Antibes — rituel Kobido',
    description:
      "Massage japonais du visage à Antibes : le rituel Kobido, massage facial japonais ancestral pour un teint éclatant et un effet lifting naturel. Institut de bien-être à Antibes (Juan-les-Pins, Cannes). Réservez en ligne.",
    alternates: { canonical: '/massage-japonais-antibes' },
  });
}

export default function Page() {
  return (
    <LocalLanding
      path="/massage-japonais-antibes"
      city="Antibes"
      serviceType="Massage facial japonais (Kobido)"
      eyebrow="Massage japonais · Antibes"
      h1="Massage japonais du visage à Antibes"
      locationNote="Institut à Antibes (06600), 16 Avenue Guillabert — Côte d'Azur"
      intro={[
        "Offrez-vous un authentique massage japonais du visage à Antibes : le Kobido, rituel facial ancestral venu du Japon, pour un teint éclatant et un effet lifting naturel.",
        "Ce soin visage japonais associe des mouvements rapides, précis et enveloppants qui stimulent la microcirculation, tonifient les muscles du visage et relancent la production de collagène. Le résultat : des traits détendus, une peau repulpée et une profonde sensation de bien-être.",
        "Chez Holisya, le rituel japonais du visage s'inscrit dans une approche holistique du bien-être féminin. Chaque geste est pensé comme un moment de reconnexion à soi, bien au-delà du simple soin esthétique.",
        "Notre institut se trouve à Antibes, au cœur de la Côte d'Azur, à quelques minutes de Juan-les-Pins, Biot, Cannes et Sophia-Antipolis. Réservation en ligne, 7j/7.",
      ]}
      reasons={[
        { title: 'Rituel japonais authentique', text: "La tradition du Kobido, le massage facial japonais de référence, fidèle à sa gestuelle ancestrale." },
        { title: 'Éclat & lifting naturel', text: "Un teint lumineux et des traits raffermis, sans injection ni chirurgie." },
        { title: 'Approche holistique', text: "Un véritable moment de détente et de reconnexion, corps et esprit." },
        { title: "Au cœur d'Antibes", text: "Un institut accessible depuis Juan-les-Pins, Cannes et Sophia-Antipolis." },
      ]}
      faq={[
        { q: "Qu'est-ce que le massage japonais du visage ?", a: "C'est le Kobido, un massage facial japonais traditionnel surnommé « lifting naturel ». Par des mouvements rythmés, il stimule la peau et les muscles du visage pour raffermir, lisser les traits et illuminer le teint." },
        { q: "Quelle est la différence avec un soin visage classique ?", a: "Le massage japonais travaille en profondeur les muscles et la microcirculation du visage, avec un effet tonifiant et anti-âge, là où un soin classique agit surtout en surface." },
        { q: "Combien de temps dure le rituel à Antibes ?", a: "Comptez environ 60 minutes pour un soin du visage japonais. Nous proposons aussi une cure en plusieurs séances pour des résultats durables." },
        { q: "Comment réserver à Antibes ?", a: "Directement en ligne via le bouton « Réserver un soin ». Notre institut est au 16 Avenue Guillabert, 06600 Antibes." },
      ]}
      related={[
        { href: '/massage-kobido-antibes', label: 'Massage Kobido Antibes' },
        { href: '/massage-liftant-antibes', label: 'Massage liftant visage Antibes' },
        { href: '/drainage-lymphatique-antibes', label: 'Drainage lymphatique Antibes' },
      ]}
    />
  );
}
