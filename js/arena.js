/**
 * arena.js
 * Are.na API client
 * Base URL: https://api.are.na/v2/
 */

const ARENA_BASE_URL = 'https://api.are.na/v2';

/**
 * Build request headers. Includes Authorization header when an
 * access token is provided (required for private channels).
 *
 * @param {string|null} accessToken - Optional OAuth bearer token
 * @returns {Headers}
 */
function buildHeaders(accessToken = null) {
  const headers = new Headers({
    'Content-Type': 'application/json',
  });
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return headers;
}

/**
 * Generic fetch wrapper that throws on non-OK responses.
 *
 * @param {string} url
 * @param {string|null} accessToken
 * @returns {Promise<object>}
 */
async function apiFetch(url, accessToken = null) {
  const response = await fetch(url, { headers: buildHeaders(accessToken) });
  if (!response.ok) {
    throw new Error(`Are.na API error ${response.status}: ${response.statusText} — ${url}`);
  }
  return response.json();
}

/**
 * Fetch metadata for an Are.na channel (does not include full contents).
 *
 * @param {string} slug - Channel slug or numeric ID
 * @param {string|null} accessToken
 * @returns {Promise<object>} Channel object
 */
export async function getChannel(slug, accessToken = null) {
  const url = `${ARENA_BASE_URL}/channels/${encodeURIComponent(slug)}`;
  return apiFetch(url, accessToken);
}

/**
 * Fetch all blocks (contents) in an Are.na channel, handling pagination
 * automatically so the full collection is always returned.
 *
 * @param {string} slug - Channel slug or numeric ID
 * @param {object} [options]
 * @param {number} [options.per=100]       - Items per page (max 100)
 * @param {number} [options.page=1]        - Starting page
 * @param {boolean} [options.fetchAll=true] - Whether to auto-paginate
 * @param {string|null} [options.accessToken]
 * @returns {Promise<object[]>} Array of block objects
 */
export async function getChannelContents(slug, options = {}) {
  const {
    per = 100,
    page = 1,
    fetchAll = true,
    accessToken = null,
  } = options;

  const firstPageUrl = `${ARENA_BASE_URL}/channels/${encodeURIComponent(slug)}/contents?page=${page}&per=${per}`;
  const data = await apiFetch(firstPageUrl, accessToken);

  let contents = data.contents ?? [];

  if (fetchAll) {
    const totalPages = Math.ceil((data.length ?? contents.length) / per);
    const remainingPages = [];
    for (let p = page + 1; p <= totalPages; p++) {
      remainingPages.push(p);
    }

    if (remainingPages.length > 0) {
      const requests = remainingPages.map((p) => {
        const url = `${ARENA_BASE_URL}/channels/${encodeURIComponent(slug)}/contents?page=${p}&per=${per}`;
        return apiFetch(url, accessToken).then((d) => d.contents ?? []);
      });
      const pages = await Promise.all(requests);
      pages.forEach((blocks) => {
        contents = contents.concat(blocks);
      });
    }
  }

  return contents;
}

/**
 * Fetch a single block by its numeric ID.
 *
 * @param {number|string} blockId
 * @param {string|null} accessToken
 * @returns {Promise<object>} Block object
 */
export async function getBlock(blockId, accessToken = null) {
  const url = `${ARENA_BASE_URL}/blocks/${encodeURIComponent(blockId)}`;
  return apiFetch(url, accessToken);
}

/**
 * Fetch public profile information for an Are.na user.
 *
 * @param {string} slug - Username slug
 * @param {string|null} accessToken
 * @returns {Promise<object>} User object
 */
export async function getUser(slug, accessToken = null) {
  const url = `${ARENA_BASE_URL}/users/${encodeURIComponent(slug)}`;
  return apiFetch(url, accessToken);
}

/**
 * Fetch all channels belonging to an Are.na user.
 *
 * @param {string} slug - Username slug
 * @param {object} [options]
 * @param {number} [options.per=100]
 * @param {number} [options.page=1]
 * @param {string|null} [options.accessToken]
 * @returns {Promise<object[]>} Array of channel objects
 */
export async function getUserChannels(slug, options = {}) {
  const { per = 100, page = 1, accessToken = null } = options;
  const url = `${ARENA_BASE_URL}/users/${encodeURIComponent(slug)}/channels?page=${page}&per=${per}`;
  const data = await apiFetch(url, accessToken);
  return data.channels ?? [];
}
