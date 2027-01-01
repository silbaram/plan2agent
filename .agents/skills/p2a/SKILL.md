---
name: p2a
description: Use when starting, resuming, or finishing development work in a project. Plans the work as a short checklist in .plan2agent/work.md, confirms it with the user before building, checks off each step as it is built, and deletes the file once the user confirms the work is complete.
---

# Plan2Agent

Track one piece of development work at a time in `.plan2agent/work.md`: a short note on what is being built and a checklist of steps. Temporary files made along the way go in `.plan2agent/artifacts/`. Both exist only while that work is in progress.

Keep what you tell the user short and plain: the point first, then a few short bullets. Mention process details and check output only if the user asks. When you need a decision, end with one clear question.

## Start or resume

- If `.plan2agent/work.md` exists, read it and continue from the first unchecked step.
- If the user asks for something new while that work is unfinished, ask whether to finish it first or discard it (delete `.plan2agent/work.md` and `.plan2agent/artifacts/`).
- Questions, reviews, and explanations don't need a work file.

## Plan

1. Read the relevant code first so the steps match the real codebase.
2. Write `.plan2agent/work.md` in the user's language:

   ```markdown
   # <topic>

   ## Goal
   - What is being built and why, in 1-3 lines.

   ## Tasks
   - [ ] 1. <step>
   - [ ] 2. <step>

   ## Notes
   - Facts or decisions the next session needs.
   ```

   Break the topic into steps that each end with something working. Keep the file short; leave out what the code and git history already record.
3. Show the goal and steps to the user and ask them to confirm. Don't change any other file until they do. If they ask for changes, update the file and ask again.

## Build

- Work through the steps in order. As soon as a step is developed, change its `- [ ]` to `- [x]`, so the file always shows where the work stands.
- Add a line under `## Notes` when you learn something a later session would need.
- Put temporary files you make while developing, such as scratch test scripts, sample data, logs, and output, in `.plan2agent/artifacts/` and nowhere else in the project. When you create that folder, add a `.gitignore` inside it containing `*`, so none of it gets committed. Code and tests that belong in the project go in their usual place.
- If the goal has to change or a step has to be added, update the file and tell the user before going on.
- For a large step you can ask a fresh subagent, or your tool's own review command, to review the change against the Goal and that step without editing anything. You check off the step, not the reviewer.

## Finish

1. When every step is checked, tell the user in a few short lines what was built, the main files changed, and what is in `.plan2agent/artifacts/`, and ask them to confirm the work is complete.
2. Once they confirm, move anything they want to keep out of `.plan2agent/artifacts/` to where they say. Then delete `.plan2agent/work.md` and `.plan2agent/artifacts/`, and `.plan2agent/` if it is now empty. The history stays in git.
3. The next request starts a new work file.
