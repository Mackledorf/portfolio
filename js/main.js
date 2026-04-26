/**
 * main.js
 * Bootstraps the portfolio by fetching content from Are.na and
 * rendering it into the page.
 *
 * Rendering is intentionally minimal — update index.html and
 * style.css to customise the visual presentation.
 */

import CONFIG from '../config.js';
import { getChannelContents } from './arena.js';

// ─── Entry point ─────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  populateIdentity();
  renderSections();
});

// ─── Identity ────────────────────────────────────────────────────────────────

function populateIdentity() {
  const nameEl = document.getElementById('owner-name');
  const titleEl = document.getElementById('owner-title');
  if (nameEl) nameEl.textContent = CONFIG.ownerName;
  if (titleEl) titleEl.textContent = CONFIG.ownerTitle;
  document.title = `${CONFIG.ownerName} — Portfolio`;
}

// ─── Section rendering ───────────────────────────────────────────────────────

async function renderSections() {
  const main = document.getElementById('portfolio');
  if (!main) return;

  for (const channelConfig of CONFIG.channels) {
    const section = createSectionSkeleton(channelConfig);
    main.appendChild(section);

    try {
      const blocks = await getChannelContents(channelConfig.slug, {
        accessToken: CONFIG.arenaAccessToken || null,
      });
      renderBlocks(section, blocks, channelConfig.layout ?? 'grid');
    } catch (err) {
      renderError(section, err);
    }
  }
}

/**
 * Create the section element with a heading and an empty content container.
 *
 * @param {object} channelConfig
 * @returns {HTMLElement}
 */
function createSectionSkeleton(channelConfig) {
  const section = document.createElement('section');
  section.className = `channel channel--${channelConfig.layout ?? 'grid'}`;
  section.dataset.slug = channelConfig.slug;

  const heading = document.createElement('h2');
  heading.className = 'channel__label';
  heading.textContent = channelConfig.label ?? channelConfig.slug;

  const loader = document.createElement('p');
  loader.className = 'channel__loader';
  loader.textContent = 'Loading…';

  section.appendChild(heading);
  section.appendChild(loader);

  return section;
}

/**
 * Render an array of Are.na blocks into a section element.
 *
 * @param {HTMLElement} section
 * @param {object[]} blocks
 * @param {string} layout - "grid" | "list"
 */
function renderBlocks(section, blocks, layout) {
  const loader = section.querySelector('.channel__loader');
  if (loader) loader.remove();

  if (blocks.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'channel__empty';
    empty.textContent = 'No content yet.';
    section.appendChild(empty);
    return;
  }

  const container = document.createElement('div');
  container.className = `blocks blocks--${layout}`;

  blocks.forEach((block) => {
    const el = renderBlock(block);
    if (el) container.appendChild(el);
  });

  section.appendChild(container);
}

/**
 * Render a single Are.na block based on its class type.
 * Supported classes: Image, Link, Text, Attachment, Channel
 *
 * @param {object} block
 * @returns {HTMLElement|null}
 */
function renderBlock(block) {
  switch (block.class) {
    case 'Image':
      return renderImageBlock(block);
    case 'Link':
      return renderLinkBlock(block);
    case 'Text':
      return renderTextBlock(block);
    case 'Attachment':
      return renderAttachmentBlock(block);
    case 'Channel':
      return renderChannelBlock(block);
    default:
      return renderGenericBlock(block);
  }
}

// ─── Block renderers ─────────────────────────────────────────────────────────

function renderImageBlock(block) {
  const item = document.createElement('figure');
  item.className = 'block block--image';
  item.dataset.id = block.id;

  const img = document.createElement('img');
  img.src = block.image?.display?.url ?? block.image?.original?.url ?? '';
  img.alt = block.title ?? block.description ?? '';
  img.loading = 'lazy';

  item.appendChild(img);

  if (block.title || block.description) {
    const caption = document.createElement('figcaption');
    caption.className = 'block__caption';
    if (block.title) {
      const title = document.createElement('span');
      title.className = 'block__title';
      title.textContent = block.title;
      caption.appendChild(title);
    }
    if (block.description) {
      const desc = document.createElement('span');
      desc.className = 'block__description';
      desc.textContent = block.description;
      caption.appendChild(desc);
    }
    item.appendChild(caption);
  }

  return item;
}

function renderLinkBlock(block) {
  const item = document.createElement('div');
  item.className = 'block block--link';
  item.dataset.id = block.id;

  const anchor = document.createElement('a');
  anchor.href = block.source?.url ?? '#';
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';

  if (block.image?.display?.url) {
    const img = document.createElement('img');
    img.src = block.image.display.url;
    img.alt = block.title ?? '';
    img.loading = 'lazy';
    anchor.appendChild(img);
  }

  const title = document.createElement('span');
  title.className = 'block__title';
  title.textContent = block.title ?? block.source?.url ?? 'Link';
  anchor.appendChild(title);

  item.appendChild(anchor);
  return item;
}

function renderTextBlock(block) {
  const item = document.createElement('div');
  item.className = 'block block--text';
  item.dataset.id = block.id;

  if (block.title) {
    const title = document.createElement('h3');
    title.className = 'block__title';
    title.textContent = block.title;
    item.appendChild(title);
  }

  if (block.content_html) {
    const body = document.createElement('div');
    body.className = 'block__body';
    body.innerHTML = sanitizeHTML(block.content_html);
    item.appendChild(body);
  } else if (block.content) {
    const body = document.createElement('p');
    body.className = 'block__body';
    body.textContent = block.content;
    item.appendChild(body);
  }

  return item;
}

function renderAttachmentBlock(block) {
  const item = document.createElement('div');
  item.className = 'block block--attachment';
  item.dataset.id = block.id;

  const anchor = document.createElement('a');
  anchor.href = block.attachment?.url ?? '#';
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.className = 'block__attachment-link';
  anchor.textContent = block.title ?? block.attachment?.file_name ?? 'Download';

  item.appendChild(anchor);
  return item;
}

function renderChannelBlock(block) {
  const item = document.createElement('div');
  item.className = 'block block--channel';
  item.dataset.id = block.id;

  const anchor = document.createElement('a');
  anchor.href = `https://www.are.na/${block.user?.slug ?? ''}/${block.slug ?? block.id}`;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.textContent = block.title ?? 'Channel';

  item.appendChild(anchor);
  return item;
}

function renderGenericBlock(block) {
  const item = document.createElement('div');
  item.className = 'block block--unknown';
  item.dataset.id = block.id;
  item.textContent = block.title ?? `Block #${block.id}`;
  return item;
}

// ─── HTML sanitizer ───────────────────────────────────────────────────────────

/** Tags that must be removed entirely from sanitized HTML. */
const DANGEROUS_TAGS = [
  'script', 'iframe', 'object', 'embed', 'form',
  'input', 'button', 'textarea', 'select',
  'meta', 'link', 'style', 'base',
].join(',');

/**
 * Determine whether a URL-bearing attribute value should be blocked.
 *
 * - `javascript:` and `vbscript:` are blocked everywhere.
 * - `data:` URIs are blocked on href/action/formaction to prevent
 *   data-URL navigation exploits.
 * - `data:` URIs are allowed on `src` only when the MIME type is an
 *   image (e.g. `data:image/png;base64,...`).
 *
 * @param {string} attrName  - Lowercase attribute name
 * @param {string} value     - Trimmed, lowercase attribute value
 * @returns {boolean}
 */
function isBlockedURL(attrName, value) {
  if (value.startsWith('javascript:') || value.startsWith('vbscript:')) {
    return true;
  }
  if (value.startsWith('data:')) {
    return attrName !== 'src' || !value.startsWith('data:image/');
  }
  return false;
}

/**
 * Strip potentially dangerous elements and attributes from an HTML string
 * before assigning it to innerHTML.
 *
 * Uses DOMParser so the HTML is never evaluated by the browser before
 * inspection. Removes elements listed in DANGEROUS_TAGS, inline
 * event-handler attributes (on*), and unsafe URI schemes in
 * href/src/action/formaction attributes.
 *
 * @param {string} html - Raw HTML string (e.g. from block.content_html)
 * @returns {string}    - Sanitized HTML string safe to assign to innerHTML
 */
function sanitizeHTML(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');

  doc.querySelectorAll(DANGEROUS_TAGS).forEach((el) => el.remove());

  doc.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
        return;
      }
      if (['href', 'src', 'action', 'formaction'].includes(name)) {
        const value = attr.value.trim().toLowerCase();
        if (isBlockedURL(name, value)) {
          el.removeAttribute(attr.name);
        }
      }
    });
  });

  return doc.body.innerHTML;
}

// ─── Error state ──────────────────────────────────────────────────────────────

function renderError(section, err) {
  const loader = section.querySelector('.channel__loader');
  if (loader) loader.remove();

  const message = document.createElement('p');
  message.className = 'channel__error';
  message.textContent = `Could not load content: ${err.message}`;
  section.appendChild(message);

  console.error('[portfolio]', err);
}
