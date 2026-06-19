# Claude Backend & Automation Skills Bundle

These skills are catalogued in `BACKEND_SKILLS_GUIDE.md` and have already been **installed** to `%USERPROFILE%\.claude\skills` by running `../install_all_skills.bat`. Nothing further to copy — this file is just a reference for what's active and where it came from.

## What's included (installed folder names under `~/.claude/skills/`)

```
mcp-builder, webapp-testing                              # anthropic/skills
composio-connect, composio-connect-apps,
composio-mcp-builder, composio-webapp-testing            # ComposioHQ connect skills
neon-automation, prisma-automation, turso-automation,
snowflake-automation, algolia-automation,
docker-hub-automation                                    # ComposioHQ db/infra automations
hono-api-scaffolder, cloudflare-worker-builder,
cloudflare-api, d1-drizzle-schema, d1-migration,
db-seed, tanstack-start, vite-flare-starter              # jezweb cloudflare stack
git-workflow, vitest, project-health,
codex-review, github-release                             # jezweb dev-tools
stripe-payments, google-apps-script,
gws-setup, gws-install, jezweb-mcp-builder               # jezweb integrations
```

> Note: VoltAgent/awesome-agent-skills is an index pointing to skills hosted in other repos — nothing to copy directly. quemsah/awesome-claude-plugins turned out to be a metrics dashboard app, not a skill collection, so nothing was extracted from it.

## Re-installing / updating

`../install_all_skills.bat` re-clones the source repos and re-copies every skill above into `%USERPROFILE%\.claude\skills` (safe to re-run — it pulls latest and overwrites).

Restart Claude Code / Cowork, then run `/list-skills` to confirm — look for `mcp-builder`, `hono-api-scaffolder`, `d1-drizzle-schema`, `stripe-payments`, `composio-connect`, `neon-automation`, etc.

## Notes on the database/automation skills

The `composio-db/` and `composio/connect*` skills work best when paired with actual Composio API credentials (for live API calls to Neon, Stripe, etc.). Without credentials, Claude can still use them for **scaffolding, schema design, and code generation** — just not live calls to those services.
