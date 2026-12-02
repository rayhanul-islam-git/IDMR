const BRIDGE_URL = 'http://127.0.0.1:17890';
const NATIVE_HOST = 'com.rayhan.idmr';

async function isEnabled() {
  const { enabled = true } = await chrome.storage.local.get({ enabled: true });
  return enabled;
}

async function sendToIdmr(payload) {
  try {
    const res = await fetch(`${BRIDGE_URL}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) return { ok: true, via: 'http-bridge', data: await res.json() };
  } catch {
    // Fallback to Chrome Native Messaging host (com.rayhan.idmr)
  }

  return new Promise((resolve) => {
    try {
      chrome.runtime.sendNativeMessage(NATIVE_HOST, payload, (response) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, error: chrome.runtime.lastError.message });
        } else {
          resolve({ ok: Boolean(response?.ok), via: 'native-messaging', data: response });
        }
      });
    } catch (err) {
      resolve({ ok: false, error: String(err) });
    }
  });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'idmr-download-link',
      title: 'Download with IDMR',
      contexts: ['link', 'image', 'video', 'audio'],
    });
    chrome.contextMenus.create({
      id: 'idmr-download-all',
      title: 'Download all links with IDMR',
      contexts: ['page'],
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'idmr-download-link') {
    const targetUrl = info.linkUrl || info.srcUrl;
    if (!targetUrl) return;
    await sendToIdmr({
      url: targetUrl,
      referer: info.pageUrl || tab?.url,
      description: `Captured from ${tab?.title || 'Browser'}`,
      startNow: true,
    });
  } else if (info.menuItemId === 'idmr-download-all' && tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'IDMR_COLLECT_LINKS' }, async (response) => {
      if (chrome.runtime.lastError || !Array.isArray(response?.links)) return;
      for (const link of response.links.slice(0, 30)) {
        await sendToIdmr({
          url: link,
          referer: tab.url,
          queueId: 'main',
          startNow: false,
        });
      }
    });
  }
});

// Intercept browser downloads when integration is active and IDMR desktop is running
chrome.downloads.onCreated.addListener(async (downloadItem) => {
  if (!(await isEnabled())) return;
  const url = downloadItem.finalUrl || downloadItem.url;
  if (!url || !/^https?:\/\//i.test(url)) return;

  const result = await sendToIdmr({
    url,
    referer: downloadItem.referrer,
    description: 'Intercepted from Chrome/Edge',
    startNow: true,
  });

  if (result.ok) {
    try {
      chrome.downloads.cancel(downloadItem.id);
      chrome.downloads.erase({ id: downloadItem.id });
    } catch {
      // ignore cancel errors
    }
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === 'IDMR_SEND_URL' && msg.url) {
    sendToIdmr({
      url: msg.url,
      referer: sender.tab?.url,
      description: msg.description || 'Captured via IDMR Media Panel',
      startNow: true,
    }).then(sendResponse);
    return true;
  }
  if (msg?.type === 'IDMR_PING') {
    fetch(`${BRIDGE_URL}/health`)
      .then((r) => r.json())
      .then((data) => sendResponse({ online: true, data }))
      .catch(() => sendResponse({ online: false }));
    return true;
  }
});
