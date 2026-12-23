/**
 * Business facts for Sheen, in one place.
 * rev25: phone and hours come from Sheen's own Google Business listing, checked
 * 24 December 2026. The same number is printed next to this address in the
 * Islamabad restaurant register (dts.gov.pk). The delivery fee and minimum come
 * from the Foodpanda listing.
 */
export const restaurant = {
  name: "Sheen",
  fullName: "Sheen Shawarma",
  locality: "Bahria Enclave",
  city: "Islamabad",
  /* rev25: the floor is left out on purpose, the listings disagree about it */
  streetAddress: "Shop 1, Escape Heights, Plaza 61, Avenue 1, Sector G",
  address:
    "Shop 1, Escape Heights, Plaza 61, Avenue 1, Sector G, Bahria Enclave, Islamabad",
  shortAddress: "Escape Heights · Bahria Enclave, Islamabad",
  phone: "+923122999951",
  phoneLabel: "0312 2999951",
  /* rev25: orders are sent here. Digits with country code, no + sign. */
  whatsapp: "923122999951",
  map: {
    placeId: "ChIJ59WJIQDp3zgRtjL3C6x0oCE",
    embedUrl: null,
    coordinates: { latitude: 33.6859398, longitude: 73.2396286 },
  },
  hours: {
    /* 24-hour times, Islamabad. A closing time earlier than the opening time
       means "after midnight". Day 0 is Sunday. */
    week: [
      { days: [0, 1, 2, 3, 4, 6], opens: "14:00", closes: "02:00" },
      { days: [5], opens: "15:00", closes: "02:00" },
    ],
    lines: [
      { days: "Saturday to Thursday", time: "2pm to 2am" },
      { days: "Friday", time: "3pm to 2am" },
    ],
    note: "Hours can change on public holidays. Call ahead to be sure.",
  },
  delivery: { feePaisa: 9900, minimumPaisa: 50000 },
  links: {
    instagram: "https://www.instagram.com/sheen4shawarma/",
    foodpanda: "https://www.foodpanda.pk/restaurant/wgrb/sheen-wgrb",
    facebook: "https://www.facebook.com/p/Sheen-Shawarmas-61560487044592/",
  },
  /* rev25: paste the code Google Search Console gives you (only the value of
     content="...") to prove the site is yours. */
  googleSiteVerification: null,
  /* rev25: how ordering works.
     "whatsapp"   live: checkout writes the order and opens WhatsApp to Sheen
     "demo"       the old presentation mode: nothing is sent, Google is blocked
     "production" the unfinished Supabase version: not in use */
  ordering: "whatsapp",
};
/* rev25: set here and no longer by NEXT_PUBLIC_ORDER_MODE, so an old value left
   in the Vercel settings cannot put the live site back into demo mode. */
export const ORDER_MODE = restaurant.ordering;
export const IS_DEMO = ORDER_MODE === "demo";
export const IS_WHATSAPP = ORDER_MODE === "whatsapp";
export const directionsUrl =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(restaurant.name + ", " + restaurant.address) +
  "&query_place_id=" +
  restaurant.map.placeId;
/* rev25: the public address of the site. It used to fall back to
   http://localhost:3000 on the live site, which told Google that every page
   belonged to localhost. When the site gets its own domain, change it here or
   set NEXT_PUBLIC_SITE_URL in Vercel. */
export const LIVE_URL = "https://sheen-restaurant.vercel.app";
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL &&
  !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
    ? process.env.NEXT_PUBLIC_SITE_URL
    : LIVE_URL;

/* rev25: is Sheen open at this moment, by the clock in Islamabad?
   Returns { open, text }, for example "Open now until 2am" or "Opens at 2pm". */
function clock(time) {
  const hour = Number(time.slice(0, 2));
  const minutes = time.slice(3);
  return (
    (hour % 12 || 12) +
    (minutes === "00" ? "" : ":" + minutes) +
    (hour < 12 ? "am" : "pm")
  );
}
export function openStatus(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Karachi",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  const today = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
    parts.weekday,
  );
  const now = parts.hour + ":" + parts.minute;
  const on = (day) =>
    restaurant.hours.week.find((entry) => entry.days.includes(day));
  const late = (entry) => entry.closes < entry.opens;
  const current = on(today);
  const previous = on((today + 6) % 7);
  if (previous && late(previous) && now < previous.closes)
    return { open: true, text: "Open now until " + clock(previous.closes) };
  if (
    current &&
    now >= current.opens &&
    (late(current) || now < current.closes)
  )
    return { open: true, text: "Open now until " + clock(current.closes) };
  if (current && now < current.opens)
    return { open: false, text: "Closed now, opens at " + clock(current.opens) };
  const next = on((today + 1) % 7);
  return {
    open: false,
    text: next ? "Closed now, opens at " + clock(next.opens) : "Closed now",
  };
}
export const isOpenAt = (date) => openStatus(date).open;
