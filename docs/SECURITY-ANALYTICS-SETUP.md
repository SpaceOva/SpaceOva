# SpaceOva production security and analytics setup

## Already deployed

- Public waitlist inserts are revoked from `anon` and `authenticated`.
- Waitlist writes now go through the `waitlist-submit` Supabase Edge Function.
- The function enforces the SpaceOva origin, validates input, applies an IP-based 5 requests / 15 minutes limit using an HMAC IP hash, and keeps rate-limit rows private.
- Turnstile server verification is supported and becomes mandatory as soon as `TURNSTILE_SECRET_KEY` is configured.
- The browser loads Supabase only when the waitlist is submitted.
- The email is assembled only on user interaction. This is obfuscation, not encryption.
- Native `<dialog>` handles Escape and focus containment; focus returns to the opening button.
- GoatCounter event hooks and the pointer spotlight are included but analytics requires a site code.

## Required one-time Turnstile configuration

1. Create a Turnstile widget for hostname `spaceova.github.io` in Cloudflare.
2. Copy its **site key** (public) and **secret key** (private).
3. In Supabase Dashboard → Project Settings → Edge Functions → Secrets, add:
   - `TURNSTILE_SECRET_KEY` = the private Turnstile secret
   - `TURNSTILE_EXPECTED_HOSTNAME` = `spaceova.github.io`
   - `SITE_ORIGIN` = `https://spaceova.github.io`
   - Optional: `RATE_LIMIT_HMAC_SECRET` = a random secret of at least 32 bytes
4. In `index.html`, set `data-turnstile-sitekey` on `#so-waitlist-form` to the public site key.
5. Redeploy is not required for Edge Function secrets; they are available to the function runtime. Reload the site after the public key change.

Until the secret and public key are configured, the function still enforces server-side rate limiting and validation, but Turnstile challenge verification is not active. Do not advertise this as full CAPTCHA protection until both keys are configured.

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
