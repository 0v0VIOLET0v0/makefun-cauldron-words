// render.js — draws the game state into the DOM and wires the buttons.
// Nothing here knows the rules; it only shows what state.js decides.
import { currentRecipe, currentWord, targetPattern, ROUNDS_PER_GAME } from './state.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function heartsLine(hearts) {
  return '♥'.repeat(hearts) + '♡'.repeat(3 - hearts);
}

function markClass(mark) {
  return mark === 'hit' ? 'hit' : mark === 'near' ? 'near' : 'miss';
}

/** Build the static page skeleton once; update() redraws the live parts. */
export function buildPage(root, handlers) {
  root.innerHTML = '';
  const app = el('div', 'app');
  app.append(
    header(),
    howtoPanel(handlers),
    playPanel(handlers),
    overPanel(handlers),
  );
  root.append(app);
  return {
    app,
    howto: app.querySelector('#howto'),
    play: app.querySelector('#play'),
    over: app.querySelector('#over'),
    score: app.querySelector('#score'),
    hearts: app.querySelector('#hearts'),
    potion: app.querySelector('#potion'),
    brewed: app.querySelector('#brewed'),
    clue: app.querySelector('#clue'),
    theme: app.querySelector('#theme'),
    pattern: app.querySelector('#pattern'),
    attempts: app.querySelector('#attempts'),
    slot: app.querySelector('#slot'),
    tray: app.querySelector('#tray'),
    history: app.querySelector('#history'),
    message: app.querySelector('#message'),
    overTitle: app.querySelector('#over-title'),
    overLine: app.querySelector('#over-line'),
    overScore: app.querySelector('#over-score'),
    overStars: app.querySelector('#over-stars'),
  };
}

function header() {
  const h = el('header', 'header');
  h.innerHTML = `<h1>🫕 CAULDRON WORDS</h1><p class="tagline">Brew words. Feed the fire. Every word you spell gets eaten.</p>`;
  return h;
}

function howtoPanel(handlers) {
  const s = el('section', 'panel howto', '');
  s.id = 'howto';
  s.innerHTML = `
    <h2>HOW TO PLAY</h2>
    <div class="twist"><strong>✦ THE TWIST — EATEN LETTERS:</strong> every word you brew is <b>eaten</b>.
    Its letters leave the tray for good. The next potion must be brewed from what is left
    plus 3 fresh letters that drop in. A real word that is <i>not</i> the recipe still eats
    its letters — so every guess costs something. A word that is not in the wordbook eats nothing.</div>
    <ol class="rules">
      <li><b>Read the recipe.</b> Each potion has a clue and a word length. Brew 3 of 5 potions to win.</li>
      <li><b>Pick letters</b> from the tray (click, or type on your keyboard) to fill the brew slot.</li>
      <li><b>Press BREW</b> (or Enter). Green = right letter, right place. Amber = in the word, wrong place. Grey = not in it.</li>
      <li><b>Wrong recipe?</b> You get a hint letter, but the letters are gone. 4 tries per potion; fail one and you lose a heart. Stuck with no word left to spell? <b>Skip potion</b> costs a heart. Lose all 3 hearts and the fire goes out.</li>
    </ol>
    <div class="controls"><b>Controls:</b> click tiles or type letters · <b>Enter</b> brew · <b>Backspace</b> remove a letter · <b>H</b> hint (−15 pts) · <b>Esc</b> clear</div>
    <div class="scoring"><b>Scoring:</b> brew the recipe +100 pts (faster = bonus) · any real word +10 pts · hint −15 pts</div>
    <button id="start-btn" class="big-btn">🔥 LIGHT THE CAULDRON — START</button>`;
  s.querySelector('#start-btn').addEventListener('click', handlers.onStart);
  return s;
}

function playPanel(handlers) {
  const s = el('section', 'panel play', '');
  s.id = 'play';
  s.innerHTML = `
    <div class="statusbar">
      <span id="potion">Potion 1 / 5</span>
      <span id="score">Score 0</span>
      <span id="brewed">🧪 Brewed 0</span>
      <span id="hearts" class="hearts">♥♥♥</span>
    </div>
    <div class="recipe">
      <div id="theme" class="theme">Night Sky</div>
      <div id="clue" class="clue"></div>
      <div id="pattern" class="pattern"></div>
      <div id="attempts" class="attempts"></div>
    </div>
    <div id="slot" class="slot" aria-label="Word being brewed"></div>
    <div id="tray" class="tray" aria-label="Letter tray"></div>
    <div class="actions">
      <button id="brew-btn" class="big-btn">BREW ⏎</button>
      <button id="clear-btn" class="btn">Clear</button>
      <button id="hint-btn" class="btn">Hint −15</button>
      <button id="skip-btn" class="btn">Skip potion −♥</button>
    </div>
    <div id="message" class="message" role="status"></div>
    <div id="history" class="history"></div>`;
  s.querySelector('#brew-btn').addEventListener('click', handlers.onBrew);
  s.querySelector('#clear-btn').addEventListener('click', handlers.onClear);
  s.querySelector('#hint-btn').addEventListener('click', handlers.onHint);
  s.querySelector('#skip-btn').addEventListener('click', handlers.onSkip);
  return s;
}

function overPanel(handlers) {
  const s = el('section', 'panel over', '');
  s.id = 'over';
  s.innerHTML = `
    <h2 id="over-title"></h2>
    <p id="over-line" class="over-line"></p>
    <div id="over-stars" class="stars"></div>
    <p id="over-score" class="over-score"></p>
    <button id="again-btn" class="big-btn">↻ BREW AGAIN</button>`;
  s.querySelector('#again-btn').addEventListener('click', handlers.onAgain);
  return s;
}

/** Redraw every live part from `game`. */
export function update(refs, game, handlers) {
  refs.howto.style.display = game.screen === 'howto' ? '' : 'none';
  refs.play.style.display = game.screen === 'play' ? '' : 'none';
  refs.over.style.display = game.screen === 'over' ? '' : 'none';
  if (game.screen === 'howto') return;
  if (game.screen === 'over' && game.over) {
    refs.overTitle.textContent = game.over.title;
    refs.overLine.textContent = game.over.line;
    refs.overScore.textContent = `Final score: ${game.score}  ·  Potions brewed: ${game.brewed} / ${ROUNDS_PER_GAME}`;
    refs.overStars.textContent = '★'.repeat(game.brewed) + '☆'.repeat(ROUNDS_PER_GAME - game.brewed);
    return;
  }
  const recipe = currentRecipe(game);
  refs.potion.textContent = `Potion ${game.roundIndex + 1} / ${ROUNDS_PER_GAME}`;
  refs.score.textContent = `Score ${game.score}`;
  refs.brewed.textContent = `🧪 Brewed ${game.brewed}`;
  refs.hearts.textContent = heartsLine(game.hearts);
  refs.theme.textContent = `Theme: ${recipe.theme}`;
  refs.clue.textContent = recipe.clue;
  refs.pattern.textContent = `Word: ${targetPattern(game)}  (${recipe.target.length} letters)`;
  refs.attempts.textContent = `Tries left: ${'●'.repeat(game.attemptsLeft)}${'○'.repeat(4 - game.attemptsLeft)}`;

  refs.slot.innerHTML = '';
  const word = currentWord(game);
  for (let i = 0; i < recipe.target.length; i += 1) {
    refs.slot.append(el('span', 'slot-tile' + (word[i] ? ' filled' : ''), word[i] || '·'));
  }

  refs.tray.innerHTML = '';
  for (const tile of game.tray) {
    const b = el('button', 'tile' + (tile.eaten ? ' eaten' : '') + (game.current.some((t) => t.id === tile.id) ? ' picked' : ''), tile.eaten ? '×' : tile.letter);
    b.disabled = tile.eaten || game.current.some((t) => t.id === tile.id);
    b.setAttribute('aria-label', tile.eaten ? 'eaten letter' : `letter ${tile.letter}`);
    b.addEventListener('click', () => handlers.onTile(tile.id));
    refs.tray.append(b);
  }

  refs.message.textContent = game.message;
  refs.message.className = `message ${game.messageKind}`;

  refs.history.innerHTML = '';
  if (game.guesses.length > 0) {
    refs.history.append(el('h3', '', 'Your brews this potion:'));
    for (const g of game.guesses) {
      const row = el('div', 'guess-row');
      [...g.word].forEach((ch, i) => row.append(el('span', `guess-tile ${markClass(g.marks[i])}`, ch)));
      row.append(el('span', 'guess-note', g.word === recipe.target ? '✓ the recipe!' : 'not the recipe — letters eaten'));
      refs.history.append(row);
    }
    const legend = el('p', 'legend', '🟢 right letter, right place   🟡 in the word, wrong place   ⚪ not in the word');
    refs.history.append(legend);
  }
}
