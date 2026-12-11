# Hosting migration status — 11 December 2026

## Completed

- Public source repository: https://github.com/rlvphotoart/radulucavictor.ro
- The first GitHub Actions build and Pages deployment succeeded: https://github.com/rlvphotoart/radulucavictor.ro/actions/runs/48778433812
- GitHub Pages uses Actions, and its custom domain is set to `radulucavictor.ro`.
- Claude Code is installed and signed in on the owner's Mac. Claude Desktop has the local folder `~/Documents/ChatGPT/REA/work/rlv-website-github` selected.
- Existing source and full/recruiter PDFs are preserved. No ChatGPT/Sites access is needed for future GitHub deployments.

## Pending: ROMARG DNS and GitHub HTTPS

At the migration check, public DNS still pointed to Sites:

- Apex A: `162.159.143.30`, `172.66.3.26`
- `www` CNAME: `custom-domains.chatgpt.site.`
- Nameservers: `ns1.romarg.com` through `ns4.romarg.com`

Sign in at https://www.romarg.ro/cont-client/ and open the DNS zone for `radulucavictor.ro`. Replace only the apex web A records and the `www` CNAME:

| Type | Name | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | rlvphotoart.github.io. |

No apex AAAA record was returned at inspection. Check again before changing DNS; stale AAAA records can direct IPv6 visitors to the former host. Preserve all MX, email routing, SPF, DKIM, DMARC, unrelated TXT/subdomain records and nameservers.

After DNS propagates, inspect https://github.com/rlvphotoart/radulucavictor.ro/settings/pages and wait for GitHub's custom-domain certificate. Enable Enforce HTTPS when available. Verify HTTPS for the apex and www, both languages, both Aristocut case studies and PDF downloads. Do not remove the old Sites project before the new origin is verified.

GitHub's DNS instructions: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Continue in Claude

Use the local folder above. Read `CLAUDE.md` and this file. Complete DNS/HTTPS verification before claiming the domain migration finished. For future requested website edits, commit/push to this repository; merging to `main` triggers build, checks and deployment automatically.

Claude Desktop's local environment can use the existing GitHub CLI login. Claude cloud sessions have separate GitHub repository permissions; do not assume cloud access was connected merely because the local folder works.
