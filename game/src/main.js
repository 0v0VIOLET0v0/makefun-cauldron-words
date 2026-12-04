// main.js — boots Cauldron Words: reads ?shot= / ?seed=, wires keyboard and
// mouse to state.js, and asks render.js to draw after every move.
import { createGame, startGame, pickTile, typeLetter, clearWord, submitWord, useHint, skipRound } from './state.js';
import { buildPage, update } from './render.js';
import { stageShot } from './shots.js';
import { sounds } from './sound.js';

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot');

let game = shot ? stageShot(shot, seed) : createGame(seed);
if (shot === 'won' && game.screen !== 'over') {
  // A seed that cannot be won by the autopilot still shows the end screen.
  game.screen = 'over';
  game.over = { won: game.brewed >= 3, title: 'MASTER BREWER!', line: `You brewed ${game.brewed} of 5 potions.` };
}

const refs = buildPage(document.getElementById('root'), {
  onStart() { startGame(game); sounds.brew(); update(refs, game, handlers); },
  onTile(id) { if (pickTile(game, id)) { sounds.pick(); update(refs, game, handlers); } },
  onBrew() { brew(); },
  onClear() { clearWord(game); update(refs, game, handlers); },
  onHint() { if (useHint(game)) update(refs, game, handlers); },
  onSkip() { skipRound(game); sounds.lost(); update(refs, game, handlers); },
  onAgain() { game = createGame((seed + 7) % 2147483647); startGame(game); update(refs, game, handlers); },
});
const handlers = {
  onTile(id) { if (pickTile(game, id)) { sounds.pick(); update(refs, game, handlers); } },
};

function brew() {
  const before = game.screen;
  const result = submitWord(game);
  if (result === 'brewed') sounds.brew();
  else if (result === 'valid') sounds.valid();
  else if (result === 'round-lost') sounds.lost();
  else sounds.reject();
  if (before !== game.screen || result !== 'rejected') update(refs, game, handlers);
  else update(refs, game, handlers);
}

document.addEventListener('keydown', (event) => {
  if (game.screen !== 'play') {
    if (event.key === 'Enter' && game.screen === 'howto') { startGame(game); update(refs, game, handlers); }
    return;
  }
  if (/^[a-zA-Z]$/.test(event.key)) {
    if (typeLetter(game, event.key)) { sounds.pick(); update(refs, game, handlers); }
  } else if (event.key === 'Enter') {
    brew();
  } else if (event.key === 'Backspace') {
    game.current.pop();
    update(refs, game, handlers);
  } else if (event.key === 'Escape') {
    clearWord(game);
    update(refs, game, handlers);
  } else if (event.key === 'h' || event.key === 'H') {
    if (useHint(game)) update(refs, game, handlers);
  }
});

update(refs, game, handlers);
