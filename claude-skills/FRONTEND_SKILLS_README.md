# Claude UI & Frontend Skills Bundle

These skills are catalogued in `SKILLS_GUIDE.md` and have already been **installed** to `%USERPROFILE%\.claude\skills` by running `../install_all_skills.bat`. Nothing further to copy — this file is just a reference for what's active and where it came from.

## What's included

```
skills/
├── anthropic-brand-guidelines/      # Anthropic official: brand/visual identity rules
├── anthropic-canvas-design/         # Anthropic official: canvas/visual layout design
├── anthropic-frontend-design/       # Anthropic official: frontend design patterns
├── anthropic-theme-factory/         # Anthropic official: theme/color system generation
├── anthropic-web-artifacts-builder/ # Anthropic official: building HTML/React artifacts
├── anthropic-webapp-testing/        # Anthropic official: testing web apps
├── anthropic-algorithmic-art/       # Anthropic official: generative/algorithmic art
├── ui-ux-pro-max/                   # Premium framework (from uipro-cli) + related skills:
│   ├── ui-ux-pro-max/               #   - core design-intelligence engine (67+ styles, 96+ palettes)
│   ├── design/                      #   - general design skill
│   ├── design-system/               #   - design system / token generation
│   ├── ui-styling/                  #   - styling rules
│   ├── brand/                       #   - brand application
│   ├── banner-design/               #   - banner/marketing graphics
│   └── slides/                      #   - presentation design
├── jezweb-frontend/                  # React/Tailwind v4 framework skills:
│   ├── design-loop/, design-review/, design-system/
│   ├── landing-page/, product-showcase/
│   ├── react-native/, react-patterns/, shadcn-ui/
│   └── tailwind-theme-builder/
└── jezweb-design-assets/             # Asset generation:
    ├── ai-image-generator/, color-palette/
    ├── favicon-gen/, icon-set-generator/, image-processing/

reference/
└── awesome-claude-design/            # "Anti-slop" design guidelines (not skills — reference docs)
    ├── design-md/                    # Style rulesets: brutalist, cinematic, editorial, glass, etc.
    │                                   Drop one of these as DESIGN.md in a project root.
    └── prompts/                      # Prompt templates (audit-live-site, brand-to-design-md, etc.)
```

> Note: VoltAgent/awesome-agent-skills is an index/README pointing to 1400+ skills hosted across many separate repos — it has no bundled `.claude/skills` folder of its own, so nothing was copied from it directly. Use its README (https://github.com/VoltAgent/awesome-agent-skills) to find and clone individual skill repos as needed.

## Re-installing / updating

`../install_all_skills.bat` re-clones the source repos and re-copies every skill into `%USERPROFILE%\.claude\skills` (safe to re-run — it pulls latest and overwrites). It also installs `ui-ux-pro-max` via `uipro-cli` and the `reference/awesome-claude-design` styles into `%USERPROFILE%\.claude\skills\reference\awesome-claude-design`.

### Using the design "anti-slop" reference

Pick a style from `%USERPROFILE%\.claude\skills\reference\awesome-claude-design\design-md\` (e.g. `editorial`, `glass`, `brutalist`) and copy it into a project root as `DESIGN.md`. Claude will read this automatically and apply the ruleset to UI work in that project.

### Verify

Restart Claude Code / Cowork, then run `/list-skills` (or ask Claude "what skills do you have?") — you should see `ui-ux-pro-max`, `frontend-design`, `tailwind-theme-builder`, `shadcn-ui`, etc.
