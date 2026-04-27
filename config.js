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
  ownerArenaSlug: '', // your Are.na username slug, e.g. "your-name"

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
      id: 'recent-work',
      slug: 'REPLACE_WITH_ARENA_SLUG',
      label: 'Recent Work',
      description: 'A short blurb about this section.',
      layout: 'spotlight',
    },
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
