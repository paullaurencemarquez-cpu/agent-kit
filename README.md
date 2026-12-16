# Agent Kit

One unified AI coding agent plugin and project starter kit combining four complementary toolkits into a single repo for future projects:

| Layer | Source Repo | What It Brings |
|---|---|---|
| **Workflows** | [`agent-skills`](https://github.com/addyosmani/agent-skills) | 26 engineering lifecycle skills (`/spec` → `/plan` → `/build` → `/test` → `/review` → `/ship`), 5 specialist agents, 10 slash commands |
| **Discipline** | [`ponytail`](https://github.com/DietrichGebert/ponytail) | 7 minimal senior-dev skills (`ponytail*`) and YAGNI / smallest-complete-change core rules |
| **Efficiency** | [`caveman`](https://github.com/JuliusBrussee/caveman) | 22 terse response & workflow skills (`/caveman`, `/ultracave`, `/megacave`, `surgical-patch`, `verify-and-stop`) + 3 `cavecrew-*` agents |
| **Dev Plugins** | [`plugins`](https://github.com/cursor/plugins) | 21 curated Cursor dev-tool skills (`create-plugin-scaffold`, `continual-learning`, `cli-for-agents`, `thermos`, `verify-this`, `ralph-loop`, `advisor`, `deslop`, `fix-ci`, etc.), `plugin-architect` agent, and Cursor plugin schema compliance |

**Totals:** 76 skills · 9 specialist agents · 2 always-on rules · 10 slash commands (`.md` + `.toml`) · 4 cross-agent manifests (Cursor, Claude Code, Codex, Gemini CLI).

---

## Quick Start

### 1. Bootstrap any future project

Clone this repo once, then run `scripts/init-project.sh` against any new or existing project directory:

```bash
git clone https://github.com/paullaurencemarquez-cpu/agent-kit.git

# Full kit (all 76 skills + rules + commands + agents)
./agent-kit/scripts/init-project.sh /path/to/new-project

# Minimal pack (13 core skills + rules + commands + agents)
./agent-kit/scripts/init-project.sh --minimal /path/to/new-project

# Preview without writing
./agent-kit/scripts/init-project.sh --dry-run /path/to/new-project
```

Existing `AGENTS.md`, `CLAUDE.md`, or `GEMINI.md` files are preserved unless you pass `--force`.

### 2. Install directly as a plugin or skill pack

- **Any agent via `skills` CLI (70+ agents):**
  ```bash
  npx skills add paullaurencemarquez-cpu/agent-kit
  ```
- **Claude Code (local plugin):**
  ```bash
  claude --plugin-dir /path/to/agent-kit
  ```
- **Cursor (local plugin):**
  Copy or symlink this repo to `~/.cursor/plugins/local/agent-kit`.
- **Gemini CLI:**
  Uses [`gemini-extension.json`](./gemini-extension.json) and [`GEMINI.md`](./GEMINI.md).
- **Optional Caveman compression proxy/runtime:**
  This kit stays zero-build and lightweight by including Caveman's skills and agents without vendoring its Go proxy. To enable Caveman's local input-compression runtime too, run:
  ```bash
  npx @caveman-ai/cli@latest
  ```

---

## Repository Layout

```text
agent-kit/
├── .cursor-plugin/plugin.json   # Cursor plugin manifest (schema-validated)
├── .claude-plugin/plugin.json   # Claude Code plugin manifest
├── .codex-plugin/plugin.json    # Codex plugin manifest
├── gemini-extension.json        # Gemini CLI extension manifest
├── AGENTS.md                    # Unified rules + intent-to-skill routing
├── CLAUDE.md                    # Claude Code entrypoint
├── GEMINI.md                    # Gemini CLI entrypoint
├── rules/                       # Always-on Cursor .mdc rules
├── skills/                      # 76 modular skills (<name>/SKILL.md)
├── agents/                      # 9 specialist subagent personas
├── .claude/commands/            # 10 Claude Code slash commands (.md)
├── commands/                    # 10 Codex/Gemini slash commands (.toml)
├── scripts/
│   ├── init-project.sh          # One-command bootstrap for new projects
│   └── validate.mjs             # Manifest, frontmatter, and E2E test suite
├── LICENSE                      # Apache-2.0
└── THIRD_PARTY_NOTICES.md       # Upstream credits and licenses
```

## Validation

Run the zero-dependency validation and end-to-end bootstrap test suite:

```bash
node scripts/validate.mjs
```

## Attribution & License

Licensed under [Apache-2.0](./LICENSE). Upstream component credits and individual licenses (MIT and Apache-2.0) are documented in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
