// A 1x1 fully transparent GIF (43 bytes), served as the email open-tracking pixel.
// When the recipient's mail client renders the email body, it requests this image,
// which lets the server record an "open" event.
export const TRANSPARENT_GIF = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
);
