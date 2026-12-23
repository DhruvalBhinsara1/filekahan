// Header, footer and translate widget shared by every page.
export default ({ title, description, body, script }) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/style.css">

<div class="top"><div class="wrap">
  <a class="brand notranslate" translate="no" href="/">ScholarStuck</a>
  <a href="/#checker">Status</a>
  <a href="/documents">Docs</a>
  <a href="/help">Help</a>
  <div id="google_translate_element"></div>
</div></div>
${body}
<footer>
  <div class="wrap">
    <p class="love">Made with love,<br>for the masses.</p>
    <p>Built by <b class="notranslate" translate="no">Dhruval Bhinsara</b>.</p>
    <nav aria-label="Links">
      <a href="https://dhruvalbhinsara.vercel.app/" target="_blank" rel="noopener">Portfolio</a>
      <a href="https://sariv-web.vercel.app/" target="_blank" rel="noopener">SARIV</a>
      <a href="https://github.com/DhruvalBhinsara1" target="_blank" rel="noopener">GitHub</a>
    </nav>
    <p class="legal"><a href="/privacy">Privacy</a> <a href="/terms">Terms</a> <a href="/help">Help</a> <a href="https://scholarships.gov.in" target="_blank" rel="noopener">Official portal</a></p>
    <p class="fine">Unofficial, not a government website. Dates read from scholarships.gov.in every 6 hours. State portals not covered.</p>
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
