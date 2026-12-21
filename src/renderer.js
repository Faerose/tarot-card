const view = document.getElementById('view');
const $ = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

window.tarot.version().then((v) => { document.getElementById('version').textContent = `v${v}`; });
window.tarot.onUpdateStatus((msg) => { document.getElementById('update-status').textContent = msg; });

function art(card) {
  return card.image
    ? `<img class="art" src="${card.image}" alt="${esc(card.name)}">`
    : `<div class="art gen">${esc(card.name)}</div>`;
}

let currentDeckId = null;

async function renderDecks() {
  const { active, decks } = await window.tarot.decks.list();
  currentDeckId = currentDeckId && decks.some((d) => d.id === currentDeckId) ? currentDeckId : active;
  const deck = await window.tarot.decks.get(currentDeckId);

  view.innerHTML = '';
  const bar = $(`<div class="bar">
    <select id="deckSel">${decks.map((d) => `<option value="${d.id}" ${d.id === currentDeckId ? 'selected' : ''}>${esc(d.name)} (${d.count})</option>`).join('')}</select>
    <button id="useDeck">${currentDeckId === active ? 'Active for pulls' : 'Use for pulls'}</button>
    <button id="importDeck">Import deck…</button>
    <button id="tplDeck">Save deck template…</button>
    ${deck.builtIn ? '' : '<button id="delDeck" class="danger">Delete deck</button>'}
  </div>`);
  view.append(bar);
  const grid = $('<div class="grid"></div>');
  deck.cards.forEach((c) => {
    const el = $(`<div class="card">${art(c)}<div>${esc(c.name)}</div>${c.edited ? '<div class="edited">your meaning</div>' : ''}</div>`);
    el.onclick = () => editCard(deck, c);
    grid.append(el);
  });
  view.append(grid);

  bar.querySelector('#deckSel').onchange = (e) => { currentDeckId = e.target.value; renderDecks(); };
  bar.querySelector('#useDeck').onclick = async () => { await window.tarot.decks.setActive(currentDeckId); renderDecks(); };
  bar.querySelector('#importDeck').onclick = async () => {
    try { const id = await window.tarot.decks.import(); if (id) currentDeckId = id; } catch (e) { alert(e.message); }
    
const fmt = (iso) => new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

function shuffleDraw(n, total) {
  const idx = Array.from({ length: total }, (_, i) => i);
  const rnd = (max) => { const a = new Uint32Array(1); let x; do { crypto.getRandomValues(a); x = a[0]; } while (x >= 4294967296 - (4294967296 % max)); return x % max; };
  for (let i = total - 1; i > 0; i--) { const j = rnd(i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, n).map((i) => ({ i, reversed: rnd(2) === 1 }));
}


const SUIT_THEME = {
  Wands: 'action, drive and creativity',
  Cups: 'feelings and relationships',
  Swords: 'thoughts, communication and conflict',
  Pentacles: 'work, money and the practical side of life',
};

const firstSentence = (t) => (String(t).split(/(?<=[.!?])\s/)[0] || '').replace(/[.]+$/, '');
const lc = (t) => t.charAt(0).toLowerCase() + t.slice(1);

// Builds a written reading from the cards, positions and your meanings. Works offline.
function interpret(cards, question, forWhom) {
  const n = cards.length;
  const parts = [];
  const intro = [forWhom ? `For ${forWhom}` : 'This pull', question ? `on the question "${question}"` : ''].filter(Boolean).join(' ');
  parts.push(`${intro}: ${n === 1 ? 'a single card was drawn.' : `${n} cards were drawn.`}`);

  const bits = cards.map((c) => `${c.position}: ${c.name}${c.reversed ? ' (reversed)' : ''} points to ${lc(firstSentence(c.meaning))}.`);
  parts.push(bits.join(' '));

  const majors = cards.filter((c) => c.group === 'Major Arcana').length;
  if (cards.some((c) => c.group)) {
    if (majors / n >= 0.5 && n > 1) parts.push(`${majors} of the ${n} cards are Major Arcana, so this reading touches on significant, life-shaping themes.`);
    else if (majors === 0 && n > 2) parts.push('There are no Major Arcana cards, so the focus is on everyday matters you have a lot of say in.');
    const counts = {};
    cards.forEach((c) => { if (SUIT_THEME[c.group]) counts[c.group] = (counts[c.group] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (top && top[1] >= 2 && top[1] / n >= 0.3) parts.push(`${top[0]} appear ${top[1]} times, which puts the spotlight on ${SUIT_THEME[top[0]]}.`);
  }

  const rev = cards.filter((c) => c.reversed).length;
  if (n > 1) {
    if (rev === 0) parts.push('Every card is upright, so the energy is flowing openly.');
    else if (rev / n >= 0.5) parts.push(`${rev} of the ${n} cards are reversed, suggesting blocks, delays or inner work to do before things move.`);
    else parts.push(`${rev} reversed card${rev > 1 ? 's' : ''} point${rev === 1 ? 's' : ''} to where the energy is held back or turned inward.`);
  }

  const last = cards[n - 1];
  if (n === 3) parts.push(`Taken together, the story runs from ${cards[0].name} in the past, through ${cards[1].name} now, toward ${last.name}.`);
  else if (n === 10) parts.push(`The outcome card, ${last.name}${last.reversed ? ' (reversed)' : ''}, shows where this is heading if nothing changes.`);
  parts.push('Treat this as a prompt for reflection rather than a prediction, and add your own intuition.');
  return parts.join('\n\n');
}

const interpHtml = (t) => `<h3 style="margin-bottom:4px">Interpretation</h3>${esc(t).split('\n\n').map((p) => `<p>${p}</p>`).join('')}`;

function cardTile(c, position, reversed) {
  return `<div class="card" style="cursor:default"><div class="edited">${esc(position)}</div>
    <div style="${reversed ? 'transform:rotate(180deg)' : ''}">${art(c)}</div>
    <div>${esc(c.name)}${reversed ? ' (reversed)' : ''}</div></div>`;
}

function meaningList(cards) {
  return cards.map((c) => `<p><b>${esc(c.position)}: ${esc(c.name)}${c.reversed ? ' (reversed)' : ''}</b><br>${esc(c.meaning)}</p>`).join('');
}

async function renderPull() {
  const { active } = await window.tarot.decks.list();
  const deck = await window.tarot.decks.get(active);
  view.innerHTML = '';
  const form = $(`<div>
    <div class="bar">
      <select id="spread">${Object.entries(SPREADS).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('')}</select>
      <input id="who" placeholder="Who is the pull for?" size="22">
      <input id="q" placeholder="What is the question?" size="40">
      <button id="draw">Draw</button>
      <span class="edited">Deck: ${esc(deck.name)}</span>
    </div>
    <div id="result"></div></div>`);
  view.append(form);
  const result = form.querySelector('#result');
  form.querySelector('#draw').onclick = async () => {
    const spread = SPREADS[form.querySelector('#spread').value];
    const drawn = shuffleDraw(spread.positions.length, deck.cards.length);
    const cards = drawn.map((d, k) => {
      const c = deck.cards[d.i];
      return { cardId: c.id, name: c.name, group: c.group, position: spread.positions[k], reversed: d.reversed, meaning: d.reversed ? c.reversed : c.upright };
    });
    const forWhom = form.querySelector('#who').value;
    const question = form.querySelector('#q').value;
    const interpretation = interpret(cards, question, forWhom);
    const saved = await window.tarot.history.add({
      spread: spread.name, deckId: deck.id, deckName: deck.name,
      forWhom, question, notes: '', cards, interpretation,
    });
    result.innerHTML = `<p class="edited">Saved to history · ${esc(fmt(saved.date))}</p>
      <div class="grid">${cards.map((c, k) => cardTile(deck.cards[drawn[k].i], c.position, c.reversed)).join('')}</div>
      ${meaningList(cards)}
      ${interpHtml(interpretation)}
      <label>Notes</label><textarea id="notes" placeholder="Your notes about this pull"></textarea>
      <div class="bar"><button id="saveNotes">Save notes</button></div>`;
    result.querySelector('#saveNotes').onclick = async (e) => {
      await window.tarot.history.update(saved.id, { notes: result.querySelector('#notes').value });
      e.target.textContent = 'Saved';
    };
  };
}

async function renderHistory() {
  const list = await window.tarot.history.list();
  view.innerHTML = '';
  if (!list.length) { view.innerHTML = '<p>No pulls yet. Draw one from "New pull".</p>'; return; }
  list.forEach((h) => {
    const row = $(`<div class="card" style="text-align:left;margin-bottom:10px">
      <b>${esc(fmt(h.date))}</b> · ${esc(h.spread)}${h.forWhom ? ' · for ' + esc(h.forWhom) : ''}<br>
      ${h.question ? esc(h.question) + '<br>' : ''}<span class="edited">${h.cards.map((c) => esc(c.name) + (c.reversed ? ' (R)' : '')).join(', ')}</span></div>`);
    row.onclick = () => showPull(h);
    view.append(row);
  });
}

async function showPull(h) {
  const deck = await window.tarot.decks.get(h.deckId).catch(() => null);
  const byId = Object.fromEntries(((deck && deck.cards) || []).map((c) => [c.id, c]));
  const m = $(`<div class="modal"><div style="width:720px">
    <h2 style="margin:0">${esc(fmt(h.date))}</h2>
    <div class="edited">${esc(h.spread)} · ${esc(h.deckName)}</div>
    <label>Who was it for</label><input id="who" value="${esc(h.forWhom)}" style="width:100%;box-sizing:border-box">
    <label>Question</label><input id="q" value="${esc(h.question)}" style="width:100%;box-sizing:border-box">
    <div class="grid" style="margin-top:12px">${h.cards.map((c) => cardTile(byId[c.cardId] || { name: c.name }, c.position, c.reversed)).join('')}</div>
    ${meaningList(h.cards)}
    ${h.interpretation ? interpHtml(h.interpretation) : ''}
    <label>Notes</label><textarea id="notes">${esc(h.notes)}</textarea>
    <div class="bar" style="margin-top:12px"><button id="save">Save</button><button id="del" class="danger">Delete pull</button><button id="close">Close</button></div>
  </div></div>`);
  document.body.append(m);
  const close = () => { m.remove(); renderHistory(); };
  m.querySelector('#close').onclick = close;
  m.querySelector('#save').onclick = async () => {
    await window.tarot.history.update(h.id, { forWhom: m.querySelector('#who').value, question: m.querySelector('#q').value, notes: m.querySelector('#notes').value });
    close();
  };
  m.querySelector('#del').onclick = async () => { if (confirm('Delete this pull?')) { await window.tarot.history.remove(h.id); close(); } };
}

const tabs = { pull: renderPull, history: renderHistory, decks: renderDecks };
document.querySelectorAll('nav button').forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll('nav button').forEach((x) => x.classList.toggle('active', x === b));
    tabs[b.dataset.tab]();
  };
});
renderPull();
  };
  bar.querySelector('#tplDeck').onclick = () => window.tarot.decks.exportTemplate();
  const del = bar.querySelector('#delDeck');
  if (del) del.onclick = async () => {
    if (confirm(`Delete "${deck.name}"?`)) { await window.tarot.decks.remove(deck.id); currentDeckId = null; renderDecks(); }
  };
}

function editCard(deck, c) {
  const m = $(`<div class="modal"><div>
    ${art(c)}
    <h2 style="margin:0;text-align:center">${esc(c.name)}</h2>
    <label>Upright meaning</label><textarea id="up">${esc(c.upright)}</textarea>
    <label>Reversed meaning</label><textarea id="rev">${esc(c.reversed)}</textarea>
    <div class="bar" style="margin-top:16px">
      <button id="save">Save</button>
      <button id="img">Choose picture…</button>
      <button id="reset">Reset meanings</button>
      <button id="close">Close</button>
    </div>
  </div></div>`);
  document.body.append(m);
  const close = () => { m.remove(); renderDecks(); };
  m.querySelector('#close').onclick = close;
  m.querySelector('#save').onclick = async () => {
    await window.tarot.cards.setMeaning(deck.id, c.id, m.querySelector('#up').value, m.querySelector('#rev').value);
    close();
  };
  m.querySelector('#reset').onclick = async () => { await window.tarot.cards.resetMeaning(deck.id, c.id); close(); };
  m.querySelector('#img').onclick = async () => { if (await window.tarot.cards.setImage(deck.id, c.id)) close(); };
}


const fmt = (iso) => new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

function shuffleDraw(n, total) {
  const idx = Array.from({ length: total }, (_, i) => i);
  const rnd = (max) => { const a = new Uint32Array(1); let x; do { crypto.getRandomValues(a); x = a[0]; } while (x >= 4294967296 - (4294967296 % max)); return x % max; };
  for (let i = total - 1; i > 0; i--) { const j = rnd(i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, n).map((i) => ({ i, reversed: rnd(2) === 1 }));
}

function cardTile(c, position, reversed) {
  return `<div class="card" style="cursor:default"><div class="edited">${esc(position)}</div>
    <div style="${reversed ? 'transform:rotate(180deg)' : ''}">${art(c)}</div>
    <div>${esc(c.name)}${reversed ? ' (reversed)' : ''}</div></div>`;
}

function meaningList(cards) {
  return cards.map((c) => `<p><b>${esc(c.position)}: ${esc(c.name)}${c.reversed ? ' (reversed)' : ''}</b><br>${esc(c.meaning)}</p>`).join('');
}

async function renderPull() {
  const { active } = await window.tarot.decks.list();
  const deck = await window.tarot.decks.get(active);
  view.innerHTML = '';
  const form = $(`<div>
    <div class="bar">
      <select id="spread">${Object.entries(SPREADS).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('')}</select>
      <input id="who" placeholder="Who is the pull for?" size="22">
      <input id="q" placeholder="What is the question?" size="40">
      <button id="draw">Draw</button>
      <span class="edited">Deck: ${esc(deck.name)}</span>
    </div>
    <div id="result"></div></div>`);
  view.append(form);
  const result = form.querySelector('#result');
  form.querySelector('#draw').onclick = async () => {
    const spread = SPREADS[form.querySelector('#spread').value];
    const drawn = shuffleDraw(spread.positions.length, deck.cards.length);
    const cards = drawn.map((d, k) => {
      const c = deck.cards[d.i];
      return { cardId: c.id, name: c.name, position: spread.positions[k], reversed: d.reversed, meaning: d.reversed ? c.reversed : c.upright };
    });
    const saved = await window.tarot.history.add({
      spread: spread.name, deckId: deck.id, deckName: deck.name,
      forWhom: form.querySelector('#who').value, question: form.querySelector('#q').value, notes: '', cards,
    });
    result.innerHTML = `<p class="edited">Saved to history · ${esc(fmt(saved.date))}</p>
      <div class="grid">${cards.map((c, k) => cardTile(deck.cards[drawn[k].i], c.position, c.reversed)).join('')}</div>
      ${meaningList(cards)}
      <label>Notes</label><textarea id="notes" placeholder="Your notes about this pull"></textarea>
      <div class="bar"><button id="saveNotes">Save notes</button></div>`;
    result.querySelector('#saveNotes').onclick = async (e) => {
      await window.tarot.history.update(saved.id, { notes: result.querySelector('#notes').value });
      e.target.textContent = 'Saved';
    };
  };
}

async function renderHistory() {
  const list = await window.tarot.history.list();
  view.innerHTML = '';
  if (!list.length) { view.innerHTML = '<p>No pulls yet. Draw one from "New pull".</p>'; return; }
  list.forEach((h) => {
    const row = $(`<div class="card" style="text-align:left;margin-bottom:10px">
      <b>${esc(fmt(h.date))}</b> · ${esc(h.spread)}${h.forWhom ? ' · for ' + esc(h.forWhom) : ''}<br>
      ${h.question ? esc(h.question) + '<br>' : ''}<span class="edited">${h.cards.map((c) => esc(c.name) + (c.reversed ? ' (R)' : '')).join(', ')}</span></div>`);
    row.onclick = () => showPull(h);
    view.append(row);
  });
}

async function showPull(h) {
  const deck = await window.tarot.decks.get(h.deckId).catch(() => null);
  const byId = Object.fromEntries(((deck && deck.cards) || []).map((c) => [c.id, c]));
  const m = $(`<div class="modal"><div style="width:720px">
    <h2 style="margin:0">${esc(fmt(h.date))}</h2>
    <div class="edited">${esc(h.spread)} · ${esc(h.deckName)}</div>
    <label>Who was it for</label><input id="who" value="${esc(h.forWhom)}" style="width:100%;box-sizing:border-box">
    <label>Question</label><input id="q" value="${esc(h.question)}" style="width:100%;box-sizing:border-box">
    <div class="grid" style="margin-top:12px">${h.cards.map((c) => cardTile(byId[c.cardId] || { name: c.name }, c.position, c.reversed)).join('')}</div>
    ${meaningList(h.cards)}
    <label>Notes</label><textarea id="notes">${esc(h.notes)}</textarea>
    <div class="bar" style="margin-top:12px"><button id="save">Save</button><button id="del" class="danger">Delete pull</button><button id="close">Close</button></div>
  </div></div>`);
  document.body.append(m);
  const close = () => { m.remove(); renderHistory(); };
  m.querySelector('#close').onclick = close;
  m.querySelector('#save').onclick = async () => {
    await window.tarot.history.update(h.id, { forWhom: m.querySelector('#who').value, question: m.querySelector('#q').value, notes: m.querySelector('#notes').value });
    close();
  };
  m.querySelector('#del').onclick = async () => { if (confirm('Delete this pull?')) { await window.tarot.history.remove(h.id); close(); } };
}

const tabs = { pull: renderPull, history: renderHistory, decks: renderDecks };
document.querySelectorAll('nav button').forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll('nav button').forEach((x) => x.classList.toggle('active', x === b));
    tabs[b.dataset.tab]();
  };
});
renderPull();
