<div align="center">

<img src="public/icon.svg" width="96" alt="FileKahan logo: a file with a red location pin">

# FileKahan

**Where is your scholarship stuck?**

*File kahan?* is Hindi for "where is the file?"

[![Live site](https://img.shields.io/badge/live-filekahan-d30005?style=for-the-badge)](https://filekahan.ai-mcp-server.workers.dev/)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-111111?style=for-the-badge&logo=cloudflare&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-server-111111?style=for-the-badge)

A free helper for students whose National Scholarship Portal (NSP) application is not moving.

<img src="docs/demo-desktop.gif" width="820" alt="21 second demo: pick a portal status, see the days left, copy a follow-up letter, decode an officer remark, check names across documents">

**If this would have saved you a trip to the scholarship office, star the repo ⭐**

</div>

## The problem

The portal says *"Pending at institute"*. Who has the file? How long is left? What do you say to them? FileKahan answers those three questions in one tap.

## What it does

| | |
|---|---|
| 📍 **Find your file** | Pick the status your portal shows. See who holds the file, days left, and the next step. |
| ✉️ **Follow-up letter** | Ready to copy, with blanks for your details. |
| 📅 **Never miss the date** | Add the last date to your calendar. |
| 🏦 **Money not received** | Match the PFMS message, see why, where to go and copy the letter. |
| 🤖 **Decode remarks** | Paste an officer's remark, get meaning, checklist and steps. |
| 🗜️ **Shrink scans** | Fit a certificate under the upload limit, as PDF or JPG, in your browser. |
| 🪪 **Match names** | Spot differences between Aadhaar, bank, marksheet and application. |
| 📝 **Visit diary** | Note who you met. Stays on your device. |
| 🌐 **Indian languages** | Google Translate built in. |

<div align="center">
<img src="docs/demo-phone.gif" width="300" alt="The same demo on a phone">
</div>

## It is also an MCP server

Ask your AI app "my NMMS application is pending at institute, how long do I have?" and it answers from checked data instead of guessing.

```mermaid
flowchart LR
  S[Student in a browser] --> W[FileKahan on Cloudflare Workers]
  A[AI app over MCP] --> W
  W --> R[Rules and dates in plain code]
  W --> AI[Workers AI: remark explainer only]
  C[Every 6 hours] --> P[scholarships.gov.in] --> K[(Workers KV)] --> R
```

| Tool | What it returns | Uses AI |
|---|---|---|
| `explain_status` | who has the file, next step, contacts | no |
| `next_deadline` | official last date and days left | no |
| `draft_escalation` | follow-up letter | no |
| `diagnose_payment` | why approved money did not arrive, steps and letter | no |
| `explain_remark` | officer remark in plain words | yes |

Dates and procedure are plain code on purpose: a model should not guess a deadline.

```bash
claude mcp add --transport http filekahan https://filekahan.ai-mcp-server.workers.dev/mcp \
  --header "Authorization: Bearer <MCP_TOKEN>"
```

The hosted `/mcp` needs a token. To use the tools yourself, deploy your own copy.

## Run your own

You need Node.js and a free Cloudflare account.

```bash
git clone https://github.com/DhruvalBhinsara1/filekahan.git
cd filekahan
npm install
npx wrangler login
npx wrangler kv namespace create DATES   # put the printed id in wrangler.jsonc
printf 'MCP_TOKEN=%s\n' "$(openssl rand -hex 32)" > .dev.vars
npm run dev
```

The AI explainer runs on your Cloudflare account, even locally.

To go live, change `name` in `wrangler.jsonc`, replace the site address in the code with yours, then:

```bash
npm run deploy
npx wrangler secret bulk .dev.vars
```

The hosted copy deploys automatically on every push to `main`.

## Tests

```bash
npm test               # rules, dates, name matching, PDF, calendar
npm run test:e2e       # pages and MCP, needs npm run dev (MCP_URL to point elsewhere)
npm run test:screens   # 5 pages at 8 widths in headless Chrome
```

## Privacy

No account, no ads, no analytics added by the site. Documents never leave the browser. The remark explainer strips long numbers before the AI reads the text. Details: [privacy page](https://filekahan.ai-mcp-server.workers.dev/privacy).

## Made from scratch

- 3D figures: models written as text in [`figures/`](figures/), built with [sculta](https://github.com/wrong-nebula/sculta), lit by a small path tracer in Rust with no crates.
- Demo videos: real screens of the live site animated by [`video/`](video/). Rebuild with `node video/make.mjs` (Chrome and ffmpeg). Full quality: [desktop](public/tutorial-wide.mp4), [phone](public/tutorial.mp4), [social post](docs/filekahan-x.mp4).

## Help out

Found a wrong date or step? [Open an issue](https://github.com/DhruvalBhinsara1/filekahan/issues) with the official page that shows it. State scholarship portals are not covered yet, which is a good first thing to add.

## Disclaimer

Independent project, not connected to the National Scholarship Portal or any government. The [official portal](https://scholarships.gov.in) always wins.

<div align="center">

Made with love, for the masses, by **Dhruval Bhinsara**

[Portfolio](https://dhruvalbhinsara.vercel.app/) · [SARIV](https://sariv-web.vercel.app/) · [GitHub](https://github.com/DhruvalBhinsara1)

</div>
