(() => {
  const MEDIA_EXT = /\.(mp4|mkv|webm|mp3|wav|flac|zip|rar|7z|iso|pdf|exe|msi)(\?|$)/i;

  // Floating IDM-style "Download with IDMR" badge for HTML5 video/audio players
  function attachMediaBadges() {
    const mediaEls = document.querySelectorAll('video, audio');
    mediaEls.forEach((el) => {
      if (el.dataset.idmrBound) return;
      const src = el.currentSrc || el.src || el.querySelector('source')?.src;
      if (!src || !/^https?:\/\//i.test(src)) return;
      el.dataset.idmrBound = '1';

      const btn = document.createElement('button');
      btn.textContent = '⬇ Download with IDMR';
      Object.assign(btn.style, {
        position: 'fixed',
        bottom: '18px',
        right: '18px',
        zIndex: '2147483647',
        padding: '7px 13px',
        borderRadius: '5px',
        border: '1px solid #0c479d',
        background: 'linear-gradient(180deg, #1d74eb 0%, #1258bc 100%)',
        color: '#ffffff',
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
        boxShadow: '0 4px 14px rgba(0,0,0,0.28)',
      });
      btn.addEventListener('click', () => {
        chrome.runtime.sendMessage({
          type: 'IDMR_SEND_URL',
          url: src,
          description: `Media from ${document.title}`,
        });
        btn.textContent = '✓ Sent to IDMR';
        setTimeout(() => btn.remove(), 2200);
      });
      document.body.appendChild(btn);
    });
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'IDMR_COLLECT_LINKS') {
      const links = Array.from(document.querySelectorAll('a[href]'))
        .map((a) => a.href)
        .filter((href) => /^https?:\/\//i.test(href) && MEDIA_EXT.test(href));
      sendResponse({ links: Array.from(new Set(links)) });
    }
  });

  attachMediaBadges();
})();
