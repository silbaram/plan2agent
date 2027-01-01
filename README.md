# Plan2Agent (`p2a`)

**One agent skill that keeps development work on a short checklist.**

> 한국어: [README.ko-KR.md](README.ko-KR.md)

Plan2Agent is a skill for Claude Code, Codex, and Gemini CLI. There is no CLI to install and no config file. While a piece of work is in progress, your project holds `.plan2agent/work.md` and a folder for temporary files, `.plan2agent/artifacts/`. Both are deleted when the work is done. Notes later work needs, such as policies and decisions, are kept in `.plan2agent/notes.md` with your OK.

## How it works

1. You ask for development work, for example "add login".
2. The agent reads the code and writes `.plan2agent/work.md`: the goal and a checklist of steps. If your request is unclear, it first asks a few questions, each with options and what each option would change.
3. It shows you the list and waits for your OK before changing anything else.
4. It builds the steps in order and checks each one off as soon as it is developed. Temporary files it makes along the way, such as scratch test scripts and logs, go in `.plan2agent/artifacts/`, which git ignores.
5. When every step is checked, it summarizes what changed and what is in `.plan2agent/artifacts/`, and asks you to confirm. You can keep anything from that folder first. It also suggests notes worth keeping in `.plan2agent/notes.md`, which the agent reads before later work. Then it deletes `work.md` and the folder, and you can start the next piece of work.

Small changes of one or two steps are made directly, without a work file. Large work is split into parts. The checklist holds only the current part; the rest wait under `## Next`, and the agent moves on to the next part when one is done.

If a session ends partway through, the next session reads `.plan2agent/work.md` and continues from the first unchecked step.

```markdown
# Add login

## Goal
- Users sign in with email and password; sessions last 7 days.

## Tasks
- [x] 1. Add the users table and password hashing
- [x] 2. Add the POST /login endpoint
- [ ] 3. Add the session middleware
- [ ] 4. Add tests for failed logins

## Notes
- Error responses follow the existing { code, message } format.
```

## Install

Give your coding agent the repository address:

```text
Install Plan2Agent into this project: https://github.com/silbaram/plan2agent
```

The agent reads this README and follows the steps below. You can also follow them yourself.

### Installation steps

1. Pick the tools to install for: the tool you are running in, plus any tool the project has a folder for (`.claude/` for Claude Code, `.codex/` for Codex, `.gemini/` for Gemini CLI). If `AGENTS.md` is the only sign of Codex, ask the user whether they use Codex, because other tools read that file too. Install for the tools you are sure of and ask about the rest.
2. Clone this repository into a temporary folder outside the project:

   ```bash
   git clone --depth 1 https://github.com/silbaram/plan2agent.git <temp-dir>
   ```

3. For each tool, copy these paths from the clone to the same paths in the project, creating folders as needed:

   | Tool | Paths |
   | --- | --- |
   | Claude Code | `.claude/skills/p2a/` |
   | Codex | `.agents/skills/p2a/` |
   | Gemini CLI | `.agents/skills/p2a/`, `.gemini/commands/p2a.toml` |

   Codex and Gemini CLI share `.agents/skills/p2a/`. If a `p2a/` skill folder is already installed and holds files the new version doesn't have, list them and ask the user before deleting them.
4. If a file already exists with different content, show the user the difference and ask before overwriting it. If they keep their file, leave it, install the rest, and tell them which files were kept.
5. If the project has any of the 1.x files listed in [Upgrading from 1.x](#upgrading-from-1x), tell the user and ask whether to remove them as that section describes. Remove them only after they agree; the rest of the install doesn't wait for the answer.
6. Delete the temporary clone. Don't create `.plan2agent/`; the skill creates it when work starts.
7. Tell the user which files were installed or removed, and to start a new session so their tools pick up the new skill.

Asking again later updates an existing install the same way.

Without an agent, `npx skills add silbaram/plan2agent` installs the skill too. It doesn't add Gemini CLI's `/p2a` command or clean up 1.x files; copy `.gemini/commands/p2a.toml` from this repository if you want the command.

## Use

Ask for development work as usual and the agent picks up the `p2a` skill. In Claude Code and Gemini CLI you can also start it directly with `/p2a <request>`.

For a large step, the agent can ask a fresh subagent, or your tool's own review command, to review the change against the goal.

## Upgrading from 1.x

Version 2 removes the `p2a` CLI and the subagents. To clean up what 1.x left behind:

1. If `.plan2agent/work.json` exists, 1.x work is still in progress. Finish it with `p2a done` or discard it with `p2a done --abort`. If the 1.x CLI is already gone, deleting the file discards the work.
2. Delete what 1.x installed: `.plan2agent/config.json`; the `p2a-next` and `p2a-work` skill folders; the `p2a-implementer` and `p2a-reviewer` files in `.agents/agents/`, `.claude/agents/`, `.codex/agents/`, and `.gemini/agents/`; `.gemini/commands/p2a/`; and `.claude/hooks/p2a-confine-workspace.mjs` with its entry under `hooks.PreToolUse` in `.claude/settings.json`, if there is one.
3. If the 1.x CLI is installed globally, run `npm uninstall -g plan2agent`. This changes the machine, not just the project.

## Development

Edit the skill only in `.agents/skills/p2a/SKILL.md`. `.claude/skills/p2a/` is a generated copy, and `scripts/sync_cli_assets.mjs` also writes Gemini CLI's `.gemini/commands/p2a.toml`. Requires Node.js 22 or later.

```bash
npm run sync   # regenerate .claude/skills/ and .gemini/commands/
npm test       # check that the generated files are current and nothing extra is present
```

## License

[MIT](LICENSE)
