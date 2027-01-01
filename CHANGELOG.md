# Changelog

All notable changes to Plan2Agent are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0] - 2027-01-01

### Changed

- Plan2Agent is now one agent skill, `p2a`, that tracks work in `.plan2agent/work.md`: a short goal and a checklist of steps. The agent shows the list for confirmation before building, checks off each step as soon as it is developed, and deletes the file after the user confirms the work is complete.
- Merge the `p2a-next` and `p2a-work` skills into `p2a`, and replace the Gemini CLI commands `/p2a:next` and `/p2a:work` with `/p2a`.
- Small changes of one or two steps are made directly, without a work file.
- Keep what later work needs to know, such as policies, decisions and their reasons, and pitfalls, in `.plan2agent/notes.md`, added only with the user's OK. The skill reads it before planning or changing code, puts facts about one piece of code in code comments instead, and proposes splitting the file into linked topic files in `.plan2agent/notes/` past about 100 lines.
- When a request is unclear, the skill asks 1-3 questions, each with options, what each option would change, and a recommendation. Work of more than about 7 steps is split into parts: the checklist holds the current part, and the rest wait under `## Next`.
- The skill keeps what it tells the user short and plain: the point first, then a few short bullets, with process details only on request.
- Keep temporary files made during development, such as scratch test scripts, sample data, and logs, in `.plan2agent/artifacts/`. The folder ignores itself in git and is deleted together with `work.md` once the user confirms the work is complete.
- Install by giving your coding agent the repository address: the README lists the steps it follows to copy the skill for each tool. `npx skills add silbaram/plan2agent` also installs the skill, without Gemini CLI's `/p2a` command.
- `npm test` now runs the provider mirror parity check, and CI runs it in a single job.
- Limit the npm `files` list to the skill folders and the Gemini CLI command, and ignore `.claude/settings.local.json`, so local Claude Code settings can't be committed or packed.

### Removed

- Remove the `p2a` CLI and all of its commands (`init`, `next`, `approve`, `task`, `verify`, `done`, `validate`, `doctor`, `buildlore`), along with `.plan2agent/config.json`, `.plan2agent/work.json`, their JSON schemas, plan-hash approval, and recorded verification.
- Remove the `p2a-implementer` and `p2a-reviewer` subagents. For a large step, the skill can ask a fresh subagent or the tool's own review command to review the change against the goal.
- Remove the Claude Code workspace confinement hook and the BuildLore adapter.
- Remove `docs/`; the READMEs now cover installation and use.

### Compatibility and migration

- **Breaking change**: there is no CLI and there are no subagents to install. Finish or discard in-flight 1.x work with `p2a done` or `p2a done --abort`, then follow "Upgrading from 1.x" in the README.

## [1.0.0] - 2026-11-27

### Added

- Introduce the v1.0 minimal task and session-resume harness built around two JSON files in `.plan2agent/` (`config.json` with `p2a.config.v1` and `work.json` with `p2a.work.v1`) and zero auto-generated Markdown files.
- Add single-confirmation plan approval (`p2a approve --quote`) bound by canonical `approval.plan_sha256` drift detection across `goal`, `scope`, `non_goals`, `constraints`, and task definitions.
- Add real command verification (`p2a verify`) that records `exit_code`, `git_head`, `worktree_fingerprint` (excluding `.plan2agent/`, supporting monorepo subdirectories and Unicode filenames), output tail, and changed files, blocking `p2a task done` if code changes after verification or dependencies remain incomplete.
- Add single-file session resume (`p2a next`) and completion cleanup (`p2a done` / `p2a done --abort`) that deletes `.plan2agent/work.json` once verified work finishes.
- Add minimal canonical skills (`p2a-next`, `p2a-work`) and subagents (`p2a-implementer`, `p2a-reviewer`) mirrored to `.claude/`, `.codex/`, and `.gemini/`, plus a hardened Claude PreToolUse workspace confinement hook that also blocks dangling symlink escapes.

### Changed

- Replace the multi-gate runtime and 36 legacy schemas with 10 runtime scripts, 2 schemas (`schemas/config.schema.json`, `schemas/work.schema.json`), and zero external npm dependencies (Node.js `>=22.0.0` standard library only).
- Keep optional BuildLore integration (`p2a buildlore`) as a thin, non-blocking adapter reading project settings from `.plan2agent/config.json`.
- Simplify CI workflow (`.github/workflows/ci.yml`), package metadata, `README.md`, `README.ko-KR.md`, and `docs/` for v1.0.

### Removed

- Remove legacy multi-gate control plane (`intake`, `spec`, `current-development-contract`, `task-graph`, `decisions.jsonl`, `runs/`, `context-packet`), external skills manager (`p2a skills`, `skills`/`yaml` npm dependencies), visual prototype harness (`p2a-visual-experience`), 5-stage proposals and GitHub issue publishing, eval/trace/AB metrics, handoff/embedded runtime copying, `p2a upgrade`, and all auto-generated Markdown artifacts (`PLAN2AGENT.md`, `status.md`, `entries/*.md`).

### Compatibility and migration

- **Breaking change**: v1.0 replaces the v0.x multi-artifact `.plan2agent/` layout with `.plan2agent/config.json` and `.plan2agent/work.json`. Existing projects should run `p2a init --force` to regenerate `.plan2agent/config.json` and minimal provider assets, and remove obsolete v0.x `.plan2agent/` artifacts once any in-flight work is finished.
- Minimum Node.js version is `>=22.0.0` with zero runtime dependencies.

## [0.9.0] - 2026-11-24

### Added

- Add an optional top-level `agentGuidance` array to `p2a.next.v2` responses so agents receive state-specific handling (deferred entries, blocked-scope replacement, user-decision recovery, relevant-only verification, flat completion, and the next-iteration change idea) from the CLI instead of skill prose.

### Changed

- Slim the managed harness skills, references, and agent definitions: remove prose that restated CLI-enforced rules, drop legacy interview/style/milestone guidance, rewrite boundary prohibitions as principles with reasons, and give each topic a single owning reference. The Direct execution read path shrinks by about 11%.
- Replace hardcoded `--agent-tool codex` start examples with an implementer placeholder (`claude`, `codex`, or `manual`).
- Describe `status.md` as a CLI-generated view that agents must not hand-write or edit.

### Compatibility and migration

- Node.js 22.20.0 remains the minimum. Preview existing project updates with `p2a upgrade --target . --dry-run` before applying them.
- `schemas/next.schema.json` now allows `agentGuidance` on `p2a.next.v2`. Consumers validating v2 responses against an older managed copy must refresh it with `p2a upgrade --target . --apply`; `p2a.next.v1` responses are unchanged.

## [0.8.0] - 2026-09-30

### Added

- Add read-only development briefings to `p2a next` for active and recoverable blocked runs, including reported changes, checkpoint outcomes, revision-bound checks, completion criteria, and recorded follow-up.
- Extract attributed decisions, assumptions, deferred work, implementation lessons, and labelled completion notes into `p2a knowledge capture`, with pointers and digests for the frozen source evidence.

### Changed

- Consolidate the v1 and v2 next-response contracts into `next.schema.json`, selecting validation rules by `schema_version` while preserving existing CLI defaults and response formats.

### Fixed

- Retain executed timeout failures in progress briefings and completion lessons, and preserve original source indices when omitting blank change summaries.
- Use the persisted run-index order to resolve tied completion timestamps and avoid retaining superseded follow-up notes.
- Keep incident histories scoped to the same task and execution kind, and preserve explicitly linked review findings and remediation as completion lessons.

### Compatibility and migration

- Node.js 22.20.0 remains the minimum. Preview existing project updates with `p2a upgrade --target . --dry-run` before applying them.
- Schema consumers must use `schemas/next.schema.json` for both `p2a.next.v1` and `p2a.next.v2`; the separate `next-v2.schema.json` is retired. Use `p2a upgrade --target . --apply --prune` to remove an unchanged retired managed schema; locally modified copies remain protected.
- Completion capture remains an explicit command. Automatic lifecycle capture, knowledge publication, and artifact cleanup are not introduced by this release.

## [0.7.0] - 2026-09-25

### Added

- Add explicit `p2a knowledge capture` snapshots for completed iterations and maintenance tasks, plus BuildLore completion-handoff import/list/read/verify forwarding. Preserve pending knowledge separately from approved Wiki memory; automatic lifecycle capture and artifact cleanup remain unimplemented.

- Add bounded, project-scoped BuildLore `memory` and generation-bound `lookup` reads, with connected-source status and knowledge-workspace context routing.

### Changed

- Let execution owners consult relevant configured memory from the first attempt and provide concise progress and direction advice without adding approval gates, reviewers, or reports. Keep knowledge failures advisory and writes explicit.

### Compatibility and migration

- Node.js 22.20.0 remains the minimum. Preview existing project updates with `p2a upgrade --target . --dry-run` before applying them.
- BuildLore memory, lookup, and handoff commands require a BuildLore version that supports them. They are optional; this release does not automatically capture completed work or remove development artifacts.

## [0.6.0] - 2026-09-21

### Added

- Add project-scoped `p2a skills` source, add, list, update, remove, and sync commands backed by the pinned `skills@1.7.0` adapter, a tracked root lock, provider projections, drift-aware doctor checks, and rollback recovery.

### Changed

- Require Node.js 22.20.0 or newer to match the pinned upstream skills runtime.
- Require a reviewed plan digest for external skills apply; keep sync and read-only commands from discarding local edits or recovering interrupted writes implicitly.

### Fixed

- Validate remote skill copies against immutable Git trees, reject case-fold collisions, protect core/external ownership in both directions, and journal provider preparation before any copies.
- Install runtime dependencies before all CI test jobs.
- Bind recovery plans to current files and metadata, preserve manifest-only ownership, and enforce external ownership during enhancement and clean-clone initialization.
- Resolve annotated tags to commits and use deterministic raw Git checkout bytes across line-ending settings.
- Preserve external skill ownership and inventory during handoff, and serialize existing-target handoffs with skill transactions.
- Keep skill hashes and review plans stable across process locales, diagnose orphan and duplicate owners, and restore pinned `git://` sources correctly.

### Compatibility and migration

- Node.js 22.0–22.19 is no longer supported. Upgrade to Node.js 22.20.0 or newer before installing this release.
- Existing P2A projects need no artifact migration. Preview managed project updates with `p2a upgrade --target . --dry-run` before applying them.
- External skills are opt-in. Track `p2a-skills.lock.json` with the project and use `p2a skills sync` to restore missing installations after cloning.
- Every external skills mutation, including sync and recovery, requires a fresh dry-run followed by `--apply --expect-plan <plan-sha256>`.

## [0.5.24] - 2026-09-20

### Changed

- Allocate short `iter-0001` sequence IDs for implicit iteration open and scope replacement, preserving initial and explicit IDs and historical artifact paths.
- Include supplementary report locations and task-owned temporary workspace guidance in packaged planning and execution skills.

### Fixed

- Reserve iteration sequence names from files, symlinks, and current/closed records under the existing lifecycle locks.
- Exclude untracked `.plan2agent/tmp` files from automatic change collection and managed root evidence from legacy workspace revisions, while retaining tracked and explicit changes.

## [0.5.23] - 2026-09-06

### Changed

- Exclude configured untracked generated paths from automatic change collection and documentation scans while preserving tracked, staged, explicit, and historical evidence.
- Keep shorter plain-text output tails for successful standard verification commands without rewriting prior attempts or failure history.
- Remove unused execution-envelope snapshots during whole-iteration run cleanup.

### Fixed

- Protect shared execution-envelope snapshots when unindexed recovery records remain or run-file cleanup fails.
- Apply generated-path exclusions consistently through final verification without resolving exclusion paths through external cache symlinks.
- Report all execution-envelope snapshots actually removed by run evidence garbage collection.

## [0.5.22] - 2026-09-06

### Changed

- Prioritize explicit review, explanation, status, and Git-operation requests over unrelated lifecycle advancement, while keeping iteration close and external writes explicitly authorized.
- Stop clean read-only reviews without prompting to close the active iteration.

### Fixed

- Pause Gate A/B planning when a competing entry is supplied instead of advancing the previously approved scope implicitly.
- Preserve environment-only failure evidence and the original full or relevant verification scope when starting a final-evidence retry.
- Return a successful replacement run when the unavailable command becomes executable before retry, instead of closing the old run successfully and then reporting an error.

## [0.5.21] - 2026-09-05

### Added

- Add `p2a execute remediate` to start a review-linked correction run for a completed task inside its still-open iteration, preserving the reviewed run and blocking close until verification succeeds.

### Fixed

- Keep pre-close code-review corrections in their original iteration instead of routing them to maintenance or a new iteration, and reject remediation after archive with explicit recovery guidance.

## [0.5.20] - 2026-09-02

### Added

- Add simple GitHub issue preview and explicit publication commands for four-section P2A retrospective Markdown, with a github.com-pinned target, secret/path rejection, and marker-based duplicate detection.

### Changed

- Reuse current-revision configured full verification from eligible canonical implementation runs instead of always repeating it in a final verification run.
- Distinguish configured full verification from Gate and repository supplemental checks in CLI output and documentation.

### Fixed

- Classify sandbox child-process denial as an environment failure and provide one-step final-evidence retry without deleting immutable failure history.
- Validate retrospective run-index aggregates and provide an atomic `p2a runs rebuild-index` recovery command.

## [0.5.19] - 2026-08-28

### Changed

- Scope new final acceptance reviews to the current iteration delta while preserving validation compatibility for legacy cumulative review records.

### Fixed

- Keep completed implementation closed when final verification or review cannot start because of an environment failure, retry only the affected final evidence run, and let validated blocking review findings take precedence over unrelated unavailable commands.
- Skip functional acceptance when the current iteration adds no new behavior criteria, reject environment labels that hide executed product failures, and fail child-process spawn errors even when they report exit status zero.
- Cache identical canonical workspace revisions across retained final runs so closeout checks do not rehash the workspace once per run.
- Keep P2A-generated retrospective reports from invalidating current final verification evidence before or after a final run closes, including projects with pre-existing report directories, and make optional product review reuse that evidence without rerunning product commands.

## [0.5.18] - 2026-08-27

### Added

- Add a dedicated P2A retrospective choice beside product review and iteration close, reusing bounded current-iteration signals and the existing approval-gated proposal flow.

### Changed

- When no automatic retrospective signal is found, guide the agent to ask once about user-observed P2A delay, errors, wrong routing, or unnecessary steps and create nothing when the user reports no issue.
- Enable bounded read-only process-signal detection by default, keep performance thresholds opt-in, and render detected closeout signals as plain-language user-facing findings.
- Bind an explicitly approved retrospective to one minimal project report path, keep proposal mining separately approved, and present the same optional closeout choices once after the final maintenance task.

## [0.5.17] - 2026-08-27

### Added

- Add bounded `p2a.retrospective_candidate.v1` closeout signals for configured verification budgets/baselines, retry overhead, repeated process defects, explicit corrections, failed/blocked runs, verification gaps, and monitor mismatches.
- Expose current-iteration retrospective candidates in `p2a next --json --contract v2` and offer iteration-scoped proposal mining as a separately approved review action without blocking iteration close.

### Changed

- Route active task transitions and iteration close from the bounded current development contract, and task-authoring context from active planning artifacts, instead of replaying historical composition sources.
- Keep deep historical composition and archive checks available through explicit `p2a iteration validate` and doctor/audit workflows while allowing current development to continue when archived source artifacts are missing or malformed.
- Keep retrospective candidate and proposal evidence numeric and category-based; raw verification output, notes, task prose, and source values are not copied into the closeout summary.

### Fixed

- Revalidate the current contract and task bindings after acquiring task-transition locks so concurrent current-state drift fails closed without restoring historical validation.
- Retain `retry_overhead` closeout candidates and accurate failed-run counts after active-only cleanup prunes a mined failed retry.
- Ignore deleted in-root legacy effective-spec targets on current-only lifecycle routes while continuing to reject external references and preserve deterministic concurrent open/close behavior.

## [0.5.16] - 2026-08-27

### Added

- Add a canonical `current-development-contract.json` that materializes the active objective, scope, architecture, code rules, acceptance, verification, authority, and immutable current task bindings.
- Add `p2a iteration migrate-current-contract` for deterministic existing-project migration and bind active iteration runs to the materialized contract hash.

### Changed

- Route `p2a next` and normal `execute`/`runs` lifecycle commands from the current contract, current task graph, current constitution, and active run evidence without validating or replaying archived iteration documents.
- Treat archived intake/spec/task graph content, composition metadata, archive receipts, and historical digest state as non-authoritative for current development; `p2a next --trace` now reports zero historical reads on the current route.
- Open each new iteration from a compact spec snapshot derived only from the previous current contract, and stop using archived task graphs for rework inference.
- Keep normal first-attempt development independent of BuildLore/LLM Wiki retrieval while preserving explicit, optional knowledge commands.
- Include the current development contract in portable handoff bundles and allow acceptance review evidence to reference current contract criteria directly.

### Fixed

- Fail closed when an open current-contract run observes contract, constitution, or current task binding drift, while retaining legacy graph-run status compatibility.

## [0.5.15] - 2026-08-26

### Added

- Add `p2a runs gc` with dry-run previews, iteration scoping, final-run retention, persistent-mode protection, and orphan evidence cleanup while refusing both indexed and crash-orphaned started runs; surface orphan cleanup guidance through `p2a doctor`.
- Record optional Git HEAD, branch, and dirty state metadata when a run starts and refresh it when the run finishes.
- Add structured changed-file verification through `relatedVerification` and `p2a runs verify --related`, passing workspace-relative file arguments without shell interpolation.
- Add `p2a execute verify-final` and revision-bound full verification evidence for iteration close readiness.

### Changed

- Preserve failed or blocked active-only runs until proposal mining records their `sourceRunId`, preventing direct retries from silently discarding self-improvement input.
- Store new Gate-derived execution envelopes once per content hash under the iteration run partition and keep only `executionEnvelopeRef` plus the verified SHA-256 in each run; retain inline run compatibility, reject intermediate symbolic-link storage paths, and migrate inline evidence with `p2a runs migrate-schema`.
- Record verification scope, canonical workspace revision, and related-file count in run evidence; legacy string verification commands remain full-scope commands.
- Route completed iterations through one canonical no-change final verification run, reuse same-revision full evidence from final visual or acceptance review, and reject related-only or stale evidence at close.
- Add an empty `relatedVerification` list when initializing, updating, upgrading, or enhancing project configuration.

## [0.5.14] - 2026-08-26

### Fixed

- Allow read-only acceptance reviewers to inspect the approved spec, exact target run, and recorded evidence through provider-native read/search operations or read-only shell inspection, while continuing to forbid product, verification, lifecycle, and network execution.

## [0.5.13] - 2026-08-25

### Changed

- Scope new functional acceptance review runs to current-iteration Gate B behavior while continuing to validate legacy cumulative contracts, and require exact run-contract evidence preflight before reviewer invocation.
- Preserve bounded, text-free retrospective counters when active-only cleanup removes superseded or completed-maintenance runs, then discard the iteration counters when the next iteration opens.
- Reuse request-scoped artifact validation throughout deep `p2a next` routing, including active baseline, visual, run-contract, and run-store validation paths.

### Fixed

- Record shell spawn failures such as `EPERM` as unavailable verification with no exit code instead of allowing a false successful result.
- Derive current-iteration acceptance criteria correctly when an iteration references a prior approved spec directly as its baseline.

## [0.5.12] - 2026-08-25

### Added

- Add an optional, non-contractual task `intent` sentence for human-first task lists, progress output, and supervised launcher prompts while keeping legacy task graphs valid.
- Add a human-facing writing guide for layered decisions, at-a-glance Gate Markdown, and deterministic presentation tests.

### Changed

- Render human `p2a next` and `p2a shape` decisions as `[한눈에]`, `[실행 명령]`, and `[세부 계약]` without changing the v1/v2 machine JSON contracts.
- Start generated intake, product-spec, and implementation-plan Markdown with a deterministic `[한눈에]` summary and small flow diagram.

## [0.5.11] - 2026-08-24

### Added

- Add the local `p2a buildlore` adapter for project-scoped status, artifact projection, quality checks, retrieval, context, compilation, and query commands.
- Add `p2a --version` and `p2a -v` for reporting the installed package version.

### Changed

- Make BuildLore the only long-term knowledge integration, with explicit local sync and separate Git publication.
- Remove the superseded remote knowledge runtime, configuration, automatic recall, artifact fields, sidecars, fixtures, tests, and compatibility commands.
- Publish the reduced post-removal task context as `p2a.task_context.v2` with no legacy compatibility runtime.

## [0.5.10] - 2026-08-23

### Changed

- Default new and upgraded projects to `runTracking.persistence: active_only`: keep current execution evidence for gates and handoff, prune superseded successful retries, remove archived iteration runs when the next iteration opens, and remove completed maintenance history when the next maintenance task starts. Unmigrated legacy configs without the field resolve as `persistent`, and explicit `persistent` mode preserves prior behavior.

## [0.5.9] - 2026-08-23

### Changed

- Validate run-index task relationships through a single run-to-task grouping pass, keeping semantic validation linear in the number of runs and tasks.

### Fixed

- Preserve request-scoped validation reuse throughout composed-baseline fallback routing so active failed, blocked, started, and review-sensitive paths do not replay the same historical Gate artifacts.
- Reject closed-routing composition drift by replaying only archive-audited source specs and intakes, including extra source iterations and mismatched effective product or implementation sections, without restoring deep provenance validation to the happy path.

## [0.5.8] - 2026-08-23

### Changed

- Route audited closed iterations from the minimal canonical archive, composition, active-run, and review state instead of replaying the full Gate A/B/C provenance graph, while retaining request-scoped validation reuse and optional `p2a next --trace` diagnostics for fallback paths.

### Fixed

- Preserve fail-closed review routing by checking active run files against a declared run-index `runKind`, rejecting mismatches without hydrating historical run evidence.

## [0.5.7] - 2026-08-22

### Fixed

- Replace automatic iteration-close guidance with a structured `review` or explicit `close` decision, including a normal task reopen and remediation run path for review findings.
- Render structured choices in human `p2a next` output, bind the v2 review-or-close state to exact option and command shapes, validate tuple schemas correctly, and route agent consumers through the v2 contract.

## [0.5.6] - 2026-08-22

### Fixed

- Preserve closed-iteration monotonicity by rejecting Gate B re-promotion after `iteration close` and making `next`, `compose`, and `open` fail closed when `current-spec.json` and active iteration metadata disagree about archive state.

## [0.5.5] - 2026-08-21

### Fixed

- Route an approved active Gate B through `iteration promote-spec` before Gate C preparation, persist its canonical spec ref/SHA promotion binding, reject Gate C entry points when that binding is missing or stale, and make same-spec retries deterministically repair partial metadata and portable handoff state.
- Reject malformed or unsupported `--verify-command` types before `runs verify` or `execute finish` executes any command or changes run, index, revision, verification, project-config, or task evidence, with canonical allowed-type and `custom:` guidance.

## [0.5.4] - 2026-08-20

### Fixed

- Route `p2a next` to `iteration compose` when a closed iteration is missing from the effective baseline composition instead of returning an `iteration open` command that must fail.

## [0.5.3] - 2026-08-19

### Fixed

- Avoid false capability contradictions when a spec includes a capability while excluding only a qualified scope, surface, or mode such as cross-project use, CLI fallback, query save mode, eval history recording, or retrieval orchestration.

## [0.5.2] - 2026-08-19

### Fixed

- Apply answered baseline `superseded_by_*` decisions before Gate B delta synthesis, block ambiguous supersession merges with baseline/field context, and reject same-capability include/exclude contradictions during spec validation.

## [0.5.1] - 2026-08-19

### Fixed

- Route newly opened baseline-backed iterations into Gate A when a valid entry is supplied, return deterministic missing or invalid entry actions otherwise, and preserve documented `gate_a_interview` resume compatibility.
- Make `p2a doctor --dev` verify every manifest-managed file's confined regular-file path and exact SHA-256 digest, including explicit failures for missing files, symlink substitution, and path traversal.

## [0.4.0] - 2026-08-16

### Added

- Add phase-aware runtime context routing with a canonical route manifest and `p2a context show`, which returns action- or run-bound context packets containing confined reference bodies, stable route IDs, hashes, and byte boundaries.
- Add `p2a.next.v2` structured skill actions, stable continuation metadata, and machine-readable execution results while keeping the default `p2a.next.v1` response unchanged.
- Add `p2a doctor --context` inventory, assembled-context, provider parity, baseline-drift, duplicate, conflict, source-owner, size, and hash diagnostics.
- Add optional entry reference bundles and `p2a reference snapshot` so Gate A captures entry, bundle, and declared reference bytes, while Gate B records the exact inspected-reference-to-evidence-to-spec-decision lineage.
- Add schema-validated provider-neutral trace summaries and reproducible Codex/Gemini runtime-routing evaluation runners with isolated source manifests and conservative performance gates.

### Changed

- Split the largest canonical skills into compact decision and authority guidance plus conditionally loaded references, reducing always-loaded instruction content without moving enforceable Gate or safety rules out of schemas and validators.
- Make the canonical context route manifest the shared source for runtime selection, context audit, provider asset parity, and generated Gemini command identity.
- Require new document-backed Gate A approvals to pass the original `--entry`; when a sibling reference bundle exists, its validated snapshot must be captured before approval. Baseline-backed iterations and legacy approval rebinding retain their entry-less compatibility path.
- Separate CLI dispatch, next-state decisions, context packet rendering, schema validation, trace normalization, and evaluation helpers into stable modules with package and dependency-boundary regression coverage.

### Fixed

- Treat unattributed or unknown content reads as partial trace coverage instead of reporting zero repeated reads as proven success.
- Validate context packet activation, continuation, phase, mode, and binding combinations together, including source-byte totals, unique routes and paths, and canonical timestamps.
- Reject reference, route, and trace path attribution that escapes the workspace through traversal, ambiguous suffix matching, or symbolic links.
- Compare context audit baselines only when measurement, normalized scenario, and provider sets match, and detect source additions, removals, same-size content changes, and route-metadata drift.
- Keep provider-specific unavailable metrics explicitly excluded from performance gates instead of converting missing or ambiguous usage into misleading values.

### Compatibility

- Node.js 22 or newer remains required.
- `p2a next --json` continues to emit the strict v1 contract; consumers opt into the new typed contract with `--contract v2`.
- Existing projects without `executionMode` continue to resolve as Orchestrated, and context packets do not grant new write, approval, deployment, or spending authority.

## [0.3.0] - 2026-08-15

### Added

- Add adaptive execution readiness with Direct, Planned, and Orchestrated modes, including one synthetic compatibility work item for Direct/Planned and ordered command-verified checkpoints for Planned runs.
- Bind new runs to a Gate-derived execution envelope that preserves source hashes, objective, scope, `must_preserve`, non-goals, acceptance, verification, authority boundaries, and required visual contracts.
- Record run usage, interruption, Gate-return, monitor-rule, and stable evaluation metrics for production evidence analysis.

### Changed

- Default new projects to adaptive execution while treating existing configurations without an execution mode as Orchestrated for compatibility.
- Route approved Gate B work through `p2a next` so detailed task graphs are created only when Orchestrated execution benefits from dependency or ownership boundaries.
- Use the current confined owner and no extra isolation for ordinary Direct/Planned work, with monitor and independent acceptance review remaining opt-in unless policy or the approved contract requires them.

### Removed

- **Breaking:** Remove the `p2a iteration promote-milestone` writer and stop creating new standalone style/milestone review passes. Automation must stop invoking that command; historical schemas and readers remain available for archived evidence compatibility.

## [0.2.3] - 2026-08-11

### Changed

- Run repository CI on pull requests targeting `main` so supported Node.js, fixture, and portability checks complete before merge.
- Require full current-iteration visual prototype candidates to expose screen-level content-stress states as reachable `index.html` fragments and make long-content treatment an explicit Gate B choice.
- Perform repeated, unrecorded user visual inspection before implementation finish, while routing implementation drift directly to correction and visual contract changes through artifact revision and Gate B reapproval.

## [0.2.2] - 2026-08-10

### Added

- Add public GitHub Actions coverage for the supported Node.js versions, the full fixture gate, and macOS/Windows package portability smoke tests.
- Document the repeatable npm, Git tag, GitHub Release, and post-release verification procedure.
- Warn from `p2a doctor` when extra runtime script or schema entries remain in the manifest-managed inventory, without classifying external harness files as runtime drift.
- Warn from `p2a doctor` when the manifest package identity or version differs from the running runtime, using offline checks and runtime-specific update guidance.

### Changed

- Raise the minimum supported Node.js version from 20 to 22 after Node.js 20 reached end of life.
- Run repository CI only after a pull request is merged into `main`, rather than on pull request updates or ordinary branch pushes.

## [0.2.1] - 2026-08-09

### Added

- Add `p2a upgrade --dry-run` to stage the exact npm latest version temporarily and show its real project update plan without writing the project or global package.
- Add `p2a upgrade --apply` for verified npm-global installations, with latest-version project preflight, exact-version installation, installed-package verification, and new-entrypoint re-execution.
- Add cross-platform upgrade command tests, including Windows npm command and path handling.

### Changed

- Keep `p2a update` pinned to the package version recorded in the project manifest and direct version mismatches to `p2a upgrade`.
- Keep `--prune` disabled by default and remove only unchanged retired managed files when explicitly requested.
- Remove machine-specific `toolkitRoot` provenance from package runtime manifests.

### Fixed

- Prevent invalid targets or manual-review conflicts from changing the global package before project apply readiness is known.
- Distinguish global installation failures from failures that occur after installation during project application.

## [0.2.0] - 2026-08-06

### Added

- Add document-first Gate A scope confirmation and an append-only decision ledger for approvals, revocations, and scope history.
- Add the persistent Gate ② project constitution for architecture, stack, prohibitions, and style decisions.
- Add iteration-level visual experience artifacts and final visual review support.
- Add configurable final acceptance review for non-visual implementation work.

### Changed

- Simplify the Gate A-C planning flow and update the English and Korean user guidance for the v0.2 workflow.
- Strengthen package, handoff, iteration, and execution regression coverage.

## [0.1.0] - 2026-07-28

### Added

- Publish the first public `plan2agent` npm package with the global `p2a` CLI.
- Add package-runtime project initialization, managed provider assets, artifact validation, handoff, supervised execution, evaluation, and proposal workflows.
- Ship canonical and generated integrations for Codex, Claude Code, and Gemini CLI.

[Unreleased]: https://github.com/silbaram/plan2agent/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/silbaram/plan2agent/compare/v0.9.0...v1.0.0
[0.9.0]: https://github.com/silbaram/plan2agent/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/silbaram/plan2agent/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/silbaram/plan2agent/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/silbaram/plan2agent/compare/v0.5.24...v0.6.0
[0.5.24]: https://github.com/silbaram/plan2agent/compare/v0.5.23...v0.5.24
[0.5.23]: https://github.com/silbaram/plan2agent/compare/v0.5.22...v0.5.23
[0.5.22]: https://github.com/silbaram/plan2agent/compare/v0.5.21...v0.5.22
[0.5.21]: https://github.com/silbaram/plan2agent/compare/v0.5.20...v0.5.21
[0.5.20]: https://github.com/silbaram/plan2agent/compare/v0.5.19...v0.5.20
[0.5.19]: https://github.com/silbaram/plan2agent/compare/v0.5.18...v0.5.19
[0.5.18]: https://github.com/silbaram/plan2agent/compare/v0.5.17...v0.5.18
[0.5.17]: https://github.com/silbaram/plan2agent/compare/v0.5.16...v0.5.17
[0.5.16]: https://github.com/silbaram/plan2agent/compare/v0.5.15...v0.5.16
[0.5.15]: https://github.com/silbaram/plan2agent/compare/v0.5.14...v0.5.15
[0.5.14]: https://github.com/silbaram/plan2agent/compare/v0.5.13...v0.5.14
[0.5.13]: https://github.com/silbaram/plan2agent/compare/v0.5.12...v0.5.13
[0.5.12]: https://github.com/silbaram/plan2agent/compare/v0.5.11...v0.5.12
[0.5.11]: https://github.com/silbaram/plan2agent/compare/v0.5.10...v0.5.11
[0.5.10]: https://github.com/silbaram/plan2agent/compare/v0.5.9...v0.5.10
[0.5.9]: https://github.com/silbaram/plan2agent/compare/v0.5.8...v0.5.9
[0.5.8]: https://github.com/silbaram/plan2agent/compare/v0.5.7...v0.5.8
[0.5.7]: https://github.com/silbaram/plan2agent/compare/v0.5.6...v0.5.7
[0.5.6]: https://github.com/silbaram/plan2agent/compare/v0.5.5...v0.5.6
[0.5.5]: https://github.com/silbaram/plan2agent/compare/v0.5.4...v0.5.5
[0.5.4]: https://github.com/silbaram/plan2agent/compare/v0.5.3...v0.5.4
[0.5.3]: https://github.com/silbaram/plan2agent/compare/v0.5.2...v0.5.3
[0.5.2]: https://github.com/silbaram/plan2agent/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/silbaram/plan2agent/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/silbaram/plan2agent/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/silbaram/plan2agent/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/silbaram/plan2agent/compare/v0.2.3...v0.3.0
[0.2.3]: https://github.com/silbaram/plan2agent/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/silbaram/plan2agent/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/silbaram/plan2agent/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/silbaram/plan2agent/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/silbaram/plan2agent/releases/tag/v0.1.0
