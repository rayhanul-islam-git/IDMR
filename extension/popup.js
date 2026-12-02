const statusEl = document.getElementById('status');
const toggleEl = document.getElementById('toggle');
const urlInput = document.getElementById('urlInput');
const sendBtn = document.getElementById('sendBtn');
const msgEl = document.getElementById('msg');

chrome.storage.local.get({ enabled: true }, ({ enabled }) => {
  toggleEl.checked = enabled;
});

toggleEl.addEventListener('change', () => {
  chrome.storage.local.set({ enabled: toggleEl.checked });
});

chrome.runtime.sendMessage({ type: 'IDMR_PING' }, (res) => {
  if (res?.online) {
    statusEl.textContent = 'Desktop Connected';
    statusEl.classList.add('online');
  } else {
    statusEl.textContent = 'Desktop Offline';
  }
});

sendBtn.addEventListener('click', () => {
  const url = urlInput.value.trim();
  if (!url) return;
  chrome.runtime.sendMessage({ type: 'IDMR_SEND_URL', url }, (res) => {
    if (res?.ok) {
      msgEl.style.color = '#15803d';
      msgEl.textContent = 'Sent to IDMR successfully!';
      urlInput.value = '';
    } else {
      msgEl.style.color = '#dc2626';
      msgEl.textContent = 'Start IDMR Desktop app to capture this URL.';
    }
  });
});
