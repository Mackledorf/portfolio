import CONFIG from '../config.js?v=creator-keycaps-1';
import { getChannelContents } from './arena.js';

document.addEventListener('DOMContentLoaded', () => {
  hydrateProjectMedia();
});

async function hydrateProjectMedia() {
  const projects = CONFIG.projectMedia ?? [];
  await Promise.all(projects.map((project) => hydrateProject(project)));
}

async function hydrateProject(project) {
  const article = document.getElementById(project.id);
  const media = article?.querySelector('.portfolio-project__media, .student-project__media');
  if (!media || !project.slug) return;

  media.setAttribute('aria-busy', 'true');

  try {
    const blocks = await getChannelContents(project.slug, {
      accessToken: CONFIG.arenaAccessToken || null,
    });
    const images = blocks
      .filter((block) => block.class === 'Image' && getImageUrl(block))
      .sort(compareArenaPosition);
    const projectImages = sliceProjectImages(images, project);

    if (projectImages.length === 0) {
      renderProjectState(media, 'No images found for this project yet.');
      return;
    }

    if (project.layout === 'single-artifact' || article.classList.contains('student-project')) {
      renderSimpleImages(media, projectImages);
    } else if (getBannerImageCount(project) > 0) {
      setupResponsiveProjectImages(media, projectImages, project, renderBannerProjectImages);
    } else {
      setupResponsiveProjectImages(media, projectImages, project);
    }
  } catch (error) {
    renderProjectState(media, 'Could not load images from Are.na.');
    console.error('[project-media]', error);
  } finally {
    media.removeAttribute('aria-busy');
  }
}

function setupResponsiveProjectImages(media, images, project, renderer = renderProjectImages) {
  const desktopColumns = project.columns ?? 3;
  const mobileColumns = project.mobileColumns ?? desktopColumns;
  const mobileBreakpoint = project.mobileBreakpoint ?? 980;

  if (mobileColumns === desktopColumns) {
    renderer(media, images, desktopColumns, project);
    return;
  }

  const mobileQuery = window.matchMedia(`(max-width: ${mobileBreakpoint}px)`);
  const render = () => {
    renderer(media, images, mobileQuery.matches ? mobileColumns : desktopColumns, project);
  };

  render();

  if (typeof mobileQuery.addEventListener === 'function') {
    mobileQuery.addEventListener('change', render);
  } else {
    mobileQuery.addListener(render);
  }
}

function compareArenaPosition(a, b) {
  const positionA = Number.isFinite(a.position) ? a.position : Number.MAX_SAFE_INTEGER;
  const positionB = Number.isFinite(b.position) ? b.position : Number.MAX_SAFE_INTEGER;
  if (positionA !== positionB) return positionA - positionB;
  return new Date(a.connected_at ?? a.created_at ?? 0) - new Date(b.connected_at ?? b.created_at ?? 0);
}

function sliceProjectImages(images, project) {
  const offset = Number.isFinite(project.imageOffset) ? project.imageOffset : 0;
  const end = Number.isFinite(project.imageLimit) ? offset + project.imageLimit : undefined;
  return images.slice(offset, end);
}

function renderProjectImages(media, images, columnCount) {
  media.classList.remove('portfolio-project__media--banner-grid');
  const gridColumn = getGridColumnValue(columnCount);
  const columns = Array.from({ length: columnCount }, () => {
    const column = document.createElement('div');
    column.setAttribute('grid-col', gridColumn);
    column.setAttribute('grid-pad', '0.5');
    column.className = 'portfolio-project__media-column';
    return column;
  });

  images.forEach((block, index) => {
    columns[index % columnCount].appendChild(renderProjectImage(block, index));
  });

  media.replaceChildren(...columns);
}

function renderBannerProjectImages(media, images, columnCount, project) {
  media.classList.add('portfolio-project__media--banner-grid');

  const bannerCount = getBannerImageCount(project);
  const bannerRow = createBannerRow(images.slice(0, bannerCount));
  const galleryImages = images.slice(bannerCount);

  if (galleryImages.length === 0) {
    media.replaceChildren(bannerRow);
    return;
  }

  const grid = document.createElement('div');
  grid.setAttribute('grid-row', '');
  grid.setAttribute('grid-pad', '0.5');
  grid.setAttribute('grid-gutter', '1');
  grid.setAttribute('grid-responsive', '');
  grid.className = 'portfolio-project__image-grid';

  const gridColumn = getGridColumnValue(columnCount);
  const columns = Array.from({ length: columnCount }, () => {
    const column = document.createElement('div');
    column.setAttribute('grid-col', gridColumn);
    column.setAttribute('grid-pad', '0.5');
    column.className = 'portfolio-project__media-column';
    return column;
  });

  galleryImages.forEach((block, index) => {
    columns[index % columnCount].appendChild(renderProjectImage(block, index + bannerCount));
  });

  grid.append(...columns);
  media.replaceChildren(bannerRow, grid);
}

function createBannerRow(images) {
  const row = document.createElement('div');
  row.setAttribute('grid-row', '');
  row.setAttribute('grid-pad', '0.5');
  row.setAttribute('grid-gutter', '1');
  row.setAttribute('grid-responsive', '');
  row.className = 'portfolio-project__banner-row';

  images.forEach((block, index) => {
    const column = document.createElement('div');
    column.setAttribute('grid-col', 'x12');
    column.setAttribute('grid-pad', '0.5');
    column.className = 'portfolio-project__banner-column';

    const banner = renderProjectImage(block, index);
    banner.classList.add('portfolio-project__image--banner');
    column.appendChild(banner);
    row.appendChild(column);
  });

  return row;
}

function getBannerImageCount(project) {
  return Number.isFinite(project.bannerImages) ? project.bannerImages : 0;
}

function getGridColumnValue(columnCount) {
  if (columnCount === 2) return 'x11';
  if (columnCount === 3) return 'x10';
  return 'x12';
}

function renderProjectImage(block, index) {
  const figure = document.createElement('figure');
  figure.className = 'portfolio-project__image';
  figure.dataset.arenaBlockId = block.id;

  const image = document.createElement('img');
  image.src = getImageUrl(block);
  image.alt = getImageAlt(block);
  image.loading = index < 3 ? 'eager' : 'lazy';
  image.decoding = 'async';

  figure.appendChild(image);
  return figure;
}

function renderProjectState(media, message) {
  const state = document.createElement('p');
  state.className = 'portfolio-project__media-state';
  state.textContent = message;
  media.replaceChildren(state);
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

  return title || 'CCDAE portfolio image';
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

function renderSimpleImages(media, images) {
  const items = images.map((block) => {
    const figure = renderProjectImage(block);
    figure.classList.add('student-project__image');
    return figure;
  });
  media.replaceChildren(...items);
}
