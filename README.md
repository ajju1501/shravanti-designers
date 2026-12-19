# Sravanthi Designers: demo website

A shop for phone and desktop, selling sarees, traditional dresses, blouses and tailoring classes in English and Telugu, with an admin dashboard. Plain HTML, CSS and JavaScript: nothing to install or build.

- Shop: `index.html`
- Admin: `admin.html` (the demo login is shown on the login page)

## Put it online with GitHub Pages

1. Push this folder's contents to a public repository.
2. Open Settings, then Pages. Choose "Deploy from a branch", branch `main`, folder `/ (root)`, and save.
3. The site appears at `https://<your-username>.github.io/<repository-name>/` after a minute or two.

## Change things

| What | Where |
| --- | --- |
| Shop name, WhatsApp number, phone, address, delivery and stitching charges | `js/config.js` |
| Sarees, dresses, blouses, prices, types, sample reviews | `js/data.js` |
| Photos | `assets/img/`: each needs `name.webp` (1000px wide) and `name-s.webp` (480px wide) |
| Colours and fonts | top of `css/shop.css` |

## What is a demo, and what the real site needs

- Stock, orders, requests, class bookings and reviews are saved only in the visitor's own browser. An order placed on one phone is **not** visible in the admin page on another.
- The admin login is for show. It is not secure.
- No payment is taken. Prices, products and reviews are samples.

Going live needs a database and server login, a payment provider, the shop's own photos and real reviews. Also remove the `noindex` line in `index.html` so that Google can list the site.

Photos are from Unsplash (see `assets/img/CREDITS.md`). Fonts: Anek Telugu and Tiro Telugu (Open Font License). Icons: Phosphor (MIT).
