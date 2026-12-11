# Radu Luca Victor website

Repository: https://github.com/rlvphotoart/radulucavictor.ro
Production domain: https://radulucavictor.ro
Hosting: GitHub Pages, deployed by `.github/workflows/pages.yml` on pushes to `main`.

## Working instructions

- English is the default. Keep complete Romanian content and translate applicable changes in both directions.
- Preserve the current design, portrait, animations, reduced-motion support, public links and consent-based analytics unless asked to change them.
- `content.json` contains CV records; `editorial-content.mjs` contains bilingual case studies and articles. `recruiter-summary.mjs`, `editorial-pages.mjs`, and `build.mjs` generate HTML.
- Edit browser source in `public/tour.mjs`, `public/builders.mjs`, `public/details.mjs` and CSS in `public/`; `public/app.js` is generated.
- Do not invent qualifications, project outcomes, dates or business results. Preserve evidence qualifiers such as pilot and demo data.
- Keep phone details out of HTML, JSON and browser bundles. Existing PDFs contain the owner's intended contact details. Do not regenerate or change PDFs unless requested.
- No API keys, passwords, registrar sessions or private customer data belong in this public repository.
- This repository is independent of ChatGPT/Sites. `.openai/hosting.json`, `worker/`, and `build-worker.mjs` are retained for compatibility and tests. GitHub Pages publishes only `public/` and does not serve the MCP endpoint.

## Build and verify

```sh
npm ci
npm run build
npm run check
npm run dev
```

The preview serves http://127.0.0.1:4173. Check EN/RO, affected case studies, navigation and phone/desktop layouts after UI changes. Generated public files are tracked; include their changes with the source change.

The main build generates the original Worker for regression checks and the static Pages output. `npm run check` validates the Worker, editorial links, recruiter summary, analytics, SEO, and presentation content. Worker-specific assertions do not verify GitHub Pages server behavior.

## Publish

Commit and push changes to a branch. Open a pull request when review is needed. A push/merge to `main` automatically builds, checks and deploys through GitHub Actions. No ChatGPT session, Sites tool, paid deployment token or Claude API key is required.

```sh
gh run list --workflow pages.yml --limit 5
gh run view <run-id> --log-failed
```

Do not claim publication until the workflow succeeds and the changed pages are observed over HTTPS. Custom domain/DNS cutover status is separate from build success; inspect GitHub Settings → Pages and current DNS when diagnosing it.

## Hosting differences

GitHub Pages is static: `/mcp` is unavailable; Worker response headers and 308 redirects are not deployed. `/ro/` has a client redirect to `/ro.html`; GitHub handles directory indexes and www/apex canonicalization. PDFs retain exact bytes, but Pages cannot provide the former per-file `X-Robots-Tag` or `Content-Disposition` headers. Download links keep their HTML `download` attribute. Do not claim PDF search exclusion is enforced by Pages.

If the owner needs MCP or custom HTTP headers again, use the retained Worker source on an independent server host. Do not switch hosting silently.
