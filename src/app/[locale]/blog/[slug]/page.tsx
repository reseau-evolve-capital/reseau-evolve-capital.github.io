import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  getAllArticles,
  getArticleBySlug,
  resolveBlogOgImage,
  getArticleOfLocaleAndDocumentId,
} from '@/lib/api'
import BlogArticleContent from '@/components/blog/BlogArticleContent'
import RelatedArticles from '@/components/blog/RelatedArticles'
import EditorialArticleContent from '@/components/editorial/EditorialArticleContent'
import { BlogArticleTracker } from '@/components/blog/BlogArticleTracker'

interface ArticlePageProps {
  params: Promise<{
    locale: string
    slug: string
  }>
}

export const revalidate = 3600 // Revalidate at most once per hour

export async function generateStaticParams() {
  // Get all articles for all locales for static generation
  const frArticles = await getAllArticles('fr')
  const enArticles = await getAllArticles('en')
  const params = []

  // Create params for French articles
  for (const article of frArticles) {
    params.push({
      locale: 'fr',
      slug: article.slug,
    })
  }

  // Create params for English articles
  for (const article of enArticles) {
    params.push({
      locale: 'en',
      slug: article.slug,
    })
  }

  return params
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { locale, slug } = await params

  const article = await getArticleBySlug(slug, locale)

  if (!article) {
    return {
      title: 'Article not found',
    }
  }
  // Le `documentId` (identifiant Strapi partagé entre locales) vient de l'article
  // fetché, PAS des params de route : `[locale]/blog/[slug]` n'a pas de segment
  // documentId, donc `params.documentId` était `undefined` → l'alternate pointait
  // sur le premier article de l'autre locale (mauvais article au switch de langue).
  const otherLocale = locale === 'fr' ? 'en' : 'fr'
  const alternateArticle = article.documentId
    ? await getArticleOfLocaleAndDocumentId(article.documentId, otherLocale)
    : null

  const alternates = {
    // Le canonical DOIT inclure le préfixe de langue : la page est rendue à
    // `/${locale}/blog/${slug}` (200). Sans le préfixe, `/blog/${slug}` renvoie 404
    // → les crawlers sociaux (WhatsApp/Facebook) suivent le canonical, tombent sur
    // le 404 et retombent sur l'og générique du site (RT-07).
    canonical: `/${locale}/blog/${slug}`,
    // Une langue sans traduction n'est pas annoncée : `/en/blog/` (la liste) n'est pas la traduction.
    languages: {
      [locale]: `/${locale}/blog/${slug}`,
      ...(alternateArticle?.slug && { [otherLocale]: `/${otherLocale}/blog/${alternateArticle.slug}` }),
    },
  }

  const title = article.SEOMetaTitle || article.title
  const description = article.SEOMetaDescription || article.excerpt
  // RT-07 : og:image structuré (dérivé Strapi `large` + dimensions + type) au
  // lieu de l'original brut en string nue → WhatsApp accepte la miniature et
  // Next émet og:image:width/height/type/secure_url. Sans featuredImage, on
  // retombe sur le fallback local `/og-blog-fallback.png` (option b) → un article
  // émet TOUJOURS une og:image (plus jamais de preview vide au partage).
  const ogImage = [resolveBlogOgImage(article.featuredImage)]

  return {
    title,
    description,
    openGraph: {
      // og:url explicite : cet openGraph remplace celui du layout (Meta le signale manquant sinon).
      url: alternates.canonical,
      title,
      description,
      type: 'article',
      images: ogImage,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage,
    },
    alternates,
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { locale, slug } = await params

  const article = await getArticleBySlug(slug, locale)

  if (!article) {
    notFound()
  }

  // Translations
  const translations = {
    publishedOn: locale === 'en' ? 'Published on' : 'Publié le',
    category: locale === 'en' ? 'Category' : 'Catégorie',
    author: locale === 'en' ? 'Author' : 'Auteur',
    backToList: locale === 'en' ? 'Back to blog' : 'Retour au blog',
  }

  // Nouveau rendu éditorial si `corps` (dynamic zone) est peuplé ; sinon
  // rendu legacy `content` (blocks) — on ne casse pas les articles existants.
  const hasEditorialBody = Boolean(article.corps && article.corps.length > 0)

  return (
    <article className="container mx-auto px-4 py-16">
      <BlogArticleTracker slug={slug} category={article.category?.name} />
      {hasEditorialBody ? (
        <EditorialArticleContent article={article} locale={locale} />
      ) : (
        <BlogArticleContent article={article} locale={locale} translations={translations} />
      )}

      {/* Related Articles */}
      <div className="mx-auto max-w-6xl">
        <RelatedArticles currentArticle={article} locale={locale} maxArticles={3} />
      </div>
    </article>
  )
}
