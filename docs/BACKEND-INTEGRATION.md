# SpaceOva backend integration

## Current Supabase project

- Project ref: `hwjjlzevcqcbdzadzsiq`
- API URL: `https://hwjjlzevcqcbdzadzsiq.supabase.co`
- Frontend client: `js/supabase-client.js`
- SDK: Supabase JS v2, loaded as an ES module from esm.sh.

The publishable key in the client module is intended for browser use. It is not an admin credential.

## Security rules

- Never put a `service_role` key, secret API key, database password, or other privileged credential in this repository.
- Keep Row Level Security enabled on every exposed table.
- Public pages may read published projects and posts only, according to the database policies.
- Public visitors may submit contact messages but must not be able to list or read messages.
- Admin-only operations must be authorized by server-verified `app_metadata` claims and enforced by RLS. Do not trust user-editable `user_metadata` for authorization.
- Do not enable public visitor sign-up unless the product requirements change.

## Client usage

Import the singleton from a browser ES module:

```js
import { supabase } from "./supabase-client.js";

const { data, error } = await supabase
  .from("projects")
  .select("id, slug, title, summary, cover_image_url, live_url, repository_url, tech_stack, is_featured")
  .eq("is_published", true)
  .order("sort_order", { ascending: true });

if (error) {
  console.error("Could not load published projects:", error.message);
} else {
  console.log(data);
}
```

Adjust the relative import path according to the importing file's directory.

## Deployment status

The first frontend foundation is now present: `index.html`, `projects.html`, `css/styles.css`, `js/app.js`, and `js/projects.js`. Both public pages import the existing Supabase singleton and request published project records from `public.projects`. The private admin sign-in is at `admin/index.html`; the dashboard is at `admin/dashboard.html`. Both verify the signed-in user with `auth.getUser()` and require the server-managed `app_metadata.role = admin` claim. The dashboard can create projects and posts, upload images to the public `spaceova-assets` Storage bucket, toggle publish state, and review/delete contact messages. RLS policies enforce administrator access in Postgres and Storage. Public visitors cannot read contact messages or unpublished content.

GitHub Pages deployment is configured through `.github/workflows/pages.yml`. The repository owner must first enable Pages in Settings → Pages and choose **GitHub Actions** as the build and deployment source; the connector cannot enable Pages because GitHub denies that administrative API permission. After that, a push to `main` triggers deployment. The administrator identity must still be provisioned in Supabase Auth with `app_metadata.role = admin`. Browser-level integration and live database behavior still need testing.
