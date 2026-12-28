const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');
const loadedAtField = document.getElementById('form-loaded-at');

// This script can be loaded on pages that don't have the contact form,
// so only wire things up when the form is actually on the page —
// otherwise setting the timestamp or adding the submit listener would
// throw and break the page's other scripts.
if (form && statusEl) {
  // Record when the form loaded, so the server can spot inhumanly fast
  // submissions (see the timing check in server/index.js).
  if (loadedAtField) {
    loadedAtField.value = Date.now();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    const data = Object.fromEntries(new FormData(form));

    try {
      const response = await fetch('/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();

      if (!result.ok) {
        throw new Error(result.error || 'Something went wrong.');
      }

      form.reset();
      statusEl.textContent = "Thanks, we'll be in touch within one business day.";
      statusEl.classList.add('form-status--success');
    } catch (error) {
      statusEl.textContent = error.message || 'Something went wrong. Please email hello@calicomedia.co instead.';
      statusEl.classList.add('form-status--error');
    } finally {
      button.disabled = false;
    }
  });
}
