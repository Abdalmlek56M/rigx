# Storefront UI audit (21 Nov 2026)

> Snapshot; some items here are done. Current status: `docs/05-roadmap.md` and `docs/checkpoints/4.13-redesign.md`.

Method: the live site (https://rigxhardware.com, the build before brief 05) at tablet width, plus a read of the storefront code (`apps/web/src/components`, `features/*`). The live catalog is empty (no stock entered yet), so product screens were audited from code. Bar: `docs/checkpoints/4.10d-owner-feedback.md` → "Owner's quality bar".

## Root cause: the storefront has no design kit
The admin has a kit (`features/admin/kit`: Button, IconButton, Dialog, SectionCard, DataTable, Toast). The storefront has none, so every screen re-types its own classes:
- 36 files hard-code the dark button classes and 18 the orange ones (`ItemCard` even keeps a local `buttonBase`).
- 35 places repeat the card classes `rounded-card border border-line bg-surface p-…`.
- `Field` (label above value) is re-written in `checkout/form-parts.tsx` and `invoice/InvoiceSheet.tsx`; account, tracking and warranty each lay out label/value their own way.
- Result: slightly different radius, padding, weight and spacing on every page, which is what reads as "simple / just works" instead of "professional".
Fix once, in `apps/web/src/components/ui/`: `Button` / `IconButton` / `ButtonLink`, `Card` (title row with icon + actions), `InfoGrid` + `InfoField` (label above value, the same everywhere), `StatusBadge`, `PageHeader`, `EmptyState`. Then every screen uses them (brief 06).

## Defects found (live site)
1. **Header loses its icons at ~1000 px.** Logo + 6 nav links + a 240 px search + the icon pill do not fit: account, cart and notifications are pushed off the left edge (measured: icons at x = −90…81 while the viewport starts at 0; document is 95 px wider than the screen). Fix: show the full nav only from `xl`; between `md` and `xl` use the menu button; give the search `min-w-0`.
2. **Footer:** the e-mail address breaks in the middle ("…gmail.co / m"); the floating WhatsApp and back-to-top buttons sit on top of the footer text (no bottom room); the contact rows have icons but no consistent label/value rhythm.
3. **Catalog:** the filter panel has its own inner scrollbar (a scroll inside a scroll); the condition tabs show "0" counts; the page subtitle is tiny and underlined like a link; the empty state is plain text with a link, not an illustration + one action.
4. **Home hero and sections** are written in colloquial Egyptian ("عايز"، "محتار"، "بنجمّع وبننضّف"، "هتستخدم"). The owner wants formal Arabic everywhere (tone rule: `01-business.md` §2). Cards on the home page have an arrow and an icon, but different heights and badge styles.
5. **Floating text headings:** several pages put a heading directly on the page background with loose paragraphs below it (policies, FAQ, services, tracking). They should sit in a card or a clear page header.

## Defects found (code)
6. Buttons that are words but should be icons: copy / open / delete / edit in account lists (done in 05), "share", "print", quantity steppers, remove-from-cart, remove-from-compare, close buttons. Rule: icon + tooltip + `aria-label`; a word button only for the one main action.
7. Invoice (label above value is right, as in the owner's example) but: no customer e-mail row, the address is one comma line, the three-column grid shifts when a field is empty, and the lines table and totals use different paddings. Use `InfoGrid` with fixed order and a placeholder-free layout.
8. Product page, cart, tracking and warranty each have their own heading size and spacing scale (15 / 17 / 20 px headings mixed). Define one scale: page title 28, section title 17, label 12, value 14 bold.
9. No shared loading skeleton or error block for lists (each screen invents one).

## Proposed order
- **Brief 06** (DeepSeek, web only): the design kit, then migrate header, footer, home, catalog, product, cart, tracking, services, requests, policies, FAQ, invoice and account onto it; fix defects 1–3 and 5–9.
- **Brief 07** (DeepSeek, web only): the formal-Arabic copy pass over `ar.json` (defect 4) and the same in the e-mail templates' text, with a list of every changed key.
- **Opus** meanwhile: API queue (English names, WhatsApp number, deposit setting, badges, emails, payment methods edit/delete, build favourites, price options, Arabic error titles).

---

## Flagship Storefront Visual & UX Overhaul (Dec 2026)

Method: Live seeded storefront (`http://localhost:3185`) audited visually in Chromium at `1440×900` and `375×812` in Light and Dark modes.

### Resolved & Upgraded
1. **Home Hero, Studio Spotlights & Builder Promo (`Hero.tsx`, `PromoBanners.tsx`, `BuilderPromo.tsx`, `(store)/page.tsx`):**
   - Added eyebrow badge, 3 hardware trust assurances (`ضمان موثق لكل قطعة`, `فحص حرارة وأداء فعلي`, `شحن مؤمّن لكل المحافظات`), and tactile path tiles in `Hero`.
   - Added 2 photorealistic dark-studio campaign banners (`PromoBanners.tsx` using `/banners/rigx-gpu-studio.jpg` and `/banners/rigx-cpu-mobo-studio.jpg`) linking directly to Graphics Cards and PC Builder.
   - Upgraded `BuilderPromo` into a 6-slot (`CPU`, `MB`, `GPU`, `RAM`, `SSD`, `PSU`) blueprint card.
2. **Product Card Grid & List Harmony (`ItemCard.tsx`):**
   - Fixed the List-view action overlap where floating `FavouriteButton` + `QuickView` collided with the product title; Grid view keeps frosted glass corner buttons over the photo, while List view places them cleanly in the row header.
   - Added subtle hover image scale (`motion-reduce:transition-none`) and automatic bundle-savings callout (`أوفر بـ … مع تجميعة`) when `inBuild` is cheaper than standalone.
3. **2-Column Desktop QuickView (`QuickView.tsx`):**
   - Switched `ModalSheet` to `wide` (`760 px`) with a 2-column desktop layout: square framed gallery + thumbnail strip on one side, brand eyebrow, `ConditionBadge`, `WarrantyTag`, stock `StatusBadge`, key specs grid, pricing, and side-by-side CTAs on the other.
4. **Searchable Brand Filter (`BrandFilterList.tsx`, `FilterPanel.tsx`):**
   - Added instant client-side brand search (`ابحث عن ماركة…`) when `brands.length > 8`, pinning active selections to the top while keeping `<BrandMark>` server-rendered inside `FilterPanel.tsx`.
5. **Split-Screen Flagship Sign-In (`(store)/login/page.tsx`):**
   - Upgraded `/login` on desktop (`lg+`) into a 2-column showcase pairing an obsidian RIGX Hardware benefits panel (passwordless 6-digit OTP, serialized warranty tracking, saved PC builds) beside the `LoginFlow` card, collapsing cleanly on mobile so the OTP form remains above the fold.
6. **Terminology & Mobile FAB Polish (`ar.json`, `en.json`, `FloatingContact.tsx`):**
   - Standardized remaining pickup strings to `"الاستلام من المقر"` and refined mobile `FloatingContact` button dimensions (`48 px` on mobile, `56 px` on `md+`).

---

## Round 2 — Site-Wide Polish, Real Hardware Photography & Interactive Workstations (Dec 2026)

1. **Zero Rainbow Placeholders & Real Hardware Photography (`public/hardware/*`, `PreviewDemoSeeder.cs`, `PreviewInitializationService.cs`, `CategoryGrid.tsx`):**
   - Replaced all 198 generated rainbow WebP placeholders across demo stock items and ready builds with verified real hardware product photographs, nulled fake rainbow category/brand icons so crisp vector `CategoryIcon` glyphs render cleanly, and updated the seeded pickup address to `أبو يوسف، العجمي، الإسكندرية`.
2. **Inward Card Tooltips, Specular Button Sheen, Sticky Header & Dual-Theme PCB Atmosphere (`globals.css`, `Button.tsx`, `FavouriteButton.tsx`, `QuickView.tsx`, `CodeStep.tsx`, `Atmosphere.tsx`, `CircuitCanvas.tsx`, `TopBar.tsx`, `Header.tsx`, `SearchForm.tsx`):**
   - Added `tipSide="start"` to corner `IconButton` controls so hover tooltips open horizontally inward without clipping at card edges or colliding with sibling buttons.
   - Upgraded `.buy-sweep` from a two-triangle red wipe to a specular light sheen with warm elevation glow, moved `"تذكرني على هذا الجهاز"` directly above the OTP submit button in `CodeStep.tsx`, added `/` keyboard focus shortcut to `SearchForm`, and enabled subtle interactive PCB circuit traces across both Light and Dark themes.
3. **Ready Builds Showcase & Grid Independence (`builds/page.tsx`, `BuildCard.tsx`, `BuildPartsTable.tsx`, `BuildPurchasePanel.tsx`, `builds/[code]/page.tsx`):**
   - Fixed the row-stretching bug (`items-start` without `h-full`) so expanding extra parts on one `BuildCard` never stretches neighboring cards in the same grid row.
   - Surfaced the top 4 core components (`BuildPartIcon` + `ConditionBadge`), `مناسبة لـ`, and warranty badge openly by default on every `BuildCard`, folding extra components into a compact accordion.
4. **PC Builder Telemetry Bar & Segmented Power Gauge (`BuilderApp.tsx`, `PowerMeter.tsx`, `SummaryPanel.tsx`, `SlotList.tsx`, `use-tilt.ts`):**
   - Added a 4-tile live workstation telemetry bar (`Completion + Reset`, `Compatibility`, `Estimated Power`, `Bundle Price`), upgraded `PowerMeter` (`الاستهلاك المتوقع`) into a 10-segment rail gauge with an `80%` safe-headroom marker and pre-PSU live wattage preview, pinned `SummaryPanel` sticky on desktop, and eliminated React 19 `react-hooks/refs` warnings in `useTilt`.
5. **Product Detail Warranty Prominence, Checkout Stepper, Services, Warranty Portal, Account, Tracking, Invoices & Footer (`PurchasePanel.tsx`, `ProductInfoBoxes.tsx`, `CheckoutSteps.tsx`, `FreeShipping.tsx`, `ServiceCard.tsx`, `WarrantySearchForm.tsx`, `WarrantyBattery.tsx`, `AccountShell.tsx`, `TrackingOrder.tsx`, `TrackingTimeline.tsx`, `InvoiceSheet.tsx`, `Footer.tsx`):**
   - Surfaced `مدة الضمان` (`StatusBadge` with `ShieldIcon`), 1-click SKU copy (`RX-...`), and office pickup (`أبو يوسف، العجمي، الإسكندرية`) / nationwide shipping right inside `PurchasePanel`.
   - Upgraded `CheckoutSteps`, `FreeShippingHint` progress bar, `ServiceCard` numbered steps, `WarrantySearchForm` + `WarrantyBattery`, `AccountShell` member identity banner, `TrackingTimeline`, official `InvoiceSheet` (`InvoiceHeader`, `InvoiceBlock`, `InvoiceLines`, `InvoiceTotals`), and `Footer` structured address & hours rows.
