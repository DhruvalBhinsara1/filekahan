# ScholarStuck

Helps students whose National Scholarship Portal (NSP) application is stuck: who has it, days left, what to do, and a follow-up letter. A web page plus an MCP server, on Cloudflare Workers.

Live: https://ai-mcp-server.ai-mcp-server.workers.dev/

Unofficial. It does not read the portal; you pick the status shown there. A cron job re-reads deadlines from scholarships.gov.in every 6 hours into Workers KV (`src/refresh.js`); if the site is down or its layout changes, the last good dates stay. Statuses and contacts are copied by hand into `src/data.js`.

## MCP tools

| Tool | What it does | AI |
|---|---|---|
| `explain_status` | stage, who holds it, next step, contacts | no |
| `next_deadline` | official last date and days left | no |
| `draft_escalation` | follow-up letter with placeholders | no |
| `explain_remark` | officer remark in plain words | Gemini |

The rules are plain code on purpose: a model should not guess dates or procedure.

## Public AI box

The page calls `POST /api/remark` without a token. Limits: 5 a minute per visitor, 200 a day in total, 500 characters, long numbers removed before the text reaches Gemini. `/mcp` stays token-locked.

## Run

    npm install
    printf 'GEMINI_API_KEY=your-key\nMCP_TOKEN=any-long-random-text\n' > .dev.vars
    npm test            # unit tests
    npm run dev
    npm run test:e2e    # second terminal

## Figures

Original 3D models written as text in `figures/*.sculta`, built with [sculta](https://github.com/wrong-nebula/sculta) and lit by `figures/render.rs`, a small path tracer with no crates.

    SCULTA=/path/to/sculta figures/build.sh

## Tutorial video

`node video/make.mjs` takes real screens from the live site, animates them (`video/tutorial.html`) and writes `public/tutorial.mp4` (phones) and `public/tutorial-wide.mp4` (desktop). Needs Chrome and ffmpeg.

## Deploy

Connect this repo in Cloudflare (Workers & Pages > the worker > Settings > Builds). Each push to `main` deploys. Set `GEMINI_API_KEY` and `MCP_TOKEN` as worker secrets.

## Connect an MCP client

    claude mcp add --transport http scholarstuck https://ai-mcp-server.ai-mcp-server.workers.dev/mcp \
      --header "Authorization: Bearer <MCP_TOKEN>"
