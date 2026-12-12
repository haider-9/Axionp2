# Axion Phase 2 code review


## Authorization, checkout, and data integrity

| Finding | Proposed fix |
| --- | --- |
| Public account creation and OTP handling leave too much responsibility with the client. | Assign the customer role on the server for both signup paths. Generate OTPs with secure randomness, limit verification attempts and resends, and consume the OTP when registration succeeds. Review existing administrator accounts if the earlier signup flow was deployed. |
| Admin navigation and API routes use inconsistent authorization rules. | Use shared server-side session and role checks for admin layouts and privileged writes. Recheck the current staff record for privileged sessions. Keep catalog and promotions with full administrators and preserve order staff access to orders, blogs, and projects. Restrict diagnostic and health routes as appropriate. |
| Private resources and public responses need more consistent ownership and field checks. | Enforce owner or authorized staff access for order details, PDFs, status changes, cancellations, profiles, passwords, and wishlists. Bind review submissions to the signed-in account, omit reviewer email and user identifiers from public responses, and restrict draft blogs to staff. |
| Rich text and inline structured data require different output safeguards. | Allowlist safe rich-text tags, attributes, URL schemes, and editor styles on writes and on public reads of legacy content. Serialize JSON-LD with an escaping helper designed for inline script tags. Test saved formatting and structured data output. |
| Checkout totals and availability can drift between the browser and the database. | Submit product, quantity, variant, add-on, and coupon identifiers. Reprice from current records on the server, validate stock at the selected purchasable option or base product, and request confirmation when a quote changes. Preserve the current zero shipping and tax rules. |
| Order creation, stock reservation, and coupon use can diverge on retries or partial writes. | Update all three in a MongoDB transaction. Use a unique checkout key per customer and return the existing order on replay. Retire the separate coupon-use endpoint once checkout owns the write. Verify the unique index and transaction support before deployment. |
| Payment instructions and order state can imply payment before staff reconciliation. | Save the order as unpaid before showing payment instructions. Release reserved stock when a new order is canceled and restore eligible coupon capacity for unpaid cancellations. Preserve stock restoration for orders created before reservations were introduced. |
| Restocking nested inventory is difficult to review and susceptible to stale edits. | Show current and pending quantities for base stock and nested options. Filter to low-stock or edited entries and allow bulk quantity entry. Authorize the write, save only changed quantities with conditional updates, and reload current quantities on conflict. |

## Performance and shared application logic

| Finding | Proposed fix |
| --- | --- |
| Navigation repeats client session and verification calls, and screens maintain separate auth state. | Seed shared client auth from the root NextAuth session. Have the header, sign-in, profile, orders, reviews, and cart consume that state. Refresh profile fields from the saved record after edits. Keep authorization checks on protected server routes. |
| Profile and Order History fetch and interpret the same orders independently. | Share the order query, retry behavior, and status mapping. Deduplicate in-flight requests and reuse results per signed-in user for up to 60 seconds. Invalidate after order mutations and clear the prior user's cache when the account changes. |
| Catalog screens replace initial server results with duplicate client requests and can display results from obsolete filters. | Keep the first server-rendered Products and category results, load sale information separately, and cancel superseded list requests. Keep shared widths and responsive grids across Products, categories, Search, and Sale. |
| The product API and server-rendered catalog carry overlapping query and pricing logic. The default listing does more variant work than it needs. | Have the Products page and API call one catalog query directly. Split request contracts and variant-aware pricing into reusable modules. Paginate the default query in MongoDB before processing variant prices, preserve variant-aware filtering and custom sorting, and retain cache behavior and public response shapes. |
| Search downloads more product data than the results grid needs. | Return 12 compact cards per page and perform keyword matching, relevance, price filtering, and sorting on the server. Rank exact and prefix name matches first, retain literal matching across catalog fields, and fetch full details when Quick View opens. Verify the expected search behavior for misspellings because the earlier client used typo matching. |
| Multiple screens poll for the same sale state, and loading sale targets separately multiplies catalog requests. | Share active-sale state and a single 30-second poll that pauses in hidden tabs. Refresh on visibility and after admin edits. Batch product and category targets into one request and refresh when targets change. Share the sale create/edit dialog and defer Sale Quick View until it is opened. |
| MongoDB reads, product detail, and blog routes do avoidable work on the request path. | Reuse healthy database connections and reserve pings for health checks. Share review aggregation and load product sale and review data in parallel. Stream related blog cards after the article and skip the count query when requesting the complete blog list. |
| The homepage can give desktop and mobile imagery competing download priority. | Render the hero as one responsive picture with device-specific preloads. Lazy-load the responsive sale banner and reuse it on Sale. Remove the three unused media files, which total about 26 MB in the repository. |
| Setup instructions and lint commands are out of step with the project. | Update the ESLint command for Next.js 16, document local defaults in the environment example, keep credentials in ignored local configuration, and group existing reference documents under `documentation/`. |

## Storefront, dashboard, and support

| Finding | Proposed fix |
| --- | --- |
| Generic blue accents and independent styles make related screens look inconsistent. | Use Axion blue (`#0077B6`) through shared brand tokens for controls, links, and focus states. Apply shared text selection and scrollbar thumb colors. Keep color swatches tied to catalog data. |
| The mobile menu needs a dependable scrolling region, and smooth scrolling needs to respect user preferences. | Keep the menu header fixed and place links and footer inside a ScrollArea with a hidden scrollbar. Use Lenis through the shared layout with reduced-motion support. Keep the footer free of theme controls under the agreed light-only scope. |
| The search overlay is narrow and its background reads as bright white. | Widen it within the viewport, give the surface a muted tint, keep the search input accessible while scrolling, and let the category grid use the added width. |
| Homepage category links need to resolve to valid category pages. | Link tiles to the verified `/category/[slug]` routes, including Track Lighting and Chandelier. Keep `/products?category=…` available for filtered browsing with the selected filter shown and canonical metadata preserved. |
| Writing and reading product reviews opens dialogs with different backdrops and keyboard behavior. | Use the shared dialog for both and give each a lightly tinted, blurred backdrop. Keep the form scrollable on small screens and verify Escape, focus return, and accessible star ratings. |
| Pages and inline actions use inconsistent loading indicators. | Use the app loader for route transitions and the same component in smaller sizes for sections, dialogs, and inline actions. Keep accessible status text and reduced-motion behavior. |
| Dashboard figures and charts include generic or fabricated data and can trigger another data request. | Use role-specific sections and database-backed metrics for 30-day paid revenue and its prior-period comparison, units sold, order workload, base and option inventory, and sale coverage and upcoming expirations. Build charts from the same dashboard response and provide accessible names for header controls. |
| Product, blog, category, and project creation have inconsistent layouts, and native selects remain in related admin and storefront screens. | Reuse the admin shell and shared fields, action placement, and validation presentation across creation forms. Keep optional SEO fields clear and make blog save/publish behavior deterministic. Use the shared Select for admin forms, product editing, the rich-text editor, sale filtering, and review sorting. Preserve custom blog category entry. |
| The footer's Support section lacks a Services destination, and existing policy pages and the dealer directory are difficult to scan. | Give the policies, contact page, and dealer directory consistent headings and navigation. Preserve policy wording and improve dealer contact and WhatsApp handoff. Create Services using existing content and photos, then add it to the Support footer and sitemap. |

## Additional findings to investigate

- Compare the pinned framework and image optimizer dependencies with supported patched versions, then run the production build and lint with the deployment settings.
- Review which upload operations require authentication and signed requests. Verify password-reset throttling and whether reset tokens can be stored as digests.
- Verify that database selection and OTP behavior are consistent across routes when optional environment variables are unset. Check that the contact form and its API agree on the payload and that submissions reach the intended destination.
- Compare product create/edit variant validation, Quick View and product detail cart-item construction, signup/OTP flows, and blog image validation. Consolidate paths where they enforce the same rules and preserve any caller-specific behavior.

## Checks to run with the fixes

- Exercise staff permissions and customer ownership, including sessions for accounts whose role changes.
- Run checkout and restock against a development replica set. Verify concurrent stock updates, replay, changed quotes, coupon expiry, cancellation, and staff payment reconciliation.
- Compare catalog API and server-rendered output for filters, sale scope, pagination, variant pricing, and legacy records. Measure request counts and timings for navigation, Search, Sale, product detail, and blog pages.
- Test mobile and desktop through the landing category links, Support pages, search overlay, review dialogs, and admin create forms. Include keyboard navigation and reduced motion.
