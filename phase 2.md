# Phase 2

December 11–12, 2026 · Axion · `axionp2`

## Storefront and admin design

- Moved fixed UI colors into CSS custom properties and kept product swatch colors tied to catalog data. Products, category listings, search, and sale pages share catalog widths and grid breakpoints.
- Combined the sale create and edit dialogs, deferred Sale Quick View, removed three unused assets totaling 26.3 MB, and removed fabricated dashboard figures.
- Rebuilt the admin workspace around role-aware navigation, a compact toolbar, and a shared layout for admin pages. Header controls have accessible names.

## Performance and local setup

- Products and categories retain the server-rendered results on first load. Sale information loads separately. Changing filters or pages cancels obsolete catalog requests.
- MongoDB paginates the default product listing before the API walks variant prices. Price filters and custom sorts still use variant-aware results. Product review aggregation shares one implementation.
- Healthy MongoDB connections are reused without a ping on each read. The health check still pings. Product detail loads sales and review counts in parallel. Blog detail streams related cards after the article, and the full blog list avoids a separate count query.
- Updated the ESLint command for Next.js 16 and documented local defaults in [.env.example](.env.example). The generated local secret is stored in the ignored `.env.local`.

## Authorization and content security

- Both public signup paths create customers. The registration UI sends no role, and the API assigns the customer role. OTPs use secure randomness, have limited verification attempts, and are consumed on registration. The resend route applies an email cooldown.
- The dashboard and admin layouts use the server session. Privileged sessions check the current staff record. Full administrators manage the catalog and promotions. Order staff retain access to orders, blogs, and projects.
- Protected routes enforce staff or customer ownership for orders, profiles, password changes, wishlists, and other private operations. Reviews use the signed-in identity and omit email and user IDs from public results. Draft blogs require staff access.
- Structured data escapes markup before insertion in script tags. A server-side HTML allowlist built on the installed `htmlparser2` parser filters new rich text and legacy content at render or public detail API time. It retains common formatting, safe links and images, and a limited set of editor styles.

## Checkout and inventory

- Checkout sends product, quantity, variant, add-on, and coupon identifiers. The server calculates the quote from current records and asks for confirmation again if the quote changes. Existing shipping and tax rules remain zero.
- Order creation, stock reservation, and coupon usage share one MongoDB transaction. An order key unique per customer makes create retries return the existing order. Stock validation uses the selected purchasable options, or base stock for products without variant selections.
- Payment instructions follow order creation. New orders start unpaid for staff reconciliation. New-order cancellation releases reserved stock in the same transaction and restores unused coupon capacity for unpaid orders. Legacy cancellations keep the earlier best-effort stock restoration behavior.
- The former coupon usage endpoint returns `410`. Checkout now records coupon usage when the order is saved.

## Documentation

Moved all 17 pre-existing top-level Markdown files into [documentation/](documentation/), including [the original README](documentation/README.md). This phase report stays at the repository root.

## December 12 follow-up

- The client auth context and header now reuse the root NextAuth session across page navigation. Removed duplicate verification calls and the extra session fetch after sign-in. Profile, order history, registration, product review access, and cart checks use the shared auth state. Server-side authorization remains in place.
- Profile saves refresh the session from the committed profile record so the new name, address, phone, and avatar appear across the app.
- Profile and Order History share one orders query, retry policy, and status mapping. The cache shares in-flight requests and reuses results for up to 60 seconds per signed-in user. Order creation, status changes, and cancellations invalidate entries. Signing out or switching users clears the previous user's entry.
- The mobile navigation keeps its header fixed and scrolls its links and footer inside a hidden-scrollbar ScrollArea. Lenis provides site-wide smooth scrolling with reduced-motion support. Text selection and visible scrollbar thumbs use Axion blue.
- The footer theme switcher and dark-mode wiring were added and then removed. The original footer was restored.
- The duplication audit also found overlapping product create/edit validation, product-detail and Quick View cart-item construction, signup/OTP flows, and blog image validation. Those findings remain open.

### Storefront performance

- Search now requests 12 product cards per page. The server handles matching, relevance ranking, price filters, and sorting. Results include the price range and omit full descriptions and variants. Quick View fetches the selected product on demand, and obsolete search requests are canceled.
- Search matches literal keywords across product names, slugs, categories, subcategories, colors, and sizes. Exact and prefix name matches rank first. The former client-side typo matching was removed.
- The homepage hero uses one responsive picture with separate desktop and mobile preload conditions. The homepage sale banner lazy-loads its matching image. The Sale page reuses the same responsive banner.
- Header, Search, catalog, Sale, and dashboard sale management share one active-sale request. The 30-second poll pauses in hidden tabs and refreshes when the tab becomes visible. Sale edits refresh the shared data. The Sale page batches product and category targets into one catalog request and refetches when those targets change.

## Verification and deployment notes

- Focused mocked checks covered authorization, registration, profile ownership, catalog pagination, variant pricing, expired coupons, stock reservation and release, order replay, unpaid order status, and rich-text filtering.
- Source TypeScript checks passed. ESLint reported 25 errors and 20 warnings in the existing source. The production build timed out after reporting a Google Fonts connection error.
- Real checkout concurrency and payment reconciliation still need a reachable development database. Checkout transactions require a MongoDB replica set or Atlas, and the unique checkout key index must exist before serving orders. Products without variant selections need explicit base stock.
- A live rich-text data migration was not run. Existing public rendering filters the stored content. A migration should start from a database backup and a formatting review. Review pre-existing administrator accounts if the earlier public registration endpoint was deployed.
- The December 11 security upgrade was blocked by registry access. The existing Next.js lockfile version still needs a separate upgrade to a currently patched release.
- December 12 verification covered TypeScript, targeted ESLint, Tailwind CSS compilation, and a mocked orders-cache check for request reuse, user isolation, and invalidation. Broader lint still reported two existing checkout errors.
- Performance verification passed TypeScript, targeted ESLint, and mocked smoke checks for paginated and ranked card results, literal matching, batched sale targets, and responsive image markup. The earlier audit captured the desktop homepage. Mobile capture and live database validation did not complete, and production speed gains remain unmeasured.

## Changed lines

Line ranges below refer to the final files and cover all code and configuration changes from the Phase 2 baseline `8399c3b`. Deletion-only changes are marked with their nearest surviving line. Documentation moves are listed separately above.

| File | Changed lines |
|---|---|
| [`.env.example`](<.env.example>) | 1–3, 5–6, 9–12, 14–17, 19–21, 23–27, 31–34 |
| [`eslint.config.mjs`](<eslint.config.mjs>) | 13 |
| [`middleware.ts`](<middleware.ts>) | 1, 28 |
| [`package-lock.json`](<package-lock.json>) | 59, 63, 7154 (deletion), 7161, 8436 (deletion), 8444, 9126–9156 |
| [`package.json`](<package.json>) | 15, 68, 72 |
| [`src/app/admin/blogs/new/page.tsx`](<src/app/admin/blogs/new/page.tsx>) | 214 |
| [`src/app/admin/categories/layout.tsx`](<src/app/admin/categories/layout.tsx>) | 1–11 |
| [`src/app/admin/layout.tsx`](<src/app/admin/layout.tsx>) | 1–30 |
| [`src/app/admin/products/layout.tsx`](<src/app/admin/products/layout.tsx>) | 1–11 |
| [`src/app/api/admin/blogs/[slug]/route.ts`](<src/app/api/admin/blogs/[slug]/route.ts>) | 1, 6, 8, 10, 19, 35, 37, 71, 90–92, 96, 99, 103, 106, 108, 125, 128, 137, 151 |
| [`src/app/api/admin/products/[slug]/restock/route.ts`](<src/app/api/admin/products/[slug]/restock/route.ts>) | 36 |
| [`src/app/api/admin/products/[slug]/route.ts`](<src/app/api/admin/products/[slug]/route.ts>) | 1, 135, 162, 274, 419 |
| [`src/app/api/auth/forgot-password/route.ts`](<src/app/api/auth/forgot-password/route.ts>) | 9–10 |
| [`src/app/api/auth/reset-password/route.ts`](<src/app/api/auth/reset-password/route.ts>) | 10, 48–50, 53–63 |
| [`src/app/api/auth/validate-reset-token/route.ts`](<src/app/api/auth/validate-reset-token/route.ts>) | 9 |
| [`src/app/api/auth/verify/route.ts`](<src/app/api/auth/verify/route.ts>) | 24 |
| [`src/app/api/blogs/[slug]/route.ts`](<src/app/api/blogs/[slug]/route.ts>) | 1–2, 5 (deletion), 14, 25, 40–42, 50, 88–90 |
| [`src/app/api/blogs/route.ts`](<src/app/api/blogs/route.ts>) | 1–2, 9 (deletion), 11–18, 32–40, 44, 61–63, 88 |
| [`src/app/api/categories/[id]/route.ts`](<src/app/api/categories/[id]/route.ts>) | 45, 211 |
| [`src/app/api/categories/route.ts`](<src/app/api/categories/route.ts>) | 38 |
| [`src/app/api/change-password/route.ts`](<src/app/api/change-password/route.ts>) | 1–2, 10–13, 16, 19, 21 |
| [`src/app/api/coupons/route.ts`](<src/app/api/coupons/route.ts>) | 18, 45, 125, 161 |
| [`src/app/api/coupons/use/route.ts`](<src/app/api/coupons/use/route.ts>) | 1–8 |
| [`src/app/api/dashboard/route.ts`](<src/app/api/dashboard/route.ts>) | 2, 7–8 |
| [`src/app/api/debug-order/[id]/route.ts`](<src/app/api/debug-order/[id]/route.ts>) | 1, 50–52 |
| [`src/app/api/orders/[id]/cancel/route.ts`](<src/app/api/orders/[id]/cancel/route.ts>) | 1, 5, 7 (deletion), 19–21, 79 (deletion), 94–98, 122 (deletion) |
| [`src/app/api/orders/[id]/route.ts`](<src/app/api/orders/[id]/route.ts>) | 1–2, 8, 59–61, 81–84, 87, 139, 141, 195–197, 281–285, 288 |
| [`src/app/api/orders/[id]/status/route.ts`](<src/app/api/orders/[id]/status/route.ts>) | 1, 5, 7 (deletion), 18–20, 83 (deletion), 126–128, 130 |
| [`src/app/api/orders/health/route.ts`](<src/app/api/orders/health/route.ts>) | 1, 8–10 |
| [`src/app/api/orders/route.ts`](<src/app/api/orders/route.ts>) | 1–2, 7–8, 42–44, 46–47, 49, 51–53, 56–57, 59–62, 65–70, 72–74, 76, 78–86, 88–117, 119–121, 122 (deletion), 124–130, 136–143, 145–147, 169, 172, 176, 330 (deletion), 333, 337–338 |
| [`src/app/api/otp/send/route.ts`](<src/app/api/otp/send/route.ts>) | 1, 4, 8–9, 11, 18–21, 23, 37 (deletion), 40 (deletion) |
| [`src/app/api/otp/verify/route.ts`](<src/app/api/otp/verify/route.ts>) | 6–7, 9 |
| [`src/app/api/products/[slug]/reviews/route.ts`](<src/app/api/products/[slug]/reviews/route.ts>) | 1–2, 22–26, 30, 32, 138 |
| [`src/app/api/products/[slug]/route.ts`](<src/app/api/products/[slug]/route.ts>) | 1–2, 14, 62 (deletion), 64, 68–81, 83, 172, 231, 249–251, 270, 309–311 |
| [`src/app/api/products/route.ts`](<src/app/api/products/route.ts>) | 1–3, 10, 87–137, 140, 146–151, 167–168, 193, 211, 221–254, 304, 307–364, 367–371, 387, 474 (deletion), 478–483, 512, 519, 523, 537, 542, 624 (deletion), 627–632, 658, 665, 669, 685, 703–705, 851 |
| [`src/app/api/projects/[slug]/route.ts`](<src/app/api/projects/[slug]/route.ts>) | 1, 40–42, 124–126 |
| [`src/app/api/projects/route.ts`](<src/app/api/projects/route.ts>) | 1, 26–28 |
| [`src/app/api/register/route.ts`](<src/app/api/register/route.ts>) | 4, 10 (deletion), 19, 22, 24, 26, 57, 61–68, 71–72 |
| [`src/app/api/route.ts`](<src/app/api/route.ts>) | 3 |
| [`src/app/api/sale/route.ts`](<src/app/api/sale/route.ts>) | 1, 16–20, 37–39, 94–96, 169–171 |
| [`src/app/api/signup/route.ts`](<src/app/api/signup/route.ts>) | 1–2, 32 (deletion), 39–40, 43, 68–69, 80–84 |
| [`src/app/api/test-db/route.ts`](<src/app/api/test-db/route.ts>) | 1, 8–10 |
| [`src/app/api/test/route.ts`](<src/app/api/test/route.ts>) | 1, 8–10 |
| [`src/app/api/testimonials/route.ts`](<src/app/api/testimonials/route.ts>) | 1, 44–46 |
| [`src/app/api/upload-video/route.ts`](<src/app/api/upload-video/route.ts>) | 1, 5–7 |
| [`src/app/api/upload/route.ts`](<src/app/api/upload/route.ts>) | 6, 8, 12 |
| [`src/app/api/users/route.ts`](<src/app/api/users/route.ts>) | 1–2, 9–11, 14, 27–29, 40–41, 59 (deletion), 61–63, 65–69, 71, 91–94 |
| [`src/app/api/wishlist/route.ts`](<src/app/api/wishlist/route.ts>) | 1–2, 10–13, 16 (deletion), 41–44, 48, 50, 52, 100–103, 107 (deletion), 110, 112 |
| [`src/app/blog/[slug]/page.tsx`](<src/app/blog/[slug]/page.tsx>) | 1–2, 100 (deletion), 128, 132–136, 140–193 |
| [`src/app/blog/page.tsx`](<src/app/blog/page.tsx>) | 1, 208, 214 |
| [`src/app/category/[slug]/page.tsx`](<src/app/category/[slug]/page.tsx>) | 1, 230, 234, 257, 260 (deletion) |
| [`src/app/contact/ContactClient.tsx`](<src/app/contact/ContactClient.tsx>) | 142, 152, 160, 173, 191, 208, 231, 244–245, 379 |
| [`src/app/contact/page.tsx`](<src/app/contact/page.tsx>) | 1, 185, 191, 197, 203 |
| [`src/app/dashboard/page.tsx`](<src/app/dashboard/page.tsx>) | 1, 17–18, 20, 22 |
| [`src/app/globals.css`](<src/app/globals.css>) | 44–46, 50 (deletion), 85–108, 152–185, 208 (deletion), 210–211, 214 (deletion), 220–222, 226–227, 231, 234–238, 240 (deletion), 241 (deletion), 251 (deletion) |
| [`src/app/layout.tsx`](<src/app/layout.tsx>) | 1, 10, 74–75, 124, 126, 131 |
| [`src/app/login/page.tsx`](<src/app/login/page.tsx>) | 29 (deletion), 134, 148, 196 (deletion), 439, 443, 447, 451 |
| [`src/app/not-found.tsx`](<src/app/not-found.tsx>) | 20 |
| [`src/app/order/[id]/DownloadPDFButton.tsx`](<src/app/order/[id]/DownloadPDFButton.tsx>) | 26–31, 37, 40, 44, 61, 133, 156, 166 |
| [`src/app/order/[id]/page.tsx`](<src/app/order/[id]/page.tsx>) | 1, 24–25 |
| [`src/app/order/generate/page.tsx`](<src/app/order/generate/page.tsx>) | 3–5, 13, 107–118, 120–130, 132–135, 137–138, 140–141, 143–144, 146–161, 163–216, 223, 572, 574, 581, 584, 586, 595, 609, 642, 649, 652, 654–655, 662, 668, 674, 676–681, 686, 693, 696, 699 |
| [`src/app/page.tsx`](<src/app/page.tsx>) | 21–24, 27–28, 45–46, 60, 70 (deletion), 77 |
| [`src/app/product/[slug]/ProductPageClient.tsx`](<src/app/product/[slug]/ProductPageClient.tsx>) | 250 (deletion), 259 (deletion), 526–528, 607, 610, 790 |
| [`src/app/product/[slug]/page.tsx`](<src/app/product/[slug]/page.tsx>) | 1–2, 39, 211 |
| [`src/app/products/ProductsClient.tsx`](<src/app/products/ProductsClient.tsx>) | 5, 18, 20, 31 (deletion), 43 (deletion), 47 (deletion), 55 (deletion), 66 (deletion), 81–88, 89 (deletion), 91–94, 96–100, 102–104, 106–110, 112–119, 121–127, 129–130, 134–153, 185, 238, 248, 311, 319, 377 |
| [`src/app/products/page.tsx`](<src/app/products/page.tsx>) | 1, 278, 284, 314, 317 (deletion) |
| [`src/app/profile/edit/page.tsx`](<src/app/profile/edit/page.tsx>) | 4, 13, 18–19, 20 (deletion), 28 (deletion), 44–54, 104 (deletion), 132, 135 (deletion), 141 (deletion), 142 (deletion), 155–162, 164 (deletion), 166–171, 173, 183–184, 249 (deletion), 303 |
| [`src/app/profile/orders/page.tsx`](<src/app/profile/orders/page.tsx>) | 3–4, 21–22, 28–29, 31 (deletion), 52, 88–89, 108, 112–113, 148, 153 |
| [`src/app/profile/page.tsx`](<src/app/profile/page.tsx>) | 2 (deletion), 12–13, 16, 18–20, 110–111, 119 |
| [`src/app/projects/[slug]/ProjectDetailClient.tsx`](<src/app/projects/[slug]/ProjectDetailClient.tsx>) | 84, 90, 106, 150, 191 |
| [`src/app/projects/[slug]/edit/layout.tsx`](<src/app/projects/[slug]/edit/layout.tsx>) | 1–11 |
| [`src/app/projects/new/layout.tsx`](<src/app/projects/new/layout.tsx>) | 1–11 |
| [`src/app/projects/page.tsx`](<src/app/projects/page.tsx>) | 1, 196, 202, 208 |
| [`src/app/providers.tsx`](<src/app/providers.tsx>) | 3–4, 7, 13–24, 26–27, 33–36 |
| [`src/app/register/page.tsx`](<src/app/register/page.tsx>) | 8 (deletion), 14, 18, 23 (deletion), 33 (deletion), 35 (deletion), 54 (deletion), 89, 105, 133 (deletion), 176 (deletion), 306 (deletion) |
| [`src/app/sale/page.tsx`](<src/app/sale/page.tsx>) | 5, 21, 23, 27–28, 62 (deletion), 76, 80, 82–89, 160, 162–163, 172, 174–175, 177–179, 180 (deletion), 182–202, 237, 276–277, 325, 338, 341, 346, 350 (deletion), 542–549, 622–627, 630, 715 (deletion), 717–719 |
| [`src/app/search/page.tsx`](<src/app/search/page.tsx>) | 3, 8–10, 39, 44, 47–48, 53–60, 65–75, 77–80, 81 (deletion), 83–84, 86–91, 93–97, 99–100, 102–115, 117–123, 125–136, 138–139, 140 (deletion), 142–156, 157 (deletion), 166–167, 168 (deletion), 173, 183–184, 188, 199 (deletion), 204–205, 221, 225, 228, 235, 240, 263, 265, 275, 279–284, 289–292, 295, 300–309, 320, 331–332, 343–368, 381, 383–387 |
| [`src/components/BulkOrders.tsx`](<src/components/BulkOrders.tsx>) | 152, 153 (deletion) |
| [`src/components/Header.tsx`](<src/components/Header.tsx>) | 19, 61–62, 67–68, 86 (deletion), 103, 178, 210, 261, 265–266, 281–314, 316–329, 331–346, 348–379, 381–397, 400–409, 411, 414, 417–419, 421–442, 443 (deletion), 445–457, 459–461, 464–512, 514–515, 517–538, 540–541, 543–549, 553, 555–558, 560–564, 574, 577, 583, 602, 614, 625, 638, 655, 663, 669–670, 684, 697, 717, 740, 755, 802–806, 840, 856, 874 |
| [`src/components/Layout.tsx`](<src/components/Layout.tsx>) | 16–17, 20, 25, 37 |
| [`src/components/Pagination.tsx`](<src/components/Pagination.tsx>) | 36–37 |
| [`src/components/ProductCard.tsx`](<src/components/ProductCard.tsx>) | 5, 79, 104, 114 |
| [`src/components/SaleBanner.tsx`](<src/components/SaleBanner.tsx>) | 1–23 |
| [`src/components/VariantSelector.tsx`](<src/components/VariantSelector.tsx>) | 372, 508, 523–524, 545, 548, 596, 725–726, 852–853 |
| [`src/components/admin/NestedVariantManager.tsx`](<src/components/admin/NestedVariantManager.tsx>) | 782–786, 1037–1038, 1130–1131, 1376–1377, 1511–1512, 1815–1816, 1959–1960 |
| [`src/components/dashboard/BlogsManagement.tsx`](<src/components/dashboard/BlogsManagement.tsx>) | 70, 155 |
| [`src/components/dashboard/CategoryManagement.tsx`](<src/components/dashboard/CategoryManagement.tsx>) | 333, 628 |
| [`src/components/dashboard/DashboardClient.tsx`](<src/components/dashboard/DashboardClient.tsx>) | 3–4, 6–7, 9–10, 21–34, 37–38, 41, 43–51, 53–54, 56 (deletion), 58–63, 64 (deletion), 66–67, 69–72, 74–75, 77–89, 91–103, 108–114 |
| [`src/components/dashboard/LineChart.tsx`](<src/components/dashboard/LineChart.tsx>) | 39, 75, 79, 85 |
| [`src/components/dashboard/LineChartComponent.tsx`](<src/components/dashboard/LineChartComponent.tsx>) | 164 |
| [`src/components/dashboard/ProductsManagement.tsx`](<src/components/dashboard/ProductsManagement.tsx>) | 167, 172 |
| [`src/components/dashboard/ProjectManagement.tsx`](<src/components/dashboard/ProjectManagement.tsx>) | 121 |
| [`src/components/dashboard/SaleManagement.tsx`](<src/components/dashboard/SaleManagement.tsx>) | 3, 25 (deletion), 28, 46–48, 80, 115, 134, 147, 156, 169, 240, 290, 292 |
| [`src/components/ui/button.tsx`](<src/components/ui/button.tsx>) | 14 |
| [`src/components/ui/date-time-picker.tsx`](<src/components/ui/date-time-picker.tsx>) | 148 |
| [`src/components/ui/input.tsx`](<src/components/ui/input.tsx>) | 12 |
| [`src/components/ui/progress.tsx`](<src/components/ui/progress.tsx>) | 8 |
| [`src/components/ui/scroll-area.tsx`](<src/components/ui/scroll-area.tsx>) | 52 |
| [`src/components/ui/select.tsx`](<src/components/ui/select.tsx>) | 40 |
| [`src/components/ui/textarea.tsx`](<src/components/ui/textarea.tsx>) | 10 |
| [`src/components/ui/tiptap-editor.tsx`](<src/components/ui/tiptap-editor.tsx>) | 497–498 |
| [`src/contexts/ActiveSalesContext.tsx`](<src/contexts/ActiveSalesContext.tsx>) | 1–80 |
| [`src/contexts/AuthContext.tsx`](<src/contexts/AuthContext.tsx>) | 3, 5, 10, 20–30 |
| [`src/contexts/CartContext.tsx`](<src/contexts/CartContext.tsx>) | 5, 48, 69 |
| [`src/features/landing-page/ExploreSection.tsx`](<src/features/landing-page/ExploreSection.tsx>) | 26, 44 |
| [`src/features/landing-page/HeroSection.tsx`](<src/features/landing-page/HeroSection.tsx>) | 1 (deletion), 2, 4, 7–15, 17–24, 28, 35, 46–51 |
| [`src/features/landing-page/HowItWorksSection.tsx`](<src/features/landing-page/HowItWorksSection.tsx>) | 39 |
| [`src/features/landing-page/OnSale.tsx`](<src/features/landing-page/OnSale.tsx>) | 4, 48 (deletion), 159 (deletion), 163, 170–184 |
| [`src/features/landing-page/TestimonialsSection.tsx`](<src/features/landing-page/TestimonialsSection.tsx>) | 150, 166, 185, 208, 215 |
| [`src/hooks/useLocalAuth.ts`](<src/hooks/useLocalAuth.ts>) | 2–3, 20–25, 26 (deletion), 28–41, 43, 45, 47–50, 52–53, 94–95, 96 (deletion), 120 |
| [`src/hooks/useProfileOrders.ts`](<src/hooks/useProfileOrders.ts>) | 1–121 |
| [`src/lib/actions/dashboard.ts`](<src/lib/actions/dashboard.ts>) | 4, 36 (deletion), 43–44, 48, 72, 74, 105, 110, 220 (deletion), 231 (deletion) |
| [`src/lib/adminAuth.ts`](<src/lib/adminAuth.ts>) | 1, 4, 6, 8–10, 12–13, 16–20, 22–25 |
| [`src/lib/api.ts`](<src/lib/api.ts>) | 1, 229, 339–341, 361, 383 |
| [`src/lib/auth.ts`](<src/lib/auth.ts>) | 1, 29, 101, 140, 171, 174 (deletion), 180–185, 187–204, 221–224 |
| [`src/lib/checkout.ts`](<src/lib/checkout.ts>) | 1–237 |
| [`src/lib/db.ts`](<src/lib/db.ts>) | 12 (deletion), 14, 16 (deletion), 18, 20, 34–36, 39, 46 |
| [`src/lib/email.ts`](<src/lib/email.ts>) | 2 (deletion), 24, 53 |
| [`src/lib/productCardPrice.ts`](<src/lib/productCardPrice.ts>) | 1–40 |
| [`src/lib/roles.ts`](<src/lib/roles.ts>) | 1–7 |
| [`src/lib/sanitizeRichText.ts`](<src/lib/sanitizeRichText.ts>) | 1–81 |
| [`src/lib/serializeJsonLd.ts`](<src/lib/serializeJsonLd.ts>) | 1–3 |
| [`src/lib/updateOrder.ts`](<src/lib/updateOrder.ts>) | 1–42 |
| [`src/loading.tsx`](<src/loading.tsx>) | 19, 59 |
| [`src/models/Order.ts`](<src/models/Order.ts>) | 15–16, 27–31, 136–139 |
| [`src/models/Otp.ts`](<src/models/Otp.ts>) | 10, 37, 93, 95–96, 98–99, 102–105, 107–110, 113–115, 117–119, 121, 123–124, 126, 128–129 |
| [`src/models/Products.ts`](<src/models/Products.ts>) | 157 |
| [`src/styles/tiptap.css`](<src/styles/tiptap.css>) | 46, 50, 54, 62–63, 85, 91, 103, 108, 113, 121, 133, 142, 148 |
| [`src/types/next-auth.d.ts`](<src/types/next-auth.d.ts>) | 11, 24, 38 |
