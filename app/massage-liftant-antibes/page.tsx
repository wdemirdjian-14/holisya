import LocalLanding from '@/components/local-landing';
import { withSeoOverride } from '@/lib/seo/meta';

export async function generateMetadata() {
  return withSeoOverride('/massage-liftant-antibes', {
    title: 'Massage liftant visage à Antibes — lifting naturel sans chirurgie',
    description:
      "Massage liftant du visage à Antibes : lifting naturel sans chirurgie, soin anti-âge et raffermissant par la technique Kobido. Institut de bien-être à Antibes (Juan-les-Pins, Cannes, Sophia-Antipolis). Réservez en ligne.",
    alternates: { canonical: '/massage-liftant-antibes' },
  });
}

export default function Page() {
  return (
    <LocalLanding
      path="/massage-liftant-antibes"
      city="Antibes"
      serviceType="Massage liftant du visage"
      eyebrow="Massage liftant · Antibes"
      h1="Massage liftant du visage à Antibes"
      locationNote="Institut à Antibes (06600), 16 Avenue Guillabert — Côte d'Azur"
      intro={[
        "Retrouvez un visage raffermi et des traits reposés grâce à notre massage liftant à Antibes : un véritable lifting naturel, sans chirurgie ni injection.",
        "Le massage liftant du visage repose sur la technique japonaise du Kobido. Par des manœuvres précises et rythmées, il retend la peau en douceur, tonifie les muscles du visage et relance la production de collagène. C'est l'alternative naturelle au lifting pour un effet anti-âge visible et un teint lumineux.",
        "Chez Holisya, ce soin raffermissant s'inscrit dans une approche holistique : nous adaptons l'intensité et la gestuelle à votre peau pour lisser les ridules, redessiner l'ovale du visage et détendre les tensions, en séance unique ou en cure anti-âge.",
        "Notre institut est idéalement situé à Antibes, au cœur de la Côte d'Azur, à quelques minutes de Juan-les-Pins, Biot, Vallauris, Cannes et Sophia-Antipolis. Réservation en ligne, 7j/7.",
      ]}
      reasons={[
        { title: 'Lifting naturel', text: "Un effet raffermissant et anti-âge sans chirurgie ni injection, respectueux de votre peau." },
        { title: 'Technique Kobido', text: "Le massage facial japonais de référence pour retendre la peau et tonifier les muscles du visage." },
        { title: 'Soin sur-mesure', text: "Gestuelle et intensité adaptées à votre visage, en séance unique ou en cure anti-âge." },
        { title: "Au cœur d'Antibes", text: "Un institut facilement accessible depuis Juan-les-Pins, Cannes et Sophia-Antipolis." },
      ]}
      faq={[
        { q: "Un massage liftant remplace-t-il un lifting chirurgical ?", a: "Non, mais c'est la meilleure alternative naturelle. Le massage liftant (Kobido) raffermit la peau, tonifie les muscles du visage et lisse les traits sans chirurgie ni injection, pour un effet anti-âge visible et progressif." },
        { q: "Au bout de combien de séances voit-on un résultat ?", a: "Un effet bonne mine et des traits détendus apparaissent souvent dès la première séance. Pour un résultat raffermissant durable, nous conseillons une cure de plusieurs séances." },
        { q: "Le massage liftant convient-il à toutes les peaux ?", a: "Oui. C'est un soin naturel et non invasif adapté à tous les types de peau. Lors du premier rendez-vous à Antibes, nous adaptons la gestuelle à votre visage et à vos besoins." },
        { q: "Où se situe l'institut à Antibes ?", a: "Au 16 Avenue Guillabert, 06600 Antibes, à quelques minutes de Juan-les-Pins, Biot, Cannes et Sophia-Antipolis. La réservation se fait en ligne." },
      ]}
      related={[
        { href: '/massage-kobido-antibes', label: 'Massage Kobido Antibes' },
        { href: '/massage-japonais-antibes', label: 'Massage japonais visage Antibes' },
        { href: '/drainage-lymphatique-antibes', label: 'Drainage lymphatique Antibes' },
      ]}
    />
  );
}
