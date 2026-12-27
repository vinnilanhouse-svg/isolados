import { book, characters, welcome } from './content.js';
import { chapterThumbnail } from './chapter-covers.js';
import { chapterTitle, escapeHtml } from './reader.js';
import { getReadingProgress } from './reading-state.js';

const artwork = [
  ['vinicius', 'Vinicius observa uma chama na palma da mão ao pôr do sol.'],
  ['grupo', 'Os nove protagonistas de ISOLADOS diante do Colégio Super.'],
  ['miguel', 'Miguel abre as asas diante dos relâmpagos nas montanhas.'],
  ['jennyfer', 'Jennyfer faz uma chave flutuar sobre a cidade.']
];

const paths = {
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v5m0-9v.5',
  bookmark: 'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  prev: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  close: 'm6 6 12 12M6 18 18 6'
};
export function icon(name) {
  return `<svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
}

function spotlight() {
  const saved = getReadingProgress();
  return `<section class="spotlight" aria-label="ISOLADOS">
    <img class="spotlight-art" fetchpriority="high" src="/images/destaques/${artwork[0][0]}.webp" alt="${artwork[0][1]}">
    <div class="frame spotlight-inner">
      <div class="book-intro">
        <p class="byline">Um livro de ${book.author}</p>
        <!-- Recolore o traço do título sem mudar o arquivo original. -->
        <svg width="0" height="0" aria-hidden="true" style="position:absolute">
          <filter id="title-fire" color-interpolation-filters="sRGB">
            <feColorMatrix values="1 0 0 0 0   0 .35 .65 0 0   .15 0 .85 0 0   0 0 0 1 0"/>
          </filter>
          <filter id="title-water" color-interpolation-filters="sRGB">
            <feColorMatrix values=".33 0 .67 0 0   .7 0 .3 0 0   1 0 0 0 0   0 0 0 1 0"/>
          </filter>
          <filter id="title-stone" color-interpolation-filters="sRGB">
            <feColorMatrix values=".83 0 .17 0 0   .65 0 .35 0 0   1 0 0 0 0   0 0 0 1 0"/>
          </filter>
          <filter id="title-cloud" color-interpolation-filters="sRGB">
            <feColorMatrix values="1 0 0 0 0   .86 0 .14 0 0   .22 0 .78 0 0   0 0 0 1 0"/>
          </filter>
        </svg>
        <h1><img src="/images/destaques/titulo.webp" width="1200" height="420" alt="ISOLADOS"></h1>
        <p class="motto">${escapeHtml(book.tagline)}.</p>
        <div class="book-actions">
          <a class="primary-link" href="#/capitulos/${saved?.chapter || 1}" ${saved ? 'data-resume-reading' : ''}>
            ${icon('book')}${saved ? 'Continuar lendo' : 'Começar a ler'}
          </a>
          <a class="about-link" href="#/sobre">${icon('info')}Sobre o livro</a>
        </div>
      </div>
      <div class="art-controls" role="group" aria-label="Ilustrações de capa">
        <button type="button" data-step="-1" aria-label="Ilustração anterior">${icon('prev')}</button>
        <span role="status" class="sr-only">${artwork[0][1]}</span>
        ${artwork.map(([name], index) => `<button type="button" class="art-dot" aria-label="Mostrar ${name === 'grupo' ? 'capa original com todos os personagens' : name}" data-index="${index}" aria-pressed="${!index}"></button>`).join('')}
        <button type="button" data-step="1" aria-label="Próxima ilustração">${icon('next')}</button>
      </div>
    </div>
  </section>`;
}

function chapterCard(chapter, latest) {
  const number = String(chapter.number).padStart(2, '0');
  return `<a class="episode" href="#/capitulos/${chapter.number}">
    <div class="episode-picture">
      <img src="${chapterThumbnail(chapter.number)}" alt="${escapeHtml(chapter.cover.alt)}" width="720" height="480">
      ${latest ? '<span class="new-label">Novo</span>' : ''}
    </div>
    <span class="episode-number">Capítulo ${number}</span>
    <h3>${chapterTitle(chapter)}</h3>
  </a>`;
}

function heading(title, path) {
  return `<div class="shelf-title"><h2>${title}</h2><a href="#/${path}" aria-label="Ver todos os ${path === 'capitulos' ? 'capítulos' : 'personagens'}">Ver todos ${icon('arrow')}</a></div>`;
}

export function home(chapters) {
  return `<main id="main" tabindex="-1">
    ${spotlight()}
    <div class="frame shelves">
      <section>
        ${heading('Últimos capítulos', 'capitulos')}
        <div class="episodes">${chapters.slice(-4).reverse().map((chapter, i) => chapterCard(chapter, i === 0)).join('')}</div>
      </section>
      <section>
        ${heading('Personagens', 'personagens')}
        <img class="panorama" src="${book.cover}" alt="Capa original de ISOLADOS com os nove protagonistas diante do Colégio Super" loading="lazy">
        <div class="cast">${characters.map(c => `<a href="#/personagens/${c.name.toLowerCase()}">
          <img src="/images/art-thumbnails/character-${c.name.toLowerCase()}.webp" loading="lazy" alt="">
          <span>${escapeHtml(c.name)}</span>
        </a>`).join('')}</div>
      </section>
      <section class="author-note">
        <img class="author-symbol" src="${book.symbol}" alt="" loading="lazy">
        <div><h2>Mensagem do autor</h2><p>${escapeHtml(welcome.message)}</p>
        <button class="welcome-reopen" type="button">Ler mensagem completa ${icon('arrow')}</button></div>
      </section>
    </div>
  </main>`;
}

export function bindSpotlight() {
  const controls = document.querySelector('.art-controls');
  if (!controls) return;
  const image = document.querySelector('.spotlight-art');
  const dots = controls.querySelectorAll('.art-dot');
  let current = 0;
  for (const button of controls.querySelectorAll('button')) {
    button.onclick = () => {
      current = button.dataset.step
        ? (current + Number(button.dataset.step) + artwork.length) % artwork.length
        : Number(button.dataset.index);
      const [name, alt] = artwork[current];
      image.src = name === 'grupo' ? book.cover : `/images/destaques/${name}.webp`;
      image.closest('.spotlight').classList.toggle('group-cover', name === 'grupo');
      image.alt = alt;
      controls.querySelector('[role=status]').textContent = alt;
      dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
    };
  }
}
