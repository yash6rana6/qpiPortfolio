// Browser-safe: defaults + schema + sanitiser for everything editable from /admin/site.
// To make something new editable: add it to DEFAULTS, to SCHEMA, then read it with useSiteContent().
import { TEAM, VALUES, QGROUP, MARQUEE_ITEMS, NAV_LINKS } from './siteConfig.js'

export const DEFAULTS = {
  brand: {
    metaTitle: 'QPIE Digital — live shows, booked in seconds',
    metaDescription: 'Discover concerts, festivals and esports nights, and book your seats with QPIE.'
  },
  announcement: {
    enabled: false,
    text: '',
    linkLabel: '',
    linkHref: '',
    bg: '#FF6B5B'
  },
  nav: {
    links: NAV_LINKS.map((l) => ({ label: l.label, href: l.href, show: true })),
    ctaLabel: 'Book My Show',
    ctaHref: '/events'
  },
  footer: {
    heading: 'QPIE Digital\nis here',
    subheading: "Sign up to hear what's next before anyone else.",
    placeholder: 'Enter your email',
    presentedBy: 'Proudly presented by QPIE Digital',
    socialLabel: 'Follow us on Instagram',
    socialUrl: '',
    copyright: '© 2026 QPIE. All rights reserved.',
    bgFrom: '#7B1E3A',
    bgTo: '#5A0F24'
  },
  home: {
    showNews: true,
    showGallery: true,
    showRecent: true,
    showLife: true,
    recentTitleA: 'Recent',
    recentTitleB: 'Events',
    recentBg: '#4169E1',
    lifeTitleA: 'Life at',
    lifeTitleB: 'QPIE',
    lifeText: 'We foster a culture where people with a can-do attitude can be a part of our growing team.',
    lifeBg: '#FFF6E8',
    lifePanels: [
      { title: 'Live Shows', text: 'From stage lights to the last encore, we run every night like it is our own.', image: '/team/cmd.webp' },
      { title: 'Our Crew', text: 'A small team that cares about every seat, every ticket, every detail.', image: '/team/aryan.webp' },
      { title: 'Backstage', text: 'The people you never see on stage, the reason the show goes on.', image: '/team/mandeep.webp' },
      { title: 'Community', text: 'We grow with the city, the artists and the crowd that shows up.', image: '/team/robbin.webp' },
      { title: 'Join Us', text: 'Got a can-do attitude? Come be part of what we are building next.', image: '/team/sumit.webp' }
    ]
  },
  about: {
    heroLines: ['We build', 'the stage,', 'you bring', 'the crowd.'],
    heroIntro:
      'QPIE is an event discovery and ticket booking platform. Browse live shows, pick your seats, pay securely and get your booking code in seconds.',
    chips: ['Razorpay secured', 'Instant booking codes', 'For organizers'],
    marquee: [...MARQUEE_ITEMS],
    whyEyebrow: 'Why QPIE',
    whyTitle: 'Shows deserve better than ten open tabs',
    whyP1:
      "Finding a good show, checking if seats are left, paying and keeping the ticket safe — it shouldn't take half an evening.",
    whyP2:
      'QPIE puts discovery and booking in one place: organizers publish an event, fans pick their seats, and the ticket lands in their account the moment payment is verified.',
    qgEyebrow: QGROUP.eyebrow,
    qgTitle: QGROUP.title,
    qgLines: [...QGROUP.lines],
    qgName: QGROUP.cmd.name,
    qgRole: QGROUP.cmd.role,
    qgPhoto: QGROUP.cmd.photo,
    valuesEyebrow: 'What we stand for',
    valuesTitle: 'Built on three promises',
    values: VALUES.map((v) => ({ title: v.title, body: v.body })),
    teamEyebrow: 'The people',
    teamTitle: 'Meet the team',
    team: TEAM.map((t) => ({ name: t.name, role: t.role, photo: t.photo })),
    ctaEyebrow: 'Your next night out',
    ctaTitle: 'Ready to be in the crowd?',
    ctaPrimaryLabel: 'Explore events',
    ctaPrimaryHref: '/events',
    ctaSecondaryLabel: 'See events',
    ctaSecondaryHref: '/events'
  },
  collab: {
    enabled: true,
    accent: '#1F3BFF',
    heroEyebrow: 'Collaboration · 2026',
    heroTitleA: 'QPIE',
    heroTitleB: 'Uday Raj',
    heroText: 'Live shows by QPIE. Cinematic films by Uday Raj Film Productions. One night, captured the way it felt.',
    manifesto:
      'Every live show is gone in a night. QPIE sells the seats. Uday Raj makes sure the night never ends. Together we turn one evening into a film people keep watching.',
    stats: [
      { to: 900, suffix: '+', label: 'Projects delivered' },
      { to: 100, suffix: '+', label: 'Clients PAN India' },
      { to: 100, suffix: '+', label: 'Crew members' },
      { to: 10, suffix: '+', label: 'Years behind the lens' }
    ],
    services: [
      { title: 'Innovative ideas', text: 'Concepts that lift a show from an event to a story people repeat.' },
      { title: 'Great designs', text: 'Titles, graphics and motion that look like they belong to the night.' },
      { title: 'Cool visuals', text: 'Colour, light and framing with a cinematic point of view.' },
      { title: 'Consulting', text: 'Planning the shoot around the run of show, not the other way round.' },
      { title: 'Full indoor setup', text: 'Lights, cameras and a controlled set for product and artist shoots.' },
      { title: 'Corporate events', text: 'Large-crew coverage for conferences, launches and industry events.' },
      { title: 'Drone videography', text: 'Aerial openers and crowd shots that show the scale of the venue.' },
      { title: 'Virtual tours & AR', text: 'Let people walk the venue, or see the stage, before they book.' }
    ],
    steps: [
      { title: 'Plan', text: 'QPIE locks the show, venue and run of show.' },
      { title: 'Shoot', text: 'Uday Raj crew covers it: cameras, drone, backstage.' },
      { title: 'Cut', text: 'Edit, grade, sound. Reels, aftermovie, highlights.' },
      { title: 'Release', text: 'Films go live on QPIE and across social.' }
    ],
    clients: ['Parle', 'BigRock', 'UP Police', 'TIME Coaching', 'News18', 'GD Goenka', 'Career Launcher', 'IID', 'Possible Education', 'Metso'],
    ctaTitleA: "Let's",
    ctaTitleB: 'roll.',
    ctaText: 'Planning a show and want it filmed like a feature? Talk to the crew, or book your seats for the next one.',
    phone: '+919793256567',
    email: 'Sarvodaya@udayrajfilms.com',
    instagram: 'https://www.instagram.com/udayrajproductions/'
  }
}

// ───────── Schema (drives both the dashboard form and the server-side sanitiser) ─────────
const text = (k, label, max = 160) => ({ k, label, type: 'text', max })
const area = (k, label, max = 1200) => ({ k, label, type: 'textarea', max })
const link = (k, label) => ({ k, label, type: 'link', max: 300 })
const image = (k, label) => ({ k, label, type: 'image', max: 600 })
const color = (k, label) => ({ k, label, type: 'color' })
const bool = (k, label) => ({ k, label, type: 'bool' })
const num = (k, label) => ({ k, label, type: 'number' })
const strings = (k, label, max = 20) => ({ k, label, type: 'strings', max })
const list = (k, label, fields, max = 20, itemTitle) => ({ k, label, type: 'list', fields, max, itemTitle })

export const SCHEMA = [
  {
    key: 'brand',
    label: 'Brand & SEO',
    path: '/',
    hint: 'Browser tab title and the description Google shows.',
    fields: [text('metaTitle', 'Site title', 120), area('metaDescription', 'Site description', 300)]
  },
  {
    key: 'announcement',
    label: 'Announcement pill',
    path: '/',
    hint: 'A small dismissible message pinned to the bottom of every page. Good for offers and notices.',
    fields: [
      bool('enabled', 'Show announcement'),
      text('text', 'Message', 140),
      text('linkLabel', 'Link label (optional)', 40),
      link('linkHref', 'Link URL (optional)'),
      color('bg', 'Background colour')
    ]
  },
  {
    key: 'nav',
    label: 'Navigation',
    path: '/',
    hint: 'Top menu links and the main button. Untick Show to hide a link.',
    fields: [
      list('links', 'Menu links', [text('label', 'Label', 30), link('href', 'Link'), bool('show', 'Show')], 8, 'label'),
      text('ctaLabel', 'Main button text', 30),
      link('ctaHref', 'Main button link')
    ]
  },
  {
    key: 'footer',
    label: 'Footer',
    path: '/',
    hint: 'Footer text, social link and colours.',
    fields: [
      area('heading', 'Heading (new line = line break)', 120),
      text('subheading', 'Sub heading', 160),
      text('placeholder', 'Email box placeholder', 60),
      text('presentedBy', 'Left text', 80),
      text('socialLabel', 'Social link text', 60),
      link('socialUrl', 'Social link URL'),
      text('copyright', 'Copyright line', 120),
      color('bgFrom', 'Background colour (top)'),
      color('bgTo', 'Background colour (bottom)')
    ]
  },
  {
    key: 'home',
    label: 'Home page',
    path: '/',
    hint: 'Show or hide home sections, edit the Recent and Life at QPIE sections.',
    fields: [
      bool('showNews', 'Show Lucknow news section'),
      bool('showGallery', 'Show gallery section'),
      bool('showRecent', 'Show Recent events section'),
      bool('showLife', 'Show Life at QPIE section'),
      text('recentTitleA', 'Recent section title (line 1)', 40),
      text('recentTitleB', 'Recent section title (line 2)', 40),
      color('recentBg', 'Recent section background'),
      text('lifeTitleA', 'Life section title (line 1)', 40),
      text('lifeTitleB', 'Life section title (accent)', 40),
      area('lifeText', 'Life section text', 300),
      color('lifeBg', 'Life section background'),
      list('lifePanels', 'Life section panels (2 to 6)', [text('title', 'Title', 40), area('text', 'Text', 200), image('image', 'Image')], 6, 'title')
    ]
  },
  {
    key: 'about',
    label: 'About page',
    path: '/about',
    hint: 'Every text, number, photo and team member on the About page.',
    fields: [
      strings('heroLines', 'Hero heading lines (last line is highlighted)', 6),
      area('heroIntro', 'Hero intro', 400),
      strings('chips', 'Floating chips (3)', 3),
      strings('marquee', 'Scrolling banner items', 10),
      text('whyEyebrow', 'Why: small label', 60),
      text('whyTitle', 'Why: title', 120),
      area('whyP1', 'Why: paragraph 1', 500),
      area('whyP2', 'Why: paragraph 2', 500),
      text('qgEyebrow', 'Q Group: small label', 60),
      text('qgTitle', 'Q Group: title', 120),
      strings('qgLines', 'Q Group: paragraphs', 4),
      text('qgName', 'Q Group: person name', 60),
      text('qgRole', 'Q Group: person role', 100),
      image('qgPhoto', 'Q Group: person photo'),
      text('valuesEyebrow', 'Values: small label', 60),
      text('valuesTitle', 'Values: title', 120),
      list('values', 'Values', [text('title', 'Title', 60), area('body', 'Text', 300)], 6, 'title'),
      text('teamEyebrow', 'Team: small label', 60),
      text('teamTitle', 'Team: title', 120),
      list('team', 'Team members', [text('name', 'Name', 60), text('role', 'Role', 80), image('photo', 'Photo')], 24, 'name'),
      text('ctaEyebrow', 'Bottom CTA: small label', 60),
      text('ctaTitle', 'Bottom CTA: title', 120),
      text('ctaPrimaryLabel', 'CTA button 1 text', 30),
      link('ctaPrimaryHref', 'CTA button 1 link'),
      text('ctaSecondaryLabel', 'CTA button 2 text', 30),
      link('ctaSecondaryHref', 'CTA button 2 link')
    ]
  },
  {
    key: 'collab',
    label: 'Collab page (Uday Raj)',
    path: '/collab',
    hint: 'The QPIE × Uday Raj Productions page. Switch it off to hide the page.',
    fields: [
      bool('enabled', 'Page is live'),
      color('accent', 'Accent colour'),
      text('heroEyebrow', 'Hero small label', 60),
      text('heroTitleA', 'Hero title (line 1)', 30),
      text('heroTitleB', 'Hero title (line 2)', 30),
      area('heroText', 'Hero text', 300),
      area('manifesto', 'Manifesto paragraph', 500),
      list('stats', 'Numbers', [num('to', 'Number'), text('suffix', 'Suffix (e.g. +)', 4), text('label', 'Label', 40)], 4, 'label'),
      list('services', 'Services', [text('title', 'Title', 40), area('text', 'Text', 200)], 8, 'title'),
      list('steps', 'Process steps (4)', [text('title', 'Title', 30), area('text', 'Text', 160)], 4, 'title'),
      strings('clients', 'Client names (scrolling)', 20),
      text('ctaTitleA', 'Final CTA (line 1)', 30),
      text('ctaTitleB', 'Final CTA (accent)', 30),
      area('ctaText', 'Final CTA text', 300),
      text('phone', 'Phone (with country code)', 20),
      text('email', 'Email', 80),
      link('instagram', 'Instagram link')
    ]
  }
]

// ───────── Sanitiser ─────────
const HEX = /^#[0-9a-f]{6}$/i
const SAFE_LINK = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i

const clip = (v, max) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, max || 200)

function cleanField(field, value, fallback) {
  switch (field.type) {
    case 'text':
    case 'textarea':
      return value === undefined || value === null ? fallback : clip(value, field.max)
    case 'link': {
      if (value === undefined || value === null) return fallback
      const v = clip(value, field.max)
      return v === '' || SAFE_LINK.test(v) ? v : fallback // blocks javascript: and other schemes
    }
    case 'image': {
      if (value === undefined || value === null) return fallback
      const v = clip(value, field.max)
      return v === '' || /^(\/(?!\/)|https?:\/\/)/i.test(v) ? v : fallback
    }
    case 'color':
      return typeof value === 'string' && HEX.test(value.trim()) ? value.trim() : fallback
    case 'bool':
      return typeof value === 'boolean' ? value : fallback
    case 'number': {
      const n = Number(value)
      return Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 0), 10_000_000) : fallback
    }
    case 'strings': {
      if (!Array.isArray(value)) return fallback
      return value.map((s) => clip(s, 600)).filter(Boolean).slice(0, field.max || 20)
    }
    case 'list': {
      if (!Array.isArray(value)) return fallback
      return value.slice(0, field.max || 20).map((item) => cleanObject(field.fields, item, {}))
    }
    default:
      return fallback
  }
}

function emptyFor(field) {
  if (field.type === 'bool') return false
  if (field.type === 'number') return 0
  if (field.type === 'strings' || field.type === 'list') return []
  return ''
}

function cleanObject(fields, input, defaults) {
  const src = input && typeof input === 'object' ? input : {}
  const out = {}
  for (const f of fields) {
    const fallback = defaults && f.k in defaults ? defaults[f.k] : emptyFor(f)
    out[f.k] = cleanField(f, src[f.k], fallback)
  }
  return out
}

export function getSection(key) {
  return SCHEMA.find((s) => s.key === key)
}

/** Whitelists keys, coerces types, clips lengths, blocks unsafe links. Unknown keys are dropped. */
export function sanitizeSection(key, input) {
  const section = getSection(key)
  if (!section) return null
  return cleanObject(section.fields, input, DEFAULTS[key])
}

/** Defaults overlaid with whatever the dashboard saved. */
export function mergeContent(stored) {
  const out = {}
  for (const key of Object.keys(DEFAULTS)) {
    out[key] = { ...DEFAULTS[key], ...(stored && stored[key] ? stored[key] : {}) }
  }
  return out
}

/** A blank item for a list field (used by the "Add" button). */
export function blankItem(field) {
  const o = {}
  for (const f of field.fields) o[f.k] = f.type === 'bool' ? true : emptyFor(f)
  return o
}
