// Header, footer and translate widget shared by every page.
const SITE = 'https://filekahan.ai-mcp-server.workers.dev';

export default ({ title, description, body, script, path, data }) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${path ? `<link rel="canonical" href="${SITE}${path}">
<meta property="og:url" content="${SITE}${path}">` : '<meta name="robots" content="noindex">'}
${data ? `<script type="application/ld+json">${JSON.stringify(data)}</script>` : ''}
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#111111">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/style.css">

<div class="top"><div class="wrap">
  <a class="brand notranslate" translate="no" href="/"><img src="/icon.svg" width="28" height="28" alt="">FileKahan</a>
  <a href="/#checker">Status</a>
  <a href="/documents">Docs</a>
  <a href="/help">Help</a>
  <div id="google_translate_element"></div>
</div></div>
${body}
<footer>
  <div class="wrap">
    <img class="mark" src="/icon.svg" width="56" height="56" alt="">
    <p class="love">Made with love,<br>for the masses.</p>
    <p>Built by <b class="notranslate" translate="no">Dhruval Bhinsara</b>.</p>
    <nav aria-label="Links">
      <a href="https://dhruvalbhinsara.vercel.app/" target="_blank" rel="noopener">Portfolio</a>
      <a href="https://sariv-web.vercel.app/" target="_blank" rel="noopener">SARIV</a>
      <a href="https://github.com/DhruvalBhinsara1" target="_blank" rel="noopener">GitHub</a>
    </nav>
    <p class="legal"><a href="/privacy">Privacy</a> <a href="/terms">Terms</a> <a href="/help">Help</a> <a href="https://scholarships.gov.in" target="_blank" rel="noopener">Official portal</a></p>
    <p class="fine">Independent helper, not a government website. Dates read from scholarships.gov.in every 6 hours. State portals not covered.</p>
  </div>
</footer>
${script ? `<script type="module" src="/${script}"></script>` : ''}
<script>
function googleTranslateElementInit() {
  new google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: 'en,hi,gu,mr,bn,ta,te,kn,ml,pa,or,as,ur' }, 'google_translate_element');
}
</script>
<script src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" async></script>
</html>`;
