---
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git show:*), Bash(git blame:*), Bash(git ls-files:*)
description: Code review your recent (uncommitted) local changes
disable-model-invocation: false
---

Provide a code review of the **recent local changes** in this repo — that is, the
uncommitted changes in the working tree (modified files plus brand-new files) since
the last commit. There is no GitHub / pull request here; everything is local, and
the review is printed back in the terminal.

To do this, follow these steps precisely. Make a todo list first.

1. Gather the changes yourself with git:
   - `git status --short` to list modified and new (untracked) files.
   - `git diff HEAD --` for the contents of changes to tracked files.
   - `git ls-files --others --exclude-standard` to list new (untracked) files, then read those files' contents directly — they are entirely new.
   - **Ignore** changes in generated, build, or noise paths: `node_modules/`, `.next/`, `out/`, `src/dataconnect-generated/` (auto-generated client — do not review), `*.tsbuildinfo`, any `*.log` / `*-debug.log`, and lockfiles (`package-lock.json`). These are not real source changes.
   - If, after ignoring those, there is nothing to review, **stop** — tell the user there are no recent changes to review.

2. Use a Haiku agent to judge whether the remaining changes even need a review — e.g. they are trivial, obviously correct, or purely mechanical (a one-line copy tweak, a rename). If so, **stop** and say so. Otherwise continue.

3. Use a Haiku agent to give you a list of file paths to (but not the contents of) any relevant instruction files: the root `CLAUDE.md` (a symlink to `AGENTS.md`), the private `CLAUDE.local.md`, and any nested `CLAUDE.md` / `AGENTS.md` files in the directories whose files were changed.

4. Use a Haiku agent to read the gathered diff and return a short summary of the change.

5. Then, launch 5 parallel Sonnet agents to independently code review the change. Each agent returns a list of issues and the reason each issue was flagged (e.g. CLAUDE.md adherence, bug, historical git context, etc.):
   a. Agent #1: Audit the changes for compliance with `CLAUDE.md` / `AGENTS.md` **and** `CLAUDE.local.md`. Note that these are guidance for Claude as it writes code, so not all instructions apply during review. Pay attention to `CLAUDE.local.md`'s rules: simplicity first (no speculative code, no unrequested abstractions), surgical changes (touch only what's needed, match existing style), and the styling source of truth (`app/colors_and_type.css` + `app/globals.css`).
   b. Agent #2: Read the changes and do a shallow scan for obvious bugs. Avoid reading extra context beyond the changes, focusing just on the changes themselves. Focus on large bugs; avoid small issues and nitpicks. Ignore likely false positives.
   c. Agent #3: Read the `git blame` and history of the code being modified, to identify any bugs in light of that historical context.
   d. Agent #4: Read previous commits that touched these files (`git log -p --follow <file>`), and check whether any guidance, fix, or known issue in those commits also applies to the current change.
   e. Agent #5: Read code comments in the modified files, and make sure the changes comply with any guidance in the comments.

6. For each issue found in #5, launch a parallel Haiku agent that takes the diff, the issue description, and the list of instruction-file paths (from step 3), and returns a confidence score from 0-100 for whether the issue is real or a false positive. For issues flagged due to a CLAUDE.md / CLAUDE.local.md instruction, the agent must double check that the instruction actually calls out that issue specifically. The scale is (give this rubric to the agent verbatim):
   a. 0: Not confident at all. This is a false positive that doesn't stand up to light scrutiny, or is a pre-existing issue.
   b. 25: Somewhat confident. This might be a real issue, but may also be a false positive. The agent wasn't able to verify that it's a real issue. If the issue is stylistic, it is one that was not explicitly called out in the relevant CLAUDE.md.
   c. 50: Moderately confident. The agent was able to verify this is a real issue, but it might be a nitpick or not happen very often in practice. Relative to the rest of the change, it's not very important.
   d. 75: Highly confident. The agent double checked the issue, and verified that it is very likely a real issue that will be hit in practice. The existing approach is insufficient. The issue is very important and will directly impact the code's functionality, or it is an issue directly mentioned in the relevant CLAUDE.md.
   e. 100: Absolutely certain. The agent double checked the issue, and confirmed that it is definitely a real issue, that will happen frequently in practice. The evidence directly confirms this.

7. Filter out any issues with a score less than 80. If there are no issues that meet this criteria, tell the user no issues were found (using the "No issues found" format below) and stop.

8. Re-check (a quick `git status --short`) that there are still uncommitted changes to review. If the tree is now clean, stop.

9. Finally, present the review **in the terminal** as your reply (do not try to post it anywhere — there is no GitHub here). When writing it, keep in mind to:
   a. Keep your output brief.
   b. Avoid emojis.
   c. Link and cite each issue with a clickable local file reference (see linking format below).

Examples of false positives, for steps 5 and 6:

- Pre-existing issues (on lines the change did not touch).
- Something that looks like a bug but is not actually a bug.
- Pedantic nitpicks that a senior engineer wouldn't call out.
- Issues a linter, typechecker, or compiler would catch (e.g. missing/incorrect imports, type errors, broken tests, formatting, pedantic style like newlines). No need to run these yourself — assume they run separately.
- General code quality issues (lack of tests, generic security concerns, poor docs), unless explicitly required in CLAUDE.md / CLAUDE.local.md.
- Issues called out in CLAUDE.md but explicitly silenced in the code (e.g. a lint-ignore comment).
- Changes in functionality that are likely intentional or directly related to the broader change.
- Real issues, but on lines that were not part of the recent changes.

Notes:

- Do not check build signal or attempt to build or typecheck the app. Those run separately and are not relevant to this review.
- Use the git Bash commands above to inspect the repo. Do not use web fetch.
- You must cite and link each issue.

Linking format (this repo, local — NOT GitHub permalinks):

- Use a relative markdown link from the workspace root, with a line range, so it is clickable in the editor:
  `[lib/gmail.ts:42](lib/gmail.ts#L41-L43)`
- Provide at least one line of context before and after the line you are flagging (e.g. for line 42, link `#L41-L43`).
- No git SHA is needed — these are local file links, not GitHub URLs.

Final output format — follow it precisely. If you found 3 issues:

---

### Code review

Found 3 issues:

1. <brief description of bug> (CLAUDE.local.md says "<...>")

[path/to/file.ts:42](path/to/file.ts#L41-L43)

2. <brief description of bug> (CLAUDE.md says "<...>")

[path/to/other.ts:88](path/to/other.ts#L87-L89)

3. <brief description of bug> (bug due to <file and code snippet>)

[path/to/third.ts:10](path/to/third.ts#L9-L11)

---

Or, if you found no issues:

---

### Code review

No issues found. Checked your recent changes for bugs and CLAUDE.md / CLAUDE.local.md compliance.

---
