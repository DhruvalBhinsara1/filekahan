import { compareNames, jpegToPdf } from './checks.js';

const el = (id) => document.getElementById(id);
const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };
const kb = (bytes) => Math.ceil(bytes / 1000) + ' KB';
const card = (kind, badge, ...body) => make('article', { className: 'card ' + kind },
  make('header', {}, make('span', { className: 'badge', textContent: badge })), make('div', { className: 'body' }, ...body));

/* ----- shrink a scan, in the browser ----- */
const toJpeg = (canvas, quality) => new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', quality));

// Lower quality first, then size. Stop before the text would become unreadable.
async function shrink(file, maxBytes) {
  const image = await createImageBitmap(file);
  const longest = Math.max(image.width, image.height);
  const canvas = document.createElement('canvas');
  for (let side = Math.min(longest, 2000); side >= Math.min(longest, 700); side = Math.floor(side * 0.82)) {
    canvas.width = Math.round((image.width * side) / longest);
    canvas.height = Math.round((image.height * side) / longest);
    const paint = canvas.getContext('2d');
    paint.fillStyle = '#fff'; // transparent PNGs would turn black
    paint.fillRect(0, 0, canvas.width, canvas.height);
    paint.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.85, 0.72, 0.6, 0.48]) {
      const blob = await toJpeg(canvas, quality);
      if (blob.size <= maxBytes) return { blob, width: canvas.width, height: canvas.height };
    }
  }
  return null;
}

let lastUrls = [];
el('fitForm').onsubmit = async (e) => {
  e.preventDefault();
  const file = el('file').files[0];
  const limit = Number(el('limit').value) * 1000;
  const pdf = el('format').value === 'pdf';
  const put = (node) => { el('fitResult').replaceChildren(node); node.scrollIntoView({ block: 'nearest' }); };
  el('fitButton').disabled = true;
  const dots = make('span', { className: 'dots' }, make('i'), make('i'), make('i'));
  put(card('loading', 'Making it smaller', make('div', { className: 'bone' }), make('div', { className: 'bone' })));
  el('fitResult').querySelector('header').append(dots);
  try {
    const small = await shrink(file, limit - (pdf ? 2000 : 0));
    if (!small) throw new Error('too big');
    const output = pdf ? new Blob([jpegToPdf(new Uint8Array(await small.blob.arrayBuffer()), small.width, small.height)], { type: 'application/pdf' }) : small.blob;
    lastUrls.forEach((u) => URL.revokeObjectURL(u));
    lastUrls = [URL.createObjectURL(output), URL.createObjectURL(small.blob)];
    const parts = [
      make('p', { className: 'lead', textContent: `${kb(file.size)} → ${kb(output.size)}, under your ${el('limit').value} KB limit` }),
      make('div', { className: 'actions' }, make('a', { className: 'pill', href: lastUrls[0], download: 'scholarship-document.' + (pdf ? 'pdf' : 'jpg'), textContent: pdf ? 'Download PDF' : 'Download JPG' })),
      make('img', { className: 'preview', src: lastUrls[1], alt: 'Preview of the smaller file' }),
      make('p', { className: 'small', textContent: Math.max(small.width, small.height) < 1100
        ? 'This image is now small. Zoom in: if any word or the seal is unclear, scan again with more light or choose a higher limit.'
        : 'Zoom in and check that every word and the seal can be read before you upload.' }),
    ];
    put(card('', 'Ready', ...parts));
  } catch (err) {
    put(card('error', 'Could not do it', make('p', { className: 'lead', textContent: err.message === 'too big'
      ? 'This picture cannot fit that limit and stay readable. Crop away the background or choose a higher limit.'
      : 'This file could not be read. Use a JPG or PNG photo.' })));
  }
  el('fitButton').disabled = false;
};

/* ----- compare names ----- */
const DOCS = { bank: 'Bank passbook', marksheet: 'Marksheet', portal: 'Portal application' };
el('nameForm').onsubmit = (e) => e.preventDefault();
el('nameForm').oninput = () => {
  const names = Object.fromEntries(new FormData(el('nameForm')));
  const rows = Object.entries(DOCS).map(([key, label]) => [label, names[key], compareNames(names.aadhaar, names[key])]).filter(([, , r]) => r);
  if (!rows.length) return;
  const problems = rows.filter(([, , r]) => r.level === 'bad').length;
  const list = make('ul', { className: 'match notranslate', translate: false }, ...rows.map(([label, name, r]) =>
    make('li', {}, make('b', { textContent: `${label}: ${name}` }), make('span', { className: 'tag ' + r.level, textContent: r.text }))));
  el('nameResult').replaceChildren(card(problems ? 'error' : '', problems ? `${problems} to fix` : 'Looks consistent', list,
    make('p', { className: 'small', textContent: problems
      ? 'A different name can delay verification or payment. Ask your nodal officer which document to correct.'
      : 'Compare spellings once more on the real documents.' })));
};
