#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

function assertSafeRelativePath(rel, label) {
  assert.equal(typeof rel, "string", `${label} must be a string`);
  assert.ok(!path.isAbsolute(rel), `${label} must be relative: ${rel}`);
  assert.ok(!rel.split(/[\\/]/).includes(".."), `${label} must not traverse up: ${rel}`);
  assert.ok(fs.existsSync(path.join(ROOT, rel)), `${label} target missing: ${rel}`);
}

function parseFrontmatter(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(match, `Missing YAML frontmatter in ${filePath}`);
  const block = match[1];
  const hasName = /^name:\s*\S+/m.test(block);
  const hasDesc = /^description:\s*(\S|>|\|)/m.test(block);
  return { hasName, hasDesc, block };
}

// 1. Validate manifests
const cursorManifest = readJson(".cursor-plugin/plugin.json");
assert.match(cursorManifest.name, /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/);
assert.ok(cursorManifest.author?.name, "Cursor manifest requires author.name");
for (const key of ["skills", "rules", "agents", "commands"]) {
  assertSafeRelativePath(cursorManifest[key], `cursor.${key}`);
}

const claudeManifest = readJson(".claude-plugin/plugin.json");
assert.equal(claudeManifest.name, "agent-kit");
assertSafeRelativePath(claudeManifest.skills, "claude.skills");
for (const cmdPath of claudeManifest.commands) {
  assertSafeRelativePath(cmdPath, "claude.commands");
}

const codexManifest = readJson(".codex-plugin/plugin.json");
assert.equal(codexManifest.name, "agent-kit");
assertSafeRelativePath(codexManifest.skills, "codex.skills");

const geminiManifest = readJson("gemini-extension.json");
assert.equal(geminiManifest.name, "agent-kit");
assertSafeRelativePath(geminiManifest.contextFileName, "gemini.contextFileName");

// 2. Validate root instruction files
for (const doc of ["AGENTS.md", "CLAUDE.md", "GEMINI.md", "README.md", "LICENSE", "THIRD_PARTY_NOTICES.md"]) {
  assertSafeRelativePath(doc, doc);
}

// 3. Validate skills/
const skillEntries = fs.readdirSync(path.join(ROOT, "skills"), { withFileTypes: true });
const seenNames = new Set();
let skillCount = 0;
for (const entry of skillEntries) {
  assert.ok(entry.isDirectory(), `Unexpected non-directory in skills/: ${entry.name}`);
  const skillFile = path.join(ROOT, "skills", entry.name, "SKILL.md");
  assert.ok(fs.existsSync(skillFile), `Missing SKILL.md in skills/${entry.name}`);
  const { hasName, hasDesc, block } = parseFrontmatter(skillFile);
  assert.ok(hasName, `Missing frontmatter name in skills/${entry.name}/SKILL.md`);
  assert.ok(hasDesc, `Missing frontmatter description in skills/${entry.name}/SKILL.md`);
  const nameMatch = block.match(/^name:\s*["']?([^"'\r\n]+)["']?/m);
  const skillName = nameMatch[1].trim();
  assert.ok(!seenNames.has(skillName), `Duplicate skill name '${skillName}'`);
  seenNames.add(skillName);
  skillCount += 1;
}
assert.ok(skillCount >= 70, `Expected at least 70 skills, got ${skillCount}`);

// 4. Validate agents/, rules/, commands
const agents = fs.readdirSync(path.join(ROOT, "agents")).filter((f) => f.endsWith(".md"));
assert.ok(agents.length >= 9, `Expected >= 9 agents, got ${agents.length}`);
for (const f of agents) {
  parseFrontmatter(path.join(ROOT, "agents", f));
}

const rules = fs.readdirSync(path.join(ROOT, "rules")).filter((f) => f.endsWith(".mdc"));
assert.ok(rules.length >= 2, `Expected >= 2 rules, got ${rules.length}`);
for (const f of rules) {
  const { hasDesc } = parseFrontmatter(path.join(ROOT, "rules", f));
  assert.ok(hasDesc, `Missing frontmatter description in rules/${f}`);
}

const claudeCmds = fs.readdirSync(path.join(ROOT, ".claude/commands")).filter((f) => f.endsWith(".md"));
const tomlCmds = fs.readdirSync(path.join(ROOT, "commands")).filter((f) => f.endsWith(".toml"));
assert.equal(claudeCmds.length, 10, `Expected 10 Claude commands, got ${claudeCmds.length}`);
assert.equal(tomlCmds.length, 10, `Expected 10 TOML commands, got ${tomlCmds.length}`);

// 5. End-to-end test of scripts/init-project.sh
const initScript = path.join(ROOT, "scripts/init-project.sh");
const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "agent-kit-test-"));
try {
  // Dry run should not create directory
  const dryTarget = path.join(tmpBase, "dry");
  execFileSync("bash", [initScript, "--dry-run", dryTarget], { stdio: "pipe" });
  assert.ok(!fs.existsSync(dryTarget), "--dry-run should not create target dir");

  // Minimal install
  const minTarget = path.join(tmpBase, "minimal");
  execFileSync("bash", [initScript, "--minimal", minTarget], { stdio: "pipe" });
  assert.ok(fs.existsSync(path.join(minTarget, "AGENTS.md")));
  assert.ok(fs.existsSync(path.join(minTarget, ".cursor/rules/agent-kit-core.mdc")));
  assert.equal(fs.readdirSync(path.join(minTarget, "skills")).length, 13);

  // Preserve custom AGENTS.md without --force
  fs.writeFileSync(path.join(minTarget, "AGENTS.md"), "# custom\n");
  execFileSync("bash", [initScript, "--minimal", minTarget], { stdio: "pipe" });
  assert.equal(fs.readFileSync(path.join(minTarget, "AGENTS.md"), "utf8"), "# custom\n");

  // Full install
  const fullTarget = path.join(tmpBase, "full");
  execFileSync("bash", [initScript, fullTarget], { stdio: "pipe" });
  assert.equal(fs.readdirSync(path.join(fullTarget, "skills")).length, skillCount);
} finally {
  fs.rmSync(tmpBase, { recursive: true, force: true });
}

console.log(
  `OK: validated ${skillCount} skills, ${agents.length} agents, ${rules.length} rules, ${claudeCmds.length} commands, all 4 manifests, and init-project.sh.`
);
