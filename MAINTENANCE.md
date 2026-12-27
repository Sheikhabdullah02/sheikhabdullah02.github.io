# Keeping the site healthy

## What runs by itself

| When | What | Can it change the live site? |
|---|---|---|
| Every pull request | Lint, build, content checks, browser tests | No |
| Every push to `main`, and daily | The same, then publishing. The daily run refreshes GitHub activity. | Yes, with what is already on `main` |
| Monthly | `health.yml`: links, packages, live pages. It opens an issue when something is broken. | No |
| Monthly | Dependabot opens pull requests for package updates | No |

A failed check stops publishing. The site already online stays as it was.

**Protect `main` once:** in **Settings > Rules > Rulesets**, require a pull request and the `build` check. Until then, a direct push to `main` goes live if the checks pass.

## Make a change

1. Work on a branch, and run `npm run check`.
2. If a picture test fails, look at the difference in `test-results`. If the new look is right, run `npm run e2e -- --project=chromium --update-snapshots` and commit the pictures.
3. Open a pull request. Merging it publishes the site.

To add a project, see **Change the content** in the [README](README.md). `npm test` names any missing field or picture. Change the number of projects in the description in `index.html` too; the test reminds you.

## Undo a bad change

1. On GitHub, open the merged pull request and press **Revert**.
2. Merge the new pull request. The old version is online again in a few minutes.

To put an earlier version back without changing code, open **Actions**, choose the last good run on `main` and press **Re-run all jobs**.

## Publishing failed

Open the red run in **Actions**.

- **Build:** a type error or an article with a missing field. Missing GitHub data does not stop a build: the site reuses the data it last published, and the run shows a warning.
- **npm test:** the message names the project, link or file.
- **npm run e2e:** download `failed-tests` at the bottom of the run to see pictures.

## Large updates

Test major versions of React, Vite or three.js alone, on their own branch, and look at every 3D model. After a three.js change, replace the still pictures in `public/models/` too.
