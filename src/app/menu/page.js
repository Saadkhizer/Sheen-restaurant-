import { getMenu } from "@/lib/menu";
import { IS_DEMO } from "@/lib/restaurantData";
import { menuSchema } from "@/lib/seo";
import { displayCategories } from "@/lib/catalogue";
import JsonLd from "@/components/site/JsonLd";
import MenuExplorer from "@/components/menu/MenuExplorer";
/* rev25: menu page metadata and menu structured data */
const title = "Shawarma Menu & Prices in Bahria Enclave";
const description =
  "The full Sheen menu with prices: Formal, KF, AF, Loaded and Beef Sheen shawarma, solo and family deals, fries, hummus, cookies and drinks. Bahria Enclave, Islamabad.";
export const metadata = {
  title,
  description,
  alternates: { canonical: "/menu" },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "Sheen Shawarma",
    title,
    description,
    url: "/menu",
    images: [{ url: "/images/sheen-social.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/sheen-social.jpg"],
  },
};
export default async function MenuPage() {
  const { categories, degraded } = await getMenu();
  return (
    <>
      {!IS_DEMO && !degraded && (
        <JsonLd data={menuSchema(displayCategories(categories))} />
      )}
      <MenuExplorer categories={categories} degraded={degraded} />
    </>
  );
}
