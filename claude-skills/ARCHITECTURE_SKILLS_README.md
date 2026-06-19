# Claude Architecture & Engineering Skills Bundle

These skills are catalogued in `ARCHITECTURE_SKILLS_GUIDE.md` and have already been **installed** to `%USERPROFILE%\.claude\skills` by running `../install_all_skills.bat`. Nothing further to copy — this file is just a reference for what's active and where it came from.

## What's included (installed folder names under `~/.claude/skills/`)

```
architecture, system-design, code-review, debug,
deploy-checklist, documentation, incident-response,
standup, tech-debt, testing-strategy        # anthropics/knowledge-work-plugins — engineering

runbook, capacity-plan, change-request,
process-doc, process-optimization           # anthropics/knowledge-work-plugins — operations

doc-coauthoring                             # anthropics/skills

neon-automation, algolia-automation,
docker-hub-automation                       # ComposioHQ — installed via the backend bundle, also useful here
```

> Note: VoltAgent/awesome-agent-skills is an index pointing to skills hosted in other repos — nothing to copy directly. quemsah/awesome-claude-plugins is a metrics dashboard app, not a skill collection, so nothing was extracted from it.

## Re-installing / updating

`../install_all_skills.bat` re-clones the source repos and re-copies every skill above into `%USERPROFILE%\.claude\skills` (safe to re-run — it pulls latest and overwrites).

Restart Claude Code / Cowork, then run `/list-skills` to confirm — look for `architecture`, `system-design`, `incident-response`, `runbook`, `capacity-plan`, `neon-automation`, etc.

## Notes

- `composio-db/` skills work best with real Composio credentials for live calls (Neon, Algolia, Docker Hub). Without credentials, Claude can still use them for scaffolding and code/config generation.
- Pair this bundle with `ARCHITECTURE_MASTER_PROMPT.md` for a ready-to-paste prompt that activates the full stack, including the always-on token-efficiency rules from `TOKEN_OPTIMIZATION.md`.
