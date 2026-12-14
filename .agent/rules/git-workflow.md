---
trigger: always_on
---

# Automatic Git Workflow Rules

For every development task in this workspace:

## Before Starting Work
1. Verify the current branch is `main` and remote `origin` points to `https://github.com/IT25102118/mobile-phone-detector-01.git`.
2. Inspect `git status` to preserve any existing local changes.
3. Run `git fetch origin` and `git pull --rebase origin main` (or `git pull origin main`) if remote is ahead. Stop and report if there are merge conflicts.

## After Completing Work
1. Review `git status` and `git diff` to ensure only intended project files are modified.
2. Never stage or commit credentials, `.env` files, or private user images.
3. Stage intended changes with `git add` and create a clear, conventional commit message (e.g., `feat: ...`, `fix: ...`, `docs: ...`).
4. Push to `origin main` (`git push origin main`) and verify `git rev-parse HEAD` matches `git rev-parse origin/main`.

## Safety Constraints
- Never force push (`git push --force`).
- Never use destructive reset commands (`git reset --hard`).
- Never discard uncommitted user changes.
- Stop and report any authentication or synchronization blockers.
