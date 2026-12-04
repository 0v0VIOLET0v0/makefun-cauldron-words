// words.js — the wordbook and the potion recipes for Cauldron Words.
// Every target word and every valid guess comes from this file alone, so the
// game never needs a network request to check a word.
export const RECIPES = [
  { target: 'MOON', theme: 'Night Sky', clue: 'It glows in the night sky and pulls the tides.' },
  { target: 'EMBER', theme: 'Fire', clue: 'A small hot coal that still glows after the flame dies.' },
  { target: 'RIVER', theme: 'Water', clue: 'It flows to the sea and never flows uphill.' },
  { target: 'HONEY', theme: 'Sweet Things', clue: 'Bees make it; bears steal it; toast loves it.' },
  { target: 'STORM', theme: 'Weather', clue: 'Thunder, lightning and rain arrive with it.' },
  { target: 'APPLE', theme: 'Orchard', clue: 'Keeps the doctor away, one a day, so they say.' },
  { target: 'CANDLE', theme: 'Light', clue: 'Wax, wick and flame: it lights a dark room.' },
  { target: 'BRIDGE', theme: 'Crossings', clue: 'It spans a river so feet stay dry.' },
  { target: 'GARDEN', theme: 'Green Things', clue: 'Flowers and vegetables grow here behind a fence.' },
  { target: 'WINTER', theme: 'Seasons', clue: 'Snow, scarves and short days belong to it.' },
];

// A plain wordbook of common 3-6 letter words. A guess is accepted only when
// it is in this list, so "valid word" always means something a player knows.
export const WORDS = new Set([
  'MOON', 'EMBER', 'RIVER', 'HONEY', 'STORM', 'APPLE', 'CANDLE', 'BRIDGE', 'GARDEN', 'WINTER',
  'STAR', 'SUN', 'SKY', 'SEA', 'RAIN', 'SNOW', 'WIND', 'FIRE', 'WOOD', 'STONE', 'LEAF', 'TREE',
  'BEAR', 'WOLF', 'FROG', 'BIRD', 'FISH', 'CAT', 'DOG', 'OWL', 'FOX', 'DEER', 'GOAT', 'LION',
  'CAKE', 'BREAD', 'MILK', 'SUGAR', 'SALT', 'SOUP', 'RICE', 'CORN', 'BEAN', 'PEAR', 'PLUM', 'FIG',
  'BOOK', 'PAGE', 'WORD', 'SONG', 'TALE', 'POEM', 'NOTE', 'LETTER', 'PEN', 'INK', 'MAP', 'KEY',
  'DOOR', 'WALL', 'ROOF', 'STAIR', 'CHAIR', 'TABLE', 'LAMP', 'CLOCK', 'BELL', 'RING', 'GOLD', 'SILVER',
  'IRON', 'COAL', 'ASH', 'SMOKE', 'FLAME', 'SPARK', 'LIGHT', 'DARK', 'SHADOW', 'DREAM', 'SLEEP', 'NIGHT',
  'DAWN', 'DUSK', 'NOON', 'MORNING', 'EVENING', 'SPRING', 'SUMMER', 'AUTUMN', 'FROST', 'ICE', 'COLD', 'WARM',
  'ROAD', 'PATH', 'TRAIL', 'FIELD', 'HILL', 'LAKE', 'POND', 'WELL', 'CAVE', 'CLIFF', 'SAND', 'BEACH',
  'SHIP', 'BOAT', 'SAIL', 'ANCHOR', 'WAVE', 'TIDE', 'STORMY', 'CLOUD', 'THUNDER', 'BOLT', 'RAINY', 'SUNNY',
  'MINT', 'ROSE', 'TULIP', 'DAISY', 'FERN', 'MOSS', 'ROOT', 'SEED', 'BLOOM', 'PETAL', 'THORN', 'VINE',
  'KING', 'QUEEN', 'KNIGHT', 'CASTLE', 'TOWER', 'CROWN', 'SWORD', 'SHIELD', 'HORSE', 'RIDER', 'BATTLE', 'BRAVE',
  'HEART', 'MIND', 'SOUL', 'HOPE', 'JOY', 'CALM', 'BRAVE', 'WISE', 'KIND', 'TRUE', 'FREE', 'SAFE',
  'FAST', 'SLOW', 'HIGH', 'LOW', 'LONG', 'SHORT', 'WIDE', 'DEEP', 'SOFT', 'HARD', 'SWEET', 'SOUR',
  'MELON', 'LEMON', 'GRAPE', 'BERRY', 'PEACH', 'MANGO', 'CHERRY', 'ORANGE', 'BANANA', 'CARROT', 'POTATO', 'ONION',
  'PIANO', 'GUITAR', 'DRUM', 'FLUTE', 'HORN', 'DANCE', 'PAINT', 'BRUSH', 'COLOR', 'CRAYON', 'PAPER', 'SCISSOR',
  'ROBIN', 'EAGLE', 'SPARROW', 'RAVEN', 'SWAN', 'DUCK', 'GOOSE', 'MOUSE', 'RABBIT', 'SNAKE', 'TURTLE', 'MONKEY',
  'OCEAN', 'ISLAND', 'FOREST', 'DESERT', 'MEADOW', 'VALLEY', 'MOUNTAIN', 'VOLCANO', 'GLACIER', 'JUNGLE',
  'MAGIC', 'WITCH', 'WIZARD', 'SPELL', 'POTION', 'BREW', 'CHARM', 'CURSE', 'GHOST', 'DRAGON', 'PHOENIX', 'UNICORN',
  'CANDLE', 'LANTERN', 'TORCH', 'MIRROR', 'WINDOW', 'MIRROR', 'BRIDGE', 'CASTLE', 'VILLAGE', 'MARKET',
  'WINTER', 'SUMMER', 'HARVEST', 'FESTIVAL', 'JOURNEY', 'ADVENTURE', 'TREASURE', 'SECRET', 'MYSTERY', 'PUZZLE',
  'MELON', 'PIZZA', 'PASTA', 'CHEESE', 'BUTTER', 'HONEY', 'JAM', 'SYRUP', 'COOKIE', 'MUFFIN', 'CANDY', 'POPCORN',
  'STREAM', 'WATER', 'FALL', 'SPRING', 'BROOK', 'DELTA', 'BAY', 'SHORE', 'COAST', 'PORT', 'DOCK', 'FERRY',
]);

/** True when `word` is a word a player could reasonably know. */
export function isKnownWord(word) {
  return WORDS.has(word.toUpperCase());
}
