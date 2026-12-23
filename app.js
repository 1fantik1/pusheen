'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const key = 'pusheen.saved.v1';
const saved = new Set();
const filters = all('[data-view]');
const sections = all('section');
const query = $('#query');
let view = 'all';
let transient = false;
try {
  const stored = JSON.parse(localStorage.getItem(key) || '[]');
  if (Array.isArray(stored)) stored.forEach(id => saved.add(id));
} catch { transient = true; }

const normalize = text => text.toLowerCase().replaceAll('ё', 'е').trim();
const cards = all('article').map(article => {
  const link = article.querySelector('a');
  const id = link.title;
  const name = link.querySelector('h3').textContent;
  const type = link.href.includes('/addemoji/') ? 'emoji' : 'sticker';
  const text = normalize([id, name, link.querySelector('.sub').textContent, article.closest('section').querySelector('h2').textContent].join(' '));
  const star = document.createElement('button');
  star.className = 'star';
  star.innerHTML = '<svg aria-hidden="true"><use href="#heart"/></svg>';
  star.setAttribute('aria-label', 'Избранное: ' + name);
  star.addEventListener('click', () => {
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    try { localStorage.setItem(key, JSON.stringify([...saved])); } catch { transient = true; }
    update();
  });
  article.append(star);
  return {article, id, type, text, star};
});
function update() {
  const words = normalize(query.value).split(/\s+/);
  let visible = 0;
  for (const {article, id, type, text, star} of cards) {
    const liked = saved.has(id);
    star.setAttribute('aria-pressed', String(liked));
    star.title = liked ? 'Убрать из избранного' : 'В избранное';
    const match = view === 'all' || type === view || (view === 'saved' && liked);
    article.hidden = !match || !words.every(word => text.includes(word));
    if (!article.hidden) visible++;
  }
  for (const section of sections) {
    const count = section.querySelectorAll('article:not([hidden])').length;
    section.hidden = !count;
    section.querySelector('h2 span').textContent = count;
    $(`nav a[href="#${section.id}"]`).hidden = section.hidden;
  }
  for (const btn of filters) btn.setAttribute('aria-pressed', String(view === btn.dataset.view));
  $('#total').textContent = saved.size || '';
  $('#empty').hidden = visible !== 0;
  $('#empty p').textContent = view === 'saved' && !saved.size ? 'Нажми на сердечко у набора, чтобы сохранить его здесь.' : 'Ничего не нашлось. Попробуй другое название.';
  const filtered = view !== 'all' || !!query.value.trim();
  $('#status').textContent = [filtered ? `Наборов с превью: ${visible}.` : '', transient ? 'Избранное доступно до перезагрузки страницы.' : ''].filter(Boolean).join(' ');
  $('#extra').hidden = filtered;
  $('nav a[href="#extra"]').hidden = filtered;
  $('nav').hidden = !visible;
}
filters.forEach(btn => btn.addEventListener('click', () => { view = btn.dataset.view; update(); }));
query.addEventListener('input', update);
$('#reset').addEventListener('click', () => { view = 'all'; query.value = ''; update(); query.focus(); });
$('nav a[href="#extra"]').addEventListener('click', () => { $('#extra').open = true; });
if (location.hash === '#extra') $('#extra').open = true;
$('.controls').hidden = false;
update();
