#!/usr/bin/env node
// Après `next build` : recopie les images de partage (og:image, twitter:image) servies par Strapi
// dans out/og/ et réécrit les balises vers le domaine du site.
//
// Pourquoi : WhatsApp ne montrait aucune miniature quand l'image venait de strapi.reseauevolvecapital.com
// (Facebook, LinkedIn, X l'affichaient). Servie par le site lui-même, comme avant la vitrine Strapi, elle passe.
// Une image introuvable fait échouer le build : mieux vaut un déploiement refusé qu'un partage sans miniature.

import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Réécrit les URL Strapi des balises meta image ; renvoie le HTML et les URL Strapi à télécharger. */
export function rewriteOgImages(html, strapiBase, siteBase) {
  const files = new Map()
  const esc = strapiBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(<meta[^>]+(?:property|name)="(?:og|twitter):image(?::secure_url|:url)?"[^>]*content=")(${esc}/uploads/([^"?#]+))"`, 'g')
  const out = html.replace(re, (_, head, url, file) => {
    const name = basename(file)
    files.set(name, url)
    return `${head}${siteBase}/og/${name}"`
  })
  return { html: out, files }
}

async function htmlFiles(dir) {
  const found = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) found.push(...(await htmlFiles(p)))
    else if (e.name.endsWith('.html')) found.push(p)
  }
  return found
}

async function main() {
  const outDir = resolve(process.env.OG_DIR ?? 'out')
  const strapiBase = (process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337').replace(/\/$/, '')
  const siteBase = (process.env.SITE_URL || 'https://reseauevolvecapital.com').replace(/\/$/, '')
  const toFetch = new Map()
  let pages = 0
  for (const file of await htmlFiles(outDir)) {
    const { html, files } = rewriteOgImages(await readFile(file, 'utf8'), strapiBase, siteBase)
    if (!files.size) continue
    pages++
    files.forEach((url, name) => toFetch.set(name, url))
    await writeFile(file, html)
  }
  await mkdir(join(outDir, 'og'), { recursive: true })
  for (const [name, url] of toFetch) {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Image de partage introuvable (${res.status}) : ${url}`)
    await writeFile(join(outDir, 'og', name), Buffer.from(await res.arrayBuffer()))
  }
  console.log(`og:image : ${toFetch.size} image(s) recopiée(s) dans out/og, ${pages} page(s) réécrite(s).`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
