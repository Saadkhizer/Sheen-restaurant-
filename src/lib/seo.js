/* rev25: structured data for Google (schema.org JSON-LD).
   Only facts that a visitor can also read on the page belong here. Star ratings
   are left out on purpose: Google does not accept a restaurant's own site
   marking up its own reviews, and doing it can cost the site its rich results. */
import { restaurant, siteUrl } from "./restaurantData.js";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const abs = (path) => new URL(path, siteUrl).href;
const RESTAURANT_ID = abs("/#restaurant");

export function restaurantSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Restaurant",
        "@id": RESTAURANT_ID,
        name: restaurant.name,
        alternateName: restaurant.fullName,
        description:
          "Shawarma, sides and sharing deals in " +
          restaurant.locality +
          ", " +
          restaurant.city +
          ".",
        url: abs("/"),
        telephone: restaurant.phone,
        image: [
          abs("/images/story/exterior.webp"),
          abs("/images/story/inside.webp"),
          abs("/images/menu-formal-sheen.webp"),
          abs("/images/menu-beef-sheen.webp"),
          abs("/images/sheen-social.jpg"),
        ],
        logo: abs("/icon.svg"),
        servesCuisine: ["Shawarma", "Middle Eastern", "Fast food"],
        priceRange: "Rs 666 - Rs 1,222" /* one shawarma, smallest to largest */,
        currenciesAccepted: "PKR",
        address: {
          "@type": "PostalAddress",
          streetAddress: restaurant.streetAddress + ", " + restaurant.locality,
          addressLocality: restaurant.city,
          addressRegion: "Islamabad Capital Territory",
          addressCountry: "PK",
        },
        geo: { "@type": "GeoCoordinates", ...restaurant.map.coordinates },
        hasMap:
          "https://www.google.com/maps/place/?q=place_id:" +
          restaurant.map.placeId,
        openingHoursSpecification: restaurant.hours.week.map((entry) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: entry.days.map((day) => DAYS[day]),
          opens: entry.opens,
          closes: entry.closes,
        })),
        hasMenu: abs("/menu#menu"),
        sameAs: Object.values(restaurant.links),
      },
      {
        "@type": "WebSite",
        "@id": abs("/#website"),
        url: abs("/"),
        name: restaurant.fullName,
        inLanguage: "en-PK",
        publisher: { "@id": RESTAURANT_ID },
      },
    ],
  };
}

export function menuSchema(categories) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Menu",
        "@id": abs("/menu#menu"),
        name: "The Sheen menu",
        url: abs("/menu"),
        inLanguage: "en",
        hasMenuSection: categories.map((category) => ({
          "@type": "MenuSection",
          name: category.name,
          hasMenuItem: category.menu_items
            .filter((item) => item.is_available)
            .map((item) => ({
              "@type": "MenuItem",
              name: item.name,
              ...(item.description ? { description: item.description } : {}),
              ...(item.image ? { image: abs(item.image) } : {}),
              offers: {
                "@type": "Offer",
                price: (item.price_paisa / 100).toFixed(2),
                priceCurrency: "PKR",
              },
            })),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: abs("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Menu",
            item: abs("/menu"),
          },
        ],
      },
    ],
  };
}
