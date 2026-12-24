# SpaceOva production security and analytics setup

## Already deployed

- Public waitlist inserts are revoked from `anon` and `authenticated`.
- Waitlist writes now go through the `waitlist-submit` Supabase Edge Function.
- The function enforces the SpaceOva origin, validates input, applies an IP-based 5 requests / 15 minutes limit using an HMAC IP hash, and keeps rate-limit rows private.
- A managed Turnstile widget has been created for `spaceova.github.io`, and its public site key is configured in the form. Server verification fails closed until `TURNSTILE_SECRET_KEY` is added to Supabase Edge Function secrets.
- The browser loads Supabase only when the waitlist is submitted.
- The email is assembled only on user interaction. This is obfuscation, not encryption.
- Native `<dialog>` handles Escape and focus containment; focus returns to the opening button.
- GoatCounter event hooks and the pointer spotlight are included but analytics requires a site code.

## Required one-time Turnstile configuration

1. The Turnstile widget for hostname `spaceova.github.io` already exists. Its public site key is configured in `index.html`.
2. In Cloudflare, open Turnstile → SpaceOva Waitlist and copy the **secret key** (private). Never put it in GitHub or frontend code.
3. In Supabase Dashboard → Project Settings → Edge Functions → Secrets, add:
   - `TURNSTILE_SECRET_KEY` = the private Turnstile secret
   - `TURNSTILE_EXPECTED_HOSTNAME` = `spaceova.github.io`
   - `SITE_ORIGIN` = `https://spaceova.github.io`
   - Optional: `RATE_LIMIT_HMAC_SECRET` = a random secret of at least 32 bytes
4. `SITE_ORIGIN` and `TURNSTILE_EXPECTED_HOSTNAME` should match the values shown above. Add `RATE_LIMIT_HMAC_SECRET` as a random secret of at least 32 bytes if you want an independent HMAC key.
5. Save the secrets. Supabase Edge Functions will receive them at runtime. Reload the site and complete one real test registration with an address you control.

Until `TURNSTILE_SECRET_KEY` is configured, the function rejects all non-honeypot waitlist submissions (fail-closed). Rate limiting and input validation remain active. The widget is already configured on the frontend.

## Privacy-friendly analytics (GoatCounter)

1. Create a site at https://www.goatcounter.com/.
2. Add this script to `index.html` before `</body>`, replacing the site code:

```html
<script
  data-goatcounter="https://YOUR-CODE.goatcounter.com/count"
  async
  src="https://gc.zgo.at/count.js"></script>
```

3. The site already emits these event names when the script is available:
   - `copy-email`
   - `email-revealed`
   - `waitlist-open`
   - `waitlist-success`

Only event names are sent; names and email addresses are never sent to analytics.

## Accessibility and performance checks

- Test keyboard-only navigation, dialog open/close, focus return, and form error announcements.
- Test at 320px, 360px, 390px, tablet, and desktop widths.
- Run Lighthouse mobile and desktop more than once; do not promise a fixed 100 score.
- Check LCP, INP, and CLS in PageSpeed Insights / CrUX when enough real-user data exists.
- Respect `prefers-reduced-motion`; the spotlight is disabled for touch and reduced-motion users.

## Operational note

GitHub Pages is static hosting. Security headers such as CSP and HSTS cannot be fully controlled from repository HTML; use a reverse proxy or hosting layer that can set response headers if you need a strict production header policy.
