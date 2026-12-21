window.tarot.version().then((v) => {
  document.getElementById('version').textContent = `v${v}`;
});
window.tarot.onUpdateStatus((msg) => {
  document.getElementById('update-status').textContent = msg;
});
