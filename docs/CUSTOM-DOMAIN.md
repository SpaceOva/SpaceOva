# SpaceOva custom domain setup — spaceova.com

## GitHub Pages

Repository: https://github.com/SpaceOva/SpaceOva

1. Open **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions**.
3. Under **Custom domain**, enter `spaceova.com` and save.
4. Wait for GitHub's DNS check to pass, then enable **Enforce HTTPS** when the option becomes available.

This repository deploys through a custom GitHub Actions workflow. GitHub's documentation says a root `CNAME` file is not required for this publishing method.

## DNS records

At the DNS provider for the domain, add these records:

| Type | Name / Host | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | SpaceOva.github.io |

Optional IPv6 records (AAAA, host `@`):
- `2606:50c0:8000::153`
- `2606:50c0:8001::153`
- `2606:50c0:8002::153`
- `2606:50c0:8003::153`

Remove conflicting parking/forwarding A, AAAA, or CNAME records for `@` and `www`. Do not create a CNAME at the apex alongside the A records. DNS changes may take up to 24 hours to propagate. Configure both apex and www so GitHub can redirect the alternate hostname.

## Supabase Auth URL Configuration

Project ref: `hwjjlzevcqcbdzadzsiq`

Open Supabase Dashboard → Authentication → URL Configuration.

Set **Site URL** to:
`https://spaceova.com`

Add these **Redirect URLs**:
- `https://spaceova.com/**`
- `https://www.spaceova.com/**`
- `https://spaceova.github.io/SpaceOva/**` (temporary preview URL, keep only while needed)

The redirect allow-list is needed for email confirmations, password recovery, and OAuth flows. Do not add broad wildcard domains such as `https://**`.

The Supabase API remains on `https://hwjjlzevcqcbdzadzsiq.supabase.co`; a custom Supabase API hostname is optional and is not required to use `spaceova.com` for the website.

## Ownership and final verification

The domain must be registered and controlled by the site owner. DNS records must be entered at the registrar/DNS host; repository access does not grant DNS access. After DNS propagation and GitHub Pages activation, verify:
- `https://spaceova.com`
- `https://www.spaceova.com`
- HTTPS certificate is valid and alternate hostname redirects correctly.
- Supabase Auth email confirmation and password recovery return to the custom domain.

Do not announce the site as live until the deployment and browser checks pass.
