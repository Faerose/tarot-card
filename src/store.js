const fs = require('fs');
const path = require('path');
const { app } = require('electron');

const defaultDeck = require('./data/default-deck.js');

const file = () => path.join(app.getPath('userData'), 'data.json');
const imgDir = () => path.join(app.getPath('userData'), 'images');

function load() {
  try {
    return JSON.parse(fs.readFileSync(file(), 'utf8'));
  } catch {
    return { decks: [], overrides: {}, activeDeck: 'default', history: [] };
  }
}

function save(data) {
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), JSON.stringify(data, null, 2));
}

const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' };

function imageDataUrl(rel) {
  if (!rel) return null;
  try {
    const p = path.join(imgDir(), rel);
    if (!p.startsWith(imgDir())) return null;
    return `data:${mime[path.extname(p).toLowerCase()] || 'image/png'};base64,${fs.readFileSync(p).toString('base64')}`;
  } catch {
    return null;
  }
}

// Copy an image into app storage and return its relative path.
function storeImage(deckId, cardId, srcPath) {
  const ext = path.extname(srcPath).toLowerCase();
  if (!mime[ext]) throw new Error('Unsupported image type: ' + ext);
  const rel = path.join(deckId, `${cardId}${ext}`);
  fs.mkdirSync(path.join(imgDir(), deckId), { recursive: true });
  fs.copyFileSync(srcPath, path.join(imgDir(), rel));
  return rel;
}

// Merge a deck with the user's meaning/image overrides and inline images.
const TEXT_FIELDS = ['upright', 'reversed', 'keywords', 'description', 'advice', 'love', 'career'];

function resolveDeck(data, deck) {
  const ov = data.overrides[deck.id] || {};
  return {
    id: deck.id,
    name: deck.name,
    builtIn: !!deck.builtIn,
    cards: deck.cards.map((c) => {
      const o = ov[c.id] || {};
      return {
        id: c.id,
        name: c.name,
        group: c.group,
        upright: o.upright ?? c.upright,
        reversed: o.reversed ?? c.reversed,
        keywords: o.keywords ?? c.keywords ?? '',
        description: o.description ?? c.description ?? '',
        advice: o.advice ?? c.advice ?? '',
        love: o.love ?? c.love ?? '',
        career: o.career ?? c.career ?? '',
        edited: TEXT_FIELDS.some((k) => o[k] !== undefined),
        image: imageDataUrl(o.image || c.image),
      };
    }),
  };
}

function allDecks(data) {
  return [defaultDeck, ...data.decks];
}

module.exports = {
  TEXT_FIELDS, load, save, storeImage, resolveDeck, allDecks, defaultDeck };
