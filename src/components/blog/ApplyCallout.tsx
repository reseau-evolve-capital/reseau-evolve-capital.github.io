import { APP_URL } from '@/components/editorial/resolveUrl'

const COPY = {
  fr: {
    title: 'Investir en club, ça te parle ?',
    text: "Les clubs Evolve recrutent par candidature, suivie d'un entretien. Pas de promesse de rendement : une méthode, un groupe, et des décisions qu'on assume ensemble.",
    cta: 'Découvrir les clubs et candidater',
  },
  en: {
    title: 'Curious about investing as a club?',
    text: 'Evolve clubs recruit by application, followed by an interview. No promise of returns: a method, a group, and decisions we own together.',
    cta: 'Discover the clubs and apply',
  },
}

/** Encart de candidature en fin d'article. `slug` relie la candidature à l'article lu. */
export default function ApplyCallout({ slug, locale }: { slug: string; locale: string }) {
  const t = locale === 'en' ? COPY.en : COPY.fr
  const query = new URLSearchParams({
    utm_source: 'vitrine',
    utm_medium: 'article',
    utm_campaign: slug,
  })

  return (
    <aside
      aria-labelledby="apply-callout-title"
      className="not-prose my-10 rounded-[14px] bg-[#231F20] px-5 py-8 text-center sm:px-10"
    >
      <h2 id="apply-callout-title" className="text-2xl font-bold leading-tight text-white">
        {t.title}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#D4D4CE]">{t.text}</p>
      <a
        href={`${APP_URL}/apply?${query}`}
        className="mt-6 inline-block rounded-[10px] bg-[#FDC70C] px-5 py-3 font-bold text-[#231F20] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {t.cta}
      </a>
    </aside>
  )
}
