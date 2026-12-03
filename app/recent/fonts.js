import { Caveat, Playfair_Display, Special_Elite } from 'next/font/google'

// Only imported by /recent, so these files are fetched on that page only.
export const caveat = Caveat({ subsets: ['latin'], weight: ['700'], display: 'swap', variable: '--font-caveat' })
export const playfair = Playfair_Display({ subsets: ['latin'], weight: ['900'], display: 'swap', variable: '--font-playfair' })
export const specialElite = Special_Elite({ subsets: ['latin'], weight: '400', display: 'swap', variable: '--font-elite' })
