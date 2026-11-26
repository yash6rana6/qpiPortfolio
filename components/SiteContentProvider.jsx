'use client'

import { createContext, useContext } from 'react'
import { mergeContent } from '../lib/siteContent.js'

const FALLBACK = mergeContent(null)
const SiteContentContext = createContext(FALLBACK)

export function SiteContentProvider({ value, children }) {
  return <SiteContentContext.Provider value={value || FALLBACK}>{children}</SiteContentContext.Provider>
}

/** Effective site content: built-in defaults overlaid with whatever the dashboard saved. */
export function useSiteContent() {
  return useContext(SiteContentContext)
}
