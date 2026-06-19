# 🏗️ Claude AI System Architecture & Engineering Skills Master Guide

A registry and installation manual for Claude Agent Skills focused on system architecture, microservices design, engineering process, and operational planning.

> **Accuracy note on sources:** as with the frontend/backend guides, a few of the requested framings don't match what's actually in each repo. The table below reflects real repo contents, with corrections noted.

---

## 1. Quick Installation Protocols

### 1.1 Global skill directory setup

```bash
mkdir -p ~/.claude/skills
mkdir -p ~/.config/claude-code/skills
```

### 1.2 Anthropic Knowledge Work Plugins — Engineering & Operations

```bash
git clone https://github.com/anthropics/knowledge-work-plugins.git ~/skills-src/knowledge-work-plugins

# Engineering: architecture, system-design, debug, code-review, deploy-checklist,
# documentation, incident-response, standup, tech-debt, testing-strategy
cp -r ~/skills-src/knowledge-work-plugins/engineering/skills/* ~/.claude/skills/

# Operations: runbooks, capacity planning, change management, process docs
for s in runbook capacity-plan change-request process-doc process-optimization; do
  cp -r ~/skills-src/knowledge-work-plugins/operations/skills/$s ~/.claude/skills/
done
```

### 1.3 Anthropic foundation — docs & MCP tooling

```bash
git clone https://github.com/anthropics/skills.git ~/skills-src/anthropic-skills
for s in skill-creator doc-coauthoring mcp-builder; do
  cp -r ~/skills-src/anthropic-skills/skills/$s ~/.claude/skills/
done
```

### 1.4 Composio — database/vector/infra automations

```bash
git clone https://github.com/ComposioHQ/awesome-claude-skills.git ~/skills-src/composio-skills
for s in neon-automation algolia-automation docker-hub-automation; do
  cp -r ~/skills-src/composio-skills/composio-skills/$s ~/.claude/skills/
done
```

### 1.5 Verify

```bash
/list-skills
```

---

## 2. Core Architecture & Engineering Skill Registry

| Skill Repository / Hub | Primary Focus | Trigger Term / Command | Source Link |
|---|---|---|---|
| VoltAgent Awesome Agent Skills | Master **index** of 1400+ skills across all domains (incl. systems/infra) — points to skills hosted in upstream repos, not a docker/microservices spec hub itself | Browse index by category | [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) |
| Anthropic Skills (Foundation) | Official open standard — `mcp-builder` (architecture for tool/server integration), `skill-creator`, `doc-coauthoring` (architecture docs/ADRs) | `/mcp-builder`, `/skill-creator`, `/doc-coauthoring` | [anthropics/skills](https://github.com/anthropics/skills) |
| Composio Awesome Claude Skills | API & automation directory — `composio-skills/` includes infra/db automations (Neon Postgres, Algolia vector search, Docker Hub) relevant to system design decisions | `/<service>-automation` | [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) |
| Anthropic Knowledge Work Plugins | Official plugins for engineering & operations — **`engineering`** plugin covers architecture (ADRs), system-design, debug, code-review, deploy-checklist, documentation, incident-response, standup, tech-debt, testing-strategy; **`operations`** plugin covers runbooks, capacity planning, change management | `/architecture`, `/system-design`, `/runbook`, `/capacity-plan` | [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) |
| Awesome Claude Plugins (quemsah) | ⚠️ Actual content is an **adoption-metrics dashboard** (Next.js app), not a terminal/shell skill collection — no installable `SKILL.md` files. Kept for reference/discovery only | N/A — browse dashboard | [quemsah/awesome-claude-plugins](https://github.com/quemsah/awesome-claude-plugins) |
| GitHub Topic: claude-code-skills | Discovery feed for additional architecture/infra skills (Terraform, Kubernetes, Kafka, etc.) not covered above | Search/filter by topic | [github.com/topics/claude-code-skills](https://github.com/topics/claude-code-skills) |

---

## 3. Usage & Execution Instructions

### 3.1 How the Agent Skills engine works

Same progressive-disclosure model as the frontend/backend guides: only `name` + `description` (~100 tokens/skill) load at session start; the full `SKILL.md` body loads on-demand when your request matches.

### 3.2 Triggering skills

**A. Slash-command triggers:**

```text
/architecture       "Write an ADR comparing Kafka vs SQS for our event pipeline"
/system-design      "Design the service boundaries for a multi-tenant SaaS"
/tech-debt          "Audit this codebase and prioritize refactor work"
/deploy-checklist   "Prepare a pre-deploy checklist for this release with DB migrations"
/incident-response  "Production is down — help triage"
/runbook            "Write a runbook for rotating our DB credentials"
/capacity-plan      "Plan capacity for 10x traffic growth next quarter"
```

**B. Natural-language triggers:**

```text
"How should we architect notifications across these microservices?"
   → activates system-design + architecture

"What should we refactor before the next sprint?"
   → activates tech-debt

"Set up vector search infrastructure for semantic search"
   → activates composio algolia-automation
```

**C. Drop-in ruleset files** — an `ARCHITECTURE.md` at the project root works like `DESIGN.md`/`BACKEND.md`: service boundaries, ADR format, naming/versioning conventions, deployment topology. Claude treats it as binding context.

### 3.3 Recommended combo

1. **anthropics/knowledge-work-plugins** `engineering` — architecture/system-design/ADRs, debug, code review, incident response
2. **anthropics/knowledge-work-plugins** `operations` — runbooks, capacity planning, change management
3. **ComposioHQ** db/infra automations — ground design decisions in real services (Postgres, vector search, containers)
4. **anthropics/skills** `doc-coauthoring` / `skill-creator` — write up the resulting architecture docs or turn recurring patterns into new skills
