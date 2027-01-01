---
name: p2a
description: Use when starting, resuming, or finishing development work in a project. Plans the work as a short checklist in .plan2agent/work.md, confirms it with the user before building, checks off each step as it is built, and deletes the file once the user confirms the work is complete.
---

# Plan2Agent

Track one piece of development work at a time in `.plan2agent/work.md`: a short note on what is being built and a checklist of steps. Temporary files made along the way go in `.plan2agent/artifacts/`. Both exist only while that work is in progress. What later work needs to know goes in `.plan2agent/notes.md`, which stays.

Keep what you tell the user short and plain: the point first, then a few short bullets. Mention process details and check output only if the user asks. When you need a decision, put your questions at the end.

## Start or resume

- If `.plan2agent/notes.md` exists, read it before planning or changing code, along with any topic files it links to that bear on the request.
- If `.plan2agent/work.md` exists, read it and continue from the first unchecked step. If no step is checked yet, the plan may not have been confirmed: show it and ask the user to confirm before building. If the file holds only parts under `## Next`, ask whether to start the next part.
- If the user asks for new work that needs a plan while that work is unfinished, ask whether to finish it first or discard it (delete `.plan2agent/work.md` and `.plan2agent/artifacts/`). If only parts under `## Next` are left, they can also do the new work first: plan it and carry those parts over under its `## Next`.
- Questions, reviews, and explanations don't need a work file. Neither do small changes of one or two steps: make them directly and tell the user what changed.

## Plan

1. Read the relevant code first so the steps match the real codebase.
2. If the request is unclear, ask 1-3 short questions before writing the plan. For each, give two or three options, say how each would change the plan or the result (for example, "A: only the screen changes, 3 steps; B: checkout changes too, 6 steps"), and mark the one you recommend.
3. Write `.plan2agent/work.md` in the user's language:

   ```markdown
   # <topic>

   ## Goal
   - What is being built and why, in 1-3 lines.

   ## Tasks
   - [ ] 1. <step>
   - [ ] 2. <step>

   ## Notes
   - Facts or decisions a later session of this work needs.

   ## Next
   - <work>: <later part>, one line each, only when the work is split.
   ```

   Break the topic into steps that each end with something working. If it needs more than about 7 steps, propose splitting it into parts and do one part at a time: only the current part gets steps, and the other parts go under `## Next`, each line readable on its own (for example, "A/B test: log clicks"). Keep the file short; leave out what the code and git history already record.
4. Show the goal and steps to the user and ask them to confirm. Don't change any other file until they do. If they ask for changes, update the file and ask again.

## Build

- Work through the steps in order. As soon as a step is developed, change its `- [ ]` to `- [x]`, so the file always shows where the work stands.
- Add a line under `## Notes` when you learn something a later session of this work would need. These go away with `work.md`; what later work needs too is proposed for `.plan2agent/notes.md` when you finish.
- Put temporary files you make while developing, such as scratch test scripts, sample data, logs, and output, in `.plan2agent/artifacts/` and nowhere else in the project. When you create that folder, add a `.gitignore` inside it containing `*`, so none of it gets committed. Code and tests that belong in the project go in their usual place.
- If the goal has to change or a step has to be added, update the file and ask the user before going on.
- For a large step you can ask a fresh subagent, or your tool's own review command, to review the change against the Goal and that step without editing anything. You check off the step, not the reviewer.

## Finish

1. When every step is checked, tell the user in a few short lines what was built, the main files changed, what is in `.plan2agent/artifacts/`, and any notes worth keeping (see Lasting notes), and ask them to confirm the work is complete.
2. Once they confirm, add the notes they agreed to, move anything they want to keep out of `.plan2agent/artifacts/` to where they say, then delete `.plan2agent/artifacts/`.
3. If parts are left under `## Next`, ask whether to start the next one. If yes, rewrite `work.md` for that part as in Plan, keeping the remaining parts under `## Next`. If not now, cut `work.md` down to its `## Next` section so a later session can pick it up.
4. If no parts are left, or the user drops them, delete `.plan2agent/work.md`, and `.plan2agent/` if it is now empty. The history stays in git. The next request starts a new work file.

## Lasting notes

`.plan2agent/notes.md` holds what later work needs to know and the code doesn't show: policies (such as the error response format), decisions and their reasons, and pitfalls (such as "e2e tests need the database running"). It is not ignored by git and is not deleted when work ends.

- Write it in the user's language, one short line per note, grouped under topic headings.
- Add, change, or remove a note only after the user agrees. Leave out progress and one-off fixes. A fact about one piece of code goes in a comment next to that code instead.
- If a note turns out wrong or outdated, propose fixing or removing it.
- When the file grows past about 100 lines, propose splitting it into one file per topic in `.plan2agent/notes/`. `notes.md` then becomes a short index that links to each file, for example `[[auth]]` for `.plan2agent/notes/auth.md`.
