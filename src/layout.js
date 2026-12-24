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
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/style.css">

<div class="top"><div class="wrap">
  <a class="brand notranslate" translate="no" href="/"><img src="/icon.svg" width="28" height="28" alt="">FileKahan</a>
  ${[['/#checker', 'Status', '/'], ['/payment', 'Money'], ['/documents', 'Docs'], ['/help', 'Help']]
    .map(([href, text, at = href]) => `<a href="${href}"${path === at ? ' aria-current="page"' : ''}>${text}</a>`).join('\n  ')}
  <div id="google_translate_element"></div>
</div></div>
${body}
<footer>
  <div class="wrap">
    <div class="foot">
      <div>
        <p class="love">Made with love,<br>for the masses.</p>
        <p>Built by <b class="notranslate" translate="no">Dhruval Bhinsara</b>.</p>
      </div>
      <nav aria-label="Get help"><b>Get help</b><a href="/payment">Money not received</a><a href="/documents">Fix documents</a><a href="/help">Who to contact</a></nav>
      <nav aria-label="About"><b>About</b><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="https://scholarships.gov.in" target="_blank" rel="noopener">Official portal</a></nav>
      <nav aria-label="Builder"><b>Builder</b><a href="https://dhruvalbhinsara.vercel.app/" target="_blank" rel="noopener">Portfolio</a><a href="https://sariv-web.vercel.app/" target="_blank" rel="noopener">SARIV</a><a href="https://github.com/DhruvalBhinsara1" target="_blank" rel="noopener">GitHub</a></nav>
    </div>
    <p class="fine">Independent helper, not a government website. Dates read from scholarships.gov.in every 6 hours. State portals not covered.</p>
  </div>
</footer>
<button type="button" class="chat-open" popovertarget="chat">Ask AI</button>
<section id="chat" popover aria-labelledby="chatTitle">
  <header><b id="chatTitle">Confusing remark?</b><button type="button" popovertarget="chat" popovertargetaction="hide" aria-label="Close chat">Close</button></header>
  <div id="answer" aria-live="polite">
    <p class="bot">Paste what the officer wrote on your application. I will say what it means, what to check and what to do.</p>
    <div class="samples"><p class="small">Try one:</p>
      <button type="button">Income certificate not clear</button>
      <button type="button">Bonafide certificate missing seal</button>
      <button type="button">Name mismatch with Aadhaar</button>
    </div>
  </div>
  <form id="ai">
    <div class="ask">
      <textarea id="remark" rows="2" maxlength="500" required aria-label="Officer remark" placeholder="Type or paste the remark"></textarea>
      <button id="explain">Send</button>
    </div>
    <p class="small">No names or ID numbers. An AI on Cloudflare reads this and can be wrong. Each message is answered on its own. <a href="/privacy">Privacy</a></p>
  </form>
</section>
<script type="module" src="/chat.js"></script>
<script type="module" src="/fx.js"></script>
${script ? `<script type="module" src="/${script}"></script>` : ''}
<script src="/translate.js"></script>
<script src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" async></script>
</html>`;
