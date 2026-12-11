# radulucavictor.ro

Radu Luca Victor's bilingual professional portfolio, CV and project case studies.

The source is maintained in GitHub and can be edited with Claude Code, another editor, or GitHub directly. GitHub Actions builds and checks every pull request. Pushes to `main` deploy automatically to GitHub Pages.

## Update with Claude Code

```sh
git clone https://github.com/rlvphotoart/radulucavictor.ro.git
cd radulucavictor.ro
claude
```

Claude reads [CLAUDE.md](CLAUDE.md) for the site's structure, bilingual rules, checks and publishing instructions. For Claude Code on the web, connect the GitHub account and select `rlvphotoart/radulucavictor.ro`.

## Local preview

Requires Node.js 22+ and npm. No deployment secrets are required.

```sh
npm ci
npm run build
npm run check
npm run dev
```

Open http://127.0.0.1:4173. Stop with Ctrl+C.

## Editing

- `content.json`: English and Romanian CV, projects, courses and public links.
- `editorial-content.mjs`: bilingual case studies and articles.
- `public/*.css` and browser `.mjs` files: visual style and interactions.
- `public/assets/`: portrait, licensed fonts, illustrations and downloadable PDFs.
- `scripts/build-pages.mjs`: static output plus original Worker regression build.
- `.github/workflows/pages.yml`: checks and automatic publication.

Published output is `public/`. `dist/` and `worker/index.js` are generated and ignored. Keep existing PDF bytes unless a PDF update is explicitly requested. Font and asset licenses remain alongside the assets.

The original Sites manifest and Worker source remain available for compatibility. GitHub Pages does not run `/mcp` or custom Worker HTTP headers; see `CLAUDE.md` for those hosting differences.
