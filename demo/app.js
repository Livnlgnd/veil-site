/* ==========================================================================
   VEIL — interactive demo (browser only, no network, no real payments)
   A static playground of the VEIL creator subscription platform:
   feed · paywalls · PPV · tips · creator geo-blocking · studio · admin
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (v = '') => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt = (n) => Number(n || 0).toLocaleString('en-US');
  const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  const uid = (p) => p + '_' + Math.random().toString(36).slice(2, 9);
  const DAY = 86400000;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  /* ------------------------------------------------------------------------
     Inline icons (no external icon library needed)
     ------------------------------------------------------------------------ */
  const svg = (paths, sw = 1.8, extra = '') =>
    `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${paths}</svg>`;
  const I = {
    heart: svg('<path d="M19 14c1.5-1.5 3-3.4 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.1 1.5 4 3 5.5l7 7Z"/>'),
    comment: svg('<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.8-.9L3 21l1.9-5a8.3 8.3 0 0 1-1-4 8.4 8.4 0 0 1 9-8.4 8.4 8.4 0 0 1 8.1 7.9Z"/>'),
    coin: svg('<circle cx="12" cy="12" r="9"/><path d="M14.6 9.3A2.8 2.8 0 0 0 12 8c-1.5 0-2.7.8-2.7 2s1.1 1.7 2.7 2 2.7.8 2.7 2-1.2 2-2.7 2a2.8 2.8 0 0 1-2.6-1.3M12 6.4V8M12 16v1.6"/>'),
    share: svg('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/>'),
    lock: svg('<rect x="4" y="11" width="16" height="10" rx="2.6"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>'),
    unlock: svg('<rect x="4" y="11" width="16" height="10" rx="2.6"/><path d="M8 11V7.5a4 4 0 0 1 7.4-2.1"/>'),
    play: svg('<path d="M7 4.6v14.8L19.5 12Z" fill="currentColor" stroke="none"/>'),
    pause: svg('<rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/>'),
    globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>'),
    ban: svg('<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>'),
    chevL: svg('<path d="m15 18-6-6 6-6"/>', 2.2),
    chevR: svg('<path d="m9 18 6-6-6-6"/>', 2.2),
    chevD: svg('<path d="m6 9 6 6 6-6"/>', 2.2),
    x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    check: svg('<path d="m4.5 12.6 5 5 10-11"/>', 2.4),
    star: svg('<path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9Z"/>'),
    trend: svg('<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
    shield: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'),
    card: svg('<rect x="2" y="5" width="20" height="14" rx="2.6"/><path d="M2 10h20M6 15h4"/>'),
    wallet: svg('<path d="M20 7H5a2 2 0 0 1 0-4h12v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7H5"/><path d="M16.5 13H19"/>'),
    users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
    eye: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
    layers: svg('<path d="m12 2.5 9 5-9 5-9-5Z"/><path d="m3 12.5 9 5 9-5M3 17l9 5 9-5"/>'),
    video: svg('<path d="m16 10 5-3v10l-5-3"/><rect x="2" y="6" width="14" height="12" rx="3"/>'),
    pin: svg('<path d="M12 17v5M9 3h6l-1 7 3 3H7l3-3-1-7Z"/>'),
    trash: svg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>'),
    alert: svg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>'),
    dollar: svg('<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'),
    sliders: svg('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'),
    pinLoc: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
    chart: svg('<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-9"/>'),
    gift: svg('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
    crown: svg('<path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5Z"/><path d="M5 21h14"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    zap: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    inbox: svg('<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1Z"/>'),
    arrowR: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    arrowL: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    banCircle: svg('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'),
  };
  const verifiedSvg = () =>
    `<svg class="verified" viewBox="0 0 24 24" aria-label="Verified" role="img"><path fill="currentColor" d="M12 1.8 14.5 4l3.2-.2 1 3 2.8 1.6-.6 3.1 1.6 2.7-1.6 2.7.6 3.1-2.8 1.6-1 3-3.2-.2L12 22.2 9.5 20l-3.2.2-1-3-2.8-1.6.6-3.1L1.5 12l1.6-2.7-.6-3.1 2.8-1.6 1-3L9.5 4Z"/><path d="m8.3 12.2 2.5 2.5 4.9-5.1" fill="none" stroke="#0b0710" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ------------------------------------------------------------------------
     Geo data (used by the location spoofer + all geo-block editors)
     ------------------------------------------------------------------------ */
  const GEO = {
    US: {
      name: 'United States',
      regions: {
        'New York': ['New York City', 'Brooklyn', 'Buffalo'],
        California: ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento'],
        Florida: ['Miami', 'Orlando', 'Tampa', 'Jacksonville'],
        Texas: ['Austin', 'Dallas', 'Houston', 'San Antonio'],
        Illinois: ['Chicago'], Washington: ['Seattle'], Georgia: ['Atlanta'], Nevada: ['Las Vegas'],
        Colorado: ['Denver'], Massachusetts: ['Boston'], Oregon: ['Portland'], Arizona: ['Phoenix'],
        Louisiana: ['New Orleans'], Tennessee: ['Nashville'], Pennsylvania: ['Philadelphia'],
        Ohio: ['Columbus'], 'North Carolina': ['Charlotte'], Michigan: ['Detroit'],
        Minnesota: ['Minneapolis'], Utah: ['Salt Lake City'],
      },
    },
    CA: { name: 'Canada', regions: { Ontario: ['Toronto', 'Ottawa'], Quebec: ['Montreal'], 'British Columbia': ['Vancouver', 'Victoria'], Alberta: ['Calgary'] } },
    GB: { name: 'United Kingdom', regions: { England: ['London', 'Manchester', 'Birmingham'], Scotland: ['Edinburgh', 'Glasgow'], Wales: ['Cardiff'] } },
    AU: { name: 'Australia', regions: { 'New South Wales': ['Sydney'], Victoria: ['Melbourne'], Queensland: ['Brisbane'], 'Western Australia': ['Perth'] } },
    DE: { name: 'Germany', regions: { Berlin: ['Berlin'], Bavaria: ['Munich'], Hamburg: ['Hamburg'], 'North Rhine-Westphalia': ['Cologne', 'Düsseldorf'] } },
    FR: { name: 'France', regions: { 'Île-de-France': ['Paris'], "Provence-Alpes-Côte d'Azur": ['Marseille', 'Nice'] } },
    BR: { name: 'Brazil', regions: { 'São Paulo': ['São Paulo', 'Campinas'], 'Rio de Janeiro': ['Rio de Janeiro'] } },
    JP: { name: 'Japan', regions: { Tokyo: ['Tokyo'], Osaka: ['Osaka'], Kyoto: ['Kyoto'] } },
    IN: { name: 'India', regions: { Maharashtra: ['Mumbai', 'Pune'], Delhi: ['New Delhi'], Karnataka: ['Bengaluru'] } },
    MX: { name: 'Mexico', regions: { Jalisco: ['Guadalajara'], 'Quintana Roo': ['Cancún'], 'Ciudad de México': ['Mexico City'] } },
    ES: { name: 'Spain', regions: { 'Community of Madrid': ['Madrid'], Catalonia: ['Barcelona'] } },
    IT: { name: 'Italy', regions: { Lazio: ['Rome'], Tuscany: ['Florence'], Veneto: ['Venice'] } },
    NL: { name: 'Netherlands', regions: { 'North Holland': ['Amsterdam'], 'South Holland': ['Rotterdam'] } },
    SE: { name: 'Sweden', regions: { Stockholm: ['Stockholm'], 'Skåne': ['Malmö'] } },
    RU: { name: 'Russia', regions: { Moscow: ['Moscow'], 'Saint Petersburg': ['Saint Petersburg'] } },
  };
  const COUNTRY_CODES = Object.keys(GEO);
  const CITY_OPTIONS = [];
  Object.entries(GEO).forEach(([cc, c]) => Object.entries(c.regions).forEach(([region, cities]) => cities.forEach((city) => {
    CITY_OPTIONS.push({ key: `${city}|${region}|${cc}`, label: `${city}, ${region}, ${GEO[cc].name}` });
  })));
  CITY_OPTIONS.sort((a, b) => a.label.localeCompare(b.label));

  const PRESETS = {
    'new-york': { country: 'US', region: 'New York', city: 'New York City' },
    miami: { country: 'US', region: 'Florida', city: 'Miami' },
    'los-angeles': { country: 'US', region: 'California', city: 'Los Angeles' },
    toronto: { country: 'CA', region: 'Ontario', city: 'Toronto' },
    berlin: { country: 'DE', region: 'Berlin', city: 'Berlin' },
    london: { country: 'GB', region: 'England', city: 'London' },
  };
  const DEFAULT_LOCATION = { country: 'GB', region: 'England', city: 'London' };
  const locKey = (l) => `${l.city}|${l.region}|${l.country}`;
  const locLabel = (l = state.location) => (l.city ? `${l.city}, ${l.region}, ${GEO[l.country].name}` : `${l.region}, ${GEO[l.country].name}`);
  const locCompact = (l = state.location) => `${l.city || l.region} · ${l.country}`;

  /* ------------------------------------------------------------------------
     Seed content
     ------------------------------------------------------------------------ */
  const feedImg = (name) => `../assets/feed/${name}.jpg`;
  const IMG = (name) => ({ src: feedImg(name), kind: 'image' });
  const VID = (name, dur) => ({ src: feedImg(name), kind: 'video', dur });

  const HUE = {
    'Noah Reed': 205, 'Sofia Marques': 20, 'Dev Patel': 42, 'Mia Torres': 280, 'Liam Park': 120, 'Yuki Sato': 320,
    'Elena Rossi': 350, 'Marcus Hill': 230, 'Amara Okafor': 165, 'Leo Fischer': 50, 'Priya Nair': 300,
    'Ava Chen': 155, 'Maya Chen': 335, 'Lena Ortiz': 12, 'Rio Tanaka': 268, 'Veil Ops': 265, CryptoKing: 95,
  };
  const HANDLES = {
    'Noah Reed': 'noahreed', 'Sofia Marques': 'sofiamarques', 'Dev Patel': 'devpatel', 'Mia Torres': 'miatorres',
    'Liam Park': 'liampark', 'Yuki Sato': 'yukisato', 'Elena Rossi': 'elenarossi', 'Marcus Hill': 'marcushill',
    'Ava Chen': 'avachen', 'Maya Chen': 'mayachen', 'Lena Ortiz': 'lenaortiz', 'Rio Tanaka': 'riotanaka',
    'Veil Ops': 'veilops', CryptoKing: 'cryptoking',
  };
  const hueFor = (name) => (HUE[name] !== undefined ? HUE[name] : 285);
  const handleForName = (name) => HANDLES[name] || String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
  const initials = (name) => String(name || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  // One platform, many creators. The three creator accounts below each get
  // their own profile, price, posts, subscribers, wallet, geo-block map and payouts.
  const CREATORS = [
    {
      id: 'maya', name: 'Maya Chen', handle: 'mayachen', niche: 'Wellness & slow living',
      avatar: feedImg('avatar-maya'), cover: feedImg('cover-maya'), price: 12.99, subs: 2480, verified: true,
      bio: 'Slow mornings, strong coffee and a camera roll full of golden hour. I share the routines, recipes and little rituals that keep me grounded — plus the unfiltered diaries I don’t post anywhere else. 🌿',
      blocks: { countries: [], regions: ['US|Florida'], cities: ['New York City|New York|US'] },
    },
    {
      id: 'lena', name: 'Lena Ortiz', handle: 'lenaortiz', niche: 'Food & travel',
      avatar: feedImg('avatar-lena'), cover: feedImg('cover-lena'), price: 9.99, subs: 3910, verified: true,
      bio: 'Recipe developer, serial carry-on packer and your guide to eating well in places you’ve never been. New recipes every Tuesday, city guides every other Friday. 🍋',
      blocks: { countries: [], regions: ['US|Texas'], cities: ['Toronto|Ontario|CA'] },
    },
    {
      id: 'rio', name: 'Rio Tanaka', handle: 'riotanaka', niche: 'Art & after-hours',
      avatar: feedImg('avatar-rio'), cover: feedImg('cover-rio'), price: 15.99, subs: 1730, verified: true,
      bio: 'Painter by day, night-walker by night. I make big colourful canvases and collect the faces and places I meet after midnight. Subscribers see the series before anyone else. 🎨',
      blocks: { countries: [], regions: ['US|California'], cities: ['Berlin|Berlin|DE'] },
    },
  ];

  const CREATOR_EMAILS = { maya: 'maya@platform.local', lena: 'lena@platform.local', rio: 'rio@platform.local' };
  const ROLES = {
    sub: { name: 'Ava Chen', handle: 'avachen', email: 'ava@platform.local', roleName: 'Subscriber' },
    creator: { roleName: 'Creator' }, // name / handle / email come from the active creator account
    admin: { name: 'Veil Ops', handle: 'veilops', email: 'admin@platform.local', roleName: 'Admin' },
  };

  const APPLICANTS = {
    sofia: { name: 'Sofia Marques', handle: 'sofiamarques', niche: 'Lifestyle & fashion', followers: '412K', location: 'Lisbon, Portugal', docs: 'Passport + selfie match', submitted: '2h ago', hue: 20 },
    dev: { name: 'Dev Patel', handle: 'devpatel', niche: 'Fitness & nutrition', followers: '88K', location: 'London, UK', docs: 'Driver’s licence + selfie match', submitted: 'Yesterday', hue: 42 },
  };

  const MEDIA_LIBRARY = [
    { key: 'latte', ...IMG('latte') }, { key: 'flowers', ...IMG('flowers') }, { key: 'beach', ...IMG('beach') },
    { key: 'meditate', ...VID('meditate', '18:42') }, { key: 'stretch', ...IMG('stretch') }, { key: 'lake', ...IMG('lake') },
    { key: 'dress', ...IMG('dress') }, { key: 'pasta', ...IMG('pasta') }, { key: 'cinque', ...IMG('cinque') },
    { key: 'steak', ...VID('steak', '11:20') }, { key: 'tokyo', ...IMG('tokyo') }, { key: 'brushes', ...IMG('brushes') },
    { key: 'paint', ...IMG('paint') }, { key: 'neon', ...IMG('neon') }, { key: 'dj', ...VID('dj', '1:05') }, { key: 'vinyl', ...IMG('vinyl') },
  ];

  function cm(id, user, handle, text, time, replies = [], isCreator = false, extra = {}) {
    return { id, user, handle, hue: hueFor(user), text, time, replies, isCreator, pinned: false, ...extra };
  }

  function seedPosts(now) {
    const P = (o) => ({ likes: 0, liked: false, tips: [], comments: [], pinned: false, removed: false, views: 0, price: null, ...o, createdAt: now - o.days * DAY });
    return [
      /* ---------------- Maya Chen ---------------- */
      P({
        id: 'm1', creator: 'maya', type: 'free', pinned: true, media: [IMG('beach')], likes: 1284, views: 18400, days: 1.2,
        caption: 'Sunday reset. No phone until noon — just this view, a thermos of tea and nowhere to be. 🌊 #slowliving #sundayreset',
        comments: [
          cm('m1c1', 'Noah Reed', 'noahreed', 'This is exactly the reset I needed today.', '2h', [
            cm('m1c2', 'Maya Chen', 'mayachen', 'Right? Sunday scaries cancelled.', '1h', [], true),
          ]),
          cm('m1c3', 'Sofia Marques', 'sofiamarques', 'That light though 😍', '5h'),
        ],
        tips: [
          { user: 'Noah Reed', amount: 10, note: 'For the Sunday reset playlist 🎧', time: '2h' },
          { user: 'Sofia Marques', amount: 25, note: 'You’re glowing!', time: '5h' },
        ],
      }),
      P({
        id: 'm2', creator: 'maya', type: 'sub', media: [IMG('latte'), IMG('flowers')], likes: 942, views: 12100, days: 2.4,
        caption: 'The 5-minute morning ritual that changed my whole mood: whisked matcha, ten minutes of sunlight and watering the garden. Full recipe + my current read for subscribers 🤍 #morningritual #matcha',
        comments: [
          cm('m2c1', 'Ava Chen', 'avachen', 'The matcha whisk you recommended is a game changer.', '1d'),
          cm('m2c2', 'Mia Torres', 'miatorres', 'Pinned recipe please 🙏', '1d', [], false, { pinned: true }),
        ],
        tips: [{ user: 'Mia Torres', amount: 15, note: 'Best 20 minutes of my week', time: '1d' }],
      }),
      P({
        id: 'm3', creator: 'maya', type: 'ppv', price: 14, media: [VID('meditate', '18:42'), IMG('lake')], likes: 610, views: 8800, days: 3.6,
        caption: 'NEW: Sunset Slow Flow — a 20-minute guided stretch filmed on the lake. Dim the lights, roll out a mat and breathe with me. One-time unlock, yours to keep. 🕯️ #yoga #eveningroutine',
        comments: [
          cm('m3c1', 'Elena Rossi', 'elenarossi', 'Bought it last night — the lake backdrop is unreal.', '2d'),
          cm('m3c2', 'Maya Chen', 'mayachen', 'So glad you liked it, Elena! Try the 10-minute version on busy days.', '2d', [], true),
        ],
        tips: [
          { user: 'Mia Torres', amount: 15, note: 'Best 20 minutes of my week', time: '1d' },
          { user: 'Liam Park', amount: 20, note: 'More lake content please', time: '2d' },
        ],
      }),
      P({
        id: 'm4', creator: 'maya', type: 'free', media: [IMG('dress')], likes: 2310, views: 27600, days: 5,
        caption: 'Coastal road trip, part one. That dress has been in my bag all summer. ☀️ #traveldiary #coast',
        comments: [
          cm('m4c1', 'Sofia Marques', 'sofiamarques', 'Please drop the dress link 🙏', '4d'),
          cm('m4c2', 'Yuki Sato', 'yukisato', 'Where is this beach? It looks like a postcard.', '4d'),
        ],
        tips: [{ user: 'Sofia Marques', amount: 10, note: 'Dress link in my DMs? 😅', time: '4d' }],
      }),
      P({
        id: 'm5', creator: 'maya', type: 'sub', media: [IMG('stretch')], likes: 455, views: 6200, days: 7,
        caption: 'For everyone who sits at a desk all day: the 4-minute stretch I do between calls. Save this one. 🧘‍♀️ #deskstretch #wellness',
        comments: [cm('m5c1', 'Dev Patel', 'devpatel', 'Doing this between my 10am and 10:15 now.', '6d')],
      }),
      /* ---------------- Lena Ortiz ---------------- */
      P({
        id: 'l1', creator: 'lena', type: 'free', media: [IMG('pasta')], likes: 3402, views: 41200, days: 0.8,
        caption: 'Silky brown-butter mushroom tagliatelle in under 25 minutes. The trick is a splash of pasta water and patience. Recipe in the comments ↓ #pasta #weeknightdinner',
        comments: [
          cm('l1c1', 'Dev Patel', 'devpatel', 'Made this tonight — added a squeeze of lemon at the end. Unreal.', '4h', [
            cm('l1c2', 'Lena Ortiz', 'lenaortiz', 'Yes! Lemon brightens the butter so much.', '3h', [], true),
          ]),
          cm('l1c3', 'Noah Reed', 'noahreed', 'Recipe please 🙏', '5h'),
          cm('l1-spam', 'CryptoKing', 'cryptoking', 'Make $500/day from home with this one weird link 👇', '2h', [], false, { flagged: true }),
        ],
        tips: [
          { user: 'Dev Patel', amount: 5, note: 'Dinner sorted, thank you!', time: '4h' },
          { user: 'Yuki Sato', amount: 10, note: 'Made it with gluten-free pasta — still perfect', time: '3h' },
        ],
      }),
      P({
        id: 'l2', creator: 'lena', type: 'sub', media: [IMG('cinque'), IMG('alps')], likes: 1820, views: 19800, days: 2,
        caption: '48 hours in Cinque Terre: where to eat, where to swim and the tiny enoteca with no menu. My full map + six spots for subscribers 🍋 #cinqueterre #travelguide',
        comments: [
          cm('l2c1', 'Mia Torres', 'miatorres', 'Saved this for our June trip — the enoteca rec alone is worth it.', '1d'),
          cm('l2c2', 'Lena Ortiz', 'lenaortiz', 'Tell them Lena sent you and ask for the anchovy toast off-menu. 🤫', '1d', [], true),
        ],
        tips: [{ user: 'Mia Torres', amount: 25, note: 'Booked the trip because of this post', time: '1d' }],
      }),
      P({
        id: 'l3', creator: 'lena', type: 'ppv', price: 9, media: [VID('steak', '11:20'), IMG('veggies')], likes: 745, views: 10400, days: 4,
        caption: 'The Steak Night Formula — full prep video, pan sauce and the 3 sides I always make. Unlock once, keep forever. 🥩 #steaknight #cookwithme',
        comments: [cm('l3c1', 'Marcus Hill', 'marcushill', 'Did the pan sauce with red wine instead of stock. 10/10.', '3d')],
        tips: [{ user: 'Dev Patel', amount: 10, note: 'Steak night = saved', time: '3d' }],
      }),
      P({
        id: 'l4', creator: 'lena', type: 'free', media: [IMG('tokyo')], likes: 2205, views: 25300, days: 6,
        caption: 'Tokyo, you were a dream. Seven days, thirty-one meals and a notebook full of places I still need to share. #tokyoeats #traveldump',
        comments: [cm('l4c1', 'Yuki Sato', 'yukisato', 'Next time DM me — I’ll take you to the ramen place with no sign.', '5d')],
        tips: [{ user: 'Yuki Sato', amount: 20, note: 'Come back soon!', time: '5d' }],
      }),
      P({
        id: 'l5', creator: 'lena', type: 'sub', media: [IMG('kitchen')], likes: 520, views: 7100, days: 8,
        caption: 'My tiny kitchen tour + the five tools I actually use every week (yes, one is a $6 bench scraper). 🤍 #kitchen #homecooking',
        comments: [cm('l5c1', 'Noah Reed', 'noahreed', 'The bench scraper propaganda is working on me.', '7d')],
      }),
      /* ---------------- Rio Tanaka ---------------- */
      P({
        id: 'r1', creator: 'rio', type: 'free', media: [IMG('brushes')], likes: 1502, views: 22300, days: 1.5,
        caption: 'Six weeks of late nights, finally on canvas. New series “After Hours” drops Friday — ten pieces, each one comes with its story. 🎨 #newseries #painting',
        comments: [
          cm('r1c1', 'Mia Torres', 'miatorres', 'Can’t wait for Friday 🔥', '1d'),
          cm('r1c2', 'Lena Ortiz', 'lenaortiz', 'The colours on the far brush 😍', '1d'),
        ],
        tips: [{ user: 'Mia Torres', amount: 10, note: 'Can’t wait for Friday', time: '1d' }],
      }),
      P({
        id: 'r2', creator: 'rio', type: 'sub', media: [VID('canvas', '0:42')], likes: 880, views: 9700, days: 3,
        caption: 'Process reel: 14 hours of this face in 40 seconds. Subscribers get the full timelapse and my playlist. 🎧 #processvideo #art',
        comments: [
          cm('r2c1', 'Elena Rossi', 'elenarossi', 'The timelapse is unreal. How do you keep the eyes alive the whole time?', '2d', [
            cm('r2c2', 'Rio Tanaka', 'riotanaka', 'Honestly? I repaint them three times. Patience over talent.', '2d', [], true),
          ]),
        ],
        tips: [{ user: 'Elena Rossi', amount: 25, note: 'The timelapse is unreal', time: '2d' }],
      }),
      P({
        id: 'r3', creator: 'rio', type: 'ppv', price: 22, media: [IMG('neon'), VID('alley', '2:14'), IMG('dj')], likes: 1124, views: 14100, days: 4.5,
        caption: 'AFTER HOURS — the photo diary. Tokyo alleys at 2am, a basement set in Berlin and the people I met along the way. 18+ stories, unlocked once. 🌃 #afterhours #nightdiary',
        comments: [
          cm('r3c1', 'Liam Park', 'liampark', 'Worth every cent. The Berlin set photos are next level.', '3d'),
          cm('r3c2', 'Yuki Sato', 'yukisato', '2am Tokyo is a different planet. Great eye.', '3d'),
        ],
        tips: [{ user: 'Liam Park', amount: 50, note: 'Worth every cent.', time: '3d' }],
      }),
      P({
        id: 'r4', creator: 'rio', type: 'free', media: [IMG('studio')], likes: 640, views: 9100, days: 6.5,
        caption: 'Studio reset before the next series. What do you listen to while you work? Drop it below, I need new music. 🎸 #studio #artistlife',
        comments: [
          cm('r4c1', 'Marcus Hill', 'marcushill', 'Bonobo on repeat, always.', '6d'),
          cm('r4c2', 'Lena Ortiz', 'lenaortiz', 'Khruangbin for the long sessions.', '5d'),
        ],
      }),
      P({
        id: 'r5', creator: 'rio', type: 'sub', media: [IMG('vinyl')], likes: 410, views: 5400, days: 9,
        caption: 'The records that raised me — side B picks, with liner notes. Vinyl-only pressings sold out in 20 min, subscribers got first dibs. 💿 #vinyl #nowspinning',
        comments: [cm('r5c1', 'Yuki Sato', 'yukisato', 'That third record from the left changed my life too.', '8d')],
      }),
    ];
  }

  const SUBSCRIBER_POOL = ['Noah Reed', 'Sofia Marques', 'Dev Patel', 'Mia Torres', 'Liam Park', 'Elena Rossi', 'Marcus Hill', 'Yuki Sato'];
  const TIP_SEEDS = [
    ['maya', 'Noah Reed', 10, 'For the Sunday reset playlist'], ['maya', 'Sofia Marques', 25, 'You are glowing!'],
    ['maya', 'Mia Torres', 15, 'Best 20 minutes of my week'], ['maya', 'Liam Park', 50, 'More lake content please'],
    ['maya', 'Dev Patel', 5, 'Coffee on me'],
    ['lena', 'Dev Patel', 5, 'Dinner sorted, thank you!'], ['lena', 'Mia Torres', 10, 'Making this tonight'],
    ['lena', 'Yuki Sato', 25, 'Cinque Terre map was perfect'], ['lena', 'Noah Reed', 5, 'Recipe king'],
    ['lena', 'Amara Okafor', 15, 'Thank you for the Tokyo list'],
    ['rio', 'Liam Park', 50, 'Worth every cent'], ['rio', 'Mia Torres', 10, 'Can’t wait for Friday'],
    ['rio', 'Elena Rossi', 25, 'The timelapse is unreal'], ['rio', 'Marcus Hill', 20, 'Vinyl pick was spot on'],
    ['rio', 'Yuki Sato', 5, 'See you at the show'],
  ];

  function seedLedger(posts, now) {
    const tx = [];
    CREATORS.forEach((c, ci) => {
      SUBSCRIBER_POOL.forEach((name, i) => {
        tx.push({ id: uid('tx'), type: 'subscription', creatorId: c.id, user: name, amount: c.price, ts: now - (i + 1 + ci * 0.4) * DAY, postId: null, note: '' });
      });
    });
    posts.filter((p) => p.type === 'ppv').forEach((p, idx) => {
      [0, 1, 2].forEach((j) => {
        tx.push({ id: uid('tx'), type: 'ppv', creatorId: p.creator, user: SUBSCRIBER_POOL[(idx * 3 + j + 3) % SUBSCRIBER_POOL.length], amount: p.price, ts: now - (idx * 0.7 + j + 1.1) * DAY, postId: p.id, note: '' });
      });
    });
    TIP_SEEDS.forEach(([creatorId, user, amount, note], i) => {
      tx.push({ id: uid('tx'), type: 'tip', creatorId, user, amount, ts: now - ((i % 7) + 1.3) * DAY, postId: null, note });
    });
    return tx;
  }

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  let state;
  let modal = null;          // { type: 'checkout' | 'tip' | 'composer' | 'post', ... }
  let checkout = null;       // active mock checkout session
  let tipDraft = null;       // { creatorId, postId, preset, custom, note }
  let composerDraft = null;  // { caption, sel: [], type, price }
  let devDraft = { ...DEFAULT_LOCATION };
  let paymentTimer = null;

  function freshState() {
    const now = Date.now();
    const posts = seedPosts(now);
    return {
      role: 'sub', actor: 'maya', view: 'feed', feedTab: 'explore', profileId: null,
      location: { ...DEFAULT_LOCATION },
      subs: { lena: true },          // Ava is subscribed to Lena to start
      unlocks: {},
      follows: { maya: true, lena: true, rio: false },
      liked: {},
      expandedComments: {}, replyingTo: {}, carousel: {}, playingVideo: {},
      justUnlockedPost: null,
      commission: 20,
      globalBlocks: { countries: ['RU'], regions: [], cities: [] },
      creatorAdmin: {
        maya: { status: 'active', featured: true, strikes: 0 },
        lena: { status: 'active', featured: false, strikes: 0 },
        rio: { status: 'active', featured: false, strikes: 0 },
        sofia: { status: 'pending', featured: false, strikes: 0 },
        dev: { status: 'pending', featured: false, strikes: 0 },
      },
      reports: [
        { id: 'rep1', targetType: 'post', postId: 'r3', creatorId: 'rio', reason: 'Copyright — artwork used without credit', reporter: '@artwatch', excerpt: 'AFTER HOURS — the photo diary. Tokyo alleys at 2am…', time: '35m', status: 'Open' },
        { id: 'rep2', targetType: 'comment', postId: 'l1', commentId: 'l1-spam', creatorId: 'lena', reason: 'Spam / scam link', reporter: '@lenaortiz', excerpt: '“Make $500/day from home with this one weird link 👇”', time: '2h', status: 'Open' },
        { id: 'rep3', targetType: 'post', postId: 'm3', creatorId: 'maya', reason: 'Health claim — supplement giveaway in caption', reporter: '@wellnesswatch', excerpt: 'NEW: Sunset Slow Flow — a 20-minute guided stretch…', time: '6h', status: 'Open' },
        { id: 'rep4', targetType: 'post', postId: 'l3', creatorId: 'lena', reason: 'Misleading preview — content differs from the teaser', reporter: '@noahreed', excerpt: 'The Steak Night Formula — full prep video…', time: '1d', status: 'Open' },
      ],
      payouts: [
        { id: 'PO-1042', creatorId: 'maya', amount: 120, method: 'ACH', details: '•••• 4821', status: 'Pending', date: 'Dec 24, 2026' },
        { id: 'PO-1041', creatorId: 'rio', amount: 100, method: 'Wire', details: '•••• 7710', status: 'Approved', date: 'Dec 23, 2026' },
        { id: 'PO-1040', creatorId: 'lena', amount: 60, method: 'Paxum', details: 'lena@…', status: 'Paid', date: 'Dec 20, 2026' },
      ],
      transactions: seedLedger(posts, now),
      posts,
      studioTab: 'overview', adminTab: 'overview',
    };
  }

  /* ------------------------------------------------------------------------
     Derived selectors
     ------------------------------------------------------------------------ */
  const creatorById = (id) => CREATORS.find((c) => c.id === id);
  const postById = (id) => state.posts.find((p) => p.id === id);
  // `state.actor` is the creator account currently signed in when role === 'creator'
  const activeCreator = () => creatorById(state.actor) || CREATORS[0];
  function persona() {
    if (state.role === 'creator') {
      const c = activeCreator();
      return { name: c.name, handle: c.handle, email: CREATOR_EMAILS[c.id] || c.handle + '@platform.local', roleName: 'Creator' };
    }
    return ROLES[state.role];
  }
  const isOwner = (post) => state.role === 'creator' && post.creator === state.actor;

  function hasAccess(post) {
    if (post.removed) return false;
    if (isOwner(post)) return true;
    if (post.type === 'free') return true;
    if (post.type === 'sub') return !!state.subs[post.creator];
    if (post.type === 'ppv') return !!state.unlocks[post.id];
    return false;
  }

  function locationBlock(scopes) {
    if (!scopes) return null;
    const { country, region, city } = state.location;
    if (scopes.countries.includes(country)) return { kind: 'country', key: country, label: GEO[country].name };
    if (scopes.regions.includes(`${country}|${region}`)) return { kind: 'region', key: `${country}|${region}`, label: region };
    if (scopes.cities.includes(`${city}|${region}|${country}`)) return { kind: 'city', key: `${city}|${region}|${country}`, label: city };
    return null;
  }

  function blockReason(creator) {
    const g = locationBlock(state.globalBlocks);
    if (g) return { ...g, global: true, creatorId: creator.id };
    const b = locationBlock(creator.blocks);
    if (b) return { ...b, global: false, creatorId: creator.id };
    return null;
  }

  function blockLocationLabel(b) {
    if (b.kind === 'country') return b.label;
    if (b.kind === 'region') return `${b.label}, ${GEO[state.location.country].name}`;
    return `${b.label}, ${state.location.region}, ${GEO[state.location.country].name}`;
  }

  const creatorStatus = (id) => state.creatorAdmin[id].status;

  function subscriberCount(c) {
    return c.subs + (state.subs[c.id] ? 1 : 0);
  }

  function commentCount(post) {
    return post.comments.reduce((n, c) => n + 1 + (c.replies ? c.replies.length : 0), 0);
  }
  function sortedComments(post) {
    return [...post.comments].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  }

  const feeRate = () => state.commission / 100;

  function creatorStats(creatorId) {
    const tx = state.transactions.filter((t) => t.creatorId === creatorId);
    const sum = (type) => tx.filter((t) => t.type === type).reduce((n, t) => n + t.amount, 0);
    const subscriptions = sum('subscription'), ppv = sum('ppv'), tips = sum('tip');
    const gross = subscriptions + ppv + tips;
    const fee = gross * feeRate();
    const net = gross - fee;
    const paidOut = state.payouts.filter((p) => p.creatorId === creatorId && p.status !== 'Rejected').reduce((n, p) => n + p.amount, 0);
    const pendingOut = state.payouts.filter((p) => p.creatorId === creatorId && (p.status === 'Pending' || p.status === 'Approved')).reduce((n, p) => n + p.amount, 0);
    return { tx, subscriptions, ppv, tips, gross, fee, net, paidOut, pendingOut, available: Math.max(0, net - paidOut) };
  }

  function platformTotals() {
    const gross = state.transactions.reduce((n, t) => n + t.amount, 0);
    const fee = gross * feeRate();
    const activeSubs = new Set(state.transactions.filter((t) => t.type === 'subscription').map((t) => t.user)).size;
    const activeCreators = Object.values(state.creatorAdmin).filter((c) => c.status === 'active').length;
    const pendingPayouts = state.payouts.filter((p) => p.status === 'Pending').reduce((n, p) => n + p.amount, 0);
    return { gross, fee, net: gross - fee, activeSubs, activeCreators, pendingPayouts };
  }

  function visiblePosts(tab) {
    let list = state.posts.filter((p) => !p.removed);
    list = list.filter((p) => {
      const c = creatorById(p.creator);
      return creatorStatus(c.id) === 'active' && !blockReason(c);
    });
    if (tab === 'following') list = list.filter((p) => state.follows[p.creator]);
    if (tab === 'unlocked') list = list.filter((p) => hasAccess(p));
    return list.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.createdAt - a.createdAt);
  }

  function blockedCreatorsForViewer(onlyFollowed) {
    return CREATORS.filter((c) => creatorStatus(c.id) === 'active' && blockReason(c) && (!onlyFollowed || state.follows[c.id]));
  }

  function openReports() { return state.reports.filter((r) => r.status === 'Open'); }
  function pendingApplications() { return Object.entries(state.creatorAdmin).filter(([id, v]) => APPLICANTS[id] && v.status === 'pending').map(([id]) => id); }
  function pendingPayouts() { return state.payouts.filter((p) => p.status === 'Pending'); }

  /* ------------------------------------------------------------------------
     Small view helpers
     ------------------------------------------------------------------------ */
  const avatarImg = (c, size = '') => `<span class="av ${size}"><img src="${c.avatar}" alt=""></span>`;
  const initialsAv = (name, size = '') =>
    `<span class="av ${size}" style="background:linear-gradient(135deg,hsl(${hueFor(name)} 72% 56%),hsl(${(hueFor(name) + 38) % 360} 68% 44%))">${esc(initials(name))}</span>`;

  function richText(text) {
    return esc(text)
      .replace(/(^|\s)(#[\w]+)/g, '$1<span class="tag">$2</span>')
      .replace(/(^|\s)(@[\w.]+)/g, '$1<span class="mention">$2</span>');
  }

  function timeAgo(ts) {
    const diff = Math.max(0, Date.now() - ts);
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'now';
    if (m < 60) return m + 'm';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h';
    const d = Math.floor(h / 24);
    if (d < 7) return d + 'd';
    return Math.floor(d / 7) + 'w';
  }
  const fmtDate = (ts) => new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const shortCaption = (p, n = 34) => {
    const clean = p.caption.replace(/#[\w]+/g, '').replace(/@[\w.]+/g, '').trim();
    return clean.length > n ? clean.slice(0, n - 1).trimEnd() + '…' : clean;
  };
  const postLabel = (p) => `${p.type === 'ppv' ? 'PPV' : p.type === 'sub' ? 'Sub' : 'Free'}`;
  const typePill = (p) => `<span class="pill ${p.type === 'ppv' ? 'amber' : p.type === 'sub' ? 'violet' : 'gray'}">${postLabel(p)}</span>`;
  const payoutPill = (s) => `<span class="pill ${s === 'Paid' ? 'green' : s === 'Approved' ? 'violet' : s === 'Pending' ? 'amber' : 'red'}">${esc(s)}</span>`;
  const METHOD_LABEL = { ACH: 'ACH transfer', Wire: 'Wire transfer', Paxum: 'Paxum e-wallet' };
  const txTypeLabel = (t) => (t.type === 'subscription' ? 'Subscription' : t.type === 'ppv' ? 'PPV unlock' : 'Tip');
  const txTypePill = (t) => `<span class="pill ${t.type === 'ppv' ? 'amber' : t.type === 'tip' ? 'rose' : 'violet'}">${t.type === 'subscription' ? 'Sub' : t.type === 'ppv' ? 'PPV' : 'Tip'}</span>`;
  const txByDate = (a, b) => b.ts - a.ts;
  const EMAIL_FOR = { maya: 'maya@platform.local', lena: 'lena@platform.local', rio: 'rio@platform.local', sofia: 'sofia@platform.local', dev: 'dev@platform.local' };

  /* ------------------------------------------------------------------------
     Post card
     ------------------------------------------------------------------------ */
  function badgeFor(post) {
    const unlocked = hasAccess(post);
    if (post.type === 'free') return `<span class="media-badge free">${I.eye} Free</span>`;
    const label = post.type === 'sub' ? 'Subscribers only' : 'PPV · ' + money(post.price);
    if (isOwner(post)) return `<span class="media-badge owner">${I.eye} ${label} · owner preview</span>`;
    if (unlocked) return `<span class="media-badge owner">${I.unlock} ${post.type === 'sub' ? 'Subscriber' : 'PPV unlocked'}</span>`;
    return `<span class="media-badge ${post.type === 'sub' ? 'sub' : 'ppv'}">${I.lock} ${label}</span>`;
  }

  function metaBadgeFor(post) {
    const m = post.media;
    const v = m.find((x) => x.kind === 'video');
    if (m.length > 1) return `<span class="media-meta-badge">${I.layers} ${m.length} items${v ? ' · ' + esc(v.dur || '') : ''}</span>`;
    if (v) return `<span class="media-meta-badge">${I.play} ${esc(v.dur || '')}</span>`;
    return '';
  }

  function commentHtml(post, c, isReply) {
    const canMod = isOwner(post) && !isReply;
    const replies = c.replies && c.replies.length
      ? `<div class="replies">${c.replies.map((r) => commentHtml(post, r, true)).join('')}</div>` : '';
    return `
      <div class="comment" data-comment-id="${c.id}">
        ${initialsAv(c.user, 'sm')}
        <div class="c-main">
          <div class="c-head">
            <span class="c-name ${c.isCreator ? 'creator' : ''}">${esc(c.user)}</span>
            ${c.isCreator ? '<span class="c-badge">Creator</span>' : ''}
            ${c.pinned ? '<span class="c-badge pin">Pinned</span>' : ''}
            <span class="c-time">${esc(c.time || timeAgo(c.ts))}</span>
          </div>
          <p class="c-text">${richText(c.text)}</p>
          <div class="c-actions">
            <button type="button" data-action="reply" data-post="${post.id}" data-comment="${c.id}" data-handle="${esc(c.handle)}">Reply</button>
            ${canMod ? `<button type="button" data-action="pin" data-post="${post.id}" data-comment="${c.id}">${c.pinned ? 'Unpin' : 'Pin'}</button>
            <button type="button" class="danger" data-action="delete-comment" data-post="${post.id}" data-comment="${c.id}">Delete</button>` : ''}
          </div>
          ${replies}
        </div>
      </div>`;
  }

  function postCard(post) {
    const c = creatorById(post.creator);
    const locked = !hasAccess(post);
    const owner = isOwner(post);
    const media = post.media;
    const idx = clamp(state.carousel[post.id] || 0, 0, media.length - 1);
    const item = media[idx];
    const liked = !!post.liked;
    const isFollowed = !!state.follows[c.id];
    const just = state.justUnlockedPost === post.id;
    const top = sortedComments(post);
    const showAll = !!state.expandedComments[post.id];
    const shown = showAll ? top : top.slice(0, 2);
    const hiddenCount = top.length - shown.length;
    const reply = state.replyingTo[post.id];
    const badge = badgeFor(post);
    const metaBadge = metaBadgeFor(post);
    const me = persona();

    let mediaHtml;
    if (locked) {
      const sub = post.type === 'sub';
      mediaHtml = `
        <div class="post-media locked">
          <img class="media-img" src="${media[0].src}" alt="" aria-hidden="true">
          <div class="media-shade"></div>
          ${badge}${metaBadge}
          <div class="lock-veil">
            <div class="lock-orb ${sub ? 'sub' : 'ppv'}">${sub ? I.lock : I.unlock}</div>
            <div class="lock-kicker ${sub ? '' : 'ppv'}">${sub ? 'Subscribers only' : 'Pay-per-view · ' + money(post.price)}</div>
            <div class="lock-title">${sub ? 'This post is for subscribers.' : 'Unlock this post for ' + money(post.price) + '.'}</div>
            <p class="lock-copy">${sub
              ? `Join <b>@${esc(c.handle)}</b> for <b>${money(c.price)}/mo</b> to see this post and every subscribers-only drop. Cancel anytime.`
              : 'One-time payment, yours to keep. No subscription needed — subscribers can add it on too.'}</p>
            <button class="btn ${sub ? 'gold' : 'primary'} unlock-btn" type="button" data-action="${sub ? 'subscribe' : 'unlock-ppv'}" data-creator="${c.id}" data-post="${post.id}">${sub ? I.lock : I.unlock} ${sub ? 'Subscribe to unlock' : 'Unlock post for ' + money(post.price)}</button>
            <span class="lock-fine">${I.card} Mock checkout · instant reveal in this demo</span>
          </div>
        </div>`;
    } else {
      const isVideo = item.kind === 'video';
      const playing = !!state.playingVideo[post.id];
      mediaHtml = `
        <div class="post-media ${playing ? 'playing' : ''}" data-action="media-tap" data-post="${post.id}">
          <img class="media-img" src="${item.src}" alt="Post by @${esc(c.handle)}" draggable="false">
          <div class="media-shade"></div>
          ${badge}${metaBadge}
          ${media.length > 1 ? `
            <button class="car-arrow prev" type="button" data-action="carousel" data-post="${post.id}" data-dir="-1" aria-label="Previous media">${I.chevL}</button>
            <button class="car-arrow next" type="button" data-action="carousel" data-post="${post.id}" data-dir="1" aria-label="Next media">${I.chevR}</button>
            <div class="car-dots">${media.map((m, i) => `<span class="car-dot ${i === idx ? 'active' : ''}"></span>`).join('')}</div>` : ''}
          ${isVideo ? `
            <span class="video-chip"><span class="play-ic">${I.play}</span><span class="pause-ic">${I.pause}</span>${esc(item.dur || '0:30')}${playing ? ' · playing preview' : ' · tap to play'}</span>
            <span class="video-progress"></span>` : ''}
        </div>`;
    }

    const tipRows = post.tips.slice(0, 3).map((t) => `
      <div class="tip-row">${I.coin}<div><b>@${esc(handleForName(t.user))}</b>${t.isViewer ? ' (you)' : ''} tipped <span class="tip-amt">${money(t.amount)}</span>${t.note ? ` <span class="tip-note">— “${esc(t.note)}”</span>` : ''}</div></div>`).join('');

    const commentsHtml = shown.map((x) => commentHtml(post, x, false)).join('');

    return `
      <article class="post-card ${locked ? 'locked' : ''} ${just ? 'just-unlocked' : ''}" data-post-card="${post.id}">
        <header class="post-head">
          <button type="button" data-action="open-profile" data-creator="${c.id}" aria-label="Open ${esc(c.name)}’s profile" style="border:0;background:none;padding:0;border-radius:50%;flex:none">${avatarImg(c)}</button>
          <div class="post-who">
            <div class="post-name-row">
              <button class="post-name" type="button" data-action="open-profile" data-creator="${c.id}">${esc(c.name)}${c.verified ? verifiedSvg() : ''}</button>
              ${owner ? '<span class="creator-you">You</span>' : ''}
              ${post.isNew ? '<span class="creator-you">New</span>' : ''}
            </div>
            <div class="post-sub"><span>@${esc(c.handle)}</span><span class="dot-sep">·</span><span>${timeAgo(post.createdAt)}</span><span class="dot-sep">·</span><span>${esc(c.niche)}</span></div>
          </div>
          ${owner ? '' : `<button class="follow-btn ${isFollowed ? 'following' : ''}" type="button" data-action="follow" data-creator="${c.id}">${isFollowed ? 'Following' : 'Follow'}</button>`}
        </header>

        ${mediaHtml}

        <div class="post-actions">
          <button class="act ${liked ? 'liked' : ''}" type="button" data-action="like" data-post="${post.id}" aria-pressed="${liked}" aria-label="Like post">${I.heart}<span class="count">${fmt(post.likes)}</span></button>
          <button class="act" type="button" data-action="focus-comment" data-post="${post.id}" aria-label="Add a comment">${I.comment}<span class="count">${commentCount(post)}</span></button>
          <button class="act tip-act" type="button" data-action="tip" data-creator="${c.id}" data-post="${post.id}">${I.coin}<span>Tip</span></button>
          <span class="act-spacer"></span>
          <button class="act" type="button" data-action="share" data-post="${post.id}" aria-label="Share post">${I.share}</button>
        </div>

        <div class="post-body">
          <p class="caption"><b>@${esc(c.handle)}</b>${richText(post.caption)}</p>
          ${tipRows}
          ${top.length ? `<div class="comment-list">${commentsHtml}</div>` : ''}
          ${hiddenCount > 0 ? `<button class="more-comments" type="button" data-action="toggle-comments" data-post="${post.id}">View all ${top.length} comments</button>` : ''}
          ${showAll && top.length > 2 ? `<button class="more-comments" type="button" data-action="toggle-comments" data-post="${post.id}">Show fewer comments</button>` : ''}
          ${reply ? `<div class="reply-ctx"><span>Replying to <b>@${esc(reply.handle)}</b></span><button type="button" data-action="cancel-reply" data-post="${post.id}">Cancel reply</button></div>` : ''}
          <form class="comment-form" data-form="comment" data-post="${post.id}">
            ${initialsAv(me.name, 'sm')}
            <input class="c-input comment-input" data-post="${post.id}" name="comment" type="text" maxlength="280" placeholder="${reply ? 'Write a reply…' : 'Add a comment…'}" autocomplete="off" aria-label="Add a comment">
            <button class="c-submit" type="submit">Post</button>
          </form>
        </div>
      </article>`;
  }

  /* ------------------------------------------------------------------------
     Feed view
     ------------------------------------------------------------------------ */
  function storiesHtml() {
    const highlights = [
      { label: 'BTS', img: 'latte' }, { label: 'Q&A', img: 'flowers' }, { label: 'Travel', img: 'cinque' },
      { label: 'After hrs', img: 'neon' }, { label: 'Live', img: 'dj', live: true },
    ];
    const creators = CREATORS.filter((c) => creatorStatus(c.id) === 'active' && !blockReason(c));
    return `
      <div class="stories" aria-label="Stories and highlights">
        <button class="story you" type="button" data-action="story-add">
          <span class="story-ring add"><span class="story-inner">${I.plus}</span></span>
          <span class="story-name">Your story</span>
        </button>
        ${creators.map((c, i) => `
          <button class="story" type="button" data-action="open-profile" data-creator="${c.id}">
            <span class="story-ring ${i === 0 ? '' : 'seen'}"><span class="story-inner"><img src="${c.avatar}" alt=""></span>${i === 0 ? '<span class="story-live">New</span>' : ''}</span>
            <span class="story-name">${esc(c.name.split(' ')[0])}</span>
          </button>`).join('')}
        ${highlights.map((h) => `
          <button class="story highlight" type="button" data-action="highlight" data-label="${esc(h.label)}">
            <span class="story-ring seen"><span class="story-inner"><img src="${feedImg(h.img)}" alt="" style="filter:saturate(1.1) brightness(.9)"></span>${h.live ? '<span class="story-live">Live</span>' : ''}</span>
            <span class="story-name">${esc(h.label)}</span>
          </button>`).join('')}
      </div>`;
  }

  function railHtml() {
    const p = persona();
    const subbed = CREATORS.filter((c) => state.subs[c.id]);
    const unlockedPpv = Object.keys(state.unlocks).length;
    const visible = visiblePosts('explore');
    const unlockedInFeed = visible.filter((x) => hasAccess(x)).length;
    return `
      <aside class="feed-rail" aria-label="Demo cheat sheet">
        <div class="rail-card">
          <h3 class="rail-title">${I.zap} Demo cheat sheet</h3>
          <div class="rail-persona">
            ${state.role === 'creator' ? avatarImg(activeCreator(), 'sm') : initialsAv(p.name, 'sm')}
            <div><b>${esc(p.name)}</b><span>${p.email}</span></div>
          </div>
          <div class="rail-access">
            <div class="rail-access-row"><span>Subscribed to</span><b>${subbed.length ? subbed.map((c) => '@' + c.handle).join(', ') : '—'}</b></div>
            <div class="rail-access-row"><span>PPV unlocked</span><b>${unlockedPpv}</b></div>
            <div class="rail-access-row"><span>Unlocked posts in Explore</span><b>${unlockedInFeed} / ${visible.length}</b></div>
          </div>
          <ol class="rail-checks">
            <li><span class="n">1</span><span>Use the <b>dev location bar</b> below. Try <b>New York</b> or <b>Miami</b> — Maya’s whole profile disappears.</span></li>
            <li><span class="n">2</span><span>Tap a <b>locked post</b>, pay with the mock card and watch it reveal instantly.</span></li>
            <li><span class="n">3</span><span>Switch <b>Viewing as</b> to one of the three creators (Maya, Lena or Rio) or Admin. Inside the Studio, the creator pills switch between their businesses.</span></li>
          </ol>
          <button class="btn primary small block" type="button" data-action="jump-locked">${I.lock} Jump to a locked post</button>
        </div>
        <div class="rail-card">
          <h3 class="rail-title">${I.users} Creators to watch</h3>
          ${CREATORS.map((c) => {
            const b = blockReason(c);
            const st = creatorStatus(c.id);
            const meta = st === 'suspended'
              ? '<span class="blocked-txt">Suspended by admin</span>'
              : b ? `<span class="blocked-txt">Blocked in ${esc(blockLocationLabel(b))}</span>`
                : `<span>${esc(c.niche)} · ${money(c.price)}/mo</span>`;
            return `<div class="rail-creator">${avatarImg(c, 'sm')}<div class="rc-main"><b>${esc(c.name)}</b>${meta}</div><button class="btn secondary tiny" type="button" data-action="open-profile" data-creator="${c.id}">View</button></div>`;
          }).join('')}
        </div>
        <p class="rail-foot">Browser-only demo · everything resets on reload</p>
      </aside>`;
  }

  function viewFeed() {
    const tab = state.feedTab;
    const list = visiblePosts(tab);
    const hidden = blockedCreatorsForViewer(tab === 'following');
    const counts = { following: visiblePosts('following').length, explore: visiblePosts('explore').length, unlocked: visiblePosts('unlocked').length };
    const tabs = [['following', 'Following'], ['explore', 'Explore'], ['unlocked', 'Unlocked']];

    let notice = '';
    if (hidden.length) {
      const names = hidden.map((c) => '@' + c.handle).join(', ');
      const reasons = hidden.map((c) => { const b = blockReason(c); return b.global ? `${b.label} is under a platform-wide restriction` : `${blockLocationLabel(b)} is on their geo-block list`; });
      notice = `<div class="region-note">${I.globe}<div><b>${hidden.length} creator${hidden.length > 1 ? 's' : ''} hidden in your region.</b> ${esc(names)} ${hidden.length > 1 ? 'are' : 'is'} unavailable from ${esc(locLabel())} — ${esc(reasons[0])}. Change the dev location below to preview another city.</div></div>`;
    }

    let body;
    if (!list.length) {
      body = `<div class="post-card" style="padding:6px 0 10px"><div class="empty">${tab === 'unlocked' ? I.lock : I.inbox}<b style="display:block;color:#fff;font-size:14px;margin-bottom:4px">${tab === 'unlocked' ? 'Nothing unlocked yet.' : tab === 'following' ? 'Your following feed is quiet.' : 'No posts available here.'}</b>${tab === 'unlocked' ? 'Subscribe to a creator or unlock a PPV post from Explore — everything you unlock shows up here.' : 'Follow a few creators or change your dev location to see more.'}<br><button class="btn primary small" type="button" data-action="feed-tab" data-tab="explore" style="margin-top:14px">Open Explore</button></div></div>`;
    } else {
      body = list.map(postCard).join('');
    }

    const prompt = state.role === 'creator'
      ? `<button type="button" class="composer-prompt" data-action="open-composer">${avatarImg(activeCreator(), 'sm')}<span>Share something as ${esc(activeCreator().name.split(' ')[0])}…</span><b>New post</b></button>` : '';

    return `
      <div class="feed-layout">
        <div class="feed-col">
          ${prompt}
          ${storiesHtml()}
          <div class="feed-tabs" role="tablist" aria-label="Feed filters">
            ${tabs.map(([key, label]) => `<button class="feed-tab ${tab === key ? 'active' : ''}" type="button" role="tab" aria-selected="${tab === key}" data-action="feed-tab" data-tab="${key}">${label}<span class="tab-count">${counts[key]}</span></button>`).join('')}
          </div>
          ${notice}
          <div class="feed-list">${body}</div>
        </div>
        ${railHtml()}
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Profile view + geo-block screens
     ------------------------------------------------------------------------ */
  function geoCardHtml(c, block) {
    const isGlobal = !!block.global;
    return `
      <div class="geo-screen">
        <div class="geo-card">
          <div class="geo-icon">${isGlobal ? I.globe : I.banCircle}</div>
          <div class="eyebrow"><span class="dot"></span> ${isGlobal ? 'Platform geo-compliance' : 'Creator geo-block active'}</div>
          <h1>Content unavailable<br><span>in your region.</span></h1>
          <p>${isGlobal
            ? `Access to VEIL is restricted in <b>${esc(GEO[state.location.country].name)}</b> by a platform-wide compliance rule. This override applies to every creator, profile and post.`
            : `@${esc(c.handle)} isn’t available where you’re browsing from. <b>${esc(blockLocationLabel(block))}</b> is on this creator’s geo-block list, so their profile, posts and direct links are hidden.`}</p>
          <div class="geo-code">${I.lock} GEO_BLOCKED · ${isGlobal ? 'PLATFORM_OVERRIDE' : 'CREATOR'}_${block.kind.toUpperCase()}</div>
          <div class="geo-detail">
            <span>${I.pinLoc} ${esc(locLabel())}</span>
            <span>${I.globe} Matched on ${block.kind}${isGlobal ? ' · global' : ' · @' + esc(c.handle)}</span>
            <span>${I.ban} ${esc(isGlobal ? 'Operator blocklist' : '@' + c.handle + '’s blocklist')}</span>
          </div>
          <div class="geo-actions">
            <button class="btn primary" type="button" data-action="back-feed">${I.arrowL} Back to feed</button>
            <button class="btn secondary" type="button" data-action="open-devbar">${I.sliders} Open dev location bar</button>
          </div>
          <div class="geo-tip">${I.info}<div><b>Testing locally?</b> Open the dev location spoofer at the bottom, pick a city that isn’t blocked (try London) and this profile unlocks instantly. Blocked creators are also removed from Explore and Following for this visitor.</div></div>
        </div>
      </div>`;
  }

  function suspendedHtml(c) {
    return `
      <div class="geo-screen">
        <div class="geo-card">
          <div class="geo-icon" style="color:#ff9ab6;background:rgba(255,77,125,.1);border-color:rgba(255,77,125,.3)">${I.ban}</div>
          <div class="eyebrow"><span class="dot"></span> Account moderation</div>
          <h1>This account is<br><span style="color:#ff9ab6">suspended.</span></h1>
          <p><b>@${esc(c.handle)}</b> was suspended by platform operators. Their profile, posts and subscriber content are unavailable until the suspension is lifted.</p>
          <div class="geo-code">ACCOUNT_SUSPENDED · CREATOR</div>
          <div class="geo-actions">
            <button class="btn primary" type="button" data-action="back-feed">${I.arrowL} Back to feed</button>
          </div>
          <div class="geo-tip">${I.info}<div>Operators can suspend or reinstate creators from <b>Admin → Creators</b>. This screen is rendered locally for the demo.</div></div>
        </div>
      </div>`;
  }

  function viewProfile() {
    const c = creatorById(state.profileId);
    if (!c) return `<div class="geo-screen"><div class="empty">Creator not found. <button class="btn secondary small" data-action="back-feed" type="button">Back to feed</button></div></div>`;
    if (creatorStatus(c.id) === 'suspended') return suspendedHtml(c);
    const block = blockReason(c);
    if (block) return geoCardHtml(c, block);

    const posts = state.posts.filter((p) => p.creator === c.id && !p.removed).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.createdAt - a.createdAt);
    const totalLikes = posts.reduce((n, p) => n + p.likes, 0);
    const subscribed = !!state.subs[c.id];
    const own = state.role === 'creator' && c.id === state.actor;
    const highlights = [{ label: 'BTS', img: 'latte' }, { label: 'Rituals', img: 'flowers' }, { label: 'Q&A', img: 'beach' }, { label: 'Faves', img: 'stretch' }];

    const tiles = posts.map((p) => {
      const locked = !hasAccess(p);
      const badges = p.type === 'sub'
        ? (locked ? `<span class="tile-badge sub">${I.lock} Subs</span>` : `<span class="tile-badge sub">${I.unlock} Sub</span>`)
        : p.type === 'ppv'
          ? (locked ? `<span class="tile-badge ppv">${I.lock} ${money(p.price)}</span>` : `<span class="tile-badge ppv">${I.unlock} PPV</span>`)
          : `<span class="tile-badge free">${I.eye} Free</span>`;
      const v = p.media.find((m) => m.kind === 'video');
      const meta = p.media.length > 1 ? `${I.layers} ${p.media.length}` : v ? `${I.play} ${esc(v.dur || '')}` : '';
      const veil = locked
        ? `<span class="tile-veil">${I.lock}<span>${p.type === 'ppv' ? 'Unlock' : 'Subscribers'}</span><em>${p.type === 'ppv' ? money(p.price) : money(c.price) + '/mo'}</em></span>` : '';
      return `
        <button class="tile ${locked ? 'locked' : ''}" type="button" data-action="open-post" data-post="${p.id}" aria-label="${locked ? 'Locked' : ''} post from ${esc(c.name)}">
          <img src="${p.media[0].src}" alt="" loading="lazy" draggable="false">
          ${veil}
          ${badges}
          ${meta ? `<span class="tile-meta">${meta}</span>` : ''}
        </button>`;
    }).join('');

    return `
      <div class="profile-wrap">
        <div class="profile-card">
          <div class="profile-cover" style="background-image:url('${c.cover}')">
            <button class="profile-back" type="button" data-action="back-feed" aria-label="Back to feed">${I.arrowL}</button>
          </div>
          <div class="profile-top">
            <div class="profile-id">
              <div class="profile-av"><img src="${c.avatar}" alt="${esc(c.name)}"></div>
              <div class="profile-id-text">
                <div class="profile-name">${esc(c.name)}${c.verified ? verifiedSvg() : ''}</div>
                <div class="profile-handle"><span>@${esc(c.handle)}</span><span class="dot-sep">·</span><span>${esc(c.niche)}</span></div>
              </div>
            </div>
            <p class="profile-bio">${richText(c.bio)}</p>
            <div class="profile-stats">
              <div><b>${posts.length}</b><span>Posts</span></div>
              <div><b>${fmt(subscriberCount(c))}</b><span>Subscribers</span></div>
              <div><b>${fmt(totalLikes)}</b><span>Likes</span></div>
              <div><b>${money(c.price)}</b><span>Per month</span></div>
            </div>
            <div class="profile-actions">
              ${own
                ? `<button class="btn primary" type="button" data-action="goto" data-view="studio">${I.chart} Open Creator Studio</button>
                   <button class="btn secondary" type="button" data-action="open-composer">${I.plus} New post</button>
                   <button class="btn ghost" type="button" data-action="share" data-creator="${c.id}" aria-label="Share profile">${I.share}</button>
                   <span class="price-hint">${I.eye} This is your public profile — visitors see a <b>${money(c.price)}/mo</b> subscribe button here, and locked posts stay blurred.</span>`
                : `${subscribed
                    ? `<button class="btn mint" type="button" data-action="manage-sub" data-creator="${c.id}">${I.check} Subscribed</button>`
                    : `<button class="btn primary" type="button" data-action="subscribe" data-creator="${c.id}">${I.lock} Subscribe · ${money(c.price)}/mo</button>`}
                   <button class="btn secondary" type="button" data-action="tip" data-creator="${c.id}">${I.coin} Send a tip</button>
                   <button class="btn ghost" type="button" data-action="share" data-creator="${c.id}" aria-label="Share profile">${I.share}</button>
                   ${subscribed
                     ? `<span class="price-hint">${I.check} Subscriber since today · every subscribers-only post is unlocked for you</span>`
                     : `<span class="price-hint">Billed monthly · cancel anytime · mock checkout, no real charge. PPV posts are unlocked on top.</span>`}`}
            </div>
          </div>
          <div class="profile-highlights">
            ${highlights.map((h) => `
              <button class="story" type="button" data-action="highlight" data-label="${esc(h.label)}">
                <span class="story-ring"><span class="story-inner"><img src="${feedImg(h.img)}" alt=""></span></span>
                <span class="story-name">${esc(h.label)}</span>
              </button>`).join('')}
          </div>
          <div class="profile-grid-head">
            <b>${I.layers} Posts</b>
            <span>${posts.length} posts · ${own ? 'owner preview — visitors see locked posts blurred until they subscribe or unlock' : 'locked posts stay blurred until you subscribe or unlock'}</span>
          </div>
          <div class="profile-grid">${tiles || `<div class="empty" style="grid-column:1/-1">No posts yet.</div>`}</div>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Shared UI pieces: gate, geo editor, code snippet
     ------------------------------------------------------------------------ */
  function gateHtml({ icon, title, copy, btn, role, creatorPick = false }) {
    return `
      <div class="gate-card">
        <div class="gate-inner">
          <div class="geo-icon">${icon}</div>
          <div class="eyebrow"><span class="dot"></span> Role protected</div>
          <h1>${title}</h1>
          <p>${copy}</p>
          <div class="gate-actions">
            <button class="btn primary" type="button" data-action="switch-role" data-role="${role}">${btn}</button>
            <button class="btn ghost" type="button" data-action="goto" data-view="feed">Back to feed</button>
          </div>
          ${creatorPick ? `<div class="gate-pick"><span>Or jump straight into a creator’s Studio</span><div class="gate-pick-row">${CREATORS.map((c) => `<button class="btn secondary small" type="button" data-action="switch-role" data-role="creator" data-creator="${c.id}">${avatarImg(c, 'xs')} ${esc(c.name)}</button>`).join('')}</div></div>` : ''}
        </div>
      </div>`;
  }

  function chipBlock(kind, key, label, scope, extra = '') {
    return `<span class="chip block">${extra ? `<span class="chip-kind">${esc(extra)}</span>` : ''}${esc(label)}<button type="button" data-action="remove-block" data-scope="${scope}" data-kind="${kind}" data-value="${esc(key)}" aria-label="Remove ${esc(label)}">${I.x}</button></span>`;
  }

  function geoEditorHtml(scope, blocks) {
    const countryChips = blocks.countries.map((cc) => chipBlock('countries', cc, GEO[cc] ? GEO[cc].name : cc, scope, cc)).join('');
    const regionChips = blocks.regions.map((key) => {
      const [cc, region] = key.split('|');
      return chipBlock('regions', key, `${region}, ${GEO[cc] ? GEO[cc].name : cc}`, scope, cc);
    }).join('');
    const cityChips = blocks.cities.map((key) => {
      const [city, region, cc] = key.split('|');
      return chipBlock('cities', key, `${city}, ${region} (${cc})`, scope, cc);
    }).join('');

    const countryOpts = COUNTRY_CODES.map((cc) => `<option value="${cc}">${esc(GEO[cc].name)}</option>`).join('');
    const firstRegions = Object.keys(GEO.US.regions).map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join('');
    const cityOpts = CITY_OPTIONS.map((o) => `<option value="${esc(o.label)}"></option>`).join('');

    return `
      <div class="geo-editor">
        <div class="geo-group">
          <div class="geo-group-title">${I.globe} Countries</div>
          <div class="chips">${countryChips || '<span class="chips-empty">No countries blocked — whole-country rules appear here.</span>'}</div>
          <div class="geo-add-row">
            <select class="inp" data-geo="country" data-scope="${scope}" aria-label="Country to block">${countryOpts}</select>
            <button class="btn secondary small" type="button" data-action="add-block" data-scope="${scope}" data-kind="countries">Add country</button>
          </div>
        </div>
        <div class="geo-group">
          <div class="geo-group-title">${I.pinLoc} States / Provinces</div>
          <div class="chips">${regionChips || '<span class="chips-empty">No states or provinces blocked yet.</span>'}</div>
          <div class="geo-add-row">
            <select class="inp" data-geo="region-country" data-scope="${scope}" aria-label="Country for state block" style="flex:0 1 150px" onchange="window.__veilRegionChange(this)">${countryOpts}</select>
            <select class="inp" data-geo="region-region" data-scope="${scope}" aria-label="State or province to block">${firstRegions}</select>
            <button class="btn secondary small" type="button" data-action="add-block" data-scope="${scope}" data-kind="regions">Add state</button>
          </div>
        </div>
        <div class="geo-group">
          <div class="geo-group-title">${I.search} Cities / Metro areas</div>
          <div class="chips">${cityChips || '<span class="chips-empty">No cities blocked yet — start typing to search 60+ metros.</span>'}</div>
          <div class="geo-add-row">
            <input class="inp" type="text" list="veil-city-list" placeholder="Start typing — e.g. Miami" data-geo="city-input" data-scope="${scope}" aria-label="City to block" autocomplete="off">
            <button class="btn secondary small" type="button" data-action="add-block" data-scope="${scope}" data-kind="cities">Add city</button>
          </div>
          <datalist id="veil-city-list">${cityOpts}</datalist>
        </div>
      </div>`;
  }

  // tiny global hook used by the inline onchange on region-country selects
  window.__veilRegionChange = (sel) => {
    const scope = sel.dataset.scope;
    const rs = document.querySelector(`[data-geo="region-region"][data-scope="${scope}"]`);
    if (!rs || !GEO[sel.value]) return;
    rs.innerHTML = Object.keys(GEO[sel.value].regions).map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join('');
  };

  function geoStatusHtml(block) {
    if (block) {
      return `<div class="geo-status blocked">${I.banCircle}<div><b>Your current location is blocked.</b> ${esc(locLabel())} matches the ${block.global ? 'platform-wide' : 'creator'} ${block.kind} rule (<b>${esc(blockLocationLabel(block))}</b>). ${block.global ? 'Every creator and post is unavailable here.' : 'Your profile and posts are hidden from this visitor, including direct links.'}</div></div>`;
    }
    return `<div class="geo-status clear">${I.check}<div><b>Your current location is allowed.</b> ${esc(locLabel())} doesn’t match any ${'rule in this list'}. Switch the dev location below to test a blocked city.</div></div>`;
  }

  const headersSnippet = (handle = 'mayachen') =>
    `<div class="code-snippet"><span class="cs-c">// edge middleware reads request headers first</span>
<span class="cs-g">GET</span> /api/creators/${esc(handle)}
<span class="cs-p">x-vercel-ip-country:</span> US
<span class="cs-p">x-vercel-ip-country-region:</span> NY
<span class="cs-p">x-vercel-ip-city:</span> New%20York%20City
<span class="cs-g">cf-ipcountry:</span> US  <span class="cs-p">cf-region:</span> New York
<span class="cs-c">// fallback → ipapi.co lookup → geo rule match</span>
<span class="cs-r">→ 451 GEO_BLOCKED · CREATOR_CITY</span></div>`;

  /* ------------------------------------------------------------------------
     Creator Studio
     ------------------------------------------------------------------------ */
  function statCard(label, value, sub, tone = '', icon = '') {
    return `<div class="stat"><div class="stat-label">${icon}${esc(label)}</div><div class="stat-value ${tone}">${value}</div><div class="stat-sub">${sub}</div></div>`;
  }

  function subscriberRows(creatorId, limit = 8) {
    const rows = state.transactions.filter((t) => t.creatorId === creatorId && t.type === 'subscription').sort(txByDate).slice(0, limit);
    const c = creatorById(creatorId);
    return rows.map((t) => `
      <tr>
        <td><span class="cell-user">${initialsAv(t.user, 'xs')}<b>${esc(t.user)}</b></span></td>
        <td>${fmtDate(t.ts)}</td>
        <td>${money(c.price)}<span class="sub">per month</span></td>
        <td><span class="pill green">Active</span></td>
      </tr>`).join('');
  }

  function topTippers(creatorId, limit = 5) {
    const map = new Map();
    state.transactions.filter((t) => t.creatorId === creatorId && t.type === 'tip').forEach((t) => {
      const e = map.get(t.user) || { user: t.user, total: 0, count: 0 };
      e.total += t.amount; e.count += 1; map.set(t.user, e);
    });
    return [...map.values()].sort((a, b) => b.total - a.total).slice(0, limit);
  }

  function studioOverview() {
    const cid = state.actor;
    const c = creatorById(cid);
    const s = creatorStats(cid);
    const maxPart = Math.max(s.subscriptions, s.ppv, s.tips, 1);
    const bar = (cls, label, val) => `
      <div class="bd-row ${cls}">
        <div class="bd-top"><span><i class="dot"></i>${label}</span><b>${money(val)}</b></div>
        <div class="bar"><span style="width:${Math.max(3, (val / maxPart) * 100)}%"></span></div>
      </div>`;

    const posts = state.posts.filter((p) => p.creator === cid && !p.removed).sort((a, b) => b.createdAt - a.createdAt);
    const postRows = posts.map((p) => {
      const rev = state.transactions.filter((t) => t.postId === p.id).reduce((n, t) => n + t.amount, 0);
      const unlocks = state.transactions.filter((t) => t.postId === p.id).length;
      return `<tr>
        <td><div class="cell-user"><span class="co-thumb" style="width:30px;height:30px;border-radius:8px;flex:none"><img src="${p.media[0].src}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:8px"></span><span><b>${esc(shortCaption(p, 30))}</b><span class="cell-sub">${timeAgo(p.createdAt)} ago${p.isNew ? ' · new' : ''}</span></span></div></td>
        <td>${typePill(p)}</td>
        <td class="num">${fmt(p.views)}</td>
        <td class="num">${fmt(p.likes)}</td>
        <td class="num">${p.type === 'ppv' ? unlocks : '—'}</td>
        <td class="num strong">${rev ? money(rev) : '—'}</td>
      </tr>`;
    }).join('');

    const tipperRows = topTippers(cid).map((t, i) => `
      <tr>
        <td style="width:28px"><span class="rank ${i === 0 ? 'one' : ''}">${i + 1}</span></td>
        <td><span class="cell-user">${initialsAv(t.user, 'xs')}<b>${esc(t.user)}</b></span></td>
        <td class="num">${t.count} tip${t.count > 1 ? 's' : ''}</td>
        <td class="num strong">${money(t.total)}</td>
      </tr>`).join('') || `<tr><td colspan="4" class="muted">No tips yet.</td></tr>`;

    const subCount = state.transactions.filter((t) => t.creatorId === cid && t.type === 'subscription').length;

    return `
      <div class="stat-grid">
        ${statCard('Gross earnings', money(s.gross), 'Subscriptions + PPV + tips', '', I.dollar)}
        ${statCard(`Platform fee · ${state.commission}%`, '−' + money(s.fee), 'Deducted automatically', 'rose', I.card)}
        ${statCard('Net earnings', money(s.net), 'Your share after fees', 'gold', I.wallet)}
        ${statCard('Available for payout', money(s.available), `${money(s.pendingOut)} requested or pending`, 'mint', I.zap)}
      </div>

      <div class="dash-grid">
        <div class="dash-col">
          <section class="panel">
            <div class="panel-head">
              <div><h3 class="panel-title">${I.chart} Earnings breakdown</h3><p class="panel-sub">Last 30 days · demo ledger</p></div>
              <span class="pill amber">${fmt(subscriberCount(c))} subscribers</span>
            </div>
            <div class="breakdown">
              ${bar('', 'Subscriptions', s.subscriptions)}
              ${bar('ppv', 'PPV unlocks', s.ppv)}
              ${bar('tip', 'Tips', s.tips)}
            </div>
            <div class="bd-total"><span>Gross volume</span><b>${money(s.gross)}</b></div>
          </section>

          <section class="panel">
            <div class="panel-head">
              <div><h3 class="panel-title">${I.layers} Post performance</h3><p class="panel-sub">Live from your feed — new posts appear here instantly</p></div>
            </div>
            <div class="table-wrap">
              <table class="data">
                <thead><tr><th>Post</th><th>Type</th><th class="num">Views</th><th class="num">Likes</th><th class="num">Unlocks</th><th class="num">Revenue</th></tr></thead>
                <tbody>${postRows || `<tr><td colspan="6" class="muted">No posts yet — hit “New post” to publish as ${esc(c.name)}.</td></tr>`}</tbody>
              </table>
            </div>
          </section>
        </div>

        <div class="dash-col">
          <section class="panel">
            <div class="panel-head">
              <div><h3 class="panel-title">${I.users} Subscribers</h3><p class="panel-sub">Recent subscribers from the demo ledger</p></div>
              <span class="pill violet">${subCount} active</span>
            </div>
            <div class="table-wrap">
              <table class="data">
                <thead><tr><th>Member</th><th>Joined</th><th>Plan</th><th>Status</th></tr></thead>
                <tbody>${subscriberRows(cid)}</tbody>
              </table>
            </div>
            <p class="panel-note">${subCount > 8 ? `+ ${subCount - 8} more subscribers in the ledger. ` : ''}Subscribe as <b>Ava Chen</b> in the demo to watch this list grow.</p>
          </section>

          <section class="panel">
            <div class="panel-head">
              <div><h3 class="panel-title">${I.crown} Top tippers</h3><p class="panel-sub">Ranked by total tips in the last 30 days</p></div>
            </div>
            <div class="table-wrap">
              <table class="data"><tbody>${tipperRows}</tbody></table>
            </div>
          </section>
        </div>
      </div>`;
  }

  function studioGeo() {
    const c = activeCreator();
    const block = blockReason(c);
    const count = c.blocks.countries.length + c.blocks.regions.length + c.blocks.cities.length;
    const ruleRow = (label, sub, kind) => `<div class="toggle-row"><span><b>${esc(label)}</b><small>${esc(sub)}</small></span><span class="pill amber">${kind}</span></div>`;
    const ruleRows = [
      ...c.blocks.countries.map((cc) => ruleRow(GEO[cc] ? GEO[cc].name : cc, 'Whole country blocked', 'Country')),
      ...c.blocks.regions.map((key) => { const [cc, region] = key.split('|'); return ruleRow(`${region}, ${GEO[cc] ? GEO[cc].name : cc}`, 'State or province blocked', 'State'); }),
      ...c.blocks.cities.map((key) => { const [city, region, cc] = key.split('|'); return ruleRow(`${city}, ${region} (${cc})`, 'City or metro area blocked', 'City'); }),
    ].join('');
    return `
      <div class="dash-grid">
        <section class="panel">
          <div class="panel-head">
            <div><h3 class="panel-title">${I.globe} ${esc(c.name)}’s geo-block list</h3><p class="panel-sub">${esc(c.name.split(' ')[0])}’s profile, posts and direct links are hidden from visitors in these locations. Block by country, state/province or city — rules apply only to @${esc(c.handle)}.</p></div>
            <span class="pill ${count ? 'amber' : 'gray'}">${count} rule${count === 1 ? '' : 's'}</span>
          </div>
          ${geoEditorHtml('creator', c.blocks)}
          ${geoStatusHtml(block)}
        </section>
        <div class="dash-col">
          <section class="panel">
            <div class="panel-head"><div><h3 class="panel-title">${I.sliders} How enforcement works</h3><p class="panel-sub">Request-time matching, before any media URL is signed</p></div></div>
            <p class="panel-note" style="margin-top:0">Visitors are located from edge headers set by Vercel or Cloudflare, with an IP-geolocation lookup as fallback. The most specific match wins: <b>city → state → country</b> — and every creator’s list is evaluated separately.</p>
            ${headersSnippet(c.handle)}
            <p class="panel-note">In this demo the <b>dev location spoofer</b> at the bottom of the page replaces those headers, so you can test any city without a VPN. Blocked creators are also filtered out of Explore for affected visitors.</p>
          </section>
          <section class="panel">
            <div class="panel-head"><div><h3 class="panel-title">${I.info} Active rules for @${esc(c.handle)}</h3><p class="panel-sub">Mirrors the editor on the left — add or remove a rule and this list updates.</p></div><span class="pill ${count ? 'amber' : 'gray'}">${count}</span></div>
            ${ruleRows || `<p class="panel-note" style="margin-top:0">No rules yet for ${esc(c.name)}. Try a preset city like <b>New York</b>, <b>Miami</b>, <b>Los Angeles</b> or <b>Berlin</b> in the dev bar below.</p>`}
            <div class="toggle-row"><span><b>Platform-wide override</b><small>Any country, state or city added by operators applies on top of every creator’s rules</small></span><span class="pill violet">Global</span></div>
            <p class="panel-note">Other creator accounts keep their own lists: ${CREATORS.filter((x) => x.id !== c.id).map((x) => `<b>@${esc(x.handle)}</b> ${x.blocks.regions.concat(x.blocks.cities, x.blocks.countries).length} rule${x.blocks.regions.length + x.blocks.cities.length + x.blocks.countries.length === 1 ? '' : 's'}`).join(' · ')}. Switch creator pills above to edit theirs.</p>
          </section>
        </div>
      </div>`;
  }

  function studioPayouts() {
    const cid = state.actor;
    const c = creatorById(cid);
    const s = creatorStats(cid);
    const mine = state.payouts.filter((p) => p.creatorId === cid);
    const rows = mine.map((p) => `
      <tr>
        <td class="strong">${esc(p.id)}</td>
        <td>${esc(p.date)}</td>
        <td>${esc(METHOD_LABEL[p.method] || p.method)}<span class="sub">${esc(p.details)}</span></td>
        <td class="num strong">${money(p.amount)}</td>
        <td>${payoutPill(p.status)}</td>
      </tr>`).join('');

    return `
      <div class="stat-grid">
        ${statCard('Available balance', money(s.available), 'Net earnings minus requested payouts', 'gold', I.wallet)}
        ${statCard('Pending / approved', money(s.pendingOut), 'Awaiting payment from the platform', '', I.clock)}
        ${statCard('Paid out to date', money(mine.filter((p) => p.status === 'Paid').reduce((n, p) => n + p.amount, 0)), 'Lifetime, demo ledger', 'mint', I.check)}
      </div>
      <div class="dash-grid">
        <section class="panel">
          <div class="panel-head">
            <div><h3 class="panel-title">${I.wallet} Request a payout</h3><p class="panel-sub">Move ${esc(c.name)}’s available balance to ACH, wire or Paxum. Requests are reviewed by platform operators and paid from this creator’s wallet only.</p></div>
          </div>
          <form data-form="payout-request" novalidate>
            <div class="form-stack">
              <div class="form-row">
                <label class="field"><span>Payout method</span>
                  <select class="inp" name="method">
                    <option value="ACH">ACH transfer · 2–3 business days</option>
                    <option value="Wire">Wire transfer · 1–2 business days</option>
                    <option value="Paxum">Paxum e-wallet · instant</option>
                  </select>
                </label>
                <label class="field"><span>Amount (USD)</span>
                  <input class="inp" name="amount" type="number" inputmode="decimal" min="20" step="0.01" value="${s.available >= 20 ? Math.min(100, Math.floor(s.available)) : ''}" placeholder="0.00">
                </label>
              </div>
              <label class="field"><span>Account details</span>
                <input class="inp" name="details" type="text" placeholder="Business checking ••••4821, or payout email for Paxum" autocomplete="off" maxlength="80">
              </label>
              <p class="hint">Minimum payout <b>$20.00</b> · no payout fees in this demo. The request moves to <b>Pending</b>; approve it and mark it paid in <b>Admin → Payouts</b>.</p>
              <p class="inline-msg" id="payout-msg" role="status"></p>
              <div><button class="btn primary" type="submit" ${s.available < 20 ? 'disabled' : ''}>Request payout ${I.arrowR}</button></div>
            </div>
          </form>
        </section>
        <section class="panel">
          <div class="panel-head">
            <div><h3 class="panel-title">${I.clock} Payout history</h3><p class="panel-sub">Status updates when an operator approves or pays a request</p></div>
            <span class="pill gray">${mine.length} request${mine.length === 1 ? '' : 's'}</span>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>ID</th><th>Requested</th><th>Method</th><th class="num">Amount</th><th>Status</th></tr></thead>
              <tbody>${rows || '<tr><td colspan="5" class="muted">No payouts requested yet.</td></tr>'}</tbody>
            </table>
          </div>
          <p class="panel-note">Statuses: <span class="pill amber">Pending</span> → <span class="pill violet">Approved</span> → <span class="pill green">Paid</span>.</p>
        </section>
      </div>`;
  }

  function studioCreatorBar(activeId) {
    return `
      <div class="creator-pills" role="tablist" aria-label="Switch creator account">
        <span class="cp-label">Creator accounts</span>
        ${CREATORS.map((x) => `
          <button class="creator-pill ${x.id === activeId ? 'active' : ''}" type="button" role="tab" aria-selected="${x.id === activeId}" data-action="switch-creator" data-creator="${x.id}">
            ${avatarImg(x, 'xs')}<span>${esc(x.name)}</span><em>${money(x.price)}/mo</em>
          </button>`).join('')}
      </div>`;
  }

  function viewStudio() {
    if (state.role !== 'creator') {
      return gateHtml({
        icon: I.crown, role: 'creator', creatorPick: true,
        title: 'Creator Studio is for creators.',
        copy: 'This dashboard is role-protected, and every creator runs their own business here. Pick <b>Maya</b>, <b>Lena</b> or <b>Rio</b> to open that creator’s earnings, subscribers, post analytics, geo-block rules and payout requests.',
        btn: 'Continue as Maya Chen',
      });
    }
    const c = activeCreator();
    const suspended = creatorStatus(c.id) === 'suspended';
    const tabs = [['overview', 'Overview'], ['geo', 'Geo-blocking'], ['payouts', 'Payouts']];
    const counts = { geo: c.blocks.countries.length + c.blocks.regions.length + c.blocks.cities.length, payouts: state.payouts.filter((p) => p.creatorId === c.id && p.status === 'Pending').length };
    const body = state.studioTab === 'geo' ? studioGeo() : state.studioTab === 'payouts' ? studioPayouts() : studioOverview();
    return `
      <div class="dash">
        <div class="dash-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> Creator Studio · ${esc(c.name)}</div>
            <h1>${esc(c.name.split(' ')[0])}’s <span>creator business.</span></h1>
            <p>Earnings, subscribers, post performance, geo-blocking and payouts for <b>@${esc(c.handle)}</b> — one of ${CREATORS.length} independent creator accounts sharing the VEIL platform. New posts, geo-blocks, payouts and comments here belong to ${esc(c.name.split(' ')[0])} only.</p>
          </div>
          <div class="dash-head-actions">
            <span class="who-chip">${avatarImg(c, 'xs')} <b>${esc(c.name)}</b> · @${esc(c.handle)} ${c.verified ? verifiedSvg() : ''}</span>
            <button class="btn primary small" type="button" data-action="open-composer">${I.plus} New post</button>
          </div>
        </div>
        ${suspended ? `<div class="region-note gold" style="margin-top:14px">${I.banCircle}<div><b>${esc(c.name)}’s account is suspended by platform operators.</b> Their profile and posts are hidden from feeds and direct links. Payouts remain visible for the demo; in production they’d be held while suspended.</div></div>` : ''}
        ${studioCreatorBar(c.id)}
        <div class="dash-tabs" role="tablist" aria-label="Creator Studio sections">
          ${tabs.map(([key, label]) => `<button class="dtab ${state.studioTab === key ? 'active' : ''}" type="button" role="tab" data-action="studio-tab" data-tab="${key}">${label}${counts[key] ? `<span class="n">${counts[key]}</span>` : ''}</button>`).join('')}
        </div>
        ${body}
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Operator Admin Panel
     ------------------------------------------------------------------------ */
  function adminOverview() {
    const p = platformTotals();
    const maxGross = Math.max(...CREATORS.map((c) => creatorStats(c.id).gross), 1);
    const creatorRows = CREATORS.map((c) => {
      const s = creatorStats(c.id);
      return `
        <div class="bd-row">
          <div class="bd-top"><span><i class="dot"></i>${esc(c.name)} <span class="muted" style="font-weight:500">· @${esc(c.handle)}</span></span><b>${money(s.gross)}</b></div>
          <div class="bar"><span style="width:${Math.max(4, (s.gross / maxGross) * 100)}%"></span></div>
        </div>`;
    }).join('');

    const recent = [...state.transactions].sort(txByDate).slice(0, 6).map((t) => `
      <tr>
        <td>${fmtDate(t.ts)}</td>
        <td><span class="cell-user">${initialsAv(t.user, 'xs')}<b>${esc(t.user)}</b></span></td>
        <td>@${esc(creatorById(t.creatorId).handle)}</td>
        <td>${txTypePill(t)}</td>
        <td class="num strong">${money(t.amount)}</td>
        <td class="num">${money(t.amount * feeRate())}</td>
      </tr>`).join('');

    const apps = pendingApplications().length, reports = openReports().length, pend = pendingPayouts().length;
    const attention = [
      { n: apps, label: 'KYC applications waiting', note: 'Approve or reject new creators', tab: 'creators', icon: I.shield, btn: 'Review' },
      { n: reports, label: 'Open content reports', note: 'Remove violating content or dismiss', tab: 'moderation', icon: I.alert, btn: 'Moderate' },
      { n: pend, label: 'Payout requests pending', note: 'Approve, then mark as paid', tab: 'payouts', icon: I.wallet, btn: 'Open payouts' },
    ].map((a) => `
      <div class="attention-row">
        <span class="ar-ico">${a.icon}</span>
        <div class="ar-main"><b>${a.n} ${a.label}</b><span>${a.note}</span></div>
        <span class="pill ${a.n ? 'amber' : 'green'}">${a.n ? a.n + ' open' : 'Clear'}</span>
        <button class="btn secondary tiny" type="button" data-action="admin-tab" data-tab="${a.tab}">${a.btn} ${I.arrowR}</button>
      </div>`).join('');

    return `
      <div class="stat-grid">
        ${statCard('GMV', money(p.gross), 'Gross merchandise volume · 30d', 'gold', I.dollar)}
        ${statCard('Net platform revenue', money(p.fee), `${state.commission}% commission after creator share`, 'rose', I.chart)}
        ${statCard('Active creators', fmt(p.activeCreators), `${apps} application${apps === 1 ? '' : 's'} pending review`, '', I.crown)}
        ${statCard('Active subscribers', fmt(p.activeSubs), 'Unique members with a subscription', 'violet', I.users)}
        ${statCard('Pending payouts', money(p.pendingPayouts), `${pend} request${pend === 1 ? '' : 's'} awaiting approval`, '', I.wallet)}
      </div>
      <div class="dash-grid">
        <div class="dash-col">
          <section class="panel">
            <div class="panel-head">
              <div><h3 class="panel-title">${I.chart} Revenue by creator</h3><p class="panel-sub">Gross volume in the last 30 days · commission ${state.commission}%</p></div>
              <button class="btn ghost tiny" type="button" data-action="admin-tab" data-tab="payouts">${I.sliders} Configure fee</button>
            </div>
            <div class="breakdown">${creatorRows}</div>
            <div class="bd-total"><span>Total GMV</span><b>${money(p.gross)}</b></div>
          </section>
          <section class="panel">
            <div class="panel-head">
              <div><h3 class="panel-title">${I.clock} Recent transactions</h3><p class="panel-sub">Newest first from the live demo ledger</p></div>
              <button class="btn ghost tiny" type="button" data-action="admin-tab" data-tab="payouts">Full log ${I.arrowR}</button>
            </div>
            <div class="table-wrap">
              <table class="data">
                <thead><tr><th>Date</th><th>Member</th><th>Creator</th><th>Type</th><th class="num">Gross</th><th class="num">Fee</th></tr></thead>
                <tbody>${recent}</tbody>
              </table>
            </div>
          </section>
        </div>
        <div class="dash-col">
          <section class="panel">
            <div class="panel-head"><div><h3 class="panel-title">${I.zap} Needs attention</h3><p class="panel-sub">The operator queue at a glance</p></div></div>
            <div class="attention-list">${attention}</div>
          </section>
          <section class="panel">
            <div class="panel-head"><div><h3 class="panel-title">${I.info} Seed accounts</h3><p class="panel-sub">Every demo account uses password <b style="color:#fff">Admin123!</b></p></div></div>
            <div class="toggle-row"><span><b>Operator · Veil Ops</b><small>admin@platform.local · full admin panel</small></span><span class="pill violet">Admin</span></div>
            ${CREATORS.map((c) => `<div class="toggle-row"><span><b>Creator · ${esc(c.name)}</b><small>${EMAIL_FOR[c.id]} · ${money(c.price)}/mo · own Studio, posts &amp; geo-blocks</small></span><span class="pill amber">Studio</span></div>`).join('')}
            <div class="toggle-row"><span><b>Subscriber · Ava Chen</b><small>ava@platform.local · follows Maya &amp; Lena, subscribed to Lena</small></span><span class="pill green">Feed</span></div>
            <p class="panel-note">Switch roles and creators from the <b>“Viewing as”</b> menu in the top bar — or use the creator pills at the top of Creator Studio. Each creator account has its own wallet, audience and blocklist. No login screen needed in this static demo.</p>
          </section>
        </div>
      </div>`;
  }

  function adminCreators() {
    const queue = pendingApplications();
    const queueHtml = queue.map((id) => {
      const a = APPLICANTS[id];
      return `
        <div class="queue-item">
          ${initialsAv(a.name, 'lg')}
          <div class="queue-main">
            <div class="queue-title">${esc(a.name)} <span class="muted" style="font-weight:500">@${esc(a.handle)}</span> <span class="pill amber">Pending KYC</span></div>
            <div class="queue-meta"><b>${esc(a.niche)}</b> · ${esc(a.followers)} followers · ${esc(a.location)} · submitted ${esc(a.submitted)}</div>
            <div class="queue-meta">Documents: <b>${esc(a.docs)}</b> · intended subscription <b>${id === 'sofia' ? '$11.99' : '$7.99'}/mo</b></div>
          </div>
          <div class="queue-actions">
            <button class="btn mint small" type="button" data-action="app-approve" data-id="${id}">${I.check} Approve</button>
            <button class="btn danger small" type="button" data-action="app-reject" data-id="${id}">Reject</button>
          </div>
        </div>`;
    }).join('');

    const roster = Object.entries(state.creatorAdmin).filter(([, v]) => v.status !== 'pending').map(([id, v]) => {
      const base = creatorById(id);
      const a = APPLICANTS[id];
      const name = base ? base.name : a.name;
      const handle = base ? base.handle : a.handle;
      const niche = base ? base.niche : a.niche;
      const av = base ? avatarImg(base) : initialsAv(name);
      const tags = [];
      if (v.status === 'active') tags.push('<span class="pill green">Active</span>');
      if (v.status === 'suspended') tags.push('<span class="pill red">Suspended</span>');
      if (v.status === 'rejected') tags.push('<span class="pill gray">Rejected</span>');
      if (v.featured) tags.push('<span class="pill amber">Featured</span>');
      if (v.strikes > 0) tags.push(`<span class="pill red">${v.strikes} strike${v.strikes > 1 ? 's' : ''}</span>`);
      if (base && v.status !== 'rejected') tags.push('<span class="pill violet">KYC verified</span>');
      let actions = '';
      if (v.status === 'active' || v.status === 'suspended') {
        actions += `<button class="btn ${v.featured ? 'gold' : 'secondary'} tiny" type="button" data-action="toggle-feature" data-id="${id}">${I.star} ${v.featured ? 'Featured' : 'Feature'}</button>`;
        actions += v.status === 'active'
          ? `<button class="btn danger tiny" type="button" data-action="toggle-suspend" data-id="${id}">${I.ban} Suspend</button>`
          : `<button class="btn mint tiny" type="button" data-action="toggle-suspend" data-id="${id}">${I.check} Reinstate</button>`;
      }
      return `
        <div class="creator-card-row">
          ${av}
          <div class="cc-main">
            <b>${esc(name)} <span class="muted" style="font-weight:500;font-size:11px">@${esc(handle)}</span></b>
            <span>${esc(niche)}${base ? ` · ${money(base.price)}/mo · ${fmt(subscriberCount(base))} subscribers` : ` · ${esc(a ? a.followers : '')} followers`}${EMAIL_FOR[id] ? ' · ' + EMAIL_FOR[id] : ''}</span>
            <div class="cc-tags">${tags.join('')}</div>
          </div>
          <div class="cc-actions">${actions || '<span class="queue-resolved">No actions available</span>'}</div>
        </div>`;
    }).join('');

    return `
      <section class="panel">
        <div class="panel-head">
          <div><h3 class="panel-title">${I.shield} KYC verification queue</h3><p class="panel-sub">Approve legitimate creators to go live, or reject applications that fail checks.</p></div>
          <span class="pill ${queue.length ? 'amber' : 'green'}">${queue.length ? queue.length + ' pending' : 'All clear'}</span>
        </div>
        <div class="queue-list">${queueHtml || `<div class="empty">${I.check}<b style="display:block;color:#fff">No pending applications.</b>Every applicant has been reviewed.</div>`}</div>
      </section>
      <section class="panel" style="margin-top:13px">
        <div class="panel-head">
          <div><h3 class="panel-title">${I.users} Creator roster</h3><p class="panel-sub">Feature creators on the platform, suspend accounts that break the rules and track strikes.</p></div>
          <span class="pill gray">${fmt(Object.values(state.creatorAdmin).filter((v) => v.status === 'active' || v.status === 'suspended').length)} accounts</span>
        </div>
        ${roster}
      </section>`;
  }

  function adminModeration() {
    const open = state.reports.filter((r) => r.status === 'Open');
    const resolved = state.reports.filter((r) => r.status !== 'Open');
    const item = (r) => {
      const c = creatorById(r.creatorId);
      const base = creatorById(r.creatorId);
      const name = base ? base.name : (APPLICANTS[r.creatorId] ? APPLICANTS[r.creatorId].name : r.creatorId);
      return `
        <div class="queue-item">
          <span class="ar-ico" style="margin-top:2px">${r.targetType === 'post' ? I.layers : I.comment}</span>
          <div class="queue-main">
            <div class="queue-title">${esc(r.reason)} ${r.status === 'Open' ? '<span class="pill amber">Open</span>' : `<span class="pill ${r.status === 'Removed' ? 'red' : 'gray'}">${r.status}</span>`}</div>
            <div class="queue-meta">${r.targetType === 'post' ? 'Post' : 'Comment'} by <b>@${esc(c.handle)}</b> (${esc(name)}) · reported by <b>${esc(r.reporter)}</b> · ${esc(r.time)} ago</div>
            <div class="queue-excerpt">${esc(r.excerpt)}</div>
          </div>
          <div class="queue-actions">
            ${r.status === 'Open'
              ? `<button class="btn danger small" type="button" data-action="report-remove" data-id="${r.id}">${I.trash} Remove &amp; strike</button>
                 <button class="btn secondary small" type="button" data-action="report-dismiss" data-id="${r.id}">Dismiss</button>`
              : `<span class="queue-resolved">${r.status === 'Removed' ? 'Content removed · strike issued' : 'Dismissed — no action taken'}</span>`}
          </div>
        </div>`;
    };
    const strikeRows = Object.entries(state.creatorAdmin).filter(([, v]) => v.strikes > 0).map(([id, v]) => {
      const base = creatorById(id); const a = APPLICANTS[id];
      const name = base ? base.name : (a ? a.name : id);
      return `<div class="toggle-row"><span><b>${esc(name)}</b><small>@${esc(base ? base.handle : (a ? a.handle : id))}</small></span><span class="pill red">${v.strikes} strike${v.strikes > 1 ? 's' : ''}</span></div>`;
    }).join('');
    return `
      <div class="dash-grid even">
        <section class="panel">
          <div class="panel-head">
            <div><h3 class="panel-title">${I.alert} Reports queue</h3><p class="panel-sub">Review reported posts and comments. “Remove &amp; strike” hides the content immediately and logs a strike against the creator.</p></div>
            <span class="pill ${open.length ? 'amber' : 'green'}">${open.length} open</span>
          </div>
          <div class="queue-list">${open.map(item).join('') || `<div class="empty">${I.check}<b style="display:block;color:#fff">Queue is clear.</b>No open reports — nice work.</div>`}</div>
        </section>
        <div class="dash-col">
          <section class="panel">
            <div class="panel-head"><div><h3 class="panel-title">${I.shield} Strike log</h3><p class="panel-sub">Strikes issued from moderation decisions</p></div></div>
            ${strikeRows || '<p class="panel-note" style="margin-top:0">No strikes issued yet. Remove a reported post or comment to issue one.</p>'}
            <p class="panel-note">Three strikes would normally trigger an automatic suspension review. Try suspending a creator manually in <b>Admin → Creators</b> to see their profile disappear from the feed.</p>
          </section>
          <section class="panel">
            <div class="panel-head"><div><h3 class="panel-title">${I.clock} Resolved</h3><p class="panel-sub">Audit trail of recent decisions</p></div></div>
            <div class="queue-list">${resolved.map(item).join('') || '<p class="panel-note" style="margin-top:0">Nothing resolved yet in this session.</p>'}</div>
          </section>
        </div>
      </div>`;
  }

  function adminPayouts() {
    const s = platformTotals();
    const rows = state.payouts.map((p) => {
      const c = creatorById(p.creatorId);
      const base = c; const a = APPLICANTS[p.creatorId];
      const name = base ? base.name : (a ? a.name : p.creatorId);
      const av = base ? avatarImg(base, 'sm') : initialsAv(name, 'sm');
      let actions = '<span class="muted">—</span>';
      if (p.status === 'Pending') actions = `<button class="btn mint tiny" type="button" data-action="payout-approve" data-id="${p.id}">${I.check} Approve</button><button class="btn danger tiny" type="button" data-action="payout-reject" data-id="${p.id}">Reject</button>`;
      if (p.status === 'Approved') actions = `<button class="btn primary tiny" type="button" data-action="payout-paid" data-id="${p.id}">${I.dollar} Mark paid</button>`;
      return `
        <tr>
          <td class="strong">${esc(p.id)}</td>
          <td><span class="cell-user">${av}<b>${esc(name)}</b></span></td>
          <td>${esc(METHOD_LABEL[p.method] || p.method)}<span class="sub">${esc(p.details)}</span></td>
          <td class="num strong">${money(p.amount)}</td>
          <td>${esc(p.date)}</td>
          <td>${payoutPill(p.status)}</td>
          <td><div style="display:flex;gap:5px;flex-wrap:wrap">${actions}</div></td>
        </tr>`;
    }).join('');

    const log = [...state.transactions].sort(txByDate);
    const logRows = log.slice(0, 40).map((t) => `
      <tr>
        <td>${fmtDate(t.ts)}</td>
        <td><span class="cell-user">${initialsAv(t.user, 'xs')}<b>${esc(t.user)}</b></span></td>
        <td>@${esc(creatorById(t.creatorId).handle)}</td>
        <td>${txTypePill(t)}<span class="sub" style="display:inline;margin-left:6px">${esc(txTypeLabel(t))}</span></td>
        <td class="num strong">${money(t.amount)}</td>
        <td class="num">−${money(t.amount * feeRate())}</td>
        <td class="num">${money(t.amount * (1 - feeRate()))}</td>
      </tr>`).join('');

    return `
      <div class="dash-grid" style="margin-top:0">
        <section class="panel">
          <div class="panel-head">
            <div><h3 class="panel-title">${I.sliders} Global commission</h3><p class="panel-sub">The platform’s share of every subscription, PPV unlock and tip. Creator nets and platform revenue recalculate instantly.</p></div>
            <span class="pill amber">${state.commission}%</span>
          </div>
          <div class="range-row">
            <input type="range" id="commission-range" min="5" max="40" step="1" value="${state.commission}" aria-label="Platform commission percentage">
            <span class="range-val" id="commission-val">${state.commission}%</span>
          </div>
          <div class="form-row" style="margin-top:12px">
            <button class="btn primary small" type="button" data-action="save-commission">${I.check} Save commission</button>
            <button class="btn ghost small" type="button" data-action="admin-tab" data-tab="overview">Back to overview</button>
          </div>
          <p class="panel-note">At <b>${state.commission}%</b>: creators keep <b>${100 - state.commission}%</b>. On ${money(s.gross)} GMV, platform revenue is <b>${money(s.fee)}</b> and creator net is <b>${money(s.net)}</b>.</p>
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3 class="panel-title">${I.info} Payout policy</h3><p class="panel-sub">How requests move through the system</p></div></div>
          <div class="toggle-row"><span><b>1 · Creator requests</b><small>Available balance → Pending (balance is reserved immediately)</small></span></div>
          <div class="toggle-row"><span><b>2 · Operator approves</b><small>Pending → Approved after KYC and risk checks</small></span></div>
          <div class="toggle-row"><span><b>3 · Payment sent</b><small>Approved → Paid with a transaction reference</small></span></div>
          <div class="toggle-row"><span><b>Rejected requests</b><small>Creator balance becomes available again automatically</small></span></div>
        </section>
      </div>

      <section class="panel" style="margin-top:13px">
        <div class="panel-head">
          <div><h3 class="panel-title">${I.wallet} Payout requests</h3><p class="panel-sub">Approve pending requests, then mark them as paid once the transfer clears.</p></div>
          <span class="pill ${pendingPayouts().length ? 'amber' : 'green'}">${pendingPayouts().length} pending · ${money(s.pendingPayouts)}</span>
        </div>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>ID</th><th>Creator</th><th>Method</th><th class="num">Amount</th><th>Requested</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </section>

      <section class="panel" style="margin-top:13px">
        <div class="panel-head">
          <div><h3 class="panel-title">${I.clock} Transaction log</h3><p class="panel-sub">Every subscription, PPV unlock and tip in the demo ledger · fee calculated at the current ${state.commission}%</p></div>
          <span class="pill gray">${log.length} transactions · ${money(s.gross)} GMV</span>
        </div>
        <div class="table-wrap" style="max-height:430px;overflow-y:auto">
          <table class="data">
            <thead><tr><th>Date</th><th>Member</th><th>Creator</th><th>Type</th><th class="num">Gross</th><th class="num">Fee</th><th class="num">Creator net</th></tr></thead>
            <tbody>${logRows}</tbody>
          </table>
        </div>
      </section>`;
  }

  function adminGeo() {
    const g = state.globalBlocks;
    const count = g.countries.length + g.regions.length + g.cities.length;
    return `
      <div class="dash-grid">
        <section class="panel">
          <div class="panel-head">
            <div><h3 class="panel-title">${I.globe} Platform-wide geo-compliance</h3><p class="panel-sub">Global blocks override every creator. If a visitor matches a rule here, all VEIL content is unavailable — every profile, post and direct link.</p></div>
            <span class="pill ${count ? 'amber' : 'gray'}">${count} override${count === 1 ? '' : 's'}</span>
          </div>
          ${geoEditorHtml('global', g)}
          ${geoStatusHtml(locationBlock(state.globalBlocks) ? { ...locationBlock(state.globalBlocks), global: true } : null)}
        </section>
        <div class="dash-col">
          <section class="panel">
            <div class="panel-head"><div><h3 class="panel-title">${I.shield} Rule precedence</h3><p class="panel-sub">Evaluated on every profile and feed request</p></div></div>
            <div class="toggle-row"><span><b>1 · Global override</b><small>Country → state → city. Applies to all creators.</small></span><span class="pill violet">This list</span></div>
            <div class="toggle-row"><span><b>2 · Creator blocklist</b><small>Maya blocks Florida + New York City; Lena blocks Texas + Toronto; Rio blocks California + Berlin.</small></span><span class="pill amber">Studio</span></div>
            <div class="toggle-row"><span><b>3 · Allowed</b><small>Feed filters blocked creators out of Explore and Following; profiles show “Content unavailable in your region”.</small></span><span class="pill green">Serve</span></div>
            ${headersSnippet('any')}
          </section>
          <section class="panel">
            <div class="panel-head"><div><h3 class="panel-title">${I.info} Try it right now</h3></div></div>
            <p class="panel-note" style="margin-top:0">Russia is seeded as a platform-wide country block. Open the <b>dev location bar</b> below, choose <b>Russia</b> (or hit Apply) and every creator disappears from the feed.</p>
            <p class="panel-note">Add a global state or city rule and then open any creator’s profile from the feed to see the “Content unavailable in your region” screen with the <b>PLATFORM_OVERRIDE</b> code.</p>
          </section>
        </div>
      </div>`;
  }

  function viewAdmin() {
    if (state.role !== 'admin') {
      return gateHtml({
        icon: I.shield, role: 'admin',
        title: 'Operator access only.',
        copy: 'The admin panel is role-protected. Switch to the platform <b>Operator</b> to review creator verification, moderate reported content, manage payouts, set the commission and configure global geo-compliance.',
        btn: 'Continue as Operator',
      });
    }
    const tabs = [['overview', 'Overview'], ['creators', 'Creators'], ['moderation', 'Moderation'], ['payouts', 'Financials & payouts'], ['geo', 'Geo-compliance']];
    const counts = { creators: pendingApplications().length, moderation: openReports().length, payouts: pendingPayouts().length, geo: state.globalBlocks.countries.length + state.globalBlocks.regions.length + state.globalBlocks.cities.length };
    const body = state.adminTab === 'creators' ? adminCreators()
      : state.adminTab === 'moderation' ? adminModeration()
        : state.adminTab === 'payouts' ? adminPayouts()
          : state.adminTab === 'geo' ? adminGeo()
            : adminOverview();
    return `
      <div class="dash">
        <div class="dash-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> Operator admin · role: ADMIN</div>
            <h1>Run the <span>whole platform.</span></h1>
            <p>GMV and fee revenue, creator verification, content moderation, payouts and global geo-compliance — one console for the operator.</p>
          </div>
          <div class="dash-head-actions">
            <span class="who-chip">${initialsAv('Veil Ops', 'xs')} <b>Veil Ops</b> · admin@platform.local</span>
          </div>
        </div>
        <div class="dash-tabs" role="tablist" aria-label="Admin sections">
          ${tabs.map(([key, label]) => `<button class="dtab ${state.adminTab === key ? 'active' : ''}" type="button" role="tab" data-action="admin-tab" data-tab="${key}">${label}${counts[key] ? `<span class="n">${counts[key]}</span>` : ''}</button>`).join('')}
        </div>
        ${body}
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Modals
     ------------------------------------------------------------------------ */
  function modalShell({ icon, iconCls = '', title, kicker, body, foot = '', cls = '', closable = true }) {
    return `
      <div class="modal-backdrop" data-action="modal-backdrop">
        <div class="modal ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
          <div class="modal-head">
            <span class="mh-ico ${iconCls}">${icon}</span>
            <div class="modal-title-wrap"><h3 class="modal-title">${title}</h3>${kicker ? `<div class="modal-kicker">${kicker}</div>` : ''}</div>
            ${closable ? `<button class="modal-close" type="button" data-action="close-modal" aria-label="Close">${I.x}</button>` : ''}
          </div>
          <div class="modal-body">${body}</div>
          ${foot ? `<div class="modal-foot">${foot}</div>` : ''}
        </div>
      </div>`;
  }

  function checkoutTitle(co) {
    if (co.kind === 'sub') return `Subscribe to @${creatorById(co.creatorId).handle}`;
    if (co.kind === 'ppv') return 'Unlock this post';
    return 'Send a tip';
  }

  function checkoutItem(co) {
    const c = creatorById(co.creatorId);
    if (co.kind === 'sub') {
      return { thumb: `<img src="${c.avatar}" alt="">`, title: `${esc(c.name)} · Subscriber`, sub: 'Monthly subscription · renews monthly, cancel anytime', price: money(co.amount) };
    }
    if (co.kind === 'ppv') {
      const p = postById(co.postId);
      return { thumb: `<img src="${p.media[0].src}" alt="">`, title: 'PPV post · ' + esc(shortCaption(p, 28)), sub: 'One-time unlock · yours to keep, no subscription needed', price: money(co.amount) };
    }
    return { thumb: `<img src="${c.avatar}" alt="">`, title: `Tip for ${esc(c.name)}`, sub: 'One-time tip · 100% goes to the creator (less the platform fee)', price: money(co.amount) };
  }

  function checkoutModalHtml() {
    const co = checkout;
    const c = creatorById(co.creatorId);
    const item = checkoutItem(co);

    if (co.step === 'processing') {
      return modalShell({
        icon: I.card, title: checkoutTitle(co), kicker: 'Mock payment gateway', closable: false,
        body: `
          <div class="co-item"><div class="co-thumb">${item.thumb}</div><div class="co-item-main"><b>${item.title}</b><span>${item.sub}</span></div><div class="co-item-price">${item.price}</div></div>
          <div class="co-lines"><div class="co-line total"><span>Total due today</span><b>${money(co.amount)}</b></div></div>
          <div class="co-fine">${I.info}<div>Contacting the mock gateway… this normally takes under a second. Nothing is charged and no card details leave your browser.</div></div>`,
        foot: `<button class="btn primary block paying" type="button" disabled><span class="spinner"></span> Processing payment…</button>`,
      });
    }

    if (co.step === 'success') {
      const copy = co.kind === 'sub'
        ? `You now have access to every subscribers-only post from <b>@${esc(c.handle)}</b> — including the one you came from.`
        : co.kind === 'ppv'
          ? `This post is yours to keep. Close this receipt and it’s already unlocked in the feed.`
          : co.postId
            ? `Your tip is on its way to <b>@${esc(c.handle)}</b>. It shows up as a highlighted tip on the post and in the creator’s wallet.`
            : `Your tip is on its way to <b>@${esc(c.handle)}</b>. It lands in the creator’s wallet after the platform fee — no post needed.`;
      const itemTitle = co.kind === 'sub' ? `${c.name} — monthly subscription` : co.kind === 'ppv' ? 'PPV unlock — ' + shortCaption(postById(co.postId), 26) : `Tip for @${c.handle}` + (co.note ? ` — “${co.note}”` : '');
      return modalShell({
        icon: I.check, iconCls: 'gold', title: 'Payment complete', kicker: 'Mock gateway · approved', closable: false,
        body: `
          <div class="co-success">
            <div class="success-orb">${I.check}</div>
            <h3>${co.kind === 'sub' ? 'You’re in.' : co.kind === 'ppv' ? 'Unlocked.' : 'Tip sent.'}</h3>
            <p>${copy}</p>
            <div class="receipt">
              <div><span>Item</span><b>${esc(itemTitle)}</b></div>
              <div><span>Amount</span><b>${money(co.amount)}</b></div>
              <div><span>Payment</span><b>Mock card · Visa •••• 4242</b></div>
              <div><span>Status</span><b>Paid (simulated)</b></div>
              <div><span>Reference</span><b class="mono">${esc(co.receiptId)}</b></div>
              <div><span>Date</span><b>${esc(co.dateLabel)}</b></div>
            </div>
          </div>`,
        foot: `<button class="btn primary block" type="button" data-action="checkout-done">${co.kind === 'tip' ? 'Back to the feed' : 'Continue'} ${I.arrowR}</button>`,
      });
    }

    // form step
    return modalShell({
      icon: co.kind === 'sub' ? I.lock : co.kind === 'ppv' ? I.unlock : I.coin, iconCls: co.kind === 'tip' ? 'gold' : '',
      title: checkoutTitle(co), kicker: 'Mock checkout · no real charge',
      body: `
        <div class="co-item">
          <div class="co-thumb">${item.thumb}</div>
          <div class="co-item-main"><b>${item.title}</b><span>${item.sub}</span></div>
          <div class="co-item-price">${item.price}</div>
        </div>
        ${co.kind === 'tip' && co.note ? `<div class="tip-row" style="margin:0 0 12px">${I.coin}<div>Tip note: <span class="tip-note">“${esc(co.note)}”</span></div></div>` : ''}
        <div class="co-lines">
          <div class="co-line"><span>${co.kind === 'sub' ? 'Monthly subscription' : co.kind === 'ppv' ? 'One-time unlock' : 'One-time tip'}</span><b>${money(co.amount)}</b></div>
          <div class="co-line"><span>Platform fee (${state.commission}%)</span><b>${money(co.amount * feeRate())}</b></div>
          <div class="co-line"><span>Taxes (demo)</span><b>$0.00</b></div>
          <div class="co-line total"><span>Total due today</span><b>${money(co.amount)}</b></div>
        </div>
        <div class="co-card">
          <span class="card-chip"></span>
          <div class="cc-main"><b>Visa ending 4242</b><span>Mock card · always approves</span></div>
          <span class="pill green">Test card</span>
        </div>
        <div class="co-fine">${I.info}<div>This is a static demo. No card details are collected and no money moves. The production kit plugs into the same adapter with <b>Stripe Connect</b> and <b>CCBill</b> webhooks.</div></div>`,
      foot: `<button class="btn secondary" type="button" data-action="close-modal">Cancel</button><button class="btn primary" style="flex:1" type="button" data-action="checkout-pay">${I.card} Pay ${money(co.amount)}</button>`,
    });
  }

  function tipModalHtml() {
    const c = creatorById(tipDraft.creatorId);
    const post = tipDraft.postId ? postById(tipDraft.postId) : null;
    const presets = [5, 10, 25, 50];
    const activePreset = tipDraft.preset;
    const amount = activePreset || (Number(tipDraft.custom) || 0);
    const body = `
      <div class="tip-to">${avatarImg(c, 'lg')}<div><b>Send a tip to ${esc(c.name)}</b><span>@${esc(c.handle)}${post ? ` · on “${esc(shortCaption(post, 24))}”` : ''}</span></div></div>
      <div class="tip-presets">
        ${presets.map((v) => `<button class="amount-chip ${activePreset === v ? 'active' : ''}" type="button" data-action="tip-amount" data-amount="${v}">$${v}</button>`).join('')}
      </div>
      <div class="tip-custom"><span>$</span><input class="inp" type="number" inputmode="decimal" min="1" max="500" step="1" placeholder="Custom amount (1–500)" value="${activePreset ? '' : esc(tipDraft.custom)}" data-input="tip-custom" aria-label="Custom tip amount"></div>
      <div style="height:11px"></div>
      <label class="field"><span>Add a note <em style="font-style:normal;text-transform:none;letter-spacing:0;color:var(--dim);font-weight:500">(optional)</em></span>
        <textarea class="inp" rows="2" maxlength="120" placeholder="Say something nice — it shows with your tip on the post…" data-input="tip-note">${esc(tipDraft.note)}</textarea>
      </label>
      <p class="inline-msg err" id="tip-msg" role="alert" style="display:none"></p>
      <p class="hint" style="margin-top:10px">Tips are highlighted in the post’s comments and land in the creator’s wallet after the ${state.commission}% platform fee. Mock checkout — no real charge.</p>`;
    return modalShell({
      icon: I.coin, iconCls: 'gold', title: 'Send a tip', kicker: 'Support this creator directly', body,
      foot: `<button class="btn secondary" type="button" data-action="close-modal">Cancel</button><button class="btn gold" style="flex:1" type="button" data-action="tip-continue" id="tip-continue">${I.coin} Continue${amount > 0 ? ` — ${money(amount)}` : ''}</button>`,
    });
  }

  function composerHint(type) {
    const c = activeCreator();
    if (type === 'sub') return `Locked for anyone without an active subscription — they’ll see the <b>Subscribe to unlock</b> paywall with ${esc(c.name.split(' ')[0])}’s ${money(c.price)}/mo plan.`;
    if (type === 'ppv') return `Unlockable by anyone for a one-time price between <b>$5</b> and <b>$100</b> — subscribers buy it as an add-on too. Revenue goes to ${esc(c.name)}’s wallet.`;
    return `Visible to everyone who can see ${esc(c.name)}’s profile — no paywall.`;
  }

  function composerModalHtml() {
    const d = composerDraft;
    const selected = d.sel.map((key) => MEDIA_LIBRARY.find((m) => m.key === key)).filter(Boolean);
    const priceNum = Number(d.price);
    const publishLabel = d.type === 'ppv' ? `Publish PPV post${priceNum >= 5 ? ' · ' + money(priceNum) : ''}` : d.type === 'sub' ? 'Publish subscriber post' : 'Publish free post';
    const tiles = MEDIA_LIBRARY.map((m) => {
      const order = d.sel.indexOf(m.key);
      const sel = order >= 0;
      return `
        <button class="pick ${sel ? 'sel' : ''}" type="button" data-action="comp-media" data-key="${m.key}" aria-pressed="${sel}" aria-label="${sel ? 'Remove' : 'Add'} ${m.key}">
          <img src="${m.src}" alt="" loading="lazy">
          <span class="pick-num">${sel ? order + 1 : ''}</span>
          ${m.kind === 'video' ? `<span class="pick-flag">${I.play} ${esc(m.dur)}</span>` : ''}
        </button>`;
    }).join('');

    const body = `
      <div class="form-stack">
        <div>
          <div class="picker-label"><span>Media · pick up to 6</span><em id="comp-count-selected">${d.sel.length} selected${selected.some((m) => m.kind === 'video') ? ' · video' : ''}</em></div>
          <div class="media-picker">${tiles}</div>
        </div>
        <label class="field"><span>Caption</span>
          <textarea class="inp" rows="3" maxlength="280" placeholder="Write a caption… use #hashtags and @mentions. Subscribers see a preview until they unlock." data-input="comp-caption">${esc(d.caption)}</textarea>
          <div class="composer-meta"><span>#hashtags and @mentions are link-styled in the feed</span><span id="comp-count-chars">${d.caption.length}/280</span></div>
        </label>
        <div>
          <div class="picker-label" style="margin-bottom:6px"><span>Monetization</span><em>how should this post be gated?</em></div>
          <div class="seg" role="group" aria-label="Monetization type">
            <button type="button" class="${d.type === 'free' ? 'active' : ''}" data-action="comp-type" data-type="free">${I.eye} Free</button>
            <button type="button" class="${d.type === 'sub' ? 'active' : ''}" data-action="comp-type" data-type="sub">${I.lock} Subscribers only</button>
            <button type="button" class="${d.type === 'ppv' ? 'active' : ''}" data-action="comp-type" data-type="ppv">${I.unlock} Pay-per-view</button>
          </div>
          ${d.type === 'ppv' ? `
            <div class="price-wrap">
              <span class="currency">$</span>
              <input class="inp" type="number" inputmode="decimal" min="5" max="100" step="0.01" placeholder="Set a price from $5 to $100" value="${esc(d.price)}" data-input="comp-price-custom" aria-label="PPV price in USD">
            </div>
            <div class="price-quick">${[5, 9, 14, 22, 50].map((v) => `<button type="button" data-action="comp-price" data-price="${v}">$${v}</button>`).join('')}</div>` : ''}
        </div>
        <p class="hint">${composerHint(d.type)}</p>
        <p class="inline-msg err" id="comp-msg" role="alert" style="display:none;margin-top:0"></p>
      </div>`;
    const author = activeCreator();
    return modalShell({
      icon: I.plus, iconCls: 'gold', title: 'New post', kicker: `Publishing as ${esc(author.name)} · @${esc(author.handle)}`, body, cls: 'wide',
      foot: `<button class="btn secondary" type="button" data-action="close-modal">Cancel</button><button class="btn primary" style="flex:1" type="button" data-action="comp-publish">${I.plus} ${publishLabel}</button>`,
    });
  }

  function postModalHtml() {
    const post = postById(modal.postId);
    if (!post) return '';
    const c = creatorById(post.creator);
    return `
      <div class="modal-backdrop" data-action="modal-backdrop">
        <div class="modal post-modal" role="dialog" aria-modal="true" aria-label="Post by @${esc(c.handle)}">
          <div class="modal-head">
            <span class="mh-ico">${I.layers}</span>
            <div class="modal-title-wrap"><h3 class="modal-title">Post by ${esc(c.name)}</h3><div class="modal-kicker">@${esc(c.handle)} · ${timeAgo(post.createdAt)} · ${post.type === 'ppv' ? 'Pay-per-view' : post.type === 'sub' ? 'Subscribers only' : 'Free'}</div></div>
            <button class="modal-close" type="button" data-action="close-modal" aria-label="Close">${I.x}</button>
          </div>
          <div class="modal-body">${postCard(post)}</div>
        </div>
      </div>`;
  }

  function renderModal() {
    const root = $('#modal-root');
    if (!modal) {
      root.innerHTML = '';
      document.body.classList.remove('modal-open');
      return;
    }
    let html = '';
    if (modal.type === 'checkout') html = checkout ? checkoutModalHtml() : '';
    else if (modal.type === 'tip') html = tipModalHtml();
    else if (modal.type === 'composer') html = composerModalHtml();
    else if (modal.type === 'post') html = postModalHtml();
    root.innerHTML = html;
    document.body.classList.add('modal-open');
  }

  /* ---------------- modal open/close helpers ---------------- */
  function closeModal(force = false) {
    if (checkout && checkout.step === 'processing' && !force) return;
    if (modal && modal.type === 'checkout') checkout = null;
    modal = null;
    renderModal();
  }

  function openCheckout(co) {
    checkout = { ...co, step: 'form' };
    modal = { type: 'checkout' };
    renderModal();
  }

  function openTip(creatorId, postId) {
    if (!creatorById(creatorId)) return;
    tipDraft = { creatorId, postId: postId || null, preset: 10, custom: '', note: '' };
    modal = { type: 'tip' };
    renderModal();
  }

  function openComposer() {
    if (state.role !== 'creator') { toast('Publishing is enabled for creator accounts — pick Creator · Maya, Lena or Rio in “Viewing as” first.', 'gold'); return; }
    composerDraft = { caption: '', sel: [], type: 'free', price: '14' };
    modal = { type: 'composer' };
    renderModal();
  }

  function openPost(postId) {
    if (!postById(postId)) return;
    modal = { type: 'post', postId };
    renderModal();
  }

  /* ---------------- checkout flow ---------------- */
  function payCheckout() {
    if (!checkout || checkout.step !== 'form') return;
    checkout.step = 'processing';
    renderModal();
    paymentTimer = setTimeout(() => {
      if (!checkout || checkout.step !== 'processing') return;
      completeCheckout();
    }, 950);
  }

  function completeCheckout() {
    const co = checkout;
    const me = persona();
    const now = Date.now();
    if (co.kind === 'sub') state.subs[co.creatorId] = true;
    if (co.kind === 'ppv') {
      state.unlocks[co.postId] = true; state.justUnlockedPost = co.postId; state.expandedComments[co.postId] = true;
      setTimeout(() => { if (state.justUnlockedPost === co.postId) state.justUnlockedPost = null; }, 2200);
    }
    state.transactions.push({
      id: uid('tx'),
      type: co.kind === 'sub' ? 'subscription' : co.kind === 'ppv' ? 'ppv' : 'tip',
      creatorId: co.creatorId, user: me.name, amount: co.amount, ts: now, postId: co.postId || null, note: co.note || '',
    });
    if (co.kind === 'tip' && co.postId) {
      const post = postById(co.postId);
      if (post) post.tips.unshift({ user: me.name, amount: co.amount, note: co.note || '', ts: now, isViewer: true });
    }
    if (co.kind === 'tip' && !co.postId) state.tipThanks = co.creatorId;
    co.step = 'success';
    co.receiptId = 'mock_' + Math.random().toString(36).slice(2, 10).toUpperCase();
    co.dateLabel = new Date(now).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    render();
    renderModal();
  }

  /* ------------------------------------------------------------------------
     Toasts
     ------------------------------------------------------------------------ */
  function toast(msg, tone = 'rose') {
    const root = $('#toast-root');
    const el = document.createElement('div');
    el.className = `toast ${tone}`;
    el.innerHTML = `<span class="t-dot"></span><span></span>`;
    el.lastElementChild.textContent = msg;
    root.appendChild(el);
    while (root.children.length > 2) root.firstElementChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 3600);
  }

  /* ------------------------------------------------------------------------
     Top bar + dev location bar
     ------------------------------------------------------------------------ */
  function syncTopbar() {
    $$('#main-tabs .tab').forEach((t) => {
      const v = t.dataset.view;
      const active = v === state.view || (v === 'feed' && state.view === 'profile');
      t.classList.toggle('active', active);
      t.setAttribute('aria-current', active ? 'page' : 'false');
    });
    const rs = $('#role-select');
    const roleValue = state.role === 'creator' ? 'creator:' + state.actor : state.role;
    if (rs && rs.value !== roleValue) rs.value = roleValue;
  }

  function fillDevCountry() {
    $('#dev-country').innerHTML = COUNTRY_CODES.map((cc) => `<option value="${cc}">${esc(GEO[cc].name)}</option>`).join('');
  }
  function fillDevRegion() {
    const regions = Object.keys(GEO[devDraft.country].regions);
    $('#dev-region').innerHTML = regions.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join('');
    if (!regions.includes(devDraft.region)) devDraft.region = regions[0];
  }
  function fillDevCity() {
    const cities = GEO[devDraft.country].regions[devDraft.region] || [];
    $('#dev-city').innerHTML = cities.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    if (!cities.includes(devDraft.city)) devDraft.city = cities[0] || '';
  }
  function setDevSelects() {
    $('#dev-country').value = devDraft.country;
    fillDevRegion();
    $('#dev-region').value = devDraft.region;
    fillDevCity();
    $('#dev-city').value = devDraft.city;
  }
  function syncDevbar() {
    const label = locLabel();
    $('#dev-detected').innerHTML = `${I.pinLoc} Detected: <b>${esc(label)}</b>`;
    $('#dev-detected-compact').textContent = locCompact();
    const key = locKey(state.location);
    $$('#devbar .preset').forEach((b) => b.classList.toggle('active', locKey(PRESETS[b.dataset.preset]) === key));
    if (!state.location.region) { /* country-only not used in the spoofer */ }
  }
  function applyLocation(loc, announce = true) {
    devDraft = { ...loc };
    state.location = { ...loc };
    setDevSelects();
    render();
    if (announce) toast(`Location spoofed → ${locLabel()}. Creator geo-blocks re-evaluated.`, 'gold');
  }

  /* ------------------------------------------------------------------------
     Main render
     ------------------------------------------------------------------------ */
  function render() {
    syncTopbar();
    const app = $('#app');
    if (state.view === 'feed') app.innerHTML = viewFeed();
    else if (state.view === 'profile') app.innerHTML = viewProfile();
    else if (state.view === 'studio') app.innerHTML = viewStudio();
    else if (state.view === 'admin') app.innerHTML = viewAdmin();
    else app.innerHTML = viewFeed();
    if (modal && modal.type === 'post') renderModal();
    syncDevbar();
  }

  function go(view, opts = {}) {
    if (checkout && checkout.step === 'processing') { toast('Hold on — the mock gateway is still processing.', 'gold'); return; }
    closeModal(true);
    state.view = view;
    if (view === 'profile') state.profileId = opts.profileId;
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ------------------------------------------------------------------------
     Actions (click)
     ------------------------------------------------------------------------ */
  function postIdFrom(el) { return el.dataset.post; }

  function toggleLike(postId) {
    const post = postById(postId);
    if (!post) return;
    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;
  }

  function burstHeart(postId) {
    const scope = modal && modal.type === 'post' ? $('#modal-root') : document;
    const card = scope.querySelector(`[data-post-card="${postId}"] .post-media`);
    if (!card) return;
    const old = card.querySelector('.heart-burst');
    if (old) old.remove();
    const b = document.createElement('div');
    b.className = 'heart-burst';
    b.innerHTML = I.heart;
    card.appendChild(b);
    setTimeout(() => b.remove(), 900);
  }

  function setInlineMsg(id, text, kind = 'err') {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = 'inline-msg ' + kind;
    el.style.display = text ? 'block' : 'none';
    el.style.marginTop = '0';
  }

  function addBlock(scope, kind) {
    const target = scope === 'global' ? state.globalBlocks : activeCreator().blocks;
    let key = '', label = '';
    if (kind === 'countries') {
      const sel = document.querySelector(`[data-geo="country"][data-scope="${scope}"]`);
      key = sel ? sel.value : '';
      label = GEO[key] ? GEO[key].name : key;
    } else if (kind === 'regions') {
      const cs = document.querySelector(`[data-geo="region-country"][data-scope="${scope}"]`);
      const rs = document.querySelector(`[data-geo="region-region"][data-scope="${scope}"]`);
      if (!cs || !rs || !rs.value) return;
      key = `${cs.value}|${rs.value}`;
      label = `${rs.value}, ${GEO[cs.value].name}`;
    } else {
      const input = document.querySelector(`[data-geo="city-input"][data-scope="${scope}"]`);
      const val = input ? input.value.trim().toLowerCase() : '';
      if (!val) { toast('Type a city and pick it from the suggestions first.', 'gold'); return; }
      const opt = CITY_OPTIONS.find((o) => o.label.toLowerCase() === val || o.key.toLowerCase() === val);
      if (!opt) { toast('City not found — choose one of the suggestions (e.g. Miami, Tokyo, Berlin).', 'gold'); return; }
      key = opt.key; label = opt.label;
    }
    if (!key) return;
    if (target[kind].includes(key)) { toast('That rule is already on the list.', 'gold'); return; }
    target[kind].push(key);
    render();
    const ownerTag = scope === 'global' ? 'global' : '@' + activeCreator().handle + '’s';
    toast(`${label} added to ${ownerTag} ${kind === 'countries' ? 'country' : kind === 'regions' ? 'state/province' : 'city'} blocklist.`, 'gold');
  }

  function removeBlock(scope, kind, value) {
    const target = scope === 'global' ? state.globalBlocks : activeCreator().blocks;
    target[kind] = target[kind].filter((k) => k !== value);
    render();
    toast('Geo-block rule removed. Access re-evaluated for your current location.', 'violet');
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;

    switch (action) {
      /* ---------- navigation ---------- */
      case 'goto': go(el.dataset.view); break;
      case 'back-feed': go('feed'); break;
      case 'open-profile': go('profile', { profileId: el.dataset.creator }); break;
      case 'modal-backdrop': if (e.target === el) closeModal(); break;
      case 'close-modal': closeModal(); break;
      case 'open-devbar': {
        const bar = $('#devbar');
        bar.classList.add('open');
        const head = bar.querySelector('.dev-head');
        if (head) head.setAttribute('aria-expanded', 'true');
        toast('Dev location bar opened. Pick a country, state or city to spoof the visitor location.', 'gold');
        break;
      }
      case 'toggle-devbar': {
        const bar = $('#devbar');
        bar.classList.toggle('open');
        el.setAttribute('aria-expanded', bar.classList.contains('open') ? 'true' : 'false');
        break;
      }
      case 'apply-location': {
        state.location = { ...devDraft };
        render();
        toast(`Location applied → ${locLabel()}. Geo rules re-evaluated.`, 'gold');
        break;
      }
      case 'preset': {
        const p = PRESETS[el.dataset.preset];
        if (p) applyLocation(p);
        break;
      }
      case 'reset-demo': {
        clearTimeout(paymentTimer);
        state = freshState();
        modal = null; checkout = null; tipDraft = null; composerDraft = null;
        devDraft = { ...DEFAULT_LOCATION };
        renderModal();
        setDevSelects();
        render();
        window.scrollTo({ top: 0 });
        toast('Demo reset — Subscriber · Ava in London, with Maya, Lena and Rio back to their seed accounts, posts, geo-blocks and payouts.', 'violet');
        break;
      }
      case 'switch-role': {
        state.role = el.dataset.role;
        if (el.dataset.creator && creatorById(el.dataset.creator)) state.actor = el.dataset.creator;
        if (state.role === 'creator' && !creatorById(state.actor)) state.actor = 'maya';
        render();
        const who = persona();
        toast(`Now browsing as ${who.name} · ${who.roleName}. ${state.role === 'sub' ? 'Ava’s subscriptions and unlocks are active.' : state.role === 'creator' ? `${who.name}’s Studio, posts, geo-block list and wallet are active.` : 'Operator tools are unlocked.'}`, 'violet');
        break;
      }
      case 'switch-creator': {
        const id = el.dataset.creator;
        if (!creatorById(id)) break;
        state.actor = id;
        state.role = 'creator';
        render();
        const who = persona();
        toast(`Creator switched → ${who.name} · @${who.handle}. Studio, composer, geo-blocks and payouts now belong to ${who.name.split(' ')[0]}.`, 'violet');
        break;
      }

      /* ---------- feed ---------- */
      case 'feed-tab': {
        state.feedTab = el.dataset.tab;
        render();
        window.scrollTo({ top: 0 });
        break;
      }
      case 'follow': {
        const id = el.dataset.creator;
        state.follows[id] = !state.follows[id];
        const c = creatorById(id);
        toast(state.follows[id] ? `Following @${c.handle} — their new posts show up in Following.` : `Unfollowed @${c.handle}.`);
        render();
        break;
      }
      case 'like': {
        toggleLike(postIdFrom(el));
        render();
        if (postById(postIdFrom(el)).liked) burstHeart(postIdFrom(el));
        break;
      }
      case 'carousel': {
        const post = postById(postIdFrom(el));
        if (!post || post.media.length < 2) break;
        const dir = Number(el.dataset.dir) || 1;
        state.carousel[post.id] = ((state.carousel[post.id] || 0) + dir + post.media.length) % post.media.length;
        state.playingVideo[post.id] = false;
        render();
        break;
      }
      case 'media-tap': {
        const post = postById(postIdFrom(el));
        if (!post) break;
        const item = post.media[clamp(state.carousel[post.id] || 0, 0, post.media.length - 1)];
        if (item.kind === 'video') {
          state.playingVideo[post.id] = !state.playingVideo[post.id];
          render();
        }
        break;
      }
      case 'focus-comment': {
        const pid = postIdFrom(el);
        const scope = modal && modal.type === 'post' ? $('#modal-root') : document;
        const input = scope.querySelector(`.comment-input[data-post="${pid}"]`);
        if (input) { input.scrollIntoView({ block: 'center', behavior: 'smooth' }); input.focus({ preventScroll: true }); }
        break;
      }
      case 'toggle-comments': {
        const pid = postIdFrom(el);
        state.expandedComments[pid] = !state.expandedComments[pid];
        render();
        break;
      }
      case 'reply': {
        state.replyingTo[el.dataset.post] = { id: el.dataset.comment, handle: el.dataset.handle };
        render();
        const scope = modal && modal.type === 'post' ? $('#modal-root') : document;
        const input = scope.querySelector(`.comment-input[data-post="${el.dataset.post}"]`);
        if (input) { input.focus(); input.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
        break;
      }
      case 'cancel-reply': {
        delete state.replyingTo[el.dataset.post];
        render();
        break;
      }
      case 'pin': {
        const post = postById(el.dataset.post);
        const c = post ? post.comments.find((x) => x.id === el.dataset.comment) : null;
        if (c) { c.pinned = !c.pinned; toast(c.pinned ? 'Comment pinned to the top of this post.' : 'Comment unpinned.', 'violet'); render(); }
        break;
      }
      case 'delete-comment': {
        const post = postById(el.dataset.post);
        if (post) { post.comments = post.comments.filter((x) => x.id !== el.dataset.comment); toast('Comment deleted from your post.'); render(); }
        break;
      }
      case 'share': {
        const url = typeof location !== 'undefined' ? location.href.split('#')[0] : '';
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(() => {});
        toast('Link copied to your clipboard — share away! (Demo: nothing is uploaded.)', 'violet');
        break;
      }
      case 'jump-locked': {
        const target = document.querySelector('.post-card.locked');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target.classList.add('just-unlocked');
          setTimeout(() => target.classList.remove('just-unlocked'), 1600);
        } else {
          toast('No locked posts on this tab right now — open Explore or subscribe/unsubscribe to see the paywall.', 'gold');
        }
        break;
      }
      case 'story-add': toast('Story uploads aren’t part of this static demo — but the composer (as Maya) is.', 'gold'); break;
      case 'highlight': toast(`Highlight “${el.dataset.label}” — 6 stories, 4 photos, 1 video (simulated).`, 'violet'); break;

      /* ---------- purchases ---------- */
      case 'subscribe': {
        if (state.role !== 'sub') { toast('Purchases run as the Subscriber demo — switch “Viewing as” to Ava Chen first.', 'gold'); break; }
        const c = creatorById(el.dataset.creator);
        if (!c || state.subs[c.id]) break;
        openCheckout({ kind: 'sub', creatorId: c.id, postId: null, amount: c.price });
        break;
      }
      case 'unlock-ppv': {
        if (state.role !== 'sub') { toast('Purchases run as the Subscriber demo — switch “Viewing as” to Ava Chen first.', 'gold'); break; }
        const post = postById(el.dataset.post);
        if (!post || state.unlocks[post.id]) break;
        openCheckout({ kind: 'ppv', creatorId: post.creator, postId: post.id, amount: post.price });
        break;
      }
      case 'manage-sub': {
        const c = creatorById(el.dataset.creator);
        toast(`You’re subscribed to @${c.handle} at ${money(c.price)}/mo. In this demo it renews instantly — tap Reset to start over.`, 'green');
        break;
      }
      case 'checkout-pay': payCheckout(); break;
      case 'checkout-done': {
        closeModal(true);
        if (state.view === 'feed') {
          const target = (state.justUnlockedPost && document.querySelector(`[data-post-card="${state.justUnlockedPost}"]`)) || document.querySelector('.post-card.locked') || document.querySelector('.post-card');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        break;
      }

      /* ---------- tips ---------- */
      case 'tip': openTip(el.dataset.creator, el.dataset.post || null); break;
      case 'tip-amount': {
        tipDraft.preset = Number(el.dataset.amount);
        tipDraft.custom = '';
        renderModal();
        break;
      }
      case 'tip-continue': {
        const amount = tipDraft.preset || Number(tipDraft.custom);
        if (!amount || !isFinite(amount) || amount < 1 || amount > 500) {
          tipDraft.preset = null;
          renderModal();
          const msg = document.getElementById('tip-msg');
          if (msg) { msg.textContent = 'Enter a tip amount between $1 and $500 (presets are $5, $10, $25 or $50).'; msg.style.display = 'block'; }
          break;
        }
        const rounded = round2(amount);
        const note = (tipDraft.note || '').trim();
        openCheckout({ kind: 'tip', creatorId: tipDraft.creatorId, postId: tipDraft.postId, amount: rounded, note });
        break;
      }

      /* ---------- composer ---------- */
      case 'open-composer': openComposer(); break;
      case 'comp-media': {
        const key = el.dataset.key;
        const i = composerDraft.sel.indexOf(key);
        if (i >= 0) composerDraft.sel.splice(i, 1);
        else if (composerDraft.sel.length >= 6) { toast('You can attach up to 6 media items per post.', 'gold'); break; }
        else composerDraft.sel.push(key);
        renderModal();
        break;
      }
      case 'comp-type': {
        composerDraft.type = el.dataset.type;
        renderModal();
        break;
      }
      case 'comp-price': {
        composerDraft.price = el.dataset.price;
        renderModal();
        break;
      }
      case 'comp-publish': publishPost(); break;

      /* ---------- profile tile ---------- */
      case 'open-post': openPost(el.dataset.post); break;

      /* ---------- studio / admin tabs ---------- */
      case 'studio-tab': {
        const t = el.dataset.tab;
        state.studioTab = t;
        if (t === 'payouts' && state.studioTab === 'payouts') { /* noop */ }
        render();
        break;
      }
      case 'admin-tab': {
        state.adminTab = el.dataset.tab;
        render();
        break;
      }

      /* ---------- geo editor ---------- */
      case 'add-block': addBlock(el.dataset.scope, el.dataset.kind); break;
      case 'remove-block': removeBlock(el.dataset.scope, el.dataset.kind, el.dataset.value); break;

      /* ---------- admin: verification + roster ---------- */
      case 'app-approve': {
        const id = el.dataset.id;
        state.creatorAdmin[id].status = 'active';
        state.creatorAdmin[id].featured = false;
        render();
        toast(`@${APPLICANTS[id].handle} approved — creator account is live and verified.`, 'green');
        break;
      }
      case 'app-reject': {
        const id = el.dataset.id;
        state.creatorAdmin[id].status = 'rejected';
        render();
        toast(`@${APPLICANTS[id].handle}’s application was rejected. They can re-apply with updated documents.`, 'gold');
        break;
      }
      case 'toggle-feature': {
        const id = el.dataset.id;
        const v = state.creatorAdmin[id];
        v.featured = !v.featured;
        render();
        const base = creatorById(id); const a = APPLICANTS[id];
        toast(`${v.featured ? 'Featured' : 'Unfeatured'} @${base ? base.handle : a.handle}.`, 'violet');
        break;
      }
      case 'toggle-suspend': {
        const id = el.dataset.id;
        const v = state.creatorAdmin[id];
        const base = creatorById(id); const a = APPLICANTS[id];
        const handle = base ? base.handle : a.handle;
        if (v.status === 'active') {
          v.status = 'suspended'; v.featured = false;
          render();
          toast(`@${handle} suspended — profile and posts are hidden from the feed and direct links.`, 'rose');
        } else {
          v.status = 'active';
          render();
          toast(`@${handle} reinstated — content is visible again where geo rules allow.`, 'green');
        }
        break;
      }

      /* ---------- admin: moderation ---------- */
      case 'report-dismiss': {
        const r = state.reports.find((x) => x.id === el.dataset.id);
        if (r && r.status === 'Open') { r.status = 'Dismissed'; render(); toast('Report dismissed — no action taken.', 'violet'); }
        break;
      }
      case 'report-remove': {
        const r = state.reports.find((x) => x.id === el.dataset.id);
        if (!r || r.status !== 'Open') break;
        const base = creatorById(r.creatorId); const a = APPLICANTS[r.creatorId];
        const handle = base ? base.handle : (a ? a.handle : r.creatorId);
        if (r.targetType === 'post') {
          const post = postById(r.postId);
          if (post) post.removed = true;
        } else if (r.targetType === 'comment') {
          const post = postById(r.postId);
          if (post) post.comments = post.comments.filter((c) => c.id !== r.commentId);
        }
        r.status = 'Removed';
        state.creatorAdmin[r.creatorId].strikes += 1;
        render();
        toast(`Content removed and strike issued to @${handle}. ${state.creatorAdmin[r.creatorId].strikes} strike(s) on record.`, 'rose');
        break;
      }

      /* ---------- admin: payouts + commission ---------- */
      case 'payout-approve': {
        const p = state.payouts.find((x) => x.id === el.dataset.id);
        if (p && p.status === 'Pending') { p.status = 'Approved'; render(); toast(`${p.id} approved for ${money(p.amount)} — mark it paid once the transfer clears.`, 'green'); }
        break;
      }
      case 'payout-reject': {
        const p = state.payouts.find((x) => x.id === el.dataset.id);
        if (p && p.status === 'Pending') { p.status = 'Rejected'; render(); toast(`${p.id} rejected — ${money(p.amount)} returned to the creator’s available balance.`, 'rose'); }
        break;
      }
      case 'payout-paid': {
        const p = state.payouts.find((x) => x.id === el.dataset.id);
        if (p && p.status === 'Approved') { p.status = 'Paid'; render(); toast(`${p.id} marked paid — ${money(p.amount)} sent.`, 'green'); }
        break;
      }
      case 'save-commission': {
        const range = document.getElementById('commission-range');
        const val = clamp(Math.round(Number(range ? range.value : state.commission)), 5, 40);
        state.commission = val;
        render();
        toast(`Platform commission saved at ${val}%. Every creator net and fee recalculated.`, 'gold');
        break;
      }

      default: break;
    }
  });

  /* ------------------------------------------------------------------------
     Composer publish
     ------------------------------------------------------------------------ */
  function publishPost() {
    if (!composerDraft) return;
    const d = composerDraft;
    const caption = d.caption.trim();
    const msgs = [];
    if (!d.sel.length) msgs.push('Add at least one photo or video.');
    if (!caption) msgs.push('Write a caption so subscribers know what they’re unlocking.');
    let price = null;
    if (d.type === 'ppv') {
      price = round2(Number(d.price));
      if (!isFinite(price) || price < 5 || price > 100) msgs.push('Set a pay-per-view price between $5.00 and $100.00.');
    }
    if (msgs.length) {
      const el = document.getElementById('comp-msg');
      if (el) { el.textContent = msgs.join(' '); el.style.display = 'block'; }
      return;
    }
    const actor = activeCreator();
    const post = {
      id: uid('p'), creator: actor.id, type: d.type, price, isNew: true, pinned: false, removed: false,
      media: d.sel.map((key) => { const m = MEDIA_LIBRARY.find((x) => x.key === key); return m.kind === 'video' ? { src: m.src, kind: 'video', dur: m.dur } : { src: m.src, kind: 'image' }; }),
      caption, likes: 0, liked: false, comments: [], tips: [], views: 0, createdAt: Date.now(),
    };
    state.posts.push(post);
    state.follows[actor.id] = true; // make sure the author's new post shows in the demo Following feed
    state.expandedComments[post.id] = true;
    state.feedTab = 'following';
    state.studioTab = 'overview';
    modal = null; composerDraft = null;
    if (state.view !== 'feed') { state.view = 'feed'; state.profileId = null; window.scrollTo({ top: 0 }); }
    renderModal();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const label = d.type === 'sub' ? `Subscribers-only (${money(actor.price)}/mo)` : d.type === 'ppv' ? `PPV · ${money(price)}` : 'Free';
    toast(`Published as ${actor.name} · ${label}. It’s live at the top of Following — switch to Subscriber to see its paywall, or open ${actor.name.split(' ')[0]}’s profile to see it on the grid.`, 'green');
  }

  /* ------------------------------------------------------------------------
     Events: submit / change / input / keydown / dblclick
     ------------------------------------------------------------------------ */
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.form;

    if (kind === 'comment') {
      const post = postById(form.dataset.post);
      const input = form.querySelector('input[name="comment"]');
      const text = input ? input.value.trim() : '';
      if (!post || !text) { if (input) input.focus(); return; }
      const me = persona();
      const entry = { id: uid('c'), user: me.name, handle: me.handle, hue: hueFor(me.name), text, ts: Date.now(), time: '', replies: [], isCreator: state.role === 'creator', pinned: false };
      const reply = state.replyingTo[post.id];
      if (reply) {
        const top = post.comments.find((c) => c.id === reply.id || (c.replies || []).some((r) => r.id === reply.id));
        if (top) top.replies = [...(top.replies || []), { ...entry, text: `@${reply.handle} ${text}`, ts: Date.now(), replies: [] }];
        else post.comments.push(entry);
        delete state.replyingTo[post.id];
      } else {
        post.comments.push(entry);
      }
      state.expandedComments[post.id] = true;
      render();
      const scope = modal && modal.type === 'post' ? $('#modal-root') : document;
      const again = scope.querySelector(`.comment-input[data-post="${post.id}"]`);
      if (again) again.focus({ preventScroll: true });
      return;
    }

    if (kind === 'payout-request') {
      const method = form.querySelector('[name="method"]').value;
      const details = form.querySelector('[name="details"]').value.trim();
      const amountRaw = form.querySelector('[name="amount"]').value;
      const amount = round2(Number(amountRaw));
      const cid = state.actor;
      const c = creatorById(cid);
      const s = creatorStats(cid);
      const fail = (text) => setInlineMsg('payout-msg', text, 'err');
      if (!isFinite(amount) || amount < 20) { fail('Minimum payout is $20.00.'); return; }
      if (amount > s.available + 0.004) { fail(`That’s more than ${c.name}’s available balance (${money(s.available)}). Lower the amount or wait for pending requests to clear.`); return; }
      if (details.length < 4) { fail('Add payout details — a bank account ending, or your Paxum email.'); return; }
      const masked = details.includes('@') ? details : '•••• ' + details.replace(/\s+/g, '').slice(-4);
      const n = Math.max(...state.payouts.map((p) => Number(String(p.id).replace(/\D/g, '')) || 1042)) + 1;
      state.payouts.unshift({ id: 'PO-' + n, creatorId: cid, amount, method, details: masked, status: 'Pending', date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) });
      render();
      toast(`Payout request PO-${n} for ${money(amount)} submitted from ${c.name}’s wallet via ${METHOD_LABEL[method]}. Approve it in Admin → Financials & payouts.`, 'gold');
      return;
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;

    if (t.id === 'role-select') {
      const v = t.value;
      if (v.indexOf('creator:') === 0) {
        state.role = 'creator';
        const id = v.split(':')[1];
        state.actor = creatorById(id) ? id : 'maya';
      } else {
        state.role = v;
        if (state.role === 'creator' && !creatorById(state.actor)) state.actor = 'maya';
      }
      render();
      const who = persona();
      toast(`Now browsing as ${who.name} · ${who.roleName}. ${state.role === 'sub' ? 'Ava’s subscriptions and unlocks are active.' : state.role === 'creator' ? `${who.name}’s Studio, posts, geo-block list and wallet are active.` : 'Operator tools are unlocked.'}`, 'violet');
      return;
    }

    if (t.id === 'dev-country') {
      devDraft.country = t.value;
      devDraft.region = Object.keys(GEO[devDraft.country].regions)[0];
      devDraft.city = GEO[devDraft.country].regions[devDraft.region][0];
      applyLocation(devDraft);
      return;
    }
    if (t.id === 'dev-region') {
      devDraft.region = t.value;
      devDraft.city = (GEO[devDraft.country].regions[devDraft.region] || [''])[0];
      applyLocation(devDraft);
      return;
    }
    if (t.id === 'dev-city') {
      devDraft.city = t.value;
      applyLocation(devDraft);
      return;
    }

    if (t.dataset && t.dataset.geo === 'region-country') {
      // inline onchange rebuilds the region options
      return;
    }
  });

  document.addEventListener('input', (e) => {
    const t = e.target;

    if (t.id === 'commission-range') {
      const out = document.getElementById('commission-val');
      if (out) out.textContent = `${t.value}%`;
      return;
    }

    if (t.dataset.input === 'tip-custom' && tipDraft) {
      tipDraft.custom = t.value;
      tipDraft.preset = null;
      $$('#modal-root .amount-chip').forEach((b) => b.classList.remove('active'));
      const btn = document.getElementById('tip-continue');
      const amt = Number(t.value);
      if (btn) btn.innerHTML = `${I.coin} Continue${amt > 0 ? ' — ' + money(amt) : ''}`;
      const msg = document.getElementById('tip-msg');
      if (msg) msg.style.display = 'none';
      return;
    }
    if (t.dataset.input === 'tip-note' && tipDraft) {
      tipDraft.note = t.value;
      return;
    }

    if (t.dataset.input === 'comp-caption' && composerDraft) {
      composerDraft.caption = t.value;
      const c = document.getElementById('comp-count-chars');
      if (c) c.textContent = `${t.value.length}/280`;
      const m = document.getElementById('comp-msg');
      if (m) m.style.display = 'none';
      return;
    }
    if (t.dataset.input === 'comp-price-custom' && composerDraft) {
      composerDraft.price = t.value;
      const m = document.getElementById('comp-msg');
      if (m) m.style.display = 'none';
      return;
    }
  });

  document.addEventListener('dblclick', (e) => {
    const media = e.target.closest('.post-media[data-post]');
    if (!media || media.classList.contains('locked')) return;
    const post = postById(media.dataset.post);
    if (!post) return;
    if (!post.liked) {
      toggleLike(post.id);
      render();
    }
    burstHeart(post.id);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal) closeModal();
  });

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    const rs = $('#role-select');
    if (rs) {
      rs.innerHTML = `
        <option value="sub">Subscriber · Ava</option>
        <optgroup label="Creator accounts">
          ${CREATORS.map((c) => `<option value="creator:${c.id}">Creator · ${esc(c.name)}</option>`).join('')}
        </optgroup>
        <option value="admin">Admin · Operator</option>`;
      rs.value = 'sub';
    }
    fillDevCountry();
    state = freshState();
    devDraft = { ...state.location };
    setDevSelects();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
