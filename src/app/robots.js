import { IS_DEMO, siteUrl } from "@/lib/restaurantData";
export default function robots() {
  return {
    rules: IS_DEMO
      ? { userAgent: "*", disallow: "/" }
      : {
          userAgent: "*",
          allow: "/",
          disallow: ["/order/", "/admin", "/login"], /* rev25: /checkout carries its own noindex, which Google must be able to read */
        },
    ...(!IS_DEMO ? { sitemap: new URL("/sitemap.xml", siteUrl).href } : {}),
  };
}
