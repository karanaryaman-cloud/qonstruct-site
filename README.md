# Qonstruct Infra website

Static site: plain HTML, CSS and JS. No build step. Upload the folder as-is to any static host (Netlify, Cloudflare Pages, S3, cPanel).

## Brand

Follows the Qonstruct Infra Brand Guidelines v1.0 (Nov 2026):
- Logo lockups in `assets/img/brand/` were taken from the guidelines PDF. Primary: `logo-dark.png`. Reversed: `logo-light.png`. Icon: `mark-*.png` and `favicon.ico`.
- Typeface: Inter, self-hosted in `assets/fonts/`.
- Colours: Graphite #1D1D1F, Mist #F5F5F7, Steel #6E6E73 and Ember #E8590C. Ember is used only for marks, rules and focus rings, never for small text. The tokens are at the top of `assets/css/site.css`.
- For a crisper logo, ask the designer for the SVG or PNG master files and drop them in under the same names.

## Before going live

1. **Enquiry email.** Quote forms send to info@qonstructinfra.com through FormSubmit (formsubmit.co). The first enquiry sent from the live site triggers a one-time "Activate form" email to that inbox. Click it once, or enquiries won't be delivered. The address is set in `assets/js/site.js` (`email`, `formEndpoint`).
2. **Domain.** Canonical links, the sitemap, `robots.txt` and social previews assume `https://www.qonstructinfra.com`.
3. **WhatsApp / phone.** +91 99853 53915, set in `assets/js/site.js` (`whatsapp`) and in the page HTML.

## Notes

- Tile codes (PQT-xx-###) are unchanged from the source catalogue.
- Country, state and city data in `assets/data/regions.js` is from the dr5hn countries-states-cities database (ODbL).
