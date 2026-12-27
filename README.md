# Portfolio

The website of Sheikh Abdullah: one live signal that changes shape as you scroll. Built with React, TypeScript, Vite and a hand-written canvas renderer.

## Run it

You need Node.js 22 or later.

```bash
npm install
```

```bash
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Checks types and builds the site into `dist/` |
| `npm run preview` | Serves the built site |
| `npm test` | Tests the GitHub data script |

Without a token, the GitHub section shows its empty state. To see real activity locally, set `GITHUB_TOKEN` to a token of your own before running a command. Never commit it.

## Change the content

Everything written on the site is in [`src/content.ts`](src/content.ts).

- **Contact:** fill in `linkedin` or `email` and the link appears.
- **Projects:** set `repo` to the repository name. The link appears by itself once that repository is public. Put screenshots in `public/projects/` and point `image` at them.

## Deploy

1. Push to a **public** repository named `sheikhabdullah-dev.github.io`.
2. In **Settings > Pages**, set **Source** to **GitHub Actions**.
3. In **Actions**, run **Build and deploy** once.

No secrets are needed. The site then rebuilds on each push and once a day, which refreshes the contribution calendar and `signal.svg`, the trace shown in the profile README. GitHub pauses scheduled runs after 60 days without a commit; press **Enable workflow** to restart them.

If the site moves to another address, update the links in `index.html`.

## Where things are

| Path | Contents |
|---|---|
| `src/field.ts` | The 3D signal behind the page |
| `src/components/` | Page sections and the terminal |
| `scripts/github-data.mjs` | Fetches GitHub activity at build time |
