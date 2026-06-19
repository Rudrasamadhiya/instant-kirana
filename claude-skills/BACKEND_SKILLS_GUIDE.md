# 🛠️ Claude AI Backend & Automation Agent Skills Master Guide

A registry and installation manual for Claude Agent Skills focused on backend, API, database, and automation work — built on the open [Agent Skills standard](https://github.com/anthropics/skills).

> **Accuracy note on sources:** the repos below are real, but a couple of the focus areas in the original brief don't quite match what's actually in each repo (e.g. VoltAgent's repo is an *index* pointing to skills hosted in other repos, not a docker/devops spec hub itself, and quemsah's repo is a Next.js metrics dashboard rather than a skill collection). The table reflects what each repo **actually contains** so the install steps work — with notes where a repo's real content differs from its requested framing.

---

## 1. Quick Installation Protocols

Agent Skills are folders containing a `SKILL.md` file (YAML frontmatter + instructions) placed somewhere Claude scans at startup.

### 1.1 Global skill directory setup

```bash
# Create the standard global skill directories
mkdir -p ~/.claude/skills
mkdir -p ~/.config/claude-code/skills

# Clone the Anthropic foundation skills repo (mcp-builder, claude-api, webapp-testing, etc.)
git clone https://github.com/anthropics/skills.git ~/skills-src/anthropic-skills
cp -r ~/skills-src/anthropic-skills/skills/mcp-builder ~/.claude/skills/
cp -r ~/skills-src/anthropic-skills/skills/claude-api ~/.claude/skills/
cp -r ~/skills-src/anthropic-skills/skills/webapp-testing ~/.claude/skills/
```

### 1.2 Composio Connect ecosystem (1000+ API/SaaS automation skills)

```bash
git clone https://github.com/ComposioHQ/awesome-claude-skills.git ~/skills-src/composio-skills

# Core: lets Claude connect to & call 1000+ external services (DBs, payments, CRMs, etc.)
cp -r ~/skills-src/composio-skills/connect ~/.claude/skills/
cp -r ~/skills-src/composio-skills/connect-apps ~/.claude/skills/
cp -r ~/skills-src/composio-skills/mcp-builder ~/.claude/skills/composio-mcp-builder

# Database / infra automations (pick what you need from composio-skills/*-automation)
for s in neon prisma turso snowflake algolia docker-hub; do
  cp -r ~/skills-src/composio-skills/composio-skills/${s}-automation ~/.claude/skills/
done
```

### 1.3 Backend framework skills (Cloudflare/Hono, Postgres/D1, dev workflow)

```bash
git clone https://github.com/jezweb/claude-skills.git ~/skills-src/jezweb-skills

# Cloudflare Workers + D1 (SQLite/Postgres-style) + Drizzle ORM + Hono API stack
cp -r ~/skills-src/jezweb-skills/plugins/cloudflare/skills/* ~/.claude/skills/

# Dev workflow: git, vitest, releases, project health
for s in git-workflow vitest project-health codex-review github-release; do
  cp -r ~/skills-src/jezweb-skills/plugins/dev-tools/skills/$s ~/.claude/skills/
done

# Integrations: Stripe payments, Google Workspace, MCP servers
for s in stripe-payments mcp-builder google-apps-script gws-setup; do
  cp -r ~/skills-src/jezweb-skills/plugins/integrations/skills/$s ~/.claude/skills/jezweb-$s
done
```

### 1.4 Verify

```bash
# Inside Claude Code / Cowork
/list-skills
```

---

## 2. Core Backend & Automation Skill Registry

| Skill Repository / Hub | Primary Focus | Trigger Term / Command | Source Link |
|---|---|---|---|
| VoltAgent Awesome Agent Skills | Master **index** of 1400+ official/community skills across all domains (incl. backend, DevOps, infra) — points to skills hosted in their respective upstream repos rather than hosting them directly | Browse index by category | [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) |
| Anthropic Skills (Foundation) | Official open standard — includes `mcp-builder` (build MCP servers), `claude-api` (Claude API integration patterns), `webapp-testing` (backend/API test automation) | `/mcp-builder`, `/claude-api`, `/webapp-testing` | [anthropics/skills](https://github.com/anthropics/skills) |
| Composio Awesome Claude Skills | Primary directory for **API & SaaS automation** — `connect`/`connect-apps` let Claude call 1000+ services; `composio-skills/` contains per-service automations including database/infra ones (Neon Postgres, Turso, Snowflake, Algolia vector search, Prisma, Docker Hub) | `/connect`, `/connect-apps`, `/<service>-automation` | [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) |
| Awesome Claude Plugins (quemsah) | ⚠️ Actual content is an **adoption-metrics dashboard** (Next.js UI tracking plugin usage across GitHub), not a terminal/shell skill collection — no installable `SKILL.md` files found. Kept here for reference/discovery only | N/A — browse dashboard | [quemsah/awesome-claude-plugins](https://github.com/quemsah/awesome-claude-plugins) |
| Jezweb Claude Skills | **Backend framework templates**: Cloudflare Workers + Hono API scaffolding, D1 + Drizzle schema/migrations, Stripe payments, Google Workspace integrations, git/test/release workflow skills | `/hono-api-scaffolder`, `/d1-migration`, `/stripe-payments`, `/git-workflow` | [jezweb/claude-skills](https://github.com/jezweb/claude-skills) |
| GitHub Topic: claude-code-skills | Discovery feed — all public repos tagged for Claude Code skill compatibility, useful for finding additional backend/infra skills not covered above | Search/filter by topic | [github.com/topics/claude-code-skills](https://github.com/topics/claude-code-skills) |

---

## 3. Usage & Execution Instructions

### 3.1 How the Agent Skills engine works

- **Progressive disclosure.** At session start, Claude reads only each skill's `name` + `description` from frontmatter (~100 tokens/skill) — hundreds of skills can sit on standby without bloating context.
- **On-demand activation.** When your request matches a skill's description (e.g., "scaffold a Hono API" or "connect to Postgres"), Claude loads the full `SKILL.md` body for that turn.
- **Lazy resource loading.** Scripts, schemas, and reference docs bundled with a skill are only read when the instructions call for them.

### 3.2 Triggering skills in daily workflows

**A. Slash-command triggers:**

```text
/hono-api-scaffolder   "Create a Hono API with routes for users and orders"
/d1-drizzle-schema      "Define a Drizzle schema for a Postgres-style D1 database"
/mcp-builder            "Build an MCP server that wraps our internal REST API"
/stripe-payments        "Add a Stripe checkout endpoint to this Express app"
/git-workflow           "Create a feature branch and open a PR for this change"
```

**B. Natural-language triggers** — Claude matches your phrasing against each skill's `description`:

```text
"Connect this agent to our Neon Postgres database"
   → activates composio neon-automation + connect

"Set up vector search for product recommendations"
   → activates composio algolia-automation

"Run the test suite and check project health before I merge"
   → activates jezweb vitest + project-health
```

**C. Drop-in ruleset files** — a `BACKEND.md` or `API_CONVENTIONS.md` at your workspace root works the same way `DESIGN.md` does for frontend skills: Claude treats it as a binding spec (REST conventions, error-response shape, auth scheme, DB schema rules) for the session.

```text
your-project/
├── BACKEND.md         # API/DB conventions Claude follows for this project
├── CLAUDE.md          # General project conventions
└── .claude/
    └── skills/        # Project-local skills (override global)
```

### 3.3 Recommended combo for backend work

1. **anthropics/skills** (`mcp-builder`, `claude-api`) — baseline MCP/API integration
2. **jezweb/claude-skills** cloudflare + dev-tools — API scaffolding, schema/migrations, test/release workflow
3. **ComposioHQ/awesome-claude-skills** `connect` + relevant `*-automation` skills — talk to your actual database/SaaS services
4. **GitHub topic search** — fill gaps for niche infra (e.g. Kafka, RabbitMQ, specific cloud providers) not covered by the above

Claude layers these automatically based on each request's intent.
