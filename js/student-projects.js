import CONFIG from '../config.js?v=student-work-board-3';
import { getChannelContents } from './arena.js';

document.addEventListener('DOMContentLoaded', () => {
  renderStudentNavigation();
  renderStudentProjects();
});

function renderStudentNavigation() {
  const navs = document.querySelectorAll('[data-student-nav]');
  const projects = CONFIG.studentProjects ?? [];
  if (navs.length === 0 || projects.length === 0) return;

  navs.forEach((nav) => {
    nav.replaceChildren();
    projects.forEach((project, index) => {
      const link = document.createElement('a');
      link.href = `#${project.id}`;
      link.rel = 'history';
      link.textContent = project.title;
      nav.appendChild(link);

      if (index < projects.length - 1) {
        nav.appendChild(document.createElement('br'));
      }
    });
  });
}

function renderStudentProjects() {
  const container = document.querySelector('[data-student-projects]');
  const projects = CONFIG.studentProjects ?? [];
  if (!container || projects.length === 0) return;

  container.replaceChildren(...projects.map(createStudentArticle));
  hydrateStudentProjects(projects);
}

function createStudentArticle(project) {
  const article = document.createElement('article');
  article.className = `portfolio-project student-project student-project--${project.layout ?? 'single-artifact'}`;
  article.id = project.id;

  const layout = document.createElement('div');
  layout.className = 'student-project__layout';

  const media = document.createElement('div');
  media.className = 'student-project__media';
  media.dataset.studentMedia = project.id;
  media.setAttribute('aria-live', 'polite');
  renderProjectPlaceholders(media, project);

  const copy = document.createElement('div');
  copy.className = 'student-project__copy';
  copy.appendChild(createProjectHeader(project));
  copy.appendChild(createCopySection('Brief', project.brief));
  copy.appendChild(createCopySection('Process', project.process));

  layout.append(media, copy);
  article.appendChild(layout);
  return article;
}

function createProjectHeader(project) {
  const header = document.createElement('div');
  header.className = 'portfolio-project__header student-project__header';

  const title = document.createElement('h2');
  title.textContent = project.title;
  header.appendChild(title);

  const meta = document.createElement('small');
  meta.className = 'student-project__meta';
  const metaText = [project.year, project.className].filter(Boolean).join(' / ');
  const italic = document.createElement('i');
  italic.textContent = metaText || 'Student work';
  meta.appendChild(italic);
  header.appendChild(meta);

  return header;
}

function createCopySection(label, value) {
  const section = document.createElement('section');
  section.className = 'student-project__copy-section';

  const heading = document.createElement('small');
  heading.textContent = label;

  const text = document.createElement('p');
  text.textContent = value || 'Details TK.';

  section.append(heading, text);
  return section;
}

async function hydrateStudentProject(project) {
  const media = document.querySelector(`[data-student-media="${project.id}"]`);
  if (!media || !hasUsableSlug(project.slug)) return;

  media.setAttribute('aria-busy', 'true');

  try {
    const images = await fetchChannelImages(project.slug);
    renderStudentProjectImages(project, images);
  } catch (error) {
    console.error('[student-projects]', error);
  } finally {
    media.removeAttribute('aria-busy');
  }
}

async function hydrateStudentProjects(projects) {
  const sharedSlug = CONFIG.studentWorkSlug;
  const projectsWithOwnSlugs = projects.filter((project) => hasUsableSlug(project.slug));
  projectsWithOwnSlugs.forEach(hydrateStudentProject);

  if (!hasUsableSlug(sharedSlug)) return;

  const projectsUsingSharedBoard = projects.filter((project) => !hasUsableSlug(project.slug));
  projectsUsingSharedBoard.forEach((project) => {
    document.querySelector(`[data-student-media="${project.id}"]`)?.setAttribute('aria-busy', 'true');
  });

  try {
    const sharedImages = await fetchChannelImages(sharedSlug);
    let imageIndex = 0;

    projectsUsingSharedBoard.forEach((project) => {
      const imageCount = getProjectImageCount(project);
      const projectImages = sharedImages.slice(imageIndex, imageIndex + imageCount);
      imageIndex += imageCount;
      renderStudentProjectImages(project, projectImages);
    });
  } catch (error) {
    console.error('[student-projects]', error);
  } finally {
    projectsUsingSharedBoard.forEach((project) => {
      document.querySelector(`[data-student-media="${project.id}"]`)?.removeAttribute('aria-busy');
    });
  }
}

async function fetchChannelImages(slug) {
  const blocks = await getChannelContents(slug, {
    accessToken: CONFIG.arenaAccessToken || null,
  });

  return blocks
    .filter((block) => block.class === 'Image' && getImageUrl(block))
    .sort(compareArenaPosition);
}

function renderStudentProjectImages(project, images) {
  const media = document.querySelector(`[data-student-media="${project.id}"]`);
  if (!media || images.length === 0) return;

  renderStudentMedia(media, project, images.map(createImageItem));
}

function getProjectImageCount(project) {
  return Number.isFinite(project.imageCount) ? project.imageCount : project.expectedImages ?? 0;
}

function hasUsableSlug(slug) {
  return Boolean(slug && slug !== 'REPLACE_WITH_ARENA_SLUG');
}

function renderProjectPlaceholders(media, project) {
  const placeholders = (project.placeholderMedia ?? []).map((item, index) => {
    const placeholder = document.createElement('span');
    placeholder.className = 'media-placeholder student-project__placeholder';
    placeholder.style.setProperty('--w', item.width ?? 16);
    placeholder.style.setProperty('--h', item.height ?? 9);
    placeholder.dataset.label = item.label ?? `${project.title} image ${index + 1}`;
    return placeholder;
  });

  renderStudentMedia(media, project, placeholders);
}

function renderStudentMedia(media, project, items) {
  media.className = `student-project__media student-project__media--${project.layout ?? 'single-artifact'}`;

  if (project.layout === 'pamphlet-pairs') {
    media.replaceChildren(...renderPairedRows(items));
    return;
  }

  if (project.layout === 'postcard-series') {
    media.replaceChildren(renderPostcardSeries(items));
    return;
  }

  if (project.layout === 'poster-detail' || project.layout === 'single-artifact') {
    media.replaceChildren(...renderPrimaryAndDetails(items));
    return;
  }

  media.replaceChildren(...items);
}

function renderPairedRows(items) {
  const rows = [];
  for (let index = 0; index < items.length; index += 2) {
    const row = document.createElement('div');
    row.className = 'student-project__pair';
    row.append(...items.slice(index, index + 2));
    rows.push(row);
  }
  return rows;
}

function renderPostcardSeries(items) {
  const wrap = document.createElement('div');
  wrap.className = 'student-project__postcard-series';

  const primary = items.slice(0, 5);
  primary.forEach((item, index) => {
    const frame = document.createElement('div');
    frame.className = 'student-project__postcard';
    frame.style.setProperty('--offset-step', String((index % 3) - 1));
    frame.appendChild(item);
    wrap.appendChild(frame);
  });

  const extras = items.slice(5);
  if (extras.length > 0) {
    const secondary = document.createElement('div');
    secondary.className = 'student-project__extras';
    secondary.append(...extras);
    wrap.appendChild(secondary);
  }

  return wrap;
}

function renderPrimaryAndDetails(items) {
  if (items.length <= 1) return items;

  const primary = items[0];
  primary.classList.add('student-project__primary-image');

  const details = document.createElement('div');
  details.className = 'student-project__details';
  details.append(...items.slice(1));

  return [primary, details];
}

function createImageItem(block, index) {
  const figure = document.createElement('figure');
  figure.className = 'portfolio-project__image student-project__image';
  figure.dataset.arenaBlockId = block.id;

  const image = document.createElement('img');
  image.src = getImageUrl(block);
  image.alt = getImageAlt(block);
  image.loading = index < 2 ? 'eager' : 'lazy';
  image.decoding = 'async';

  figure.appendChild(image);
  return figure;
}

function compareArenaPosition(a, b) {
  const positionA = Number.isFinite(a.position) ? a.position : Number.MAX_SAFE_INTEGER;
  const positionB = Number.isFinite(b.position) ? b.position : Number.MAX_SAFE_INTEGER;
  if (positionA !== positionB) return positionA - positionB;
  return new Date(a.connected_at ?? a.created_at ?? 0) - new Date(b.connected_at ?? b.created_at ?? 0);
}

function getImageUrl(block) {
  return block.image?.large?.url
    ?? block.image?.display?.url
    ?? block.image?.original?.url
    ?? '';
}

function getImageAlt(block) {
  const candidates = [block.title, block.image?.filename]
    .map(cleanImageText)
    .filter(Boolean);
  const title = candidates.find((candidate) => !isGeneratedImageTitle(candidate));

  return title || 'Student project image';
}

function cleanImageText(value) {
  return String(value ?? '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isGeneratedImageTitle(value) {
  const compactValue = value.replace(/\s+/g, '');

  return /^[a-f0-9]{16,}$/i.test(compactValue)
    || /^\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?$/i.test(value)
    || /^(?:img|image|scan|untitled)?\s*\d{3,5}\s*x\s*\d{3,5}(?:\s+\d+)?$/i.test(value)
    || /^\d+(?:\s+\d+)*$/.test(value);
}