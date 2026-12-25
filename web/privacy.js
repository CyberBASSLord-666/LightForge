// Load the original bundled text only when a reader asks for it. Source links
// in license files remain plain text, including those inside Markdown notices.
(() => {
  'use strict';
  for (const panel of document.querySelectorAll('#guide .notice-file')) {
    const path = panel.dataset.notice;
    const text = document.createElement('pre');
    text.tabIndex = 0;
    text.setAttribute('role', 'region');
    text.setAttribute('aria-label', panel.querySelector('summary').textContent);
    panel.append(text);
    let loading = false;
    let loaded = false;
    panel.addEventListener('toggle', async () => {
      if (!panel.open || loaded || loading) return;
      loading = true;
      text.textContent = 'Opening notice…';
      try {
        const response = await fetch(path, {mode: 'same-origin', redirect: 'error', credentials: 'omit'});
        if (!response.ok) throw new Error('Missing notice');
        text.textContent = await response.text();
        loaded = true;
      } catch {
        text.textContent = 'Could not open the bundled notice. Close and reopen this section to retry.';
      } finally {
        loading = false;
      }
    });
  }
})();
