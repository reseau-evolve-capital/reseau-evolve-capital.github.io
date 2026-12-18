import { describe, expect, it } from 'vitest'
import { rewriteOgImages } from './localize-og-images.mjs'

const S = 'https://strapi.reseauevolvecapital.com'
const W = 'https://reseauevolvecapital.com'

describe('rewriteOgImages', () => {
  it("réécrit og:image, secure_url et twitter:image vers le site, garde les autres images Strapi", () => {
    const html = [
      `<meta property="og:image" content="${S}/uploads/large_couv_1.png"/>`,
      `<meta property="og:image:secure_url" content="${S}/uploads/large_couv_1.png"/>`,
      `<meta name="twitter:image" content="${S}/uploads/large_couv_1.png"/>`,
      `<meta property="og:image:type" content="image/png"/>`,
      `<img src="${S}/uploads/photo.jpg"/>`,
    ].join('')
    const { html: out, files } = rewriteOgImages(html, S, W)
    expect(out.match(new RegExp(`${W}/og/large_couv_1.png`, 'g'))).toHaveLength(3)
    expect(out).toContain(`<img src="${S}/uploads/photo.jpg"/>`)
    expect([...files]).toEqual([['large_couv_1.png', `${S}/uploads/large_couv_1.png`]])
  })

  it('ne touche pas une image déjà servie par le site', () => {
    const html = `<meta property="og:image" content="${W}/og-blog-fallback.png"/>`
    expect(rewriteOgImages(html, S, W)).toEqual({ html, files: new Map() })
  })
})
