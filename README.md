# Portfolio

The website of Sheikh Abdullah, software developer working on AI and intelligent systems. One page in warm ivory, charcoal and terracotta, built with React, TypeScript, Vite and a hand-written canvas drawing.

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

Without a token, the GitHub section shows a link to the live profile instead. To see real activity locally, set `GITHUB_TOKEN` to a token of your own before running a command. Never commit it.

## Change the content

Everything written on the site is in [`src/content.ts`](src/content.ts).

- **Contact:** change `linkedin` or `email` in `profile`.
- **CV:** put the file at `public/cv.pdf` and set `cv` to `'./cv.pdf'`. The Download CV button then appears.
- **Experience, education and skills:** edit `experience`, `education` and `channels`.
- **Featured projects:** give its `study` a `result`, then add its title to `featured` in `src/components/Projects.tsx`.
- **Projects without public results:** these are in `experiments`. Add a score only when its report can be linked.
- **Projects:** every project needs a `study` with its problem, method, tests and limits. Set `repo` to the repository name. The link is hidden while GitHub reports that the repository is not public. Put screenshots in `public/projects/` and point `image` at them. `image.dark` is the version for the charcoal and green sections.

## Deploy

1. Push to a **public** repository named `sheikhabdullah-dev.github.io`.
2. In **Settings > Pages**, set **Source** to **GitHub Actions**.
3. In **Actions**, run **Build and deploy** once.

No secrets are needed. The site then rebuilds on each push and once a day, which refreshes the contribution calendar and `signal.svg`, the trace shown in the profile README. GitHub pauses scheduled runs after 60 days without a commit; press **Enable workflow** to restart them.

If the site moves to another address, update the links in `index.html`.

## Where things are

| Path | Contents |
|---|---|
| `src/styles.css` | The whole design. Colours are the variables at the top. |
| `src/field.ts` | The moving drawing in the hero |
| `src/components/Diagrams.tsx` | Drawings that explain a method or a circuit |
| `src/components/` | Page sections and the terminal |
| `scripts/github-data.mjs` | Fetches GitHub activity at build time |
