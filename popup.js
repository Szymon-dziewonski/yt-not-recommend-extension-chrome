const toggle = document.getElementById('enabled');

chrome.storage.sync.get({ enabled: true }, (s) => {
  toggle.checked = s.enabled !== false;
});

toggle.addEventListener('change', () => chrome.storage.sync.set({ enabled: toggle.checked }));
