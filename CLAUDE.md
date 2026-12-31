# CLAUDE.md

Instructions for Claude Code in this repository. `README.md` has the setup, the folder map and the commands.

## What this is

My personal research website: Next.js App Router, TypeScript and SCSS modules, deployed on Vercel. Two static pages, `/` and `/background`. It is short on purpose, so ask before adding sections.

## Rules

- **This repository is public.** Never commit personal documents, scans, private notes, unpublished results or secrets. Deleting a file later does not remove it from the Git history.
- A `vault/` folder may exist on my computer. It is private. Never commit, copy or link its contents without my explicit yes.
- **Never take down, unpublish or change the settings of any live website** without my explicit permission.
- Ask before merging into `main`, because that deploys the site.
- Do not invent or improve facts. Dates, titles, authors and results come from me or from the paper. Keep "accepted", "preprint" and "in preparation" apart.

## Where things live

- `src/content/`: everything the site says. Change `lastUpdated` in `site.ts` with every content update.
- `src/components/`: interface, one SCSS module per component. Colors, fonts and widths are variables in `src/app/globals.scss`.
- `src/lib/portrait/`: the particle engine, with one file per equation in `laws/`.
- `src/lib/game/`: Space Invaders. It is only downloaded when somebody plays.
- `public/images/papers/`: `<slug>.webp` and `<slug>-thumb.webp` (960 × 720) for each paper.

## Style

- American English, plain wording and few hyphenated compounds.
- Dark theme only, with the dusk background. No new colors, fonts or animation libraries.
- Phones matter as much as desktop: no sideways scroll at 320 px, and touch targets of about 44 px.
- Respect reduced motion and keep everything usable with a keyboard.
- Prefer the platform to a new dependency.

## Before every pull request

```bash
npm run lint:check
npm run format:check
npm run check:american-english
npm run build
```

Lint warnings fail CI. For visual changes, also open both pages at phone and desktop widths, and try the portrait and the game.

## Branches and releases

1. Branch from `main`, with Conventional Commits (`feat(papers): ...`), one topic per commit.
2. Open a pull request into `Guilherme_Grancho_PRs` and wait for every check. A bot may push formatting fixes to the branch, so pull before you continue.
3. Merge it with a merge commit, then open a pull request from `Guilherme_Grancho_PRs` into `main`.
4. After the merge, check the live site.
5. For a release, set the version in `package.json` and `package-lock.json` in the same pull request, tag `main` as `vX.Y.Z`, and write the GitHub release. Update `README.md` when something it describes has changed.
