# Token Optimization Toolkit

Four tools that reduce token usage across long Claude sessions. These are referenced from both `MASTER_PROMPT.md` (frontend) and `BACKEND_MASTER_PROMPT.md` (backend) — install once, and the "Token Efficiency" section in each master prompt activates them automatically on every task, whether or not you mention it.

> **Note on corrected names:** one repo name in the original request didn't match GitHub — it's `nicobailon/cc-prune` (a fork/successor of the original `claude-prune`), not `nicobailon/claude-prune`. Corrected below.

---

## 1. Context Rollback & Pruning — `cc-prune`

Auto-resumes a session with an intelligent rolling summary instead of replaying the full transcript, so long conversations don't balloon input tokens.

```bash
npx ccprune
```

- Run it when context is getting large, or when restarting a session on the same task.
- Zero-config: auto-detects the latest session and keeps ~55K tokens, summarizing the rest.
- Optional: set `GEMINI_API_KEY` for faster summarization (falls back to the Claude CLI otherwise).

Source: [nicobailon/cc-prune](https://github.com/nicobailon/cc-prune)

## 2. Local Snippet Indexing — `Claude-Token-Saver`

Pre-scans your repo once, then serves targeted code snippets instead of loading whole files — reported ~80%+ reduction in per-message tokens on large codebases.

```bash
git clone https://github.com/awesomo913/Claude-Token-Saver.git ~/tools/claude-token-saver
cd ~/tools/claude-token-saver
pip install customtkinter pyperclip tiktoken --break-system-packages
python claude_token_saver.py   # or use a Releases build
```

- Scan your project once at the start of a session.
- Describe what you need in plain English — it finds and returns only the relevant snippets to paste into Claude instead of full files.

Source: [awesomo913/Claude-Token-Saver](https://github.com/awesomo913/Claude-Token-Saver)

## 3. Concise Response Logic — `claude-token-efficient`

A drop-in `CLAUDE.md` profile that cuts output verbosity (~63% fewer output tokens) — strips filler like "Sure!"/"Great question!" and discourages unprompted over-engineering.

```bash
git clone https://github.com/drona23/claude-token-efficient.git ~/tools/claude-token-efficient
cp ~/tools/claude-token-efficient/profiles/CLAUDE.coding.md ./CLAUDE.md
```

- Place the resulting `CLAUDE.md` in your project root (or merge its rules into an existing one).
- No code changes needed — Claude reads it automatically.

Source: [drona23/claude-token-efficient](https://github.com/drona23/claude-token-efficient)

## 4. Local Mock Execution MCP — `claude-token-saver-mcp`

An MCP server that offloads routine code analysis/small tasks to a local LLM, avoiding API calls for work that doesn't need Claude's full model.

```bash
git clone https://github.com/BlackFoil/claude-token-saver-mcp.git ~/tools/claude-token-saver-mcp
cd ~/tools/claude-token-saver-mcp
# follow the repo's setup instructions to register it as an MCP server
# and point it at a local model (e.g. Ollama)
```

Add it to your MCP config (e.g. `~/.claude/mcp.json` or your client's MCP settings) so Claude can delegate routine analysis to it.

Source: [BlackFoil/claude-token-saver-mcp](https://github.com/BlackFoil/claude-token-saver-mcp)

---

## How this is wired into the master prompts

Both `MASTER_PROMPT.md` and `BACKEND_MASTER_PROMPT.md` include a standing
**"Token Efficiency (always-on)"** section. It instructs Claude to:

- prefer targeted snippets (via Claude-Token-Saver indexing) over reading whole files when only part of a file is relevant
- keep responses terse per `claude-token-efficient` rules (no filler, no unsolicited extra features)
- delegate routine/local analysis to `claude-token-saver-mcp` if it's configured
- proactively suggest `cc-prune` when a session has grown long

This applies on **every task**, regardless of whether you mention token-saving in your prompt — it's baked into the master prompt itself.
