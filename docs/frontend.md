# Frontend

## Run

```bash
npm install
npm run dev
```

Production check: `npm run build` then `npm start`.

## Routes

- `/` homepage
- `/flowers`, `/flowers/[type]`
- `/occasions/[slug]`
- `/bouquets`, `/arrangements`, `/arrangements/[kind]`
- `/same-day`, `/best-sellers`, `/new-arrivals`
- `/search?q=`
- `/products/[slug]`
- `/wishlist`, `/cart`, `/checkout`
- `/account`, `/account/sign-in`, `/account/register`, `/account/profile`, `/account/addresses`, `/account/orders`, `/account/orders/[id]`, `/account/orders/[id]/track`, `/account/reviews`
- `/offers`, `/care`

## Interactions

Header search suggests products, flower types, and occasions, and ranks name matches first. Filters and sort update the listing query string. Product thumbnails change the main image. Wishlist and bag persist in this browser. Checkout validates fields, shows an error summary, then offers two simulated payment buttons. Same-day orders expose development-only confirmation buttons on the order page.

## Prototype access

Sign in with `meera.shah@example.com` and `flower-demo` to see a delivered order and a same-day order that is still awaiting confirmation.
