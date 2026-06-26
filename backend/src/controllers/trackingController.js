import { Lead } from '../models/Lead.js';
import { TRANSPARENT_GIF } from '../utils/pixel.js';

// Allow the id segment to carry an image-like suffix (e.g. /open/<id>.gif).
function cleanId(param = '') {
  return String(param).replace(/\.(gif|png|jpe?g)$/i, '');
}

// GET /api/track/open/:id(.gif) — record an email open, then return the 1x1 pixel.
export async function trackOpen(req, res) {
  const id = cleanId(req.params.id);

  // Always serve the pixel — even on a bad/unknown id — so the email never shows a broken image.
  res.set({
    'Content-Type': 'image/gif',
    'Content-Length': TRANSPARENT_GIF.length,
    'Cache-Control': 'no-cache, no-store, must-revalidate, private',
    Pragma: 'no-cache',
    Expires: '0',
  });

  try {
    const now = new Date();
    await Lead.findByIdAndUpdate(id, {
      $set: { opened: true, lastOpenedAt: now },
      $inc: { openCount: 1 },
      $min: { firstOpenedAt: now }, // sets it on the first open; keeps the earliest after that
    });
  } catch {
    // Never let a tracking error break the pixel response.
  }

  return res.status(200).end(TRANSPARENT_GIF);
}

// GET /api/track/click/:id — record a click, then redirect to the real destination.
export async function trackClick(req, res) {
  const id = cleanId(req.params.id);
  const target = (process.env.REDIRECT_TARGET_URL || 'https://www.example.com').trim();

  try {
    const now = new Date();
    // A click is a stronger signal than an open, so it also marks the email opened.
    await Lead.findByIdAndUpdate(id, {
      $set: { clicked: true, opened: true, lastClickedAt: now },
      $inc: { clickCount: 1 },
      $min: { firstClickedAt: now, firstOpenedAt: now },
    });
  } catch {
    // Ignore tracking errors — the user should still be redirected.
  }

  return res.redirect(302, target);
}
