# ScholarStuck

Helps students whose National Scholarship Portal (NSP) application is stuck: who has it, days left, what to do, and a follow-up letter. A web page plus an MCP server, on Cloudflare Workers.

Live: https://ai-mcp-server.ai-mcp-server.workers.dev/

Unofficial. It does not read the portal; you pick the status shown there. Dates and contacts are copied by hand from scholarships.gov.in into `src/data.js`.

## MCP tools

| Tool | What it does | AI |
|---|---|---|
| `explain_status` | stage, who holds it, next step, contacts | no |
| `next_deadline` | official last date and days left | no |
| `draft_escalation` | follow-up letter with placeholders | no |
| `explain_remark` | officer remark in plain words | Gemini |

The rules are plain code on purpose: a model should not guess dates or procedure.

## Run

    npm install
    printf 'GEMINI_API_KEY=your-key\nMCP_TOKEN=any-long-random-text\n' > .dev.vars
    npm test            # unit tests
    npm run dev
    npm run test:e2e    # second terminal

## Figures

Original 3D figures, modelled as text in `figures/` and rendered with [sculta](https://github.com/wrong-nebula/sculta):

    sculta render --scene --view iso --size 900 --out public/hero.png figures/hero.sculta

Images were then cropped and resized.

## Deploy

Connect this repo in Cloudflare (Workers & Pages > the worker > Settings > Builds). Each push to `main` deploys. Set `GEMINI_API_KEY` and `MCP_TOKEN` as worker secrets.

## Connect an MCP client

    claude mcp add --transport http scholarstuck https://ai-mcp-server.ai-mcp-server.workers.dev/mcp \
      --header "Authorization: Bearer <MCP_TOKEN>"
