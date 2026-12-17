import { beforeEach, expect, it, vi } from 'vitest'
import { getArticleBySlug, getArticleOfLocaleAndDocumentId } from '@/lib/api'
import { generateMetadata } from './page'

vi.mock('@/lib/api')

const params = Promise.resolve({ locale: 'fr', slug: 'onze-jours' }) as never
const languages = async () => (await generateMetadata({ params })).alternates?.languages

beforeEach(() => {
  vi.mocked(getArticleBySlug).mockResolvedValue({ documentId: 'd1', title: 'T' } as never)
})

it('relie les deux langues, même avec des slugs différents', async () => {
  vi.mocked(getArticleOfLocaleAndDocumentId).mockResolvedValue({ slug: 'eleven-days' } as never)
  expect(await languages()).toEqual({ fr: '/fr/blog/onze-jours', en: '/en/blog/eleven-days' })
})

it("n'annonce pas une langue sans traduction", async () => {
  vi.mocked(getArticleOfLocaleAndDocumentId).mockResolvedValue(null)
  expect(await languages()).toEqual({ fr: '/fr/blog/onze-jours' })
})
