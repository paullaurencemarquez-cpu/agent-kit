# Agent Kit — Unified Project Instructions

This project uses **Agent Kit**, combining four complementary layers:

1. **Lifecycle Workflows (`agent-skills`)** — Structured delivery from idea to production.
2. **Minimal Senior-Dev Discipline (`ponytail`)** — Solve the whole problem with the smallest complete, tested change.
3. **Token-Efficient Voice (`caveman`)** — Keep answers concise and high-signal; activate `/caveman` or `/ultracave` when you want terse terminal replies.
4. **Developer Plugins (`plugins`)** — Reusable plugin scaffolding (`create-plugin-scaffold`), continuous memory (`continual-learning`), CLI design (`cli-for-agents`), branch audits (`thermos`), verification (`verify-this`), and iterative loops (`ralph-loop`).

## Core Engineering Rules (Always On)

- **Scope first:** Read the task and every file it touches. List callers, tests, fixtures, config, and exports before editing.
- **Smallest complete change:** Prefer deleting or reusing existing codebase helpers and stdlib features over new abstractions, wrappers, or unrequested options.
- **Verify non-trivial changes:** Any new branch, loop, parser, security check, or script ships with a test or automated self-check.
- **Never cut essentials:** Keep trust-boundary validation, data-loss error handling, security, accessibility, and verbatim code/commands/paths/errors.
- **Keep replies clear and tight:** Lead with the answer or action. Close coding tasks with a short line noting anything skipped or any residual risk.

## Intent → Skill Routing

Use the matching skill in `skills/<name>/SKILL.md` whenever a task fits:

| Intent | Primary Skills |
|---|---|
| New feature / spec | `spec-driven-development` → `planning-and-task-breakdown` → `incremental-implementation` + `test-driven-development` |
| Bug / unexpected failure | `debugging-and-error-recovery`, `investigate-first`, `surgical-patch` |
| Minimal code / de-bloat | `ponytail`, `code-simplification`, `deslop` |
| Code or PR review | `code-review-and-quality`, `ponytail-review`, `caveman-review`, `thermo-nuclear-review` |
| Security / a11y / webperf | `security-and-hardening`, `accessibility-engineering`, `performance-optimization` |
| UI / API / CLI design | `frontend-ui-engineering`, `api-and-interface-design`, `cli-for-agents` |
| Verification & CI | `verify-this`, `fix-ci`, `run-smoke-tests`, `verify-and-stop` |
| Shipping & Git | `shipping-and-launch`, `git-workflow-and-versioning`, `caveman-commit`, `new-branch-and-pr` |
| Concise / terse mode | `caveman`, `ultracave`, `megacave`, `caveman-compress` |
| Authoring new plugins | `create-plugin-scaffold`, `review-plugin-submission` |
| Updating project memory | `continual-learning` |

## Lifecycle Commands

- `/spec` — Define requirements before writing code
- `/plan` — Break work into small, atomic tasks
- `/build` — Implement incrementally with tests
- `/test` — Verify behavior and debug failures
- `/constraints` — Establish enforceable quality gates
- `/review` — Multi-axis review before merge
- `/code-simplify` — Reduce complexity without changing behavior
- `/a11y` / `/webperf` — Focused accessibility and performance audits
- `/ship` — Final readiness checks and launch

## Agents

Specialist personas live in `agents/`: `code-reviewer`, `security-auditor`, `test-engineer`, `accessibility-auditor`, `web-performance-auditor`, `plugin-architect`, and the `cavecrew-*` workers. Personas do not invoke other personas; orchestrate them from commands or the main agent.
