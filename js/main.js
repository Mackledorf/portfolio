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
  // Bail out entirely when the dynamic shell is not present on the page.
  // (The Are.na pipeline is currently paused; only pages that opt in by
  //  including a <main id="portfolio"> container will be populated.)
  if (!document.getElementById('portfolio')) return;

  populateIdentity();
  populateSidebar();
  populateBreadcrumb();
  renderSections();
});

// ─── Identity ────────────────────────────────────────────────────────────────

function populateIdentity() {
  const nameEl = document.getElementById('owner-name');
  const titleEl = document.getElementById('owner-title');
  if (nameEl) nameEl.textContent = CONFIG.ownerName || 'Portfolio';
  if (titleEl) titleEl.textContent = CONFIG.ownerTitle || '';
  document.title = CONFIG.ownerName
    ? `${CONFIG.ownerName} — Portfolio`
    : 'Portfolio';

  const emailEl = document.getElementById('footer-email');
  if (emailEl) {
    if (CONFIG.email) {
      emailEl.href = `mailto:${CONFIG.email}`;
      emailEl.textContent = CONFIG.email;
    } else {
      emailEl.removeAttribute('href');
      emailEl.textContent = '';
    }
  }
}

// ─── Sidebar ────────────────────────────────────────────────────────────────

function populateSidebar() {
  const nav = document.getElementById('site-nav');
  if (nav) {
    nav.replaceChildren();
    CONFIG.channels.forEach((ch) => {
      const a = document.createElement('a');
      a.href = `#${ch.id ?? ch.slug}`;
      a.textContent = ch.label ?? ch.slug;
      a.className = 'sidebar__nav-link';
      nav.appendChild(a);
    });
  }

  const secondary = document.getElementById('secondary-nav');
  if (secondary) {
    secondary.replaceChildren();
    (CONFIG.socials ?? []).forEach((link) => {
      const a = document.createElement('a');
      a.href = link.url || '#';
      a.textContent = link.label ?? link.url ?? '';
      a.className = 'sidebar__secondary-link';
      if (link.external) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      secondary.appendChild(a);
    });
    if (CONFIG.shopUrl) {
      const shop = document.createElement('a');
      shop.href = CONFIG.shopUrl;
      shop.textContent = 'Shop';
      shop.target = '_blank';
      shop.rel = 'noopener noreferrer';
      shop.className = 'sidebar__secondary-link';
      secondary.appendChild(shop);
    }
  }

  const features = document.getElementById('features-list');
  if (features) {
    features.replaceChildren();
    (CONFIG.featuresLinks ?? []).forEach((f) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = f.url || '#';
      a.textContent = f.label ?? f.url ?? '';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      li.appendChild(a);
      features.appendChild(li);
    });
    const featuresBlock = features.closest('.sidebar__features');
    if (featuresBlock) {
      featuresBlock.hidden = features.children.length === 0;
    }
  }

  const ig = document.getElementById('instagram-link');
  if (ig) {
    if (CONFIG.instagramUrl) {
      ig.href = CONFIG.instagramUrl;
      ig.target = '_blank';
      ig.rel = 'noopener noreferrer';
    } else {
      ig.hidden = true;
    }
  }
}

// ─── Breadcrumb (centered section list under hero) ──────────────────────────

function populateBreadcrumb() {
  const crumb = document.getElementById('section-breadcrumb');
  if (!crumb) return;
  crumb.replaceChildren();
  CONFIG.channels.forEach((ch, i) => {
    if (i > 0) {
      const sep = document.createElement('span');
      sep.className = 'content__breadcrumb-sep';
      sep.textContent = '/';
      sep.setAttribute('aria-hidden', 'true');
      crumb.appendChild(sep);
    }
    const a = document.createElement('a');
    a.href = `#${ch.id ?? ch.slug}`;
    a.textContent = (ch.label ?? ch.slug).toUpperCase();
    a.className = 'content__breadcrumb-link';
    crumb.appendChild(a);
  });
}

// ─── Section rendering ───────────────────────────────────────────────────────

async function renderSections() {
  const main = document.getElementById('portfolio');
  if (!main) return;

  for (let i = 0; i < CONFIG.channels.length; i++) {
    const channelConfig = CONFIG.channels[i];
    const section = createSectionSkeleton(channelConfig);
    main.appendChild(section);

    if (i < CONFIG.channels.length - 1) {
      const hr = document.createElement('hr');
      hr.className = 'section-divider';
      main.appendChild(hr);
    }

    const slug = channelConfig.slug;
    if (!slug || slug === 'REPLACE_WITH_ARENA_SLUG') {
      renderPlaceholderState(section);
      continue;
    }

    try {
      const blocks = await getChannelContents(slug, {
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
  const layout = channelConfig.layout ?? 'grid';
  const section = document.createElement('section');
  section.className = `channel channel--${layout}`;
  section.dataset.slug = channelConfig.slug;
  if (channelConfig.id) section.id = channelConfig.id;

  const heading = document.createElement('h2');
  heading.className = 'channel__label';
  heading.textContent = channelConfig.label ?? channelConfig.slug;
  section.appendChild(heading);

  if (channelConfig.description) {
    const desc = document.createElement('p');
    desc.className = 'channel__description';
    desc.textContent = channelConfig.description;
    section.appendChild(desc);
  }

  const loader = document.createElement('p');
  loader.className = 'channel__loader';
  loader.textContent = 'Loading…';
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

  if (layout === 'spotlight') {
    renderSpotlight(section, blocks);
    return;
  }
  if (layout === 'alternating') {
    renderAlternating(section, blocks);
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
 * Spotlight layout: first block rendered large/centered as the feature,
 * remaining blocks rendered as alternating wide rows.
 * Carousel/autoplay behaviour is intentionally deferred — see data-todo.
 */
function renderSpotlight(section, blocks) {
  const [feature, ...rest] = blocks;

  const featureWrap = document.createElement('div');
  featureWrap.className = 'blocks blocks--spotlight';
  featureWrap.dataset.todo = 'carousel';
  const featureEl = renderBlock(feature);
  if (featureEl) {
    featureEl.classList.add('block--feature');
    featureWrap.appendChild(featureEl);
  }
  section.appendChild(featureWrap);

  if (rest.length) {
    const altWrap = document.createElement('div');
    altWrap.className = 'blocks blocks--alternating';
    rest.forEach((b, i) => {
      const el = renderBlock(b);
      if (!el) return;
      el.classList.add(i % 2 === 0 ? 'block--left' : 'block--right');
      altWrap.appendChild(el);
    });
    section.appendChild(altWrap);
  }
}

function renderAlternating(section, blocks) {
  const wrap = document.createElement('div');
  wrap.className = 'blocks blocks--alternating';
  blocks.forEach((b, i) => {
    const el = renderBlock(b);
    if (!el) return;
    el.classList.add(i % 2 === 0 ? 'block--left' : 'block--right');
    wrap.appendChild(el);
  });
  section.appendChild(wrap);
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

  const url = block.image?.display?.url ?? block.image?.original?.url ?? '';
  if (url) {
    const img = document.createElement('img');
    img.src = url;
    img.alt = block.title ?? block.description ?? '';
    img.loading = 'lazy';
    item.appendChild(img);
  } else {
    item.appendChild(createPlaceholderSVG(block.title ?? 'Image'));
  }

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

// ─── Placeholder state (channel slug not yet filled in) ─────────────────────

function renderPlaceholderState(section) {
  const loader = section.querySelector('.channel__loader');
  if (loader) loader.remove();

  const message = document.createElement('p');
  message.className = 'channel__placeholder';
  message.textContent =
    'Add an Are.na channel slug in config.js to populate this section.';
  section.appendChild(message);

  // Render a few neutral SVG tiles so the layout reads visually.
  const tiles = document.createElement('div');
  tiles.className = 'blocks blocks--grid blocks--placeholder';
  for (let i = 0; i < 3; i++) {
    const fig = document.createElement('figure');
    fig.className = 'block block--image block--placeholder';
    fig.appendChild(createPlaceholderSVG(`#${i + 1}`));
    tiles.appendChild(fig);
  }
  section.appendChild(tiles);
}

// ─── Inline SVG placeholder ─────────────────────────────────────────────────

function createPlaceholderSVG(label = '') {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 4 3');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('class', 'placeholder-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label || 'Placeholder image');

  const rect = document.createElementNS(svgNS, 'rect');
  rect.setAttribute('width', '4');
  rect.setAttribute('height', '3');
  rect.setAttribute('fill', '#ececec');
  svg.appendChild(rect);

  // diagonal hairline so the empty state is visibly intentional
  const line = document.createElementNS(svgNS, 'line');
  line.setAttribute('x1', '0');
  line.setAttribute('y1', '0');
  line.setAttribute('x2', '4');
  line.setAttribute('y2', '3');
  line.setAttribute('stroke', '#dcdcdc');
  line.setAttribute('stroke-width', '0.01');
  svg.appendChild(line);

  if (label) {
    const text = document.createElementNS(svgNS, 'text');
    text.setAttribute('x', '2');
    text.setAttribute('y', '1.6');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '0.18');
    text.setAttribute('fill', '#999');
    text.setAttribute('font-family', 'Inter, system-ui, sans-serif');
    text.textContent = label;
    svg.appendChild(text);
  }

  return svg;
}
