/**
 * config.js
 * Portfolio configuration — fill in every field marked TODO.
 *
 * ─── TODO checklist ──────────────────────────────────────────────────────────
 *   [ ] ownerName, ownerTitle, ownerArenaSlug
 *   [ ] email, instagramUrl, shopUrl
 *   [ ] socials[]   — one entry per external link in the sidebar
 *   [ ] featuresLinks[]  — press / "as featured in" links
 *   [ ] channels[]  — replace each `slug` with a real Are.na channel slug
 *   [ ] (optional) drop a logo/hero asset and reference it in index.html
 * ────────────────────────────────────────────────────────────────────────────
 */

const CONFIG = {
  // ─── Identity ──────────────────────────────────────────────────────────────
  ownerName: 'Your Name',
  ownerTitle: 'Your Title',
  ownerArenaSlug: 'diego-rios-ofaukch_piu', // your Are.na username slug, e.g. "your-name"

  // ─── Contact / external links ──────────────────────────────────────────────
  email: '',           // e.g. "hello@yourdomain.com"
  instagramUrl: '',    // e.g. "https://instagram.com/your_handle"
  shopUrl: '',         // e.g. Gumroad / Big Cartel / personal store

  // Secondary sidebar links (rendered under the primary nav).
  // Each entry: { label, url, external? }
  socials: [
    // { label: 'Case Studies', url: '#case-studies' },
    // { label: 'Photography',  url: '#' },
    // { label: 'Shop',         url: '', external: true },
  ],

  // "Features:" block in the sidebar — press, interviews, external articles.
  featuresLinks: [
    // { label: 'Publication Name', url: 'https://...' },
  ],

  // ─── Are.na API ─────────────────────────────────────────────────────────────
  // Optional: set your Are.na OAuth token here if you use private channels.
  // Never commit a real token — use an environment variable injection or a
  // build step to replace this value at deploy time.
  arenaAccessToken: '',

  // ─── Project Media ─────────────────────────────────────────────────────────
  // Project-level Are.na sources used to hydrate existing hand-built sections.
  // These do not activate the full dynamic channel renderer in js/main.js.
  projectMedia: [
    {
      id: 'designer-utk-ccdae',
      slug: 'ccdae',
      columns: 3,
      mobileColumns: 2,
      mobileBreakpoint: 980,
    },
    {
      id: 'designer-bylt-basics',
      slug: 'other-professional-work',
      imageLimit: 2,
      columns: 2,
      mobileColumns: 2,
      mobileBreakpoint: 980,
    },
    {
      id: 'designer-jukebox',
      slug: 'other-professional-work',
      imageOffset: 2,
      columns: 3,
      mobileColumns: 2,
      mobileBreakpoint: 980,
    },
    {
      id: 'creator-gmk-lychee',
      slug: 'keycap-design-cjouofmkrrs',
      imageLimit: 6,
      bannerImages: 1,
      columns: 3,
      mobileColumns: 2,
      mobileBreakpoint: 980,
    },
    {
      id: 'creator-kat-miami',
      slug: 'keycap-design-cjouofmkrrs',
      imageOffset: 6,
      imageLimit: 7,
      bannerImages: 1,
      columns: 3,
      mobileColumns: 2,
      mobileBreakpoint: 980,
    },
    {
      id: 'creator-kbm-blanks',
      slug: 'keycap-design-cjouofmkrrs',
      imageOffset: 13,
      imageLimit: 8,
      bannerImages: 1,
      columns: 3,
      mobileColumns: 2,
      mobileBreakpoint: 980,
    },
  ],

  // Student work keeps project writing local while media is sourced from this
  // shared Are.na channel, ordered by the project image counts below.
  studentWorkSlug: 'student-work-yszpwrswh-m',

  studentProjects: [
    {
      id: 'student-helvetica-type-specimen',
      title: 'Helvetica Type Specimen',
      year: 'Year TK',
      className: 'Class TK',
      brief: 'Design an 18 x 24 type specimen that studies Helvetica through hierarchy, scale, and typographic restraint.',
      process: 'The project centers on one primary poster, giving the specimen room to read as a complete 18 x 24 printed object.',
      slug: '',
      layout: 'poster-detail',
      expectedImages: 1,
      placeholderMedia: [
        { width: 18, height: 24, label: '18 x 24 poster' },
      ],
    },
    {
      id: 'student-postcard-typology',
      title: 'Postcard Typology',
      year: 'Year TK',
      className: 'Class TK',
      brief: 'Build a typology through postcard format, using one tight artifact to compare image, text, and system.',
      process: 'The layout starts with one image and automatically expands into a small detail strip if additional scans or mockups are added later.',
      slug: '',
      layout: 'single-artifact',
      expectedImages: 1,
      placeholderMedia: [
        { width: 5, height: 7, label: 'postcard typology' },
      ],
    },
    {
      id: 'student-museum-pamphlets',
      title: 'Museum Pamphlets',
      year: 'Year TK',
      className: 'Class TK',
      brief: 'Create a family of museum pamphlets that balances wayfinding, pacing, and printed-object clarity.',
      process: 'Six landscape images are grouped as three front/back pairs so each pamphlet reads as a complete object instead of a loose gallery.',
      slug: '',
      layout: 'pamphlet-pairs',
      expectedImages: 6,
      placeholderMedia: [
        { width: 16, height: 9, label: 'pamphlet 1 front' },
        { width: 16, height: 9, label: 'pamphlet 1 back' },
        { width: 16, height: 9, label: 'pamphlet 2 front' },
        { width: 16, height: 9, label: 'pamphlet 2 back' },
        { width: 16, height: 9, label: 'pamphlet 3 front' },
        { width: 16, height: 9, label: 'pamphlet 3 back' },
      ],
    },
    {
      id: 'student-new-york-city-postcards',
      title: 'New York City Postcards',
      year: 'Year TK',
      className: 'Class TK',
      brief: 'Develop a set of New York City postcards with a consistent visual system across individual landscape cards.',
      process: 'The first five images form the main postcard sequence; any additional mockups are separated into a supporting row.',
      slug: '',
      layout: 'postcard-series',
      expectedImages: 5,
      placeholderMedia: [
        { width: 16, height: 9, label: 'postcard 1' },
        { width: 16, height: 9, label: 'postcard 2' },
        { width: 16, height: 9, label: 'postcard 3' },
        { width: 16, height: 9, label: 'postcard 4' },
        { width: 16, height: 9, label: 'postcard 5' },
      ],
    },
    {
      id: 'student-hippie-staged-photography',
      title: 'Hippie Staged Photography',
      year: 'Year TK',
      className: 'Class TK',
      brief: 'Stage and direct a single photographic composition around character, styling, and atmosphere.',
      process: 'The project is treated as one large photographic feature so the image can carry the pacing without thumbnail clutter.',
      slug: '',
      layout: 'photo-feature',
      expectedImages: 1,
      placeholderMedia: [
        { width: 4, height: 5, label: 'staged photograph' },
      ],
    },
    {
      id: 'student-magazine-spread',
      title: 'Magazine Spread',
      year: 'Year TK',
      className: 'Class TK',
      brief: 'Design a tabloid magazine spread with emphasis on editorial pacing, image scale, and typographic hierarchy.',
      process: 'A single wide spread receives a wider media treatment inside the two-column system so the composition remains legible.',
      slug: '',
      layout: 'spread-focus',
      expectedImages: 1,
      placeholderMedia: [
        { width: 17, height: 11, label: 'tabloid spread' },
      ],
    },
  ],

  // ─── Channels ───────────────────────────────────────────────────────────────
  // One entry per Are.na channel you want displayed as a section.
  // Fields:
  //   slug        {string}  (required) Are.na channel slug or numeric ID
  //   id          {string}  Anchor id used by the sidebar nav (#id)
  //   label       {string}  Section heading
  //   description {string}  Small italic blurb under the heading (optional)
  //   layout      {string}  "spotlight" | "alternating" | "grid" | "list"
  //                          - spotlight:    first block large, rest alternating
  //                          - alternating:  full-width rows, alternating sides
  //                          - grid:         standard 3-col image grid
  //                          - list:         vertical text list
  channels: [
    {
      id: 'illustration-and-motion',
      slug: 'REPLACE_WITH_ARENA_SLUG',
      label: 'Illustration & Motion',
      description: '',
      layout: 'alternating',
    },
    {
      id: 'typography',
      slug: 'REPLACE_WITH_ARENA_SLUG',
      label: 'Typography',
      description: '',
      layout: 'alternating',
    },
    {
      id: 'three-dee',
      slug: 'REPLACE_WITH_ARENA_SLUG',
      label: 'Three Dee',
      description: '',
      layout: 'grid',
    },
    {
      id: 'case-studies',
      slug: 'REPLACE_WITH_ARENA_SLUG',
      label: 'Case Studies',
      description: '',
      layout: 'list',
    },
  ],
};

export default CONFIG;
