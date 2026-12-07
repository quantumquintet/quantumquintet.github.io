/* Progressive enhancement. Every page and paper remains readable without JavaScript. */
(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  if (menu && nav) {
    const mobile = window.matchMedia('(max-width: 760px)');
    const closeMenu = () => {
      menu.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
    };
    const resize = () => { menu.hidden = !mobile.matches; closeMenu(); };
    document.documentElement.classList.add('js-nav');
    menu.addEventListener('click', () => {
      const opening = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(opening));
      nav.classList.toggle('is-open', opening);
    });
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menu.focus();
      }
    });
    mobile.addEventListener('change', resize);
    resize();
  }
  const form = document.querySelector('.publication-tools');
  if (!form) return;
  const search = document.getElementById('paper-search');
  const year = document.getElementById('paper-year');
  const status = document.getElementById('filter-status');
  const papers = Array.from(document.querySelectorAll('.publication[data-topic]'));
  const buttons = Array.from(document.querySelectorAll('[data-filter]'));
  const empty = document.querySelector('.empty-state');
  const resetEmpty = document.getElementById('reset-empty');
  const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const records = papers.map((paper) => ({ paper, text:normalize(paper.textContent + ' ' + paper.dataset.topic) }));
  let topic = 'all';
  const params = new URLSearchParams(window.location.search);
  if (buttons.some((button) => button.dataset.filter === params.get('topic'))) topic = params.get('topic');
  search.value = params.get('q') || '';
  if (Array.from(year.options).some((option) => option.value === params.get('year'))) year.value = params.get('year');
  const render = () => {
    const tokens = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    let count = 0;
    records.forEach(({paper,text}) => {
      const visible = (topic === 'all' || paper.dataset.topic.split(' ').includes(topic))
        && (year.value === 'all' || paper.dataset.year === year.value)
        && tokens.every((token) => text.includes(token));
      paper.hidden = !visible;
      if (visible) count += 1;
    });
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === topic)));
    status.textContent = `${count} of ${papers.length} publications · newest first`;
    empty.hidden = count !== 0;
    const url = new URL(window.location.href);
    ['topic','q','year'].forEach((key) => url.searchParams.delete(key));
    if (topic !== 'all') url.searchParams.set('topic', topic);
    if (search.value.trim()) url.searchParams.set('q', search.value.trim());
    if (year.value !== 'all') url.searchParams.set('year', year.value);
    try { window.history.replaceState(null, '', url); } catch (_) { /* File previews may restrict history changes. */ }
  };
  const reset = () => { topic = 'all'; search.value = ''; year.value = 'all'; render(); };
  buttons.forEach((button) => button.addEventListener('click', () => { topic = button.dataset.filter; render(); }));
  search.addEventListener('input', render);
  year.addEventListener('change', render);
  form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
  form.addEventListener('reset', (event) => { event.preventDefault(); reset(); });
  resetEmpty.addEventListener('click', () => { reset(); search.focus(); });
  form.hidden = false;
  render();
})();

