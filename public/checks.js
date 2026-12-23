// Pure functions used in the browser and by logic.test.js. Nothing here sends data anywhere.

const tidy = (s) => s.normalize('NFKC').toUpperCase().replace(/[.,'’-]/g, ' ').replace(/\s+/g, ' ').trim();

// How does a name on one document differ from the name on Aadhaar?
export function compareNames(base, other) {
  if (!base.trim() || !other.trim()) return null;
  const say = (level, text) => ({ level, text });
  if (base.trim() === other.trim()) return say('ok', 'Exact match');
  const a = tidy(base).split(' '), b = tidy(other).split(' ');
  if (a.join(' ') === b.join(' ')) return say('minor', 'Only capitals, dots or spacing differ');
  if ([...a].sort().join(' ') === [...b].sort().join(' ')) return say('bad', 'Same words, different order');
  const [short, long] = a.length <= b.length ? [a, [...b]] : [b, [...a]];
  const initial = (x, y) => (x.length === 1 || y.length === 1) && x[0] === y[0];
  // Full words are matched first so an initial cannot steal them.
  const rest = short.filter((w) => { const i = long.indexOf(w); if (i < 0) return true; long.splice(i, 1); return false; });
  const covered = rest.every((w) => { const i = long.findIndex((l) => initial(w, l)); if (i < 0) return false; long.splice(i, 1); return true; });
  if (!covered) return say('bad', 'Spelling is different');
  return long.length ? say('bad', 'Part of the name is missing') : say('bad', 'Initial used instead of the full name');
}

// Smallest valid one-page PDF around a JPEG, fitted inside an A4 page.
export function jpegToPdf(jpeg, width, height) {
  const scale = Math.min(595 / width, 842 / height);
  const w = Math.round(width * scale), h = Math.round(height * scale);
  const draw = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
  const text = new TextEncoder();
  const parts = [], offsets = [];
  let length = 0;
  const push = (chunk) => { const bytes = typeof chunk === 'string' ? text.encode(chunk) : chunk; parts.push(bytes); length += bytes.length; };
  const object = (...chunks) => { offsets.push(length); push(`${offsets.length} 0 obj\n`); chunks.forEach(push); push('\nendobj\n'); };
  push('%PDF-1.4\n');
  object('<< /Type /Catalog /Pages 2 0 R >>');
  object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, '\nendstream');
  object(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
  const xref = length;
  push(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  offsets.forEach((o) => push(`${String(o).padStart(10, '0')} 00000 n \n`));
  push(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(length);
  parts.reduce((at, p) => { out.set(p, at); return at + p.length; }, 0);
  return out;
}

// All-day calendar entry with a reminder three days before.
export function makeIcs(date, title, now = new Date()) {
  const day = date.replaceAll('-', '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ScholarStuck//EN', 'BEGIN:VEVENT',
    `UID:${day}-${title.replace(/\W+/g, '')}@scholarstuck`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;VALUE=DATE:${day}`,
    `SUMMARY:${title.replace(/([,;\\])/g, '\\$1')}`,
    'BEGIN:VALARM', 'TRIGGER:-P3D', 'ACTION:DISPLAY', 'DESCRIPTION:Scholarship last date in 3 days', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
