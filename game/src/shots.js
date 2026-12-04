// shots.js — the screenshot scenes behind ?shot=howto|play|won.
// Each scene plays the real rules forward from a fresh game with the fixed
// seed, so every frame is what a short game really looks like and the same
// seed always gives the same frame. No DOM is faked: the scene only calls
// the same state functions a player drives.
import { createGame, startGame, submitWord, typeLetter, currentRecipe } from './state.js';
import { WORDS, isKnownWord } from './words.js';

/** Find a real word of the right length that the tray can spell, not the target. */
function findDecoyWord(game) {
  const target = currentRecipe(game).target;
  const letters = game.tray.filter((t) => !t.eaten).map((t) => t.letter);
  const counts = {};
  for (const ch of letters) counts[ch] = (counts[ch] || 0) + 1;
  for (const word of WORDS) {
    if (word === target || word.length !== target.length || !isKnownWord(word)) continue;
    const need = {};
    let ok = true;
    for (const ch of word) {
      need[ch] = (need[ch] || 0) + 1;
      if (need[ch] > (counts[ch] || 0)) { ok = false; break; }
    }
    if (ok) return word;
  }
  return null;
}

/** Type a whole word from the tray, letter by letter. */
function typeWord(game, word) {
  for (const ch of word) typeLetter(game, ch);
}

/**
 * Set `game` to the named scene and return it. Unknown names give the
 * how-to screen, which is also what a player sees first.
 */
export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name === 'play') {
    startGame(game);
    const decoy = findDecoyWord(game);
    if (decoy) {
      typeWord(game, decoy);
      submitWord(game); // a real word, not the recipe: letters eaten, hint shown
    }
    // Leave a half-built word in the slot so the shot shows typing in progress.
    const target = currentRecipe(game).target;
    typeWord(game, target.slice(0, 3));
    return game;
  }
  if (name === 'won') {
    startGame(game);
    while (game.screen === 'play') {
      typeWord(game, currentRecipe(game).target);
      submitWord(game);
    }
    return game;
  }
  return game; // howto: fresh game on the how-to screen
}
