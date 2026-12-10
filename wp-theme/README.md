# WordPress child theme

`businesslounge-child/` is a child theme of BusinessLounge for justmebenltd.uk.
It serves the React app on the home page and on the `intelligent-advice` page (video library); every other page keeps the parent theme. On those two pages only `<script>` tags from `wp_footer` are printed (the parent theme's side panel and popups would otherwise show unstyled).

- Build: `npm run build:wp` (Node 18) → bundles the app into `businesslounge-child/app/` (hashed files + `manifest.json`, which `functions.php` reads) and writes `businesslounge-child.zip`.
- Install: WordPress admin → Appearance → Themes → Add → Upload the zip → Activate.
- Blog: the app reads posts and categories from the WordPress REST API (`src/services/wpPosts.ts`).
- Videos: `GET /wp-json/jmb/v1/videos` returns the hosted videos of the Elementor page `intelligent-advice` (in page order, with posters); the app falls back to the public media library when the endpoint is missing.
- Articles (`is_singular('post')`) and the blog archive (`/news/`, categories) are rendered by the app; `accedi` shows a Club sign-in page; `onboarding` is a shell page. Post comments and the sidebar contact form are not shown.
- Shell pages: `iscrizione-roma`, `club-deal-rome-26` and any page whose slug starts with `iscrizione` keep their Elementor/Amelia content but are laid out by the app (`src/pages/WpContentPage.tsx`); parent theme and slider assets are dequeued there (the CookieYes consent plugin is kept on every page and shows its own banner; the app has no banner of its own in WordPress) (`jmb_shell_page_slugs`, `jmb_shell_drop_handles` filters).
- Contact form: `POST /wp-json/jmb/v1/contact` emails the inquiry (`jmb_contact_recipient` filter, default info@justmebenltd.uk; honeypot + 5/hour per IP).
- Chatbot: off by default; enable with `add_filter( 'jmb_enable_chatbot', '__return_true' );` (e.g. in a small mu-plugin). The AI article generator / admin editor are never shown in WordPress mode.
- `/?jmb_classic=1` shows the original parent-theme home page.
- On the app page all parent/plugin CSS and JS are dequeued; use the `jmb_app_keep_handles` filter to keep a handle.
