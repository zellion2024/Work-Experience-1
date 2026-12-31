const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  // Spam checks. Bots fill in every field they find — including the
  // "website" honeypot, which is hidden with CSS so real people never
  // see it — and they submit instantly, while a person needs time to
  // type. Drop anything that trips either check, but reply exactly as
  // if it worked: if bots see an error, they adapt.
  const honeypot = (req.body.website || '').trim();
  const rawLoadedAt = req.body.formLoadedAt;
  // An empty or missing timestamp means JavaScript never ran — and
  // bots that skip JavaScript are exactly the ones that leave it
    // empty, so treat that as spam too, not as a person.
    const loadedAt = Number(rawLoadedAt);
  const tooFast =
    rawLoadedAt === undefined ||
    rawLoadedAt === '' ||
        !Number.isFinite(loadedAt) ||
        Date.now() - loadedAt < 3000;

  if (honeypot || tooFast) {
    console.log('[spam] Dropped a contact form submission.');
    return res.json({ ok: true });
  }

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
