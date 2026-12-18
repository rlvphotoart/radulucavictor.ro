# Radu Luca Victor website

Repository: https://github.com/rlvphotoart/radulucavictor.ro
Production domain: https://radulucavictor.ro
Hosting: GitHub Pages, deployed by `.github/workflows/pages.yml` on pushes to `main`.

## Working instructions

- English is the default. Keep complete Romanian content and translate applicable changes in both directions.
- Design: static light editorial layout (cream background, Instrument Serif headings, Manrope body, teal accent `#1F5C57`). No animations, 3D or client-side presentation code. Keep the portrait, public links and consent-based analytics.
- `content.json` holds CV records (experience, projects, education, certificates grouped by `group`, skills). Certificates and skills mirror the LinkedIn profile; add new ones there.
- `editorial-content.mjs` holds bilingual case studies and articles.
- `seo-meta.mjs` overrides the search `<title>` and meta description per URL path (max 60 / 160 characters, enforced by `npm run check`). Add an entry when a new page's title or description is longer. New pages must also be added to the allowlist in `public/analytics.js`, or GA reports them as `/`.
- `business-content.mjs` and `business-pages.mjs` build the client-facing page (`/for-business/`, `/ro/pentru-afaceri/`) its noindex confirmation page and, from `solution-content.mjs`, one client-facing solution page per project (`/for-business/<slug>/`, `/ro/pentru-afaceri/<slug>/`) with the project form preselected. The project form posts to FormSubmit, which delivers to contact@radulucavictor.ro (activated; reCAPTCHA off by choice, `_honey` trap on). No prices on the site; the form asks for the client's budget.
- `build.mjs` generates the homepages (`public/index.html`, `public/ro.html`); `editorial-pages.mjs` generates case studies, insights and about pages and the shared header/footer. All styles live in `public/site.css` (`public/analytics.css` for the consent banner).
- The Aristocut case study links the barbershop sales presentation `public/assets/Platforma-barbershop-pitch.pdf` (Romanian, anonymised, no prices).
- Do not invent qualifications, project outcomes, dates or business results. Preserve evidence qualifiers such as pilot and demo data.
- Keep phone details out of HTML, JSON and scripts. Only the downloadable CV PDFs contain the phone number; the generators read it from the existing PDF (or `CV_PHONE`). Regenerate PDFs only when requested: `scripts/generate-cv.py` (5 pages), then `scripts/generate-recruiter-cv.py` (2 pages); both need `reportlab` and `pypdf`.
- No API keys, passwords, registrar sessions or private customer data belong in this public repository.

## Build and verify

```sh
npm ci
npm run build
npm run check
npm run dev
```

The preview serves http://127.0.0.1:4173. Check EN/RO, affected case studies and phone/desktop layouts after UI changes. Generated `public/` files are tracked; commit them with the source change. `npm run check` verifies every page, internal link and anchor, hreflang/canonical metadata, the sitemap, the absence of animation code, phone privacy (needs `pdftotext` or Python `pypdf`) and analytics consent.

## Publish

A push to `main` builds, checks and deploys through GitHub Actions. Do not claim publication until the workflow succeeds and the changed pages are observed over HTTPS.

```sh
gh run list --workflow pages.yml --limit 5
gh run view <run-id> --log-failed
```

## Hosting and DNS

GitHub Pages is static: no custom headers or server redirects. `/ro/` has a client redirect to `/ro.html`. DNS is at ROMARG: four apex A records 185.199.108–111.153 and `www` CNAME `rlvphotoart.github.io.`; other records (Zoho mail, Routier) must be preserved. HTTPS is enforced in GitHub Settings → Pages.
