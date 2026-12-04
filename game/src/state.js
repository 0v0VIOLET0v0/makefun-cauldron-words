// state.js — the rules of Cauldron Words, with no DOM in it.
// The twist: every word you brew is EATEN. Its letters leave the tray for
// good, and the next potion must be brewed from what is left plus three fresh
// letters. A valid wrong word still eats its letters, so every guess costs
// something; a word that is not in the wordbook eats nothing.

import { RECIPES, WORDS, isKnownWord } from './words.js';

export const ROUNDS_PER_GAME = 5;
export const GUESSES_PER_ROUND = 4;
export const START_HEARTS = 3;
export const BREW_POINTS = 100;
export const BREW_SPEED_BONUS = 15;
export const VALID_WORD_POINTS = 10;
export const HINT_COST = 15;
export const WIN_BREWS = 3;
export const TRAY_SIZE = 12;
const FRESH_LETTERS = 3;
const DECOYS = 'AEIOUBCDFGHKLMNPRSTVWY';

/** A tiny seeded random generator, so a seed always deals the same game. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(letters, rand) {
  const arr = [...letters];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Pick a same-length word that is not the target and needs only 1-3 new letters. */
function pickDecoyWord(target, rand) {
  const same = [...WORDS].filter((w) => w.length === target.length && w !== target);
  for (const word of shuffled(same, rand)) {
    const counts = {};
    for (const ch of target) counts[ch] = (counts[ch] || 0) + 1;
    let extra = 0;
    for (const ch of word) {
      if (counts[ch]) counts[ch] -= 1;
      else extra += 1;
    }
    if (extra >= 1 && extra <= 3) return word;
  }
  return null;
}

/**
 * Build a tray that can spell `target`, keeping the `keep` letters left over.
 * A same-length decoy word's letters are always mixed in, so every round has
 * at least one real wrong word the tray can spell — the trap that eats letters.
 */
export function buildTray(target, keep, rand) {
  const letters = [...keep];
  const need = {};
  for (const ch of target) need[ch] = (need[ch] || 0) + 1;
  for (const ch of letters) if (need[ch]) need[ch] -= 1;
  for (const ch of Object.keys(need)) for (let i = 0; i < need[ch]; i += 1) letters.push(ch);
  const decoy = pickDecoyWord(target, rand);
  if (decoy) {
    const counts = {};
    for (const ch of letters) counts[ch] = (counts[ch] || 0) + 1;
    for (const ch of decoy) {
      if (counts[ch]) counts[ch] -= 1;
      else letters.push(ch);
    }
  }
  while (letters.length < TRAY_SIZE) letters.push(DECOYS[Math.floor(rand() * DECOYS.length)]);
  return shuffled(trimTray(letters, target, decoy), rand).map((letter, i) => ({ id: i, letter, eaten: false }));
}

/**
 * Cut a tray down to TRAY_SIZE, reserving every letter the target needs
 * first, then every letter the decoy word needs, then the rest — so the tray
 * is never over full and both the recipe and its decoy stay spellable.
 */
function trimTray(letters, target, decoy) {
  const needTarget = {};
  for (const ch of target) needTarget[ch] = (needTarget[ch] || 0) + 1;
  const needDecoy = {};
  if (decoy) for (const ch of decoy) needDecoy[ch] = (needDecoy[ch] || 0) + 1;
  const kept = [];
  const decoySpare = [];
  const otherSpare = [];
  for (const ch of letters) {
    if (needTarget[ch]) { needTarget[ch] -= 1; kept.push(ch); }
    else if (needDecoy[ch]) { needDecoy[ch] -= 1; decoySpare.push(ch); }
    else otherSpare.push(ch);
  }
  return [...kept, ...decoySpare, ...otherSpare].slice(0, TRAY_SIZE);
}

/** A fresh game. `seed` picks the recipe order and the trays. */
export function createGame(seed) {
  const rand = mulberry32(seed);
  const order = shuffled(RECIPES.map((_, i) => i), rand).slice(0, ROUNDS_PER_GAME);
  const game = {
    seed,
    screen: 'howto',
    roundIndex: 0,
    recipes: order.map((i) => RECIPES[i]),
    tray: [],
    current: [],
    guesses: [],
    attemptsLeft: GUESSES_PER_ROUND,
    revealed: 0,
    hearts: START_HEARTS,
    score: 0,
    brewed: 0,
    message: '',
    messageKind: 'info',
    over: null,
    rand,
  };
  game.tray = buildTray(game.recipes[0].target, [], rand);
  return game;
}

export function currentRecipe(game) {
  return game.recipes[game.roundIndex];
}

export function currentWord(game) {
  return game.current.map((t) => t.letter).join('');
}

/** The target with revealed hint letters shown and the rest as dots. */
export function targetPattern(game) {
  const target = currentRecipe(game).target;
  return [...target].map((ch, i) => (i < game.revealed ? ch : '·')).join(' ');
}

/** Colour each letter of a guess against the target: hit / near / miss. */
export function markGuess(guess, target) {
  const marks = Array(guess.length).fill('miss');
  const left = {};
  for (let i = 0; i < target.length; i += 1) {
    if (guess[i] === target[i]) marks[i] = 'hit';
    else left[target[i]] = (left[target[i]] || 0) + 1;
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (marks[i] === 'hit') continue;
    if (left[guess[i]]) {
      marks[i] = 'near';
      left[guess[i]] -= 1;
    }
  }
  return marks;
}

function setMessage(game, text, kind = 'info') {
  game.message = text;
  game.messageKind = kind;
}

function startRound(game) {
  game.guesses = [];
  game.attemptsLeft = GUESSES_PER_ROUND;
  game.revealed = 0;
  game.current = [];
}

function advanceRound(game) {
  game.roundIndex += 1;
  if (game.roundIndex >= ROUNDS_PER_GAME) return endGame(game);
  const keep = game.tray.filter((t) => !t.eaten).map((t) => t.letter);
  game.tray = buildTray(currentRecipe(game).target, keep, game.rand);
  startRound(game);
}

function endGame(game) {
  const won = game.brewed >= WIN_BREWS;
  game.screen = 'over';
  game.over = {
    won,
    title: won ? 'MASTER BREWER!' : 'THE FIRE WENT OUT',
    line: won
      ? `You brewed ${game.brewed} of ${ROUNDS_PER_GAME} potions — the cauldron sings your name.`
      : `You brewed ${game.brewed} of ${ROUNDS_PER_GAME} potions — the fire faded before the last brew.`,
  };
}

/** Begin play from the how-to screen. */
export function startGame(game) {
  game.screen = 'play';
  startRound(game);
  setMessage(game, `Potion 1 of ${ROUNDS_PER_GAME}: read the clue, brew the word!`);
}

/** Add a tray tile to the word being built. Returns false when it cannot. */
export function pickTile(game, tileId) {
  if (game.screen !== 'play') return false;
  const tile = game.tray.find((t) => t.id === tileId);
  if (!tile || tile.eaten || game.current.some((t) => t.id === tileId)) return false;
  if (currentWord(game).length >= currentRecipe(game).target.length) return false;
  game.current.push(tile);
  return true;
}

/** Type a letter from the keyboard: use the first free matching tile. */
export function typeLetter(game, letter) {
  const ch = letter.toUpperCase();
  const tile = game.tray.find((t) => !t.eaten && t.letter === ch && !game.current.some((c) => c.id === t.id));
  return tile ? pickTile(game, tile.id) : false;
}

export function clearWord(game) {
  game.current = [];
}

/** Give up on this potion: lose a heart and move on (or end the game). */
export function skipRound(game) {
  if (game.screen !== 'play') return;
  const target = currentRecipe(game).target;
  game.hearts -= 1;
  if (game.hearts <= 0) {
    setMessage(game, `You let "${target}" go. No hearts left.`, 'bad');
    endGame(game);
    return;
  }
  setMessage(game, `You let "${target}" go — a heart is lost, the next potion awaits.`, 'bad');
  advanceRound(game);
  if (game.screen === 'play') setMessage(game, `Potion ${game.roundIndex + 1} of ${ROUNDS_PER_GAME}: ${currentRecipe(game).clue}`, 'info');
}

/** Reveal the next letter of the target for points. */
export function useHint(game) {
  if (game.screen !== 'play') return false;
  const target = currentRecipe(game).target;
  if (game.revealed >= target.length - 1 || game.score < HINT_COST) return false;
  game.score -= HINT_COST;
  game.revealed += 1;
  setMessage(game, `Hint: the word starts ${target.slice(0, game.revealed)}… (−${HINT_COST} pts)`);
  return true;
}

/**
 * Brew the word in the slot. Returns 'brewed' | 'valid' | 'rejected' | 'round-lost'.
 * A rejected word costs nothing; every accepted word eats its letters.
 */
export function submitWord(game) {
  if (game.screen !== 'play') return 'rejected';
  const word = currentWord(game);
  const target = currentRecipe(game).target;
  if (word.length === 0) {
    setMessage(game, 'Pick letters from the tray first!', 'warn');
    return 'rejected';
  }
  if (word.length !== target.length) {
    setMessage(game, `"${word}" is ${word.length} letters — this recipe needs ${target.length}. Nothing is eaten.`, 'warn');
    return 'rejected';
  }
  if (!isKnownWord(word)) {
    setMessage(game, `"${word}" is not in the wordbook — nothing is eaten. Try a real word.`, 'warn');
    return 'rejected';
  }
  const marks = markGuess(word, target);
  game.guesses.push({ word, marks });
  for (const tile of game.current) tile.eaten = true;
  game.current = [];
  game.attemptsLeft -= 1;

  if (word === target) {
    const bonus = game.attemptsLeft * BREW_SPEED_BONUS;
    game.score += BREW_POINTS + bonus;
    game.brewed += 1;
    setMessage(game, `✨ "${word}" brewed! +${BREW_POINTS + bonus} pts. The letters are eaten — fresh ones drop in.`, 'good');
    const fresh = [];
    for (let i = 0; i < FRESH_LETTERS; i += 1) fresh.push(DECOYS[Math.floor(game.rand() * DECOYS.length)]);
    game.tray.push(...fresh.map((letter, i) => ({ id: 1000 + game.roundIndex * 10 + i, letter, eaten: false })));
    advanceRound(game);
    if (game.screen === 'play') setMessage(game, `Potion ${game.roundIndex + 1} of ${ROUNDS_PER_GAME}: ${currentRecipe(game).clue}`, 'info');
    return 'brewed';
  }

  game.score += VALID_WORD_POINTS;
  game.revealed = Math.min(game.revealed + 1, target.length - 1);
  if (game.attemptsLeft <= 0) {
    game.hearts -= 1;
    if (game.hearts <= 0) {
      setMessage(game, `The word was "${target}". No hearts left.`, 'bad');
      endGame(game);
      return 'round-lost';
    }
    setMessage(game, `Out of tries! The word was "${target}". A heart is lost — the next potion awaits.`, 'bad');
    advanceRound(game);
    if (game.screen === 'play') setMessage(game, `Potion ${game.roundIndex + 1} of ${ROUNDS_PER_GAME}: ${currentRecipe(game).clue}`, 'info');
    return 'round-lost';
  }
  setMessage(
    game,
    `"${word}" is a real word (+${VALID_WORD_POINTS} pts) but not the recipe — its letters are eaten! Hint: ${target.slice(0, game.revealed)}…`,
    'warn',
  );
  return 'valid';
}
