#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KIT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

MINIMAL=false
FORCE=false
DRY_RUN=false
TARGET=""

MINIMAL_SKILLS=(
  "spec-driven-development"
  "planning-and-task-breakdown"
  "incremental-implementation"
  "test-driven-development"
  "debugging-and-error-recovery"
  "code-review-and-quality"
  "ponytail"
  "ponytail-review"
  "caveman"
  "ultracave"
  "create-plugin-scaffold"
  "continual-learning"
  "verify-this"
)

usage() {
  cat <<'EOF'
Usage: init-project.sh [OPTIONS] <target-dir>

Bootstrap any project with Agent Kit (AGENTS.md, CLAUDE.md, GEMINI.md,
Cursor rules, slash commands, specialist agents, and skills).

Options:
  --minimal    Install only the 13 core skills instead of all 76 skills
  --force      Overwrite existing AGENTS.md, CLAUDE.md, or GEMINI.md
  --dry-run    Show what would be copied without modifying files
  -h, --help   Show this help message

Examples:
  ./scripts/init-project.sh ../my-new-app
  ./scripts/init-project.sh --minimal ../my-new-app
  ./scripts/init-project.sh --dry-run ../my-new-app
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --minimal) MINIMAL=true; shift ;;
    --force)   FORCE=true; shift ;;
    --dry-run) DRY_RUN=true; shift ;;
    -h|--help) usage; exit 0 ;;
    -*)
      echo "Error: unknown option '$1'" >&2
      usage >&2
      exit 2
      ;;
    *)
      if [[ -n "$TARGET" ]]; then
        echo "Error: multiple target directories provided ('$TARGET' and '$1')" >&2
        exit 2
      fi
      TARGET="$1"
      shift
      ;;
  esac
done

if [[ -z "$TARGET" ]]; then
  echo "Error: missing <target-dir>" >&2
  usage >&2
  exit 2
fi

run() {
  if [[ "$DRY_RUN" == "true" ]]; then
    echo "[dry-run] $*"
  else
    "$@"
  fi
}

copy_file_safe() {
  local src="$1"
  local dst="$2"
  if [[ -e "$dst" && "$FORCE" != "true" ]]; then
    echo "Skipping existing $dst (use --force to overwrite)"
    return 0
  fi
  run cp "$src" "$dst"
}

run mkdir -p "$TARGET"
run mkdir -p "$TARGET/.cursor/rules" "$TARGET/.claude/commands" "$TARGET/commands" "$TARGET/agents" "$TARGET/skills"

copy_file_safe "$KIT_ROOT/AGENTS.md" "$TARGET/AGENTS.md"
copy_file_safe "$KIT_ROOT/CLAUDE.md" "$TARGET/CLAUDE.md"
copy_file_safe "$KIT_ROOT/GEMINI.md" "$TARGET/GEMINI.md"

run cp "$KIT_ROOT/rules/"*.mdc "$TARGET/.cursor/rules/"
run cp "$KIT_ROOT/.claude/commands/"*.md "$TARGET/.claude/commands/"
run cp "$KIT_ROOT/commands/"*.toml "$TARGET/commands/"
run cp "$KIT_ROOT/agents/"*.md "$TARGET/agents/"

if [[ "$MINIMAL" == "true" ]]; then
  for skill in "${MINIMAL_SKILLS[@]}"; do
    if [[ ! -d "$KIT_ROOT/skills/$skill" ]]; then
      echo "Error: minimal skill '$skill' not found in $KIT_ROOT/skills" >&2
      exit 1
    fi
    run cp -R "$KIT_ROOT/skills/$skill" "$TARGET/skills/"
  done
  SKILL_COUNT="${#MINIMAL_SKILLS[@]}"
else
  run cp -R "$KIT_ROOT/skills/"* "$TARGET/skills/"
  SKILL_COUNT="$(find "$KIT_ROOT/skills" -maxdepth 2 -name SKILL.md | wc -l | tr -d ' ')"
fi

echo "Agent Kit initialized in $TARGET ($SKILL_COUNT skills, agents, commands, rules)."
