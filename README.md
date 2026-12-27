# Portfolio

The website of Sheikh Abdullah, software developer working on AI and intelligent systems. One page and ten articles in cream, green and scarlet, built with React, TypeScript, Vite and three.js. Each main section has its own 3D model that visitors can take apart.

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
| `npm test` | Checks the content, the built page and its size (build first) |
| `npm run e2e` | Tests the site in real browsers |
| `npm run links` | Opens every outside link |
| `npm run check` | Lint, build and all tests |

Without a working token, the GitHub section uses the data already on the live site, or a link to the profile if that is missing too. To fetch fresh activity, set `GITHUB_TOKEN` to a token of your own before running a command. Never commit it.

## Change the content

Everything written on the site is in [`src/content.ts`](src/content.ts).

- **Contact:** change `linkedin` or `email` in `profile`.
- **CV:** replace `public/Sheikh_Abdullah_Resume.pdf`. This public copy leaves out the phone number.
- **Experience, education and skills:** edit `experience`, `education` and `channels`.
- **Featured projects:** give its `study` a `result`, then add its title to `featured` in `src/components/Projects.tsx`.
- **Projects without public results:** these are in `experiments`. Add a score only when its report can be linked.
- **Projects:** every project needs a `study` with its problem, method, tests and limits. Set `repo` to the repository name. The link is hidden while GitHub reports that the repository is not public. Put screenshots in `public/projects/` and point `image` at them.
- **Case studies and articles:** write `content/work/<slug>.md` or `content/notes/<slug>.md`, then list it in `caseStudies` or `notes`. `npm test` compares the two.

## Deploy

1. Push to a **public** repository named `sheikhabdullah-dev.github.io`.
2. In **Settings > Pages**, set **Source** to **GitHub Actions**.
3. In **Actions**, run **Build and deploy** once.

No secrets are needed. The site then rebuilds on each push to `main` and once a day, which refreshes the contribution calendar and `signal.svg`, the trace shown in the profile README. GitHub pauses scheduled runs after 60 days without a commit; press **Enable workflow** to restart them.

If the site moves to another address, update the links in `index.html`.

## Where things are

| Path | Contents |
|---|---|
| `src/styles.css` | The whole design. Colours are the variables at the top: `#E6E1C6`, `#0F4A3C` and `#F2351F`, with a few supporting shades. |
| `content/` | Case studies and articles, in Markdown |
| `scripts/articles.mjs` | Turns them into pages |
| `src/studio/models.ts` | The eight 3D models |
| `src/studio/stage.ts` | Light, camera and motion shared by all models |
| `src/studio/kit.ts` | Materials and basic shapes |
| `src/studio/wines.ts` | The real wine data behind the data science model |
| `src/studio/anatomy.ts` | Loads the brain. Its shape is the Colin 27 reference brain; the licence is in `public/models/BRAIN-LICENSE.txt`, which must stay. |
| `scripts/brain.py` | Makes the brain file again from the original data |
| `public/models/` | Still pictures shown with reduced motion or without 3D. Replace them when a model changes. |
| `src/components/Diagrams.tsx` | Drawings that explain a method or a circuit |
| `src/components/` | Page sections and the terminal |
| `scripts/github-data.mjs` | Fetches GitHub activity at build time |
| `scripts/prerender.mjs` | Writes the text, structured data, security policy and sitemap into the built page |
| `tests/` | Browser tests, and the pictures they compare against |

How to keep the site healthy, undo a bad change or update packages: [MAINTENANCE.md](MAINTENANCE.md). Reporting a security problem: [SECURITY.md](SECURITY.md).
