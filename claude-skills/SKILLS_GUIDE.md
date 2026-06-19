# 🛠️ Claude AI UI & Frontend Agent Skills Master Guide

A registry and installation manual for Claude Agent Skills focused on UI, frontend, and design work — built on the open [Agent Skills standard](https://github.com/anthropics/skills).

---

## 1. Quick Installation Protocols

Agent Skills are just folders containing a `SKILL.md` file (YAML frontmatter + instructions), placed in a location Claude scans at startup. Use the commands below to set up your environment and pull in skill collections.

### 1.1 Global skill directory setup

```bash
# Create the standard global skill directories
mkdir -p ~/.claude/skills
mkdir -p ~/.config/claude-code/skills

# Clone the Anthropic foundation skills repo (official spec + reference skills)
git clone https://github.com/anthropics/skills.git ~/skills-src/anthropic-skills
cp -r ~/skills-src/anthropic-skills/skills/* ~/.claude/skills/

# Clone the VoltAgent hub (1000+ verified production skills)
git clone https://github.com/VoltAgent/awesome-agent-skills.git ~/skills-src/awesome-agent-skills
cp -r ~/skills-src/awesome-agent-skills/.claude/skills/* ~/.claude/skills/
```

> 💡 Claude Code and Cowork scan `~/.claude/skills/` (user-level) and `~/.config/claude-code/skills/` (cross-tool/global config) in addition to any project-local `.claude/skills/` folder. Project-local skills override global ones with the same name.

### 1.2 Premium UI/UX Pro Max framework (`uipro-cli`)

```bash
# Install the CLI globally
npm install -g uipro-cli

# Inject the UI/UX Pro Max skill into Claude (global scope)
uipro init --ai claude --global

# Verify installation
uipro --version
ls ~/.claude/skills/ui-ux-pro-max
```

This installs a skill bundle covering 67+ UI styles, 96+ color palettes, and 100+ design reasoning rules so Claude defaults to professional, SaaS-grade layouts and typography instead of generic "AI slop" UI.

### 1.3 Verify Claude is picking up skills

```bash
# Inside Claude Code / Cowork
/list-skills      # or use the list_skills tool in Cowork
```

---

## 2. Core Frontend & Design Skill Registry

| Skill Repository / Hub | Primary Focus | Trigger Term / Command | Source Link |
|---|---|---|---|
| VoltAgent Awesome Agent Skills | Master hub of 1000+ verified production skills (Anthropic, Vercel, Stripe, Figma, Cloudflare official skills + community) compatible with Claude Code, Codex, Gemini CLI, Cursor | `/skills`, browse by category folder | [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) |
| Anthropic Skills (Foundation) | Official open standard for Agent Skills — SKILL.md spec, frontmatter format, reference implementations (e.g. `skill-creator`) | `/skill-creator`, follows `agent-skills-spec.md` | [anthropics/skills](https://github.com/anthropics/skills) |
| Awesome Claude Design | Curated "anti-slop" design guidelines — typography, spacing, color, and layout heuristics to avoid generic AI-generated UI | `/design-guidelines`, drop `DESIGN.md` in repo root | [rohitg00/awesome-claude-design](https://github.com/rohitg00/awesome-claude-design) |
| UI/UX Pro Max Skill | Premium design-intelligence framework — enforces professional typography, layout grids, and SaaS component patterns via `uipro-cli` | `/frontend-design`, `/ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) |
| Jezweb Claude Skills | React + Tailwind v4 component and project scaffolding skills | `/react-tailwind`, `/component-scaffold` | [jezweb/claude-skills](https://github.com/jezweb/claude-skills) |
| Composio Awesome Claude Skills | Ecosystem index — cross-links third-party and official skill collections | Browse index, no single command | [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) |
| Awesome Claude Plugins | Automation, terminal tooling, and plugin bundles (skills + MCP servers + commands) | `/plugin-install <name>` | [quemsah/awesome-claude-plugins](https://github.com/quemsah/awesome-claude-plugins) |
| GitHub Topic: claude-code-skills | Discovery feed — all public repos tagged for Claude Code skill compatibility | Search/filter by topic | [github.com/topics/claude-code-skills](https://github.com/topics/claude-code-skills) |

---

## 3. Usage & Execution Instructions

### 3.1 How the Agent Skills engine works

- **Progressive disclosure, not bulk loading.** At session start, Claude only reads the `name` and `description` fields from each skill's YAML frontmatter — roughly ~100 tokens per skill. This lets hundreds of skills sit "on standby" without bloating the context window.
- **On-demand activation.** When your request semantically matches a skill's `description` (e.g., it mentions "Tailwind component" or "brand guidelines"), Claude loads the full `SKILL.md` body — instructions, examples, and references — into context for that turn only.
- **Lazy resource loading.** Supporting files referenced by a skill (templates, scripts, reference docs, assets) are only read if the skill's instructions explicitly call for them, keeping even large skill bundles cheap until they're actually needed.

### 3.2 Triggering skills in daily workflows

**A. Slash-command triggers** — many skills register an explicit command alias:

```text
/frontend-design   "Build a pricing page using the SaaS card pattern"
/brand-guidelines  "Apply our brand palette to this dashboard mockup"
/ui-ux-pro-max     "Redesign this signup form with professional typography"
/component-scaffold "Create a React + Tailwind v4 modal component"
```

**B. Natural-language triggers** — Claude matches your phrasing against each skill's `description` automatically. No slash command needed:

```text
"Make this look less like default AI-generated UI"
   → activates rohitg00/awesome-claude-design "anti-slop" guidelines

"Set up a new React component with Tailwind v4"
   → activates jezweb/claude-skills React/Tailwind skill
```

**C. Drop-in ruleset files** — placing a configuration file at your workspace root is auto-detected and treated as a standing instruction set for the session:

```text
your-project/
├── DESIGN.md          # Claude reads this before any UI/styling task
├── CLAUDE.md          # General project conventions
└── .claude/
    └── skills/        # Project-local skills (override global)
```

A `DESIGN.md` typically encodes: color tokens, spacing scale, typography rules, component library conventions, and "never do X" anti-patterns — Claude treats these as binding constraints for all subsequent UI generation in that workspace.

### 3.3 Recommended combo for frontend work

For most UI/frontend tasks, install and let Claude auto-combine:

1. **anthropics/skills** — baseline spec compliance
2. **VoltAgent/awesome-agent-skills** — broad component/framework coverage
3. **ui-ux-pro-max-skill** (via `uipro-cli`) — design-quality enforcement
4. **awesome-claude-design** — anti-slop review pass on final output

Claude will layer these automatically based on each request's intent — no manual switching required.
