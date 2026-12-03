const defaults = { position: 'corner', always: true };

chrome.storage.sync.get(defaults, (s) => {
  const pos = s.position === 'below' ? 'below' : 'corner';
  document.querySelector(`input[name="position"][value="${pos}"]`).checked = true;
  document.getElementById('always').checked = s.always;
});

document.querySelectorAll('input[name="position"]').forEach((r) =>
  r.addEventListener('change', () => chrome.storage.sync.set({ position: r.value }))
);

document.getElementById('always').addEventListener('change', (e) =>
  chrome.storage.sync.set({ always: e.target.checked })
);
