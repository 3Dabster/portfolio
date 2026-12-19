'use strict';

const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const closeMenu = () => {
  menuToggle.setAttribute('aria-expanded', 'false');
  navLinks.classList.remove('is-open');
};
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  navLinks.classList.toggle('is-open', open);
});
navLinks.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

const themeToggle = document.querySelector('.theme-toggle');
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
  themeToggle.textContent = theme === 'light' ? 'Тёмная тема' : 'Светлая тема';
}
try {
  setTheme(localStorage.getItem('portfolio-theme') === 'light' ? 'light' : 'dark');
} catch {
  setTheme('dark');
}
themeToggle.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  setTheme(theme);
  try { localStorage.setItem('portfolio-theme', theme); } catch { /* Storage may be disabled. */ }
});

const projects = [...document.querySelectorAll('.project')];
document.querySelector('.project-filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  document.querySelectorAll('[data-filter]').forEach(filter => {
    filter.setAttribute('aria-pressed', String(filter === button));
  });
  projects.forEach(project => {
    project.hidden = button.dataset.filter !== 'all' && project.dataset.category !== button.dataset.filter;
  });
  document.querySelector('.filter-status').textContent = `Показано проектов: ${projects.filter(project => !project.hidden).length}`;
});

// GSAP is stored locally: the animation also works without internet access.
if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.from('.hero-copy', { opacity: 0, y: 20, duration: 0.8, clearProps: 'all' });
  gsap.from('.hero-art', { opacity: 0, duration: 1.2, delay: 0.15, clearProps: 'all' });
}

const dialog = document.querySelector('.lightbox');
let activeGallery = null;
let activeIndex = 0;

function makeSlot(project, label, index, title) {
  const button = document.createElement('button');
  button.className = 'image-slot';
  button.type = 'button';
  button.setAttribute('aria-label', `Открыть: ${title} — ${label}`);
  const file = `images/content/${project}-${index + 1}.webp`;
  const caption = document.createElement('span');
  caption.className = 'slot-label';
  const symbol = document.createElement('span');
  symbol.className = 'image-symbol';
  symbol.textContent = '▧';
  const heading = document.createElement('strong');
  heading.textContent = label;
  const hint = document.createElement('span');
  hint.textContent = 'Место для изображения';
  const path = document.createElement('small');
  path.textContent = file;
  caption.append(symbol, heading, hint, path);
  button.append(caption);
  const img = new Image();
  img.alt = `${title} — ${label}`;
  img.loading = 'lazy';
  img.addEventListener('load', () => { caption.hidden = true; });
  img.addEventListener('error', () => { img.remove(); });
  // Lazy loading starts only when the image is attached to the document.
  button.append(img);
  img.src = file;
  return button;
}

document.querySelectorAll('.gallery').forEach(gallery => {
  const project = gallery.closest('.project').dataset.project;
  const labels = gallery.dataset.labels.split('|');
  const thumbnails = document.createElement('div');
  thumbnails.className = 'thumbnails';
  labels.forEach((label, index) => {
    const slot = makeSlot(project, label, index, gallery.dataset.title);
    slot.addEventListener('click', () => {
      activeGallery = gallery;
      activeIndex = index;
      renderLightbox();
      dialog.showModal();
    });
    (index === 0 ? gallery : thumbnails).append(slot);
  });
  if (labels.length > 1) gallery.append(thumbnails);
  else gallery.classList.add('gallery-single');
});

function renderLightbox() {
  const slots = activeGallery.querySelectorAll('.image-slot');
  const preview = slots[activeIndex].cloneNode(true);
  const content = document.querySelector('.lightbox-content');
  // В увеличенном просмотре изображение не является кнопкой.
  const frame = document.createElement('div');
  frame.className = preview.className;
  frame.append(...preview.childNodes);
  content.replaceChildren(frame);
  document.querySelector('.previous').hidden = slots.length < 2;
  document.querySelector('.next').hidden = slots.length < 2;
  document.querySelector('.lightbox-caption').textContent = `${activeGallery.dataset.title} · ${activeGallery.dataset.labels.split('|')[activeIndex]} · ${activeIndex + 1} / ${slots.length}`;
}
function move(step) {
  if (!activeGallery) return;
  const count = activeGallery.querySelectorAll('.image-slot').length;
  activeIndex = (activeIndex + step + count) % count;
  renderLightbox();
}
document.querySelector('.close').addEventListener('click', () => dialog.close());
document.querySelector('.previous').addEventListener('click', () => move(-1));
document.querySelector('.next').addEventListener('click', () => move(1));
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
document.addEventListener('keydown', event => {
  if (!dialog.open) return;
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
});
