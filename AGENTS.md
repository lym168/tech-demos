# Agent conventions

This repo is a long-lived playground. Many small demos will land here over time. Follow these rules for every demo.

## Scope

- For a given demo, only add or update files under `apps/<kebab-slug>/`.
- When recording a proposal, you may also update `tracking/seen-bookmarks.json`.
- Do not touch other apps.

## Before building

- Follow the in-repo project-planning skill at `skills/project-planning/`.
- Write `apps/<kebab-slug>/PLAN.md` before implementation.

## Each demo

- Each demo must be self-contained. From that app directory, `bun install && bun run dev` must work.
- Use Bun. Every app must include `bunfig.toml` with `[install] minimumReleaseAge = 259200` before `bun install` or `bun add`.
- Open exactly one pull request per demo.
- The pull request must attach both at least one screenshot and at least one video of the running app. This is required, not optional.
- Never create a new GitHub repository.
- Demo builds should use model `claude-fable-5` (Fable 5).
