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
    renderDecks();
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

renderDecks();
