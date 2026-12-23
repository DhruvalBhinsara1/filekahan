// Headers and checks that keep the site from being framed, injected or abused.
// Google Translate and Google Fonts are the only outside code and styles allowed.
const GOOGLE = 'https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com https://www.gstatic.com';
const CSP = [
  "default-src 'self'",
  `script-src 'self' ${GOOGLE}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.gstatic.com",
  "font-src 'self' https://fonts.gstatic.com",
  `img-src 'self' data: blob: ${GOOGLE} https://www.google.com https://fonts.gstatic.com`,
  "media-src 'self'",
  `connect-src 'self' ${GOOGLE}`,
  "frame-ancestors 'none'", "base-uri 'none'", "form-action 'self'", "object-src 'none'", 'upgrade-insecure-requests',
].join('; ');

export const SECURITY_HEADERS = {
  'content-security-policy': CSP,
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

const sha256 = (text) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
export const hashHex = async (text) => [...new Uint8Array(await sha256(text))].map((b) => b.toString(16).padStart(2, '0')).join('');

// Compare secrets without leaking, through timing, how much of a guess was right.
export const sameSecret = async (a, b) => crypto.subtle.timingSafeEqual(await sha256(a), await sha256(b));
