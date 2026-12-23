# Sheen — restaurant website

Website for Sheen, a shawarma restaurant in Bahria Enclave, Islamabad. Next.js App Router, React, Tailwind CSS and Framer Motion. Customers build an order on the site and send it to the restaurant on WhatsApp. There is no order database and no online payment.

## Run it

Use Node 22.13 or later.

```sh
npm install
npm run dev
```

Open http://localhost:3000. No environment file is needed.

## Where to change things

| What | File |
| --- | --- |
| Phone, WhatsApp number, address, opening hours, links | `src/lib/restaurantData.js` |
| Dishes, prices, descriptions, sold-out items | `src/lib/menuData.js` |
| Site address (after buying a domain) | `LIVE_URL` in `src/lib/restaurantData.js` |
| Google Search Console code | `googleSiteVerification` in `src/lib/restaurantData.js` |
| Structured data for Google | `src/lib/seo.js` |
| Security headers | `next.config.mjs` |

Prices are stored in paisa: Rs 888 is `88800`.

## How an order works

1. The bag is kept in the visitor's browser. Prices are always read again from the menu, so edited browser values are ignored.
2. Checkout checks the name, mobile number, address and minimum order (`src/lib/orders/whatsapp.js`).
3. WhatsApp opens with the full order and a reference such as `SH-7KQ4M`. The customer presses send, and Sheen confirms the time and the total.

`ordering: "demo"` in `restaurantData.js` brings back the old presentation mode: nothing is sent and search engines are blocked.

## Not in use

The Supabase files (`supabase/`, `src/lib/supabase/`, `src/lib/orders/production.js`) and the `/admin` guard are preparation for a possible order dashboard. Nothing on the site connects to Supabase.

## Tests

```sh
npm test                 # menu, prices, orders, opening hours, structured data
npm run build && npm start
npm run test:e2e         # in a second terminal, needs Google Chrome
```

The browser tests block WhatsApp, so they never message the restaurant.
