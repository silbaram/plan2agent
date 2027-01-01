#!/usr/bin/env node
/** Generate Plan2Agent provider mirrors (.claude/skills, .gemini/commands) from the canonical .agents/skills sources. */

import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_SOURCE = path.join(ROOT, '.agents', 'skills');

const GEMINI_COMMANDS = {
  p2a: {
    description: 'Plan, build, and finish development work with a checklist in .plan2agent/work.md.',
    prompt: `Use the Plan2Agent p2a skill for the following request:

{{args}}`,
  },
};

function renderGeminiCommand(entry) {
  return [
    `description = ${JSON.stringify(entry.description)}`,
    'prompt = """',
    entry.prompt,
    '"""',
    '',
  ].join('\n');
}

export function expectedMirrorFiles() {
  const outputs = new Map();

  const skillEntries = readdirSync(SKILL_SOURCE, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of skillEntries) {
    if (!entry.isDirectory()) continue;
    const src = path.join(SKILL_SOURCE, entry.name, 'SKILL.md');
    if (!existsSync(src)) continue;
    const body = readFileSync(src, 'utf8').replace(/\r\n?/g, '\n');
    outputs.set(path.join('.claude', 'skills', entry.name, 'SKILL.md'), body);
  }

  for (const [cmd, spec] of Object.entries(GEMINI_COMMANDS)) {
    outputs.set(path.join('.gemini', 'commands', `${cmd}.toml`), renderGeminiCommand(spec));
  }

  return outputs;
}

export function syncCliAssets({ check = false } = {}) {
  const expected = expectedMirrorFiles();
  const drifted = [];
  for (const [relPath, content] of expected.entries()) {
    const absPath = path.join(ROOT, relPath);
    const current = existsSync(absPath) ? readFileSync(absPath, 'utf8').replace(/\r\n?/g, '\n') : null;
    if (current !== content) {
      if (check) {
        drifted.push(relPath);
      } else {
        mkdirSync(path.dirname(absPath), { recursive: true });
        writeFileSync(absPath, content, 'utf8');
      }
    }
  }
  return { ok: drifted.length === 0, drifted };
}

if (
  process.argv[1]
  && existsSync(process.argv[1])
  && realpathSync.native(process.argv[1]) === realpathSync.native(fileURLToPath(import.meta.url))
) {
  const check = process.argv.includes('--check');
  const result = syncCliAssets({ check });
  if (!result.ok) {
    console.error(`Plan2Agent CLI assets out of sync:\n- ${result.drifted.join('\n- ')}`);
    process.exitCode = 1;
  } else {
    console.log(check ? 'Plan2Agent CLI assets are in sync' : 'Plan2Agent CLI assets synced');
  }
}
