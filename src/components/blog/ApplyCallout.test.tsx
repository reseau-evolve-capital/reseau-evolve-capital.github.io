import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import ApplyCallout from './ApplyCallout'

describe('ApplyCallout', () => {
  it('relie la candidature à l’article lu', () => {
    const html = renderToStaticMarkup(<ApplyCallout slug="investir-a-plusieurs" locale="fr" />)
    expect(html).toContain('Investir en club, ça te parle ?')
    expect(html).toContain(
      '/apply?utm_source=vitrine&amp;utm_medium=article&amp;utm_campaign=investir-a-plusieurs"',
    )
  })

  it('est traduit en anglais', () => {
    const html = renderToStaticMarkup(<ApplyCallout slug="a" locale="en" />)
    expect(html).toContain('Discover the clubs and apply')
    expect(html).not.toContain('candidater')
  })
})
