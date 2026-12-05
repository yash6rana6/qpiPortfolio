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
  theme: {
    accent: '#f2c230',
    paper: '#f4f4f2',
    black: '#050505',
    ink: '#0b0b0b'
  },
  nav: {
    brand: 'QPIE',
    links: NAV_LINKS.map((l) => ({ label: l.label, href: l.href, show: true })),
    ctaLabel: 'Book My Show',
    ctaHref: '/events',
    menuLabel: 'Menu',
    closeLabel: 'Close',
    signInLabel: 'Sign in',
    signOutLabel: 'Sign out',
    ticketsLabel: 'My tickets'
  },
  footer: {
    heading: 'QPIE Digital\nis here',
    subheading: "Sign up to hear what's next before anyone else.",
    placeholder: 'Enter your email',
    presentedBy: 'Proudly presented by QPIE Digital',
    socialLabel: 'Follow us on Instagram',
    socialUrl: '',
    copyright: '© 2026 QPIE. All rights reserved.',
    ctaPrimaryLabel: 'Browse events',
    ctaPrimaryHref: '/events',
    ctaSecondaryLabel: 'Collab with us',
    ctaSecondaryHref: '/collab',
    exploreHeading: 'Explore',
    accountHeading: 'Account',
    extraLinks: [],
    joinLabel: 'Join',
    backToTopLabel: 'Back to top ↑',
    showWordmark: true
  },
  homepage: {
    preloaderEnabled: true,
    preloaderLeft: 'QPIE Digital',
    preloaderRight: 'Loading reel',
    preloaderBottomLeft: '● REC',
    preloaderBottomRight: 'Roll 01 / Scene 01',
    heroTitleA: 'QPIE',
    heroTitleB: 'Digital',
    heroText: 'Lights. Stage. Seats. Live shows across the city — pick your seat, pay securely, and walk in with a booking code.',
    heroButtonLabel: 'Scroll ↓',
    heroPoster: 'https://images.pexels.com/videos/12525562/pexels-photo-12525562.jpeg?auto=compress&cs=tinysrgb&w=1600',
    heroVideo: 'https://videos.pexels.com/video-files/12525562/12525562-uhd_2560_1440_60fps.mp4',
    showMarquee: true,
    showIntro: true,
    introLabel: 'About',
    introText: '',
    showServices: true,
    servicesTitleA: 'How',
    servicesTitleB: 'it works',
    servicesLabel: 'Live seat map',
    servicesRows: [
      { title: 'Discover', text: 'Concerts, festivals and esports nights in your city — filter by city, date or search.' },
      { title: 'Pick seats', text: 'A live seat map that updates in real time. Tap your seats or hit best available.' },
      { title: 'Pay securely', text: 'Seats are held for you while you pay through Razorpay. No double bookings, ever.' },
      { title: 'Walk in', text: 'Booking code, QR and PDF ticket land in your inbox the moment payment clears.' }
    ],
    autoScroll: true,
    showUpcoming: true,
    upcomingTitleA: 'Upcoming',
    upcomingTitleB: 'shows',
    upcomingHint: 'From today onwards',
    upcomingEmptyText: 'No upcoming shows right now — check back soon.',
    showWork: true,
    workTitleA: 'All',
    workTitleB: 'shows',
    workHint: 'Drag the page — scroll →',
    workButtonLabel: 'All events ↗',
    showStrip: true,
    showReel: true,
    reelLabel: 'Showreel',
    reelTitleA: 'Play',
    reelTitleB: 'the reel',
    reelPoster: 'https://images.pexels.com/videos/12525522/pexels-photo-12525522.jpeg?auto=compress&cs=tinysrgb&w=1600',
    reelVideo: 'https://videos.pexels.com/video-files/12525562/12525562-uhd_2560_1440_60fps.mp4'
  },
  recentpage: {
    heroScript: 'relive the',
    heroLineA: 'Every night',
    heroLineB: 'has its own',
    heroCircled: 'story',
    heroText: 'We keep the best of every show — crowd roars, stage lights and faces in the front row — pinned up so the night never really ends.',
    heroButtonLabel: 'Browse all events',
    heroButtonHref: '/events',
    statLabel1: 'Nights remembered',
    statLabel2: 'Cities lit up',
    statLabel3: 'Seats filled',
    ticketLabel: 'Admit one',
    showGallery: true,
    galleryScript: 'pinned up & remembered',
    galleryTitleA: 'A gallery of',
    galleryTitleB: 'timeless nights',
    galleryText: 'Every show leaves a few frames behind. Drag along the line, find the night you were at, and tap a photo to open the event.',
    galleryHint: 'Drag the line →',
    showNotes: true,
    notesScript: 'scribbled backstage',
    notesTitleA: 'Notes from',
    notesTitleB: 'the night',
    notesButtonLabel: 'Upcoming shows',
    notesButtonHref: '/events',
    viewEventLabel: 'View event',
    watchReelLabel: '▶ Watch reel',
    emptyTitle: 'Nothing here yet',
    emptyText: 'No recent events have been pinned up. Check back right after the next show!'
  },
  eventspage: {
    eyebrow: 'Discover',
    titlePrefix: 'Events in',
    allCitiesLabel: 'every city',
    searchPlaceholder: 'Search events, venues or categories',
    liveTabLabel: 'Live now',
    upcomingTabLabel: 'Upcoming',
    emptyLiveTitle: 'Nothing live right now',
    emptyUpcomingTitle: 'No upcoming events',
    emptyCityText: 'No {type} events in {city}. Try another city or "All cities".',
    emptyAllText: 'New shows are added regularly — check back soon.',
    errorTitle: "Couldn't load events",
    errorText: 'Refresh the page to try again.'
  },
  bookingpages: {
    headerFallbackTitle: 'Book tickets',
    signInNotice: 'Sign in to hold seats and get your ticket code — you can still look around first.',
    yourShowLabel: 'Your show',
    chooseSeatsLabel: 'Choose your seats',
    chooseTicketsLabel: 'Choose tickets',
    soldOutText: 'This show is sold out.',
    paymentCancelledText: 'Payment was cancelled. Your seats are still available.',
    ticketsLoadingText: 'Retrieving passes…',
    ticketsEmptyText: "You haven't booked a show yet.",
    ticketsEmptyButton: 'Explore Events',
    qrNote: 'Show this QR at the entrance.',
    loginWelcome: 'Welcome to'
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
  talent: {
    enabled: true,
    applicationsOpen: true,
    fee: 1200,
    eyebrow: 'QPIE Talent Hunt · Season 01',
    titleA: 'Talent',
    titleB: 'Hunt',
    heroText: 'Apply with four photos and one reel. Shortlisted talent is invited to stay at a resort for a few days, perform in the talent show, and get a chance to enter our web series.',
    ctaLabel: 'Apply now',
    marquee: ['Acting', 'Dance', 'Singing', 'Comedy', 'Anchoring', 'Modelling', 'Lights', 'Camera', 'Action'],
    steps: [
      { title: 'Apply', text: 'Fill in your details, add four photos of your face from every side and one reel, then pay the entry fee.' },
      { title: 'Shortlist', text: 'Our team watches every reel. Shortlisted applicants get a call.' },
      { title: 'Resort stay', text: 'A few days at a resort where we observe you: how you work, how you connect, how you hold a camera.' },
      { title: 'Talent show', text: 'Your stage. Perform your best in front of the team.' },
      { title: 'Web series', text: 'The ones who stand out get a chance to be part of our web series.' }
    ],
    terms: [
      'You must be 18 or older.',
      'The entry fee is for your application and is non-refundable once paid.',
      'Paying the fee does not guarantee a shortlist, a resort invitation or a role in the web series.',
      'Resort dates, venue, travel, stay costs and house rules are shared with shortlisted applicants before they confirm.',
      'If you attend, you may be observed and filmed during the resort stay and the talent show.',
      'Your photos and reel are used by our team to judge your application.'
    ],
    closedTitle: 'Applications are closed',
    closedText: 'Follow QPIE to hear when the next hunt opens.'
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
const video = (k, label) => ({ k, label, type: 'video', max: 600 })
const color = (k, label) => ({ k, label, type: 'color' })
const bool = (k, label) => ({ k, label, type: 'bool' })
const num = (k, label) => ({ k, label, type: 'number' })
const strings = (k, label, max = 20) => ({ k, label, type: 'strings', max })
const list = (k, label, fields, max = 20, itemTitle) => ({ k, label, type: 'list', fields, max, itemTitle })

export const SCHEMA = [
  {
    key: 'brand',
    group: 'Whole site',
    label: 'Brand & SEO',
    path: '/',
    hint: 'Browser tab title and the description Google shows.',
    fields: [text('metaTitle', 'Site title', 120), area('metaDescription', 'Site description', 300)]
  },
  {
    key: 'theme',
    group: 'Whole site',
    label: 'Theme colours',
    path: '/',
    hint: 'Main colours of the cinematic theme (home, Recent, footer, menu). Changes every page that uses it.',
    fields: [
      color('accent', 'Accent colour (yellow bands, highlights)'),
      color('paper', 'Light section colour'),
      color('black', 'Page background (dark)'),
      color('ink', 'Dark section colour')
    ]
  },
  {
    key: 'announcement',
    group: 'Whole site',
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
    group: 'Whole site',
    label: 'Navigation',
    path: '/',
    hint: 'Logo text, top menu links, main button and menu labels. Untick Show to hide a link.',
    fields: [
      text('brand', 'Logo text', 30),
      list('links', 'Menu links', [text('label', 'Label', 30), link('href', 'Link'), bool('show', 'Show')], 8, 'label'),
      text('ctaLabel', 'Main button text', 30),
      link('ctaHref', 'Main button link'),
      text('menuLabel', 'Menu button text', 20),
      text('closeLabel', 'Close button text', 20),
      text('signInLabel', 'Sign in text', 30),
      text('signOutLabel', 'Sign out text', 30),
      text('ticketsLabel', 'My tickets text', 30)
    ]
  },
  {
    key: 'footer',
    group: 'Whole site',
    label: 'Footer',
    path: '/',
    hint: 'The footer shown on every page: heading, buttons, newsletter box, links and social.',
    fields: [
      area('heading', 'Heading (last word is bold)', 120),
      text('ctaPrimaryLabel', 'Yellow band button 1 text', 30),
      link('ctaPrimaryHref', 'Yellow band button 1 link'),
      text('ctaSecondaryLabel', 'Yellow band button 2 text', 30),
      link('ctaSecondaryHref', 'Yellow band button 2 link'),
      text('subheading', 'Newsletter text', 160),
      text('placeholder', 'Email box placeholder', 60),
      text('joinLabel', 'Join button text', 20),
      text('presentedBy', 'Presented-by line', 80),
      text('socialLabel', 'Social link text', 60),
      link('socialUrl', 'Social link URL'),
      text('copyright', 'Copyright line', 120),
      text('exploreHeading', 'Links column title', 30),
      text('accountHeading', 'Account column title', 30),
      list('extraLinks', 'Extra footer links', [text('label', 'Label', 40), link('href', 'Link')], 8, 'label'),
      text('backToTopLabel', 'Back to top text', 30),
      bool('showWordmark', 'Show giant logo at the bottom')
    ]
  },
  {
    key: 'home',
    group: 'Home page',
    label: 'Home: Life & recent options',
    path: '/',
    hint: 'The Life at QPIE quote and the Recent events switch on the home page.',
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
    key: 'homepage',
    group: 'Home page',
    label: 'Home: hero, steps, reel',
    path: '/',
    hint: 'Loading screen, hero video and text, About line, How it works, Upcoming shows heading and the Showreel. The About paragraph itself is under About page → Hero intro, and the scrolling words under About page → Scrolling banner.',
    fields: [
      bool('preloaderEnabled', 'Show loading counter on first visit'),
      text('preloaderLeft', 'Loading: top left', 40),
      text('preloaderRight', 'Loading: top right', 40),
      text('preloaderBottomLeft', 'Loading: bottom left', 40),
      text('preloaderBottomRight', 'Loading: bottom right', 40),
      text('heroTitleA', 'Hero title (line 1)', 30),
      text('heroTitleB', 'Hero title (line 2, faded)', 30),
      area('heroText', 'Hero text', 300),
      text('heroButtonLabel', 'Hero button text', 30),
      image('heroPoster', 'Hero poster image'),
      video('heroVideo', 'Hero background video'),
      bool('showMarquee', 'Show scrolling words band'),
      bool('showIntro', 'Show About statement'),
      text('introLabel', 'About statement: small label', 40),
      area('introText', 'About statement (empty = use About page Hero intro)', 400),
      bool('showServices', 'Show How it works section'),
      text('servicesTitleA', 'How it works: title (line 1)', 30),
      text('servicesTitleB', 'How it works: title (line 2)', 30),
      text('servicesLabel', 'How it works: seat map label', 40),
      list('servicesRows', 'How it works: steps', [text('title', 'Title', 40), area('text', 'Text', 200)], 8, 'title'),
      bool('autoScroll', 'Auto-scroll the event sliders'),
      bool('showUpcoming', 'Show Upcoming shows slider (today onwards only)'),
      text('upcomingTitleA', 'Upcoming shows: title (line 1)', 30),
      text('upcomingTitleB', 'Upcoming shows: title (line 2)', 30),
      text('upcomingHint', 'Upcoming shows: small hint', 60),
      text('upcomingEmptyText', 'Upcoming shows: text when none', 120),
      bool('showWork', 'Show All shows slider (every event)'),
      text('workTitleA', 'All shows: title (line 1)', 30),
      text('workTitleB', 'All shows: title (line 2)', 30),
      text('workHint', 'All shows: small hint', 60),
      text('workButtonLabel', 'Both sliders: "all events" button text', 30),
      bool('showStrip', 'Show film-strip band'),
      bool('showReel', 'Show Showreel section'),
      text('reelLabel', 'Showreel: small label', 40),
      text('reelTitleA', 'Showreel: title (line 1)', 30),
      text('reelTitleB', 'Showreel: title (line 2)', 30),
      image('reelPoster', 'Showreel poster image'),
      video('reelVideo', 'Showreel video')
    ]
  },
  {
    key: 'recentpage',
    group: 'Other pages',
    label: 'Recent page',
    path: '/recent',
    hint: 'Every heading, caption and button on the Recent events scrapbook page. The photos and notes come from your events (mark an event as recent).',
    fields: [
      text('heroScript', 'Hero: handwritten line', 40),
      text('heroLineA', 'Hero title (line 1)', 40),
      text('heroLineB', 'Hero title (line 2)', 40),
      text('heroCircled', 'Hero: circled word', 30),
      area('heroText', 'Hero text', 300),
      text('heroButtonLabel', 'Hero button text', 30),
      link('heroButtonHref', 'Hero button link'),
      text('statLabel1', 'Stat 1 label', 30),
      text('statLabel2', 'Stat 2 label', 30),
      text('statLabel3', 'Stat 3 label', 30),
      text('ticketLabel', 'Ticket sticker text', 20),
      bool('showGallery', 'Show photo gallery line'),
      text('galleryScript', 'Gallery: handwritten line', 50),
      text('galleryTitleA', 'Gallery title (line 1)', 40),
      text('galleryTitleB', 'Gallery title (line 2)', 40),
      area('galleryText', 'Gallery text', 300),
      text('galleryHint', 'Gallery drag hint', 40),
      bool('showNotes', 'Show Notes section'),
      text('notesScript', 'Notes: handwritten line', 50),
      text('notesTitleA', 'Notes title (line 1)', 40),
      text('notesTitleB', 'Notes title (line 2)', 40),
      text('notesButtonLabel', 'Notes button text', 30),
      link('notesButtonHref', 'Notes button link'),
      text('viewEventLabel', 'View event button', 30),
      text('watchReelLabel', 'Watch reel button', 30),
      text('emptyTitle', 'Empty state title', 60),
      area('emptyText', 'Empty state text', 200)
    ]
  },
  {
    key: 'eventspage',
    group: 'Other pages',
    label: 'Events page',
    path: '/events',
    hint: 'Headings, search box, tab names and empty messages on the Events page. In the empty message {type} becomes live/upcoming and {city} becomes the chosen city.',
    fields: [
      text('eyebrow', 'Small label', 40),
      text('titlePrefix', 'Title text', 40),
      text('allCitiesLabel', 'Title when no city chosen', 40),
      text('searchPlaceholder', 'Search box placeholder', 80),
      text('liveTabLabel', 'Live tab name', 30),
      text('upcomingTabLabel', 'Upcoming tab name', 30),
      text('emptyLiveTitle', 'Empty live: title', 60),
      text('emptyUpcomingTitle', 'Empty upcoming: title', 60),
      area('emptyCityText', 'Empty (city chosen): text', 200),
      area('emptyAllText', 'Empty (all cities): text', 200),
      text('errorTitle', 'Load error title', 60),
      text('errorText', 'Load error text', 120)
    ]
  },
  {
    key: 'bookingpages',
    group: 'Other pages',
    label: 'Booking, tickets & login text',
    path: '/bookshow',
    hint: 'Labels and messages on the seat booking page, My tickets page and the login welcome line.',
    fields: [
      text('headerFallbackTitle', 'Booking header title (no show yet)', 40),
      area('signInNotice', 'Sign-in notice', 200),
      text('yourShowLabel', 'Your show label', 30),
      text('chooseSeatsLabel', 'Choose seats label', 40),
      text('chooseTicketsLabel', 'Choose tickets label', 40),
      text('soldOutText', 'Sold out message', 80),
      text('paymentCancelledText', 'Payment cancelled message', 140),
      text('ticketsLoadingText', 'My tickets: loading text', 60),
      text('ticketsEmptyText', 'My tickets: empty text', 100),
      text('ticketsEmptyButton', 'My tickets: empty button', 30),
      text('qrNote', 'Ticket QR note', 80),
      text('loginWelcome', 'Login welcome text', 30)
    ]
  },
  {
    key: 'about',
    group: 'Other pages',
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
    key: 'talent',
    group: 'Other pages',
    label: 'Talent Hunt page',
    path: '/talent',
    hint: 'The Talent Hunt page: entry fee, open / close applications, all text and terms.',
    fields: [
      bool('enabled', 'Page is live'),
      bool('applicationsOpen', 'Accept new applications'),
      num('fee', 'Entry fee (rupees)'),
      text('eyebrow', 'Hero small label', 60),
      text('titleA', 'Hero title (line 1)', 20),
      text('titleB', 'Hero title (line 2)', 14),
      area('heroText', 'Hero text', 300),
      text('ctaLabel', 'Hero button text', 30),
      strings('marquee', 'Scrolling banner items', 12),
      list('steps', 'The journey', [text('title', 'Title', 40), area('text', 'Text', 200)], 6, 'title'),
      strings('terms', 'Terms applicants accept', 12),
      text('closedTitle', 'Closed: title', 60),
      area('closedText', 'Closed: text', 200)
    ]
  },
  {
    key: 'collab',
    group: 'Other pages',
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
    case 'video':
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
