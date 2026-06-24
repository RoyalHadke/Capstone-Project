# TrailGear — Capstone Project (Task 5: Final Project and Optimization)

A small outdoor-gear e-commerce web app built with plain **HTML, CSS, and JavaScript** —
no frameworks, no build tools, no dependencies. Open `index.html` and it runs.

## How to run it

1. Open this folder in VS Code.
2. Install the **Live Server** extension (or any local server).
3. Right-click `index.html` → **Open with Live Server**.
   (Or just double-click `index.html` to open it directly in a browser — the app
   has no backend and no external requests, so it works either way.)

No `npm install`, no build step, nothing to configure.

## Folder structure

```
capstone-project/
├── index.html          # all markup / page sections
├── css/
│   ├── styles.css      # source stylesheet (use this while developing)
│   └── styles.min.css  # minified version (use this for deployment)
├── js/
│   ├── app.js           # source script (use this while developing)
│   └── app.min.js        # minified version (use this for deployment)
├── assets/icons/        # inline SVG product icons (no raster images, no HTTP cost)
└── README.md
```

---

## Step 1 — Build a Full Web Application (Capstone Project)

**Objective:** integrate all skills into one complete web app.

The app is a single-page outdoor-gear store with real, working dynamic features:

- **Product catalogue** — 12 products across 6 categories, rendered from a JS data
  array (`PRODUCTS` in `js/app.js`).
- **Live search** — type in the search box to filter by name or category (debounced
  so it doesn't re-render on every keystroke).
- **Category filters** — chip buttons filter the grid instantly.
- **Sorting** — by price (low→high / high→low) or name.
- **Product detail modal** — click a product name to see a larger view and description.
- **Shopping cart** — add items, change quantity, remove items, see a live subtotal.
  The cart is saved to `localStorage`, so it survives a page refresh.
- **Checkout** — a demo checkout that clears the cart and shows a confirmation toast
  (no real payment, since this is a front-end-only project).
- **Contact form** — client-side validation (name, email format, message length)
  with inline error messages and a success state.
- **Mobile navigation** — a hamburger menu that opens/closes the nav on small screens.

## Step 2 — Optimize for Performance

**Objective:** make sure the app runs efficiently and loads quickly.

Actions taken:

| Optimization | Where |
|---|---|
| Minified CSS and JS provided | `css/styles.min.css`, `js/app.min.js` (≈25% / ≈16% smaller) |
| Lazy-loaded images | every `<img>` uses `loading="lazy"` |
| SVG icons instead of photos | tiny file size, crisp at any resolution, no extra image requests |
| Single combined stylesheet | one `<link>` instead of several — fewer HTTP requests |
| `defer` on the script tag | HTML parses before JS runs — no render-blocking |
| No external font/CDN requests | uses the OS's own system font stack, so there's nothing extra to download |
| Debounced search input | filtering runs once after typing pauses, not on every keystroke |
| Event delegation | one click listener on the grid/cart container instead of one per button, so re-rendering the list never re-attaches listeners |
| Batched DOM updates | each render rebuilds markup with one `innerHTML` write instead of many small DOM operations |

**To deploy with the optimized files**, just swap the two lines in `index.html`:

```html
<link rel="stylesheet" href="css/styles.min.css">
...
<script src="js/app.min.js" defer></script>
```

(They're left pointing at the unminified source files by default, since that's
easier to read and debug while developing in VS Code.)

## Step 3 — Cross-Browser Compatibility and Mobile Responsiveness

**Objective:** the app should work on all major browsers and devices.

- **Responsive layout** with CSS Grid/Flexbox and breakpoints at `1024px`, `768px`,
  and `480px` (4 → 3 → 2 → 1 product columns; nav collapses into a hamburger menu).
- **Mobile-first basics**: a `viewport` meta tag, touch-sized buttons, and a cart
  drawer/modal that resize to fit small screens instead of overflowing.
- **No bleeding-edge CSS**: only Flexbox, Grid, `clamp()`, and `aspect-ratio` are
  used — all are supported in current Chrome, Firefox, Safari, and Edge.
- **Accessibility extras that also help cross-device testing**: visible focus
  rings for keyboard users, `aria-label`/`aria-expanded` on interactive controls,
  and a `prefers-reduced-motion` rule that disables animation for users who've
  asked the OS for it.

### Manual test checklist (fill in as you test on your machine)

- [ ] Chrome — desktop
- [ ] Firefox — desktop
- [ ] Safari — desktop / iOS
- [ ] Edge — desktop
- [ ] Mobile view via DevTools device toolbar (iPhone SE, iPhone 14, Pixel 7, iPad)
- [ ] Keyboard-only navigation (Tab through header, filters, cart, modal, form)

If you find a display issue on a specific browser, the most likely place to look
is `css/styles.css` (search for the relevant section comment) — the file is
organized top-to-bottom in the same order as the page: header → hero → shop →
contact → footer → cart drawer → modal → toast → media queries.

---

## Notes for the internship submission

- This is intentionally framework-free so every line is easy to explain in a review.
- The product data, cart logic, and validation are all real, working JavaScript —
  nothing here is a static mockup.
- Feel free to swap the 12 sample products for a different theme; everything reads
  from the single `PRODUCTS` array at the top of `js/app.js`.
