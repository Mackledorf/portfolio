/**
 * config.js
 * Portfolio configuration — update these values to point at your Are.na
 * channels before deploying.
 *
 * ARENA_ACCESS_TOKEN is only required for private channels.
 * Leave it as an empty string ("") for public channels.
 */

const CONFIG = {
  // ─── Identity ──────────────────────────────────────────────────────────────
  ownerName: 'Diego Julius Rios Highers',
  ownerTitle: 'Graphic Designer',
  ownerArenaSlug: '', // your Are.na username slug, e.g. "diego-rios"

  // ─── Are.na API ─────────────────────────────────────────────────────────────
  // Optional: set your Are.na OAuth token here if you use private channels.
  // Never commit a real token — use an environment variable injection or a
  // build step to replace this value at deploy time.
  arenaAccessToken: '',

  // ─── Channels ───────────────────────────────────────────────────────────────
  // Add one entry per Are.na channel you want displayed in the portfolio.
  // Each entry can have:
  //   slug     {string}  (required) The Are.na channel slug or numeric ID
  //   label    {string}  Human-readable section label shown on the page
  //   layout   {string}  "grid" | "list"  (default: "grid")
  channels: [
    {
      slug: 'your-channel-slug',
      label: 'Work',
      layout: 'grid',
    },
    // Add more channels here, for example:
    // {
    //   slug: 'another-channel',
    //   label: 'About',
    //   layout: 'list',
    // },
  ],
};

export default CONFIG;
