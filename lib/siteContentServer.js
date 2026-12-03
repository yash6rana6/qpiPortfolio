import { cache } from 'react'
import { connectDB } from './mongodb'
import SiteContent from '../models/SiteContent'
import { mergeContent } from './siteContent.js'

const TIMEOUT_MS = 4000

/** Raw saved overrides ({ sectionKey: {...} }) — empty object when nothing is saved or the DB is down. */
export async function getStoredSections() {
  const doc = await Promise.race([
    (async () => {
      await connectDB()
      return SiteContent.findById('main').lean()
    })(),
    new Promise((_, reject) => setTimeout(() => reject(new Error('site content timeout')), TIMEOUT_MS))
  ])
  return doc?.sections || {}
}

/** Effective content. Never throws: any failure falls back to the built-in defaults so the site always renders. */
export const getSiteContent = cache(async function getSiteContent() {
  try {
    return mergeContent(await getStoredSections())
  } catch {
    return mergeContent(null)
  }
})
