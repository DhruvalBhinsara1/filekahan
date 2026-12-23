# ScholarStuck

Helps students whose National Scholarship Portal (NSP) application is stuck: who has it, days left, what to do, and a follow-up letter. A small website plus an MCP server, on Cloudflare Workers.

Live: https://ai-mcp-server.ai-mcp-server.workers.dev/

Unofficial. It does not read the portal; you pick the status shown there. A cron job re-reads deadlines from scholarships.gov.in every 6 hours into Workers KV (`src/refresh.js`); if the site is down or its layout changes, the last good dates stay. Statuses and contacts are copied by hand into `src/data.js`.

## MCP tools

| Tool | What it does | AI |
|---|---|---|
| `explain_status` | stage, who holds it, next step, contacts | no |
| `next_deadline` | official last date and days left | no |
| `draft_escalation` | follow-up letter with placeholders | no |
| `explain_remark` | officer remark in plain words | Workers AI |

The rules are plain code on purpose: a model should not guess dates or procedure.

## Pages

`/` status checker, AI remark explainer, visit diary. `/documents` shrinks a scan to the upload limit and compares names, all in the browser. `/help`, `/privacy`, `/terms`.

## AI

The remark explainer uses Llama 3.3 on Cloudflare Workers AI (no API key, no training on the text). The page calls `POST /api/remark` without a token: 5 a minute per visitor, 150 a day in total, 500 characters, long numbers removed first. `/mcp` stays token-locked.

## Run

    npm install
    printf 'MCP_TOKEN=any-long-random-text\n' > .dev.vars
    npm test            # unit tests
    npm run dev         # AI calls run on your Cloudflare account, so log in first
    npm run test:e2e    # second terminal
    npm run test:screens  # every page at 8 widths, against the live site

## Figures

Original 3D models written as text in `figures/*.sculta`, built with [sculta](https://github.com/wrong-nebula/sculta) and lit by `figures/render.rs`, a small path tracer with no crates.

    SCULTA=/path/to/sculta figures/build.sh

## Tutorial video

`node video/make.mjs` takes real screens from the live site, animates them (`video/tutorial.html`) and writes `public/tutorial.mp4` (phones) and `public/tutorial-wide.mp4` (desktop). Needs Chrome and ffmpeg.

## Deploy

Connect this repo in Cloudflare (Workers & Pages > the worker > Settings > Builds). Each push to `main` deploys. Set `MCP_TOKEN` as a worker secret.

## Connect an MCP client

    claude mcp add --transport http scholarstuck https://ai-mcp-server.ai-mcp-server.workers.dev/mcp \
      --header "Authorization: Bearer <MCP_TOKEN>"
