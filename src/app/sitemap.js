import { IS_DEMO, siteUrl } from "@/lib/restaurantData";
import { DEMO_ITEMS } from "@/lib/catalogue";
export default function sitemap() {
  return IS_DEMO
    ? []
    : [
        /* rev25: photos listed too, so they can show up in Google Images */
        {
          url: new URL("/", siteUrl).href,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 1,
          images: [new URL("/images/sheen-social.jpg", siteUrl).href],
        },
        {
          url: new URL("/menu", siteUrl).href,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.9,
          images: DEMO_ITEMS.filter((item) => item.image?.startsWith("/")).map(
            (item) => new URL(item.image, siteUrl).href,
          ),
        },
      ];
}
