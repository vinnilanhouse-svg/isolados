import {bindTheme} from './theme.js';
import { icon } from './home.js';
import { getReadingProgress } from './reading-state.js';
import { escapeHtml } from './reader.js';

export function bindHeader() {
  const header = document.querySelector('.site-header');
  bindTheme(header.querySelector('.theme-toggle'));
  const button = header.querySelector('.menu-toggle');
  const navigation = header.querySelector('.main-nav');
  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    navigation.classList.toggle('open', open);
  }
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      setOpen(false);
      button.focus();
    }
  });
}

export function bindLibrary(chapters) {
  const dialog = document.querySelector('#library');
  document.querySelector('.library-button').onclick = () => {
    const active = getReadingProgress()?.chapter;
    const history = chapters.filter(c => getReadingProgress(c.number))
      .sort((a, b) => Number(b.number === active) - Number(a.number === active));
    dialog.innerHTML = `<form method="dialog"><h2 id="library-title">Minha leitura</h2>
      <button aria-label="Fechar minha leitura">${icon('close')}</button></form>
      <p>${history.length ? 'Capítulos salvos neste navegador.' : 'Seu marcador aparece aqui assim que você começar a ler.'}</p>
      ${history.map(c => `<a href="#/capitulos/${c.number}">
        <span>${c.number === active ? '<small>Continuar lendo</small>' : ''}${escapeHtml(c.title)}</span>${icon('arrow')}
      </a>`).join('')}
      ${history.length ? '<a href="#/capitulos">Ver todos os capítulos</a>' : '<a href="#/capitulos/1">Ler o primeiro capítulo</a>'}`;
    dialog.showModal();
  };
  dialog.addEventListener('click', event => {
    if (event.target.closest('a')) dialog.close();
  });
}
