# Risk Takers SEO/GEO Improvement Plan

## Fixed in this pass

- Replaced default `Base44 APP` metadata with Risk Takers title, description, canonical URL, Open Graph, and Twitter card tags.
- Added runtime route SEO helpers for page titles, descriptions, canonicals, robots meta tags, and JSON-LD.
- Added Organization, WebSite, Event, VideoObject, and BreadcrumbList structured data helpers.
- Added crawlable episode slug routes at `/episodes/:episodeSlug`.
- Preserved legacy query URLs like `/Episode?episodeId=...` while canonicalizing to slug URLs.
- Added `robots.txt`, `sitemap.xml`, `manifest.json`, favicon, and a default social image.
- Added the missing `base44/entities/Guest.jsonc` schema to match the live database model.
- Marked private/utility pages as noindex at runtime: admin, guest intake, registration, legacy webinar registration, and 404.

## Critical launch work

1. Fix DNS for `risk-takers.show` and `www.risk-takers.show`.
2. Choose one canonical host and redirect the other host to it.
3. Submit `https://risk-takers.show/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
4. Verify the deployed HTML source contains the Risk Takers metadata, not `Base44 APP`.
5. Re-check that all episode slug URLs return the app correctly after deployment.

## High-impact content work

1. Add transcript, summary, key takeaways, and resources-mentioned sections to every episode.
2. Add visible FAQ blocks for:
   - What is Risk Takers?
   - Who hosts Risk Takers?
   - Who should watch Risk Takers?
   - What topics does Risk Takers cover?
   - How can guests apply?
   - How are sponsorships handled?
3. Create topical hub pages:
   - `/topics/ai-security`
   - `/topics/ai-governance`
   - `/topics/cybersecurity-risk`
   - `/topics/agentic-ai`
   - `/topics/ai-in-production`
4. Add guest profile pages or richer guest sections with public bios, LinkedIn links, and related episodes.
5. Add an editorial independence/sponsorship policy page.

## GEO-specific work

- Write short, factual answer blocks that AI systems can quote cleanly.
- Use entity-consistent language: Risk Takers, Asaf Katz, AI adoption, cybersecurity, governance, risk management.
- Make every episode answer a clear question, not only describe an event.
- Add original insights from the host and guests: practical lessons, mistakes, frameworks, and decision checklists.
- Keep dates, guests, titles, recordings, and summaries structured and internally linked.

## Data and privacy follow-up

- Review Base44 read permissions for `Guest`. Live anonymous reads currently expose fields that may include private phone/shipping information.
- If public guest pages are needed, consider splitting private guest intake data from public guest profile data.
- Keep `Guest.jsonc` in sync with the live app schema.
