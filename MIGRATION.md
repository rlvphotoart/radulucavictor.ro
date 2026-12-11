# Hosting migration status — 11 December 2026

## Completed

- Public source repository: https://github.com/rlvphotoart/radulucavictor.ro
- The first GitHub Actions build and Pages deployment succeeded: https://github.com/rlvphotoart/radulucavictor.ro/actions/runs/48778433812
- GitHub Pages uses Actions, and its custom domain is set to `radulucavictor.ro`.
- Claude Code is installed and signed in on the owner's Mac. Claude Desktop has the local folder `~/Documents/ChatGPT/REA/work/rlv-website-github` selected.
- Existing source and full/recruiter PDFs are preserved. No ChatGPT/Sites access is needed for future GitHub deployments.

## Completed: ROMARG DNS and GitHub HTTPS

On 11 December 2026, the two former Sites apex A records were replaced with GitHub Pages addresses, two further GitHub addresses were added, and the `www` CNAME was changed to `rlvphotoart.github.io.`. All other DNS rows were preserved, including Zoho MX/SPF/DKIM/DMARC and Routier records. Nameservers remain ROMARG.

Current web records:

| Type | Name | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | rlvphotoart.github.io. |

All four authoritative ROMARG nameservers returned the GitHub A records. Cloudflare 1.1.1.1 and Google 8.8.8.8 also returned the GitHub addresses. No apex AAAA record was present.

GitHub reported DNS check successful, certificate approved for both `radulucavictor.ro` and `www.radulucavictor.ro`, expiring 11 March 2027, and `https_enforced: true`.

Verified with normal curl certificate validation (no TLS bypass) directly against GitHub's origin:

- EN and RO homepages, both Aristocut case studies and the Aristocut image: HTTP 200 over HTTPS, byte-identical to local public output.
- Both full and recruiter PDFs: HTTP 200 over HTTPS and original bytes retained.
- GitHub settings retain the existing Actions workflow. Future pushes to `main` deploy automatically.

Some resolvers may retain the prior Sites IPs until their 300-second DNS cache expires. The old Sites project remains as a fallback; it was not deleted or unpublished. It is not needed for future GitHub Pages updates.

GitHub's DNS instructions: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Continue in Claude

Use the local folder above. Read `CLAUDE.md` and this file. The domain migration and GitHub-origin HTTPS checks are complete. Recheck live DNS/HTTPS if diagnosing a later problem. For future requested website edits, commit/push to this repository; merging to `main` triggers build, checks and deployment automatically.

Claude Desktop's local environment can use the existing GitHub CLI login. Claude cloud sessions have separate GitHub repository permissions; do not assume cloud access was connected merely because the local folder works.
