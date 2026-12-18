import { type Metadata } from "next"
import { redirect } from 'next/navigation'
import { defaultLocale } from "@/lib/site"
import { generateMetadata as localeMetadata } from './[locale]/layout'

// La redirection vers /fr est faite en JavaScript (export statique) : les robots de partage ne la suivent pas.
// La racine porte donc les balises de l'accueil, sinon un lien vers reseauevolvecapital.com n'a pas d'aperçu.
export const generateMetadata = async (): Promise<Metadata> => ({
  ...(await localeMetadata({ params: Promise.resolve({ locale: defaultLocale }), children: null })),
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
})

export default function RootLayout() {
  redirect(`/${defaultLocale}`)
}
